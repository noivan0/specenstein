# Design — Spec Breakdown Tool

## Overview

Specenstein is a single-page, zero-dependency web app. A deterministic,
rule-based generator pipeline transforms free-text ideas into a three-part
specification. There is no server and no AI API: the same input always yields
the same spec, which keeps the demo reproducible and the app free to run
anywhere static files are served.

## Architecture

```
 ┌────────────┐   idea text   ┌──────────────┐  analysis   ┌────────────────┐
 │  Input Lab │ ────────────▶ │  analyzeIdea │ ──────────▶ │ buildRequirements│
 │ (index.html│               │  (keywords,  │             │ buildDesign      │
 │  + app.js) │               │   entities,  │             │ buildTasks       │
 └────────────┘               │   title)     │             └───────┬────────┘
                              └──────────────┘                     │ plan object
 ┌────────────┐   localStorage┌──────────────┐                     ▼
 │ Persistence│ ◀───────────▶ │  Plan store  │            ┌────────────────┐
 └────────────┘               └──────────────┘            │ Render panels  │
                                                          │ Export .md ×3  │
                                                          └────────────────┘
```

## Components

| Component | Responsibility |
|---|---|
| `analyzeIdea(text)` | Tokenizes the idea, matches capability keywords against the capability table, extracts candidate entities (capitalized phrases, quoted terms, frequent nouns), derives a fallback title. Pure function. |
| `buildRequirements(analysis)` | Emits EARS requirements: capability-specific first, then the four baseline groups. Pure function. |
| `buildDesign(analysis)` | Emits component list, data-model entities, and a stack-neutral architecture paragraph. Pure function. |
| `buildTasks(analysis)` | Emits phased tasks (Foundation → Core Features → Hardening → Launch) with sizes; capability tasks slot into Core Features in dependency order. Pure function. |
| Plan store | Serializes the plan (spec + task check states) to `localStorage` key `specenstein.plan.v1`; restores on load. |
| Renderer | Paints the three "specimen jar" panels, the lantern progress meter, and wires checkbox/export events. Only section of `app.js` that touches the DOM. |

## Capability table (extract)

| Keyword(s) | Capability | Signature requirement theme |
|---|---|---|
| login, sign in, account, auth | Authentication | Credential verification + session persistence |
| payment, checkout, billing, subscription | Payments | Confirmed-charge flow + receipt records |
| search, filter, find | Search | Ranked results within 1s of query submit |
| chat, message, dm | Messaging | Ordered, timestamped message delivery |
| upload, photo, file, image | File upload | Type/size validation before storage |
| notification, remind, alert, email | Notifications | Opt-in channels + quiet failure |
| booking, reservation, schedule, appointment | Booking | Conflict detection on overlapping slots |
| dashboard, admin, analytics, chart | Dashboard | Aggregated metrics refreshed on load |

## Data model

```js
Plan {
  title: string,
  idea: string,
  createdAt: ISO string,
  requirements: [{ id, pattern, text }],
  design: { components: [string], entities: [string], overview: string },
  tasks: [{ id, phase, text, size: 'S'|'M'|'L', done: boolean }]
}
```

## Error handling

- Idea < 10 chars → inline warning, no generation (Requirement 1.2).
- localStorage unavailable (private mode) → app still generates; persistence
  silently degrades and a footnote notes the plan won't survive reload.
- Export uses `Blob` + object URL; if downloads are blocked, the Markdown is
  also copied to the clipboard as a fallback.

## Testing approach

- Property-style checks on the generator: for arbitrary idea strings,
  (a) every requirement matches an EARS regex, (b) tasks are ≥ 10 and phases
  are non-decreasing in order, (c) identical input → identical output.
  These invariants are asserted by the smoke checklist in tasks.md and were
  the properties the generator templates were tuned against.
