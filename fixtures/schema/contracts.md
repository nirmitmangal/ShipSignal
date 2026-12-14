# Fixture Schema Contracts

All files under `fixtures/mock/` and `fixtures/recorded/` validate against Zod schemas in `src/shared/schemas/`.

- `assigned-work.json`, `empty-assigned-work.json`, `permission-denied.json`, `temporary-graph-failure.json` -> `AssignedWorkItemsResponseSchema`
- `work-context-full.json` (`PAY-42`), `empty-dependencies.json` (`PAY-51`), `missing-artifacts.json` (`PAY-63`) -> `WorkItemContextSchema`
- `extended-contexts.json` (`PAY-58`, `PAY-67`, `PAY-71`, `PAY-74`, `PAY-79`) -> map of `WorkItemContextSchema`
- `recent-context.json` -> `RecentWorkContextResponseSchema` (unlinked Confluence context kept separate from issue dependencies)

All synthetic fixtures carry `"synthetic": true` and never include real customer tenant URLs, personal emails, or tokens.
