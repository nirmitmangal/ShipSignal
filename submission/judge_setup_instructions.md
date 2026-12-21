# ShipSignal — Judge Setup & Evaluation Instructions

**App ARI:** `ari:cloud:ecosystem::app/751a9e0b-a005-44ba-a11c-ec4f1bbb1ebc`  
**Runtime:** Atlassian Forge (`nodejs24.x`, `jira:globalPage`, `rovo:agent`, `rovo:skill`, `action`, `rovo:mcp`)

---

## 1. Installing via the Forge Sharing Link

1. Open the ShipSignal Forge installation sharing link:
   `https://developer.atlassian.com/console/install/751a9e0b-a005-44ba-a11c-ec4f1bbb1ebc?signature=AYABePogPqTPL5kx1mtqK1qarC0AAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB2Be6q5%2F9%2Bs29wBy%2BkQCR7AAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDFRdk%2F3LpVQLSXdt%2FwIBEIA78%2B31jIQCd8inlgtSBa8YnmlJYHxUbHV93oLiYPHQPfLjBunQ7i0yqoa3OjxXjeP6Ih6tWImzNwfp%2BrgAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgH6JmsCaGUTgG24SEN%2BoYEeAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMQsQ1%2FSWa1o%2FRWQnTAgEQgDt4GMqWkH2%2BB50r9crN4Ib21Iwx3fYyFBgycmAYBt8folCoxRP0u7ElqJvr%2B4xcryz7iiIk1h3nl7Q6PgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAVGP0q0bvSYt7RWOBjmdnNwAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAyCg17RGnPD%2Bq2IXhwCARCAO3OzaSdAioLLi1WCfFBtPBlqi03Ad%2Be2lw87St1iRZ9Mit%2BGXwXjIvBQRKkyotG8AQRnEa4oJc0fX8bXAgAAAAAMAAAQAAAAAAAAAAAAAAAAAPdqOlbwLn6B0bTdfgCklRn%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADI7N1TxXdNErkeoN3mlUEcZO8zB%2FQNNlgRXqNNB46VlZwYTLxVHsh8uq9TIaE6p5TS8tr5QxXHbxXaW%2BRhqo6yMyc4%3D&product=jira`
2. Select your Jira Cloud test site and click **Accept & Install**.
3. No external API keys, database URLs, or personal Jira tokens are required.

---

## 2. Required Jira Permissions (Strictly Read-Only)

ShipSignal declares **13 read-only scopes** in `manifest.yml` (`write` scopes = `0`, `actionVerb: GET` on all actions):

- **Jira Core:** `read:jira-work`, `read:jira-user`
- **Teamwork Graph:** `read:graph:issue:jira`, `read:graph:issue-status:jira`, `read:graph:priority:jira`, `read:graph:project:jira`, `read:graph:user:atlassian`, `read:graph:pull-request:external`, `read:graph:repository:external`, `read:graph:commit:external`, `read:graph:branch:external`, `read:graph:deployment:external`, `read:graph:page:confluence`

---

## 3. Opening ShipSignal in Jira

1. Navigate to your Jira Cloud site.
2. Open **Apps → ShipSignal** (`jira:globalPage` module `shipsignal-workbench`).
3. ShipSignal loads with the three-region Engineering Risk Command Center (`My Assigned Work`, `Relationship Canvas`, `Risk Inspector`) and top `Risk Radar` bar.

---

## 4. Testing the Verified Replay Workflow (`KAN-5 -> KAN-4 -> KAN-6`)

To evaluate the full end-to-end risk intelligence workflow immediately without needing pre-seeded blockers in your own Jira tenant:

1. Click **Settings** (top-right gear button) and select **Replay**.
2. Confirm the header provenance badge displays **Replayed Data** and `Scanned 5/5` in `Risk Radar`.
3. **Detect (`KAN-4`):** Click `KAN-4` (*ShipSignal Live Integration Test*) in `My Assigned Work` and observe `High Risk` and `INTELLIGENCE ASSESSMENT`.
4. **Trace (`KAN-5 -> KAN-4 -> KAN-6`):** Click `KAN-5` (*Prepare deployment configuration*, `To Do`, `High`, `Unassigned`) and follow its `BLOCKS` edges to `KAN-4` (`Hop 1`) and `KAN-6` (`Release smoke testing`, `Hop 2`).
5. **Explain (`Risk & Evidence`):** Open the **Risk & Evidence** tab to inspect fired rules (`DIRECT_BLOCKED_BY`, `DOWNSTREAM_BLAST_RADIUS`, `UNASSIGNED_BLOCKER`), explicit `recorded_replay` evidence citations, and `Missing-context warnings`.
6. **Recover (`Recovery (4)`):** Open the **Recovery (4)** tab to review all 4 ranked read-only actions (`#1 P1` Resolve central blocker, `#2 P1` Reassign unowned blocker, `#3 P2` Recheck downstream work, `#4 P2` Request missing context) with zero Jira writes.
7. **Simulate (`Simulator`):** Open **Simulator**, select `5d`, choose `KAN-5`, and click **Run 5-Day Exposure Simulation**. Confirm honest exposure output (`BASELINE (0D): 2 exposed`, `HYPOTHETICAL (5D): 2 exposed`, `KAN-4` Hop 1, `KAN-6` Hop 2, `Projected date: None (not predicted)`).

---

## 5. Capabilities Requiring a Separately Configured Live Integration

- **Live Jira & Teamwork Graph Retrieval (`Live` mode):** Requires assigned Jira issues and linked blockers/development artifacts in the installed Jira Cloud tenant; Teamwork Graph fields depend on tenant Preview availability (ShipSignal falls back to read-only Jira REST API when Graph preview fields are unavailable).
- **Rovo Agent, Skill & Atlassian MCP:** Requires a Jira Cloud tenant with Atlassian Rovo / MCP enabled and user access to invoke `shipsignal-agent` (`rovo:agent`) or `shipsignal-mcp` (`rovo:mcp`). Live tenant Rovo/MCP execution has not yet been verified on the free development tenant.
