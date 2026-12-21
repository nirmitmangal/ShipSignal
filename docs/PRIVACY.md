# ShipSignal Privacy Policy

**Effective Date:** December 21, 2026  
**Project:** ShipSignal (`https://github.com/nirmitmangal/ShipSignal`)  
**Support Contact:** [GitHub Issues](https://github.com/nirmitmangal/ShipSignal/issues)

---

## 1. Overview

ShipSignal is a strictly read-only Atlassian Forge application (`jira:globalPage`, `rovo:agent`, `rovo:skill`, `action`, `rovo:mcp`) that helps engineering teams inspect Jira issue dependencies, blast radius, and deterministic risk evidence.

## 2. Data Access & Processing

- **Atlassian-Managed Authentication:** ShipSignal accesses Jira and Teamwork Graph data solely through Atlassian-managed `asUser()` / `@forge/bridge` permissions granted by the installing Jira site administrator.
- **Read-Only Scopes:** ShipSignal declares only read-only scopes (`read:jira-work`, `read:jira-user`, and read-only `read:graph:*` scopes) with zero Jira write scopes and `actionVerb: GET` on all action modules.
- **No External Storage:** ShipSignal does **not** copy, store, or cache personal data (such as Atlassian Account IDs, names, or email addresses) in any external database, external AI service, or separate hosted backend.
- **Client-Side Modes:** `Mock` and `Replay` modes operate exclusively on sanitized synthetic/recorded fixtures bundled within the app.

## 3. Data Sharing & Third Parties

ShipSignal does not transmit Jira or user data to third-party analytics, advertising, or external LLM providers.

## 4. Contact

For privacy or support questions, please open an issue at:
https://github.com/nirmitmangal/ShipSignal/issues
