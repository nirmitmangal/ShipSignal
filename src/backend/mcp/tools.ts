import { ApiErrorSchema } from '../../shared/schemas';
import { RovoActionEvent, runRovoAction } from '../actions/rovo-action';

export type ShipSignalMcpToolKey =
  | 'get-assigned-work-items'
  | 'get-work-item-context'
  | 'get-recent-work-context'
  | 'build-handoff-brief'
  | 'analyze-work-risk'
  | 'analyze-dependency-blast-radius'
  | 'simulate-blocker-delay'
  | 'get-recovery-plan';

export interface McpToolDescriptor {
  actionKey: ShipSignalMcpToolKey;
  actionVerb: 'GET';
  description: string;
}

/**
 * Mirrors the read-only `rovo:mcp` tool keys declared in `manifest.yml`.
 * All tools invoke the shared read-only Rovo action / ShipSignalService pipeline.
 */
export const SHIPSIGNAL_MCP_TOOLS: McpToolDescriptor[] = [
  {
    actionKey: 'get-assigned-work-items',
    actionVerb: 'GET',
    description: 'Read-only lookup of Jira work items assigned to the current engineer.',
  },
  {
    actionKey: 'get-work-item-context',
    actionVerb: 'GET',
    description:
      'Read-only traversal of PARENT, CHILD, BLOCKED_BY, and BLOCKS relationships plus linked dev artifacts.',
  },
  {
    actionKey: 'get-recent-work-context',
    actionVerb: 'GET',
    description: 'Read-only recent work lookup without inferring unverified causal relationships.',
  },
  {
    actionKey: 'build-handoff-brief',
    actionVerb: 'GET',
    description: 'Compiles an evidence-backed handoff brief with explicit uncertainty states.',
  },
  {
    actionKey: 'analyze-work-risk',
    actionVerb: 'GET',
    description:
      'Evaluates deterministic rule-based risk signals, confidence, provenance, and missing context for a work item.',
  },
  {
    actionKey: 'analyze-dependency-blast-radius',
    actionVerb: 'GET',
    description:
      'Computes bounded multi-hop upstream blockers, downstream blast radius, shared blockers, cycles, and separated hierarchy.',
  },
  {
    actionKey: 'simulate-blocker-delay',
    actionVerb: 'GET',
    description:
      'Simulates hypothetical 0..60 day blocker slip exposure with explicit assumptions and zero invented release dates.',
  },
  {
    actionKey: 'get-recovery-plan',
    actionVerb: 'GET',
    description:
      'Produces deterministic read-only P0/P1/P2 recovery actions ranked by verified bottleneck impact.',
  },
];

export async function dispatchMcpTool(
  toolKey: string,
  payload: Record<string, unknown> = {},
  runtimeContext?: RovoActionEvent['context'],
) {
  const descriptor = SHIPSIGNAL_MCP_TOOLS.find((t) => t.actionKey === toolKey);
  if (!descriptor) {
    return ApiErrorSchema.parse({
      code: 'INVALID_INPUT',
      message: `Unknown read-only ShipSignal MCP tool "${toolKey}".`,
      retryable: false,
      requestId: 'mcp-unknown-tool',
    });
  }

  return runRovoAction(
    {
      actionKey: descriptor.actionKey,
      payload,
    },
    runtimeContext,
  );
}

export { runRovoAction };
