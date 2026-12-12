# ShipSignal Design Specification (Authoritative — Stage 0)

> **Status:** Authoritative baseline from Stage 1 onward. All UI components, tokens, spacing, typography, and interaction patterns must conform to this document.

## 1. Visual Identity & Aesthetic Thesis

**ShipSignal** is an **Engineering Truth Workbench** built to feel native inside Jira Cloud while elevating technical clarity for sprint handoffs, incident/blocker triage, and projector demos.

- **Aesthetic Direction:** High-precision Atlassian-inspired Light Surface (`#FFFFFF` canvas cards on `#F7F8F9` workbench ground, `#172B4D` deep slate ink, crisp `1px` `#DFE1E6` hairlines) — engineered for maximum projector readability and WCAG AA contrast.
- **Strictly Banned Patterns:**
  - Zero purple, blue-violet, or indigo gradients.
  - Zero neon glows, drop-shadow halos, or cyberpunk styling.
  - Zero excessive glassmorphism / frosted blur panels.
  - Zero generic Inter / default Tailwind template styling.
  - Zero emoji icons anywhere in UI copy or badges (Lucide SVG icons only).
  - Zero uniform `rounded-2xl` card grids, fake KPI counters, decorative sparklines, or lorem ipsum.

---

## 2. Design Tokens (`src/ui/styles/tokens.css`)

### 2.1 Color Palette (One Primary Accent + Semantic Status)

| Token | Value | Role |
| :--- | :--- | :--- |
| `--ss-bg-canvas` | `#F7F8F9` | Outer workbench background & graph canvas ground |
| `--ss-bg-surface` | `#FFFFFF` | Primary panels, nodes, evidence cards, brief sheet |
| `--ss-bg-subtle` | `#F1F2F4` | Rail headers, inactive filter pills, code metadata bars |
| `--ss-bg-elevated` | `#FFFFFF` | Modals, `cmdk` command palette, popovers |
| `--ss-border-default` | `#DFE1E6` | Primary 1px structural dividers and node borders |
| `--ss-border-strong` | `#B3B9C4` | Hover borders, active splitter handles |
| `--ss-ink-primary` | `#172B4D` | Primary headings, issue summaries, brief claims (contrast ≥ 12:1 on `#FFFFFF`) |
| `--ss-ink-secondary` | `#44546F` | Metadata labels, excerpts, edge captions (contrast ≥ 7:1 on `#FFFFFF`) |
| `--ss-ink-muted` | `#626F86` | Timestamps, keyboard hints, secondary counters (contrast ≥ 4.8:1 on `#FFFFFF`) |
| **Primary Accent** | | |
| `--ss-accent` | `#0C66E4` | **Single primary accent** — active selection, primary CTA, focus ring, selected node border |
| `--ss-accent-hover` | `#0055CC` | Hover state for primary CTA |
| `--ss-accent-subtle` | `#E9F2FF` | Active pill fill, selected row tint, citation badge fill |
| `--ss-accent-ink` | `#0055CC` | Text inside `--ss-accent-subtle` pills |
| **Semantic Status Colors** | | |
| `--ss-status-blocked` | `#C9372C` | `BLOCKED_BY` edges, critical blocker badges, failing checks |
| `--ss-status-blocked-bg` | `#FFECEB` | Blocker chip surface |
| `--ss-status-caution` | `#B65C02` | Changes requested, stale review, partial scope warning |
| `--ss-status-caution-bg` | `#FFF7D6` | Caution chip surface |
| `--ss-status-ready` | `#1F845A` | Merged PRs, healthy deployment, verified evidence |
| `--ss-status-ready-bg` | `#DCFFF1` | Ready chip surface |
| `--ss-status-info` | `#0C66E4` | In-progress Jira work, active implementation |
| `--ss-status-info-bg` | `#E9F2FF` | Info chip surface |

### 2.2 Typography (Projector-Readable)

- **Display / UI Sans:** `'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif` (distinctive geometric-humanist clarity at 13px–24px).
- **Technical Monospace:** `'JetBrains Mono', ui-monospace, SFMono-Regular, monospace` (for Jira keys `PAY-412`, Evidence IDs `[EV-04]`, commit SHAs, ARIs, PR numbers `#1842`).
- **Minimum readable scale:**
  - Page/Workstream title: `18px` (`1.125rem`), `font-weight: 700`, `-0.015em`
  - Section headings: `14px` (`0.875rem`), `font-weight: 600`
  - Body / Brief claim copy: `14px` (`0.875rem`), `line-height: 1.5` (projector-readable)
  - Node title: `13px` (`0.8125rem`), `font-weight: 600`
  - Technical badges / Evidence IDs: `12px` (`0.75rem`), `JetBrains Mono`, `font-variant-numeric: tabular-nums`
  - Minimum text size anywhere: `11px` (`0.6875rem`) uppercase tracking headers only; never body text below `12px`.

### 2.3 Spacing, Radii & Elevation

- **4px Base Grid:** All spacing uses multiples of `4px` (`4, 8, 12, 16, 20, 24, 32`).
- **Crisp Corner Radii:**
  - Badges / citation pills: `4px` (`rounded`)
  - Buttons / inputs / nodes: `6px` (`rounded-md`)
  - Panels / Evidence cards / Dialogs: `8px` (`rounded-lg`) — **never** `rounded-2xl` bubbles.
- **Flat Structural Elevation:** Rely on `1px solid var(--ss-border-default)` and tonal ground shifts (`#F7F8F9` vs `#FFFFFF`); reserve subtle elevation (`0 2px 6px rgba(9, 30, 66, 0.08)`) exclusively for floating canvas controls, popovers, and `cmdk` modal.

---

## 3. Spatial Layout & Viewport Targets

Designed primarily for **1440×900** and **1920×1080** inside Jira Global Page (`layout: native`), with clean collapse at smaller widths (`< 1120px` turns rails into switchable tabs/drawers without horizontal overflow).

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ Top Context & Mode Bar (52px)                                                │
│ [ShipSignal] [Work Item Switcher ⌘K] │ [mock|live|replay] [Scope Health] [↻] │
├──────────────────┬───────────────────────────────────┬───────────────────────┤
│ Assigned Queue   │ Primary Workspace                 │ Signature             │
│ Rail (272px)     │ [Canvas | Handoff Brief | Rovo]   │ Evidence Rail (356px) │
│                  │                                   │                       │
│ • Assigned items │  @xyflow/react Dependency Map     │ • Selected Claim/Node │
│ • Blocker badge  │  (Parent -> Target <- Blockers    │ • Verified [EV-xx]    │
│ • Parent key     │   -> PRs / Commits / Deploys /    │   Source Cards        │
│ • Quick filter   │   Confluence Specs)               │ • ARI + Scope Tag     │
│                  │                                   │ • Verbatim Excerpt    │
│                  │  OR Evidence-Backed Handoff Brief │ • Direct Source Link  │
└──────────────────┴───────────────────────────────────┴───────────────────────┘
```

### 3.1 Signature Feature: The Evidence Rail

The **Signature Evidence Rail** is always anchored on the right (toggleable via `E` or header button):
1. **Bi-Directional Traceability:**
   - Clicking a node on the `@xyflow/react` canvas filters/highlights its backing `EvidenceRef` cards in the Evidence Rail.
   - Clicking an inline `[EV-03]` citation pill inside the Handoff Brief activates `[EV-03]` in the Evidence Rail **and** pans/highlights the linked node on the canvas.
2. **Evidence Card Anatomy:**
   - Monospace `[EV-xx]` badge + verified shield icon (`lucide-react` `ShieldCheck` / `AlertTriangle`).
   - Source origin tag (`Teamwork Graph`, `Jira Read API`, `Replay Fixture`, `Mock Fixture`).
   - Required scope pill (e.g., `read:graph:pull-request:external`) with grant status.
   - Verbatim snippet/excerpt (no paraphrased fiction) + timestamp + external link icon.
3. **Zero-Hallucination Footer:** Shows exact verified claim count vs. blocked/unverified claim count (`0 ungrounded claims`).

---

## 4. Interaction, Motion & Accessibility

- **Motion Timing:** `150ms–220ms` with `cubic-bezier(0.2, 0, 0, 1)` via `motion` (`MotionConfig reducedMotion="user"` wrapping the root app). Zero spring bounce or decorative idle animations.
- **Keyboard Shortcuts (ignored when typing in inputs):**
  - `⌘K` / `Ctrl+K` or `/`: Open Work Item & Evidence Command Palette (`cmdk`).
  - `1`: Focus Dependency Canvas view.
  - `2`: Focus Handoff Brief view.
  - `3`: Focus Rovo & MCP Inspector view.
  - `E`: Toggle Signature Evidence Rail.
  - `F`: Fit graph to viewport.
  - `Esc`: Clear active node/evidence filter or close palette.
- **Required States:**
  - **Loading:** Structural skeleton placeholders matching rail/canvas/card geometry (no blank white screen or generic spinner).
  - **Empty:** Clear domain-specific message when an assigned item has zero blockers or zero linked PRs (explicitly stating *"No linked pull requests returned by Teamwork Graph for scope `read:graph:pull-request:external`"* instead of hiding the section).
  - **Error / Degraded:** Inline Radix/custom callout explaining Forge bridge absence or ungranted Teamwork Graph scopes with one-click switch to `replay` or `mock`.
- **WCAG 2.2 AA:** All interactive controls have visible `2px solid #0C66E4` `:focus-visible` outlines, semantic landmarks (`header`, `nav`, `main`, `aside`), `aria-label` on icon buttons, and status never conveyed by color alone (paired with text label + Lucide icon).
