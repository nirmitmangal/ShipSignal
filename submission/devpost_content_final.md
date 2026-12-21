# ShipSignal — Devpost Final Submitted Entry

- **Devpost Project URL:** https://devpost.com/software/shipsignal-3v2gaw
- **Submission Status:** Submitted to Codegeist 2026: Build with context. Ship with confidence.
- **Project Name:** ShipSignal
- **Tagline / Elevator Pitch:** Know what will break before your release does — an evidence-backed Engineering Risk Command Center for Jira.
- **Main Category:** Apps for Software Teams
- **Bonus Prize Selected (Single-Select Dropdown):** Best apps with Teamwork Graph integration
- **GitHub Repository:** https://github.com/nirmitmangal/ShipSignal
- **YouTube Demo URL:** https://www.youtube.com/watch?v=FNC6LDQqDrg
- **Forge Production App ID:** `751a9e0b-a005-44ba-a11c-ec4f1bbb1ebc` (`ari:cloud:ecosystem::app/751a9e0b-a005-44ba-a11c-ec4f1bbb1ebc`, `v2.1.0`)
- **Forge Installation Sharing Link:** `https://developer.atlassian.com/console/install/751a9e0b-a005-44ba-a11c-ec4f1bbb1ebc?signature=AYABePogPqTPL5kx1mtqK1qarC0AAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB2Be6q5%2F9%2Bs29wBy%2BkQCR7AAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDFRdk%2F3LpVQLSXdt%2FwIBEIA78%2B31jIQCd8inlgtSBa8YnmlJYHxUbHV93oLiYPHQPfLjBunQ7i0yqoa3OjxXjeP6Ih6tWImzNwfp%2BrgAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgH6JmsCaGUTgG24SEN%2BoYEeAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMQsQ1%2FSWa1o%2FRWQnTAgEQgDt4GMqWkH2%2BB50r9crN4Ib21Iwx3fYyFBgycmAYBt8folCoxRP0u7ElqJvr%2B4xcryz7iiIk1h3nl7Q6PgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAVGP0q0bvSYt7RWOBjmdnNwAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAyCg17RGnPD%2Bq2IXhwCARCAO3OzaSdAioLLi1WCfFBtPBlqi03Ad%2Be2lw87St1iRZ9Mit%2BGXwXjIvBQRKkyotG8AQRnEa4oJc0fX8bXAgAAAAAMAAAQAAAAAAAAAAAAAAAAAPdqOlbwLn6B0bTdfgCklRn%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADI7N1TxXdNErkeoN3mlUEcZO8zB%2FQNNlgRXqNNB46VlZwYTLxVHsh8uq9TIaE6p5TS8tr5QxXHbxXaW%2BRhqo6yMyc4%3D&product=jira`
- **Built With:** `atlassian-forge`, `jira`, `node.js`, `react`, `tailwind-css`, `teamwork-graph-api`, `typescript`, `vite`, `xyflow-react`, `zod`

---

## Submitted Story

Engineering teams often discover release blockers too late. Dependencies, unassigned upstream work, and downstream impact are scattered across individual Jira tickets.

ShipSignal turns this fragmented work context into an evidence-backed engineering risk command center.

Built on Atlassian Forge, ShipSignal connects Jira work context and Teamwork Graph data to help engineering teams detect risky work, trace upstream blockers and downstream blast radius, simulate hypothetical delays, and prioritize recovery actions.

Its workflow is:

DETECT -> TRACE -> SIMULATE -> RECOMMEND -> EXPLAIN

### What ShipSignal does

1. Risk Radar: Displays bounded scan coverage, high-risk work, shared blockers, and explicit unknown or unscanned states.
2. Dependency Blast Radius: Traces BLOCKS and BLOCKED_BY dependencies separately from PARENT and CHILD hierarchy.
3. Evidence Inspector: Explains deterministic risk rules with evidence references, provenance, coverage, and confidence.
4. Exposure Simulator: Models hypothetical blocker-delay scenarios over a bounded dependency graph without inventing release dates.
5. Recovery Planner: Ranks read-only recovery actions using verified dependency evidence and priority.
6. Teamwork Graph: Uses curated Teamwork Graph queries for assigned Jira work, relationship traversal, and linked development artifacts, with transparent fallback behaviour when fields are unavailable.
7. Rovo and MCP modules: Provides declared read-only Rovo Agent, Skill, Action and MCP integration modules that share the same deterministic intelligence pipeline.

### Why it matters

A flat Jira board can show the status of individual tickets, but it does not always make the downstream consequences of an upstream blocker obvious.

ShipSignal helps engineering teams understand not just what is delayed, but what depends on it, why the issue is risky, and what to investigate next.

### Technical implementation

- Atlassian Forge (`nodejs24.x`), Jira Global Page, React, TypeScript
- Atlassian Jira read-only REST API & Atlassian Teamwork Graph API
- Deterministic risk evaluation, bounded dependency graph traversal, evidence registry & provenance tracking, hypothetical blocker-delay simulation
- Read-only Rovo Agent, Skill, Action and MCP modules
- Zod schemas and automated testing

The product does not perform Jira writes or automatic issue assignment.

### Demonstration disclosure

The video demonstrates the sanitized Recorded Replay workflow: `KAN-5 -> KAN-4 -> KAN-6`.

This walkthrough is explicitly marked as Recorded Replay Data, not a live Jira session.

Live Jira and Teamwork Graph retrieval depend on the installation tenant's permissions and available data. Live Rovo Agent and external MCP invocation have not been independently verified in the current development tenant.
