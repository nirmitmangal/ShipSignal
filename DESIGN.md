# ShipSignal Design System (Authoritative — Stage 0)

ShipSignal uses an Atlassian-inspired light engineering workbench aesthetic built around **THE EVIDENCE RAIL** as its signature product primitive.

> **Token Attribution Note:** Our palette uses Atlassian's published neutral and blue light-mode design foundations as a starting reference, with locally tuned contrast-verified hex values documented explicitly below rather than claiming every hex is an official Atlassian Design System token.

---

## 1. Color Palette (Hex)

| Role | CSS Variable | Hex | Usage |
| :--- | :--- | :--- | :--- |
| Canvas ground | `--ss-bg-canvas` | `#F7F8F9` | Outer workbench & graph ground |
| Surface | `--ss-bg-surface` | `#FFFFFF` | Cards, rails, graph nodes |
| Subtle surface | `--ss-bg-subtle` | `#F1F2F4` | Rail headers, inactive pills |
| Hairline border | `--ss-border-default` | `#DFE1E6` | Primary 1px dividers & borders |
| Strong border | `--ss-border-strong` | `#B3B9C4` | Hover borders |
| Primary ink | `--ss-ink-primary` | `#172B4D` | Headings, issue summaries |
| Secondary ink | `--ss-ink-secondary` | `#44546F` | Body metadata, excerpts |
| Muted ink | `--ss-ink-muted` | `#626F86` | Timestamps, kbd hints |
| **Primary Accent** | `--ss-accent` | `#0C66E4` | Active focus, selected node, CTA |
| Accent hover | `--ss-accent-hover` | `#0055CC` | Hover state & subtle-pill ink |
| Accent subtle | `--ss-accent-subtle` | `#E9F2FF` | Selected row/badge surface |
| **Blocked** | `--ss-status-blocked` | `#C9372C` | `BLOCKED_BY` edges & badges |
| Blocked bg | `--ss-status-blocked-bg` | `#FFECEB` | Blocked badge surface |
| **Caution** | `--ss-status-caution` | `#9E3E00` | Uncertainty / partial scope |
| Caution bg | `--ss-status-caution-bg` | `#FFF7D6` | Caution callout surface |
| **Ready** | `--ss-status-ready` | `#166B48` | Verified evidence / ready state |
| Ready bg | `--ss-status-ready-bg` | `#DCFFF1` | Ready badge surface |

Banned: purple/blue/indigo gradients, neon glows, excessive glassmorphism, emoji icons, and uniform `rounded-2xl` cards.

---

## 2. Calculated WCAG Contrast Ratios

| Foreground | Background | Calculated Ratio | WCAG Level |
| :--- | :--- | :--- | :--- |
| `#172B4D` | `#FFFFFF` | **14.10:1** | AAA |
| `#44546F` | `#FFFFFF` | **7.65:1** | AAA |
| `#626F86` | `#FFFFFF` | **5.08:1** | AA |
| `#172B4D` | `#F7F8F9` | **13.26:1** | AAA |
| `#44546F` | `#F7F8F9` | **7.20:1** | AAA |
| `#0C66E4` | `#FFFFFF` | **5.20:1** | AA |
| `#FFFFFF` | `#0C66E4` | **5.20:1** | AA |
| `#0055CC` | `#E9F2FF` | **5.87:1** | AA |
| `#C9372C` | `#FFECEB` | **4.54:1** | AA |
| `#9E3E00` | `#FFF7D6` | **6.21:1** | AA |
| `#166B48` | `#DCFFF1` | **6.07:1** | AA |

---

## 3. Typography & Fallback Stack

- **Primary UI Sans:** `'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif` (locally bundled via `@fontsource/plus-jakarta-sans` for Forge CSP).
- **Technical Monospace:** `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace` (locally bundled via `@fontsource/jetbrains-mono`; `font-variant-numeric: tabular-nums` for issue keys, ARIs, SHAs, and evidence IDs).

---

## 4. Type Scale (Projector-Readable)

- **Page / Workstream Heading:** `18px` (`1.125rem`), weight `700`, tracking `-0.015em`
- **Section Heading:** `14px` (`0.875rem`), weight `600`
- **Body / Finding Copy:** `14px` (`0.875rem`), line-height `1.5`
- **Node Title:** `13px` (`0.8125rem`), weight `600`
- **Metadata / Mono Pill:** `12px` (`0.75rem`), weight `500–600`
- **Rail Section Label:** `11px` (`0.6875rem`), uppercase, tracking `0.06em`, weight `700`

---

## 5. Four-Pixel Spacing Grid

All layout spacing, padding, and gaps strictly use multiples of `4px`: `4px`, `8px`, `12px`, `16px`, `20px`, `24px`, `32px`.

---

## 6. Radii System (Role-Varied)

- **Badges & inline citation pills:** `4px` (`rounded`)
- **Buttons, inputs, and canvas nodes:** `6px` (`rounded-md`)
- **Panels, dialogs, and evidence containers:** `8px` (`rounded-lg`) — never uniform `rounded-2xl`.

---

## 7. Borders & Elevation

- Primary structural separation uses `1px solid #DFE1E6` hairlines and tonal contrast (`#F7F8F9` canvas vs `#FFFFFF` surfaces).
- Shadow elevation (`0 2px 6px rgba(9, 30, 66, 0.08)`) is reserved solely for floating controls, popovers, and the `cmdk` command palette.

---

## 8. Iconography Rules

- Use `lucide-react` SVG icons exclusively (`14px`–`18px`, `1.75px` stroke).
- Zero emoji icons anywhere in UI chrome, badges, or headings.
- Status is never communicated by color alone; every status pill pairs color with an icon and text label.

---

## 9. Motion Timing & Easing

- Standard transitions: `150ms`–`220ms` using `cubic-bezier(0.2, 0, 0, 1)` (`--ss-ease`).
- No decorative bounce or continuous idle motion.

---

## 10. Reduced-Motion Behavior

- Root app wraps in `<MotionConfig reducedMotion="user">` (`motion/react`).
- `globals.css` enforces `@media (prefers-reduced-motion: reduce)` collapsing transition/animation durations to `0.01ms`.

---

## 11. Loading States

- Structural skeleton placeholders matching the exact geometry of the Work Rail (`272px`), Canvas nodes, and Evidence Rail (`340–356px`).

---

## 12. Error States

- Inline `role="alert"` recovery panels showing stable `ApiError.code`, safe user-facing explanation, retry trigger, and one-click switch between `mock`, `replay`, and `live`. Never leak stack traces or request secrets.

---

## 13. Empty States

- Explicit domain explanations (e.g., *"Zero BLOCKED_BY relationships returned"*, *"Zero linked external pull requests found"*) instead of hiding sections or guessing.

---

## 14. Responsive Behavior

- Primary inspection viewports: `1440×900` and `1920×1080` inside Jira `globalPage` (`layout: native`).
- Below `1120px`, side rails collapse cleanly behind toggles/tabs without horizontal page overflow.

---

## 15. Component Inventory

- `TopContextBar` (brand mark, `cmdk` switcher, runtime `mock | live | replay` selector, scope health popover, Evidence Rail toggle)
- `WorkRail` (assigned Jira issue queue & filters)
- `RelationshipCanvas` (`@xyflow/react` dependency & artifact graph)
- `EvidenceRail` (signature evidence citation stack)
- `HandoffBriefPanel` (structured findings + next action + exports)
- `StatusPill` (accessible semantic status badge)

---

## 16. Signature Element: The Evidence Rail

The **Evidence Rail** is a permanent functional primitive anchored to the right of the workbench:
1. Every factual finding in a `HandoffBrief` and every edge in `WorkItemContext` links directly to one or more `EvidenceReference` cards.
2. Selecting a node or edge highlights its backing `EvidenceReference` card(s) with source type, source ID/ARI, relationship type, capture timestamp, and direct source URL.
3. Missing or unverified claims are explicitly surfaced in an uncertainty section rather than omitted silently.

---

## 17. Relationship Canvas Visual Language

- **Selected Target:** Center node (`4px` left border `#0C66E4`).
- **Parent Work Item:** Positioned above Target (`PARENT` edge in `#44546F`).
- **`BLOCKED_BY` Dependencies:** Positioned left of Target (`#C9372C` directional edge).
- **Development Artifacts:** Positioned right of Target (`#0C66E4` edge for PRs/commits/repos).
- **Recent Context:** Shown only in a separate non-relational list unless an explicit Graph edge links it.

---

## 18. Microcopy Voice

- **Direct, factual, engineering-native, zero hype.**
- Prefer *"No linked pull requests returned for read:graph:pull-request:external"* over *"Everything looks great!"*.
- Label synthetic records explicitly as synthetic in Stage 0–1.
