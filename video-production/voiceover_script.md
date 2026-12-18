# ShipSignal — 180-Second Codegeist 2026 Voiceover Script

**Selected Voice:** Local Neural TTS — **Kokoro v1.0 (`am_michael`)**  
**Why Selected (Audition Result):** Outperformed `en-US-BrianMultilingualNeural` (which mispronounced Jira keys/words in Whisper check), `kokoro_bm_george`, and `kokoro_af_bella` in articulation, warm conversational credibility, and natural pacing (~145 WPM). `en-US-AndrewNeural` is excluded per directive.  
**Pronunciation Map:** Spoken script uses `K A N 5`, `K A N 4`, `K A N 6` for crisp Jira key articulation; captions and transcripts render canonical `KAN-5`, `KAN-4`, `KAN-6`.

---

## Script by Scene (`00:00` – `03:00`)

| Part | Target Window | Narration Script (Display Form) |
|---|---|---|
| **01 · The Hook / The Problem** | `00:00–00:18` | A release can look ready while the work behind it is quietly stuck. One unresolved dependency can hold up testing, coordination, and everything that needs to happen next. |
| **02 · Demonstrate the Problem** | `00:18–00:42` | Here is the chain. KAN-5, Prepare deployment configuration, is high priority, still To Do, and unassigned. It blocks KAN-4, ShipSignal Live Integration Test. KAN-4 then blocks KAN-6, Release smoke testing. Three work items, connected by two blocking relationships — and one upstream task sits at the center. |
| **03 · Why This Matters** | `00:42–00:55` | When each ticket is viewed alone, the wider impact is easy to miss. Teams must manually trace links, identify ownership gaps, and work out what else is waiting. |
| **04 · Introduce ShipSignal** | `00:55–01:10` | ShipSignal makes that investigation visible. It is an Engineering Risk Command Center for Jira, built to help teams detect risk, understand dependencies, and choose a practical next step. |
| **05 · How ShipSignal Works** | `01:10–01:28` | ShipSignal brings together available Jira issue and relationship data, normalizes it into a dependency graph, and evaluates explicit risk rules. It traces downstream exposure, keeps evidence and source provenance visible, and generates ranked, read-only recovery recommendations. |
| **06 · Product Demo / Detect** | `01:28–01:42` | Now let's see it in the product. First, check the data source shown on screen. This walkthrough uses recorded Replay data, clearly labeled on screen. Then open KAN-4 and inspect its risk assessment. |
| **07 · Trace Dependencies** | `01:42–02:00` | Select the upstream blocker. KAN-5 is still To Do, High priority, and unassigned. Follow its Blocks link into KAN-4, then follow the next edge to KAN-6. The chain is now visible, not buried across separate tickets. |
| **08 · Explain the Evidence** | `02:00–02:17` | Open Risk and Evidence. Here, the assessment is not just a red label. You can inspect the rules that fired, the linked records behind them, and the missing context that still needs attention. |
| **09 · Recovery Recommendations** | `02:17–02:33` | Next, Recovery turns the analysis into four ranked actions: resolve the central blocker, assign ownership, recheck downstream work, and confirm the missing dependency context. The plan is read-only. ShipSignal does not change Jira issues. |
| **10 · Simulate Exposure** | `02:33–02:49` | Finally, run the five-day exposure simulation for KAN-5. The baseline shows two exposed items; the hypothetical shows two as well. KAN-4 is one hop away and KAN-6 is two. No release date is invented. |
| **11 · Conclusion** | `02:49–03:00` | ShipSignal turns scattered signals into a clearer path: detect, trace, simulate, recommend, and explain. See the risk before it becomes your release surprise. |
