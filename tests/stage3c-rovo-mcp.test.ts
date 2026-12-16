import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  AnalyzeBlastRadiusInputSchema,
  AnalyzeBlastRadiusOutputSchema,
  AnalyzeWorkRiskInputSchema,
  AnalyzeWorkRiskOutputSchema,
  GetRecoveryPlanInputSchema,
  GetRecoveryPlanOutputSchema,
  runRovoAction,
  SimulateBlockerDelayInputSchema,
  SimulateBlockerDelayOutputSchema,
} from '../src/backend/actions/rovo-action';
import { dispatchMcpTool, SHIPSIGNAL_MCP_TOOLS } from '../src/backend/mcp/tools';
import { ApiErrorSchema } from '../src/shared/schemas';

test('Stage 3C input schemas validate valid inputs and reject invalid delays or missing IDs', () => {
  assert.equal(AnalyzeWorkRiskInputSchema.safeParse({ workItemId: 'PAY-31' }).success, true);
  assert.equal(AnalyzeWorkRiskInputSchema.safeParse({ workItemId: '' }).success, false);

  assert.equal(
    AnalyzeBlastRadiusInputSchema.safeParse({ workItemId: 'PAY-31', maxDepth: 3 }).success,
    true,
  );
  assert.equal(
    AnalyzeBlastRadiusInputSchema.safeParse({ workItemId: 'PAY-31', maxDepth: 0 }).success,
    false,
  );

  assert.equal(
    SimulateBlockerDelayInputSchema.safeParse({ blockerId: 'PAY-31', delayDays: 0 }).success,
    true,
  );
  assert.equal(
    SimulateBlockerDelayInputSchema.safeParse({ blockerId: 'PAY-31', delayDays: 60 }).success,
    true,
  );
  assert.equal(
    SimulateBlockerDelayInputSchema.safeParse({ blockerId: 'PAY-31', delayDays: -1 }).success,
    false,
  );
  assert.equal(
    SimulateBlockerDelayInputSchema.safeParse({ blockerId: 'PAY-31', delayDays: 61 }).success,
    false,
  );
  assert.equal(
    SimulateBlockerDelayInputSchema.safeParse({ blockerId: 'PAY-31', delayDays: 2.5 }).success,
    false,
  );

  assert.equal(GetRecoveryPlanInputSchema.safeParse({ workItemId: 'PAY-31' }).success, true);
  assert.equal(GetRecoveryPlanInputSchema.safeParse({}).success, false);
});

test('Stage 3C Rovo actions execute deterministically in Mock mode and validate output schemas', async () => {
  const riskRes = await runRovoAction({
    actionKey: 'analyze-work-risk',
    payload: { workItemId: 'PAY-31', mode: 'mock' },
  });
  const parsedRisk = AnalyzeWorkRiskOutputSchema.parse(riskRes);
  assert.equal(parsedRisk.readOnly, true);
  assert.equal(parsedRisk.overallSeverity, 'critical');
  assert.equal(parsedRisk.provenance.synthetic, true);
  assert.ok(parsedRisk.triggeredSignals.some((s) => s.ruleId === 'DOWNSTREAM_BLAST_RADIUS'));
  assert.ok(parsedRisk.supportingEvidence.length > 0);

  const blastRes = await runRovoAction({
    actionKey: 'analyze-dependency-blast-radius',
    payload: { workItemId: 'PAY-31', maxDepth: 3, mode: 'mock' },
  });
  const parsedBlast = AnalyzeBlastRadiusOutputSchema.parse(blastRes);
  assert.equal(parsedBlast.readOnly, true);
  assert.equal(parsedBlast.downstreamAffected.length, 3);
  assert.deepEqual(parsedBlast.hierarchyContext.parentIds, [
    'ari:cloud:jira:synthetic-pay:issue/10010',
  ]);
  assert.ok(parsedBlast.evidence.length > 0);

  const simRes = await runRovoAction({
    actionKey: 'simulate-blocker-delay',
    payload: {
      blockerId: 'PAY-31',
      delayDays: 3,
      assumeSerialPropagation: true,
      mode: 'mock',
    },
  });
  const parsedSim = SimulateBlockerDelayOutputSchema.parse(simRes);
  assert.equal(parsedSim.readOnly, true);
  assert.equal(parsedSim.valid, true);
  assert.equal(parsedSim.delayDays, 3);
  assert.equal(parsedSim.projectedReleaseDate, null);
  assert.equal(parsedSim.hypotheticalExposureCount, 3);
  assert.equal(parsedSim.provenance.synthetic, true);

  const planRes = await runRovoAction({
    actionKey: 'get-recovery-plan',
    payload: { workItemId: 'PAY-31', mode: 'mock' },
  });
  const parsedPlan = GetRecoveryPlanOutputSchema.parse(planRes);
  assert.equal(parsedPlan.readOnly, true);
  assert.equal(parsedPlan.actions[0]?.rank, 1);
  assert.equal(parsedPlan.actions[0]?.priority, 'P0');
  assert.equal(parsedPlan.actions[0]?.category, 'RESOLVE_CENTRAL_BLOCKER');
  assert.ok(parsedPlan.evidence.length > 0);
});

test('Stage 3C actions preserve Replay provenance, missing-issue uncertainty, and permission-denied honesty', async () => {
  const replayRisk = AnalyzeWorkRiskOutputSchema.parse(
    await runRovoAction({
      actionKey: 'analyze-work-risk',
      payload: { workItemId: 'CORE-901', mode: 'replay' },
    }),
  );
  assert.equal(replayRisk.mode, 'replay');
  assert.equal(replayRisk.provenance.replay, true);
  assert.equal(replayRisk.provenance.live, false);

  const missingRisk = AnalyzeWorkRiskOutputSchema.parse(
    await runRovoAction({
      actionKey: 'analyze-work-risk',
      payload: { workItemId: 'PAY-999', mode: 'mock' },
    }),
  );
  assert.equal(missingRisk.overallSeverity, 'unknown');
  assert.ok(missingRisk.missingContext.length > 0);

  const deniedRisk = AnalyzeWorkRiskOutputSchema.parse(
    await runRovoAction({
      actionKey: 'analyze-work-risk',
      payload: { workItemId: 'PAY-95', mode: 'mock' },
    }),
  );
  assert.equal(deniedRisk.coverageStatus, 'permission_denied');
  assert.equal(deniedRisk.overallSeverity, 'unknown');
  assert.equal(deniedRisk.confidence.level, 'low');
});

test('Stage 3C handles malformed requests, invalid delays, and Live mode outside Forge safely', async () => {
  const malformedMode = ApiErrorSchema.parse(
    await runRovoAction({
      actionKey: 'analyze-work-risk',
      payload: { workItemId: 'PAY-31', mode: 'bogus' },
    }),
  );
  assert.equal(malformedMode.code, 'INVALID_INPUT');

  const invalidDelay = ApiErrorSchema.parse(
    await runRovoAction({
      actionKey: 'simulate-blocker-delay',
      payload: { blockerId: 'PAY-31', delayDays: 99, mode: 'mock' },
    }),
  );
  assert.equal(invalidDelay.code, 'INVALID_INPUT');

  const missingId = ApiErrorSchema.parse(
    await runRovoAction({
      actionKey: 'get-recovery-plan',
      payload: { mode: 'mock' },
    }),
  );
  assert.equal(missingId.code, 'INVALID_INPUT');

  // Live mode without Forge runtime context reports unknown severity & missingContext without falling back to mock
  const liveNoBridge = AnalyzeWorkRiskOutputSchema.parse(
    await runRovoAction({
      actionKey: 'analyze-work-risk',
      payload: { workItemId: 'PAY-31', mode: 'live' },
    }),
  );
  assert.equal(liveNoBridge.mode, 'live');
  assert.equal(liveNoBridge.overallSeverity, 'unknown');
  assert.equal(liveNoBridge.provenance.synthetic, false);
  assert.ok(liveNoBridge.missingContext.length > 0);

  const liveAssigned = (await runRovoAction({
    actionKey: 'get-assigned-work-items',
    payload: { mode: 'live' },
  })) as { mode: string; items: unknown[]; error?: { code: string } };
  assert.equal(liveAssigned.mode, 'live');
  assert.equal(liveAssigned.items.length, 0);
  assert.equal(liveAssigned.error?.code, 'IDENTITY_ARI_UNAVAILABLE');
});

test('Stage 3C MCP tool dispatch and manifest.yml stay synchronized and strictly read-only', async () => {
  assert.equal(SHIPSIGNAL_MCP_TOOLS.length, 8);
  for (const tool of SHIPSIGNAL_MCP_TOOLS) {
    assert.equal(tool.actionVerb, 'GET');
    assert.ok(tool.description.length > 15);
  }

  const mcpRisk = AnalyzeWorkRiskOutputSchema.parse(
    await dispatchMcpTool('analyze-work-risk', { workItemId: 'PAY-31', mode: 'mock' }),
  );
  assert.equal(mcpRisk.overallSeverity, 'critical');

  const mcpSim = SimulateBlockerDelayOutputSchema.parse(
    await dispatchMcpTool('simulate-blocker-delay', {
      blockerId: 'PAY-31',
      delayDays: 5,
      mode: 'mock',
    }),
  );
  assert.equal(mcpSim.projectedReleaseDate, null);

  const unknownMcp = ApiErrorSchema.parse(await dispatchMcpTool('mutate-jira-issue', {}));
  assert.equal(unknownMcp.code, 'INVALID_INPUT');

  const manifestText = fs.readFileSync(path.join(process.cwd(), 'manifest.yml'), 'utf8');
  for (const tool of SHIPSIGNAL_MCP_TOOLS) {
    assert.ok(manifestText.includes(tool.actionKey), `manifest.yml must declare ${tool.actionKey}`);
  }
  assert.equal(
    /write:jira/i.test(manifestText),
    false,
    'manifest.yml must not declare Jira write scopes',
  );
  assert.equal(/actionVerb:\s*(POST|PUT|DELETE|PATCH)/i.test(manifestText), false);
});
