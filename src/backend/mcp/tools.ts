import { runRovoAction } from '../actions/rovo-action';

export interface McpToolDescriptor {
  actionKey:
    | 'get-assigned-work-items'
    | 'get-work-item-context'
    | 'get-recent-work-context'
    | 'build-handoff-brief';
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
      'Read-only traversal of PARENT and BLOCKED_BY relationships and linked dev artifacts.',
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
];

export { runRovoAction };
