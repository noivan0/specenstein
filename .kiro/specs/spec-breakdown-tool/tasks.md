# Tasks — Spec Breakdown Tool

Implementation plan for the Specenstein spec-breakdown feature. Each task cites
the requirement it satisfies (see requirements.md). A box is checked only when
the behavior exists in the code and passed the smoke check.

## 1. Lab shell and theme

- [x] 1.1 Build `index.html` skeleton: header wordmark, input lab, three specimen-jar panels, lantern progress meter, footer _(Req 7)_
- [x] 1.2 Implement the haunted-laboratory theme in `styles.css` per steering/design-language.md: palette, stitched seams, jar panels _(Req 7.1, 7.2)_
- [x] 1.3 Add responsive stacking under 720px and `prefers-reduced-motion` handling _(Req 7.2, 7.3)_

## 2. Generator engine (pure functions)

- [x] 2.1 Implement `analyzeIdea`: tokenize, capability keyword matching, entity extraction, fallback title _(Req 1.4, 2.3)_
- [x] 2.2 Implement `buildRequirements`: capability-specific EARS items + baseline groups (core workflow, persistence, empty/error states, accessibility) _(Req 2.1–2.4)_
- [x] 2.3 Implement `buildDesign`: components, entities, stack-neutral overview paragraph _(Req 3.1–3.3)_
- [x] 2.4 Implement `buildTasks`: four phases, dependency-safe order, S/M/L sizes _(Req 4.1–4.3)_

## 3. Interaction and persistence

- [x] 3.1 Wire the "Stitch my spec" submit flow with the <10-character inline warning _(Req 1.1, 1.2)_
- [x] 3.2 Add the three preset specimens that fill the textarea on click _(Req 1.3)_
- [x] 3.3 Implement task checkboxes driving the lantern progress meter and the all-done "creature complete" state _(Req 4.4, 4.5)_
- [x] 3.4 Implement the plan store: save on generate/toggle, restore on load, clear-with-confirm _(Req 5.1–5.3)_

## 4. Export

- [x] 4.1 Render the plan as three Markdown documents (requirements/design/tasks) with title + date headers _(Req 6.2, 6.3)_
- [x] 4.2 Download the three files via Blob URLs; copy combined Markdown to clipboard as fallback _(Req 6.1)_

## 5. Verification (smoke checklist)

- [x] 5.1 Property check: every generated requirement matches an EARS pattern for all 3 presets + 5 free-text ideas
- [x] 5.2 Property check: determinism — same idea twice produces byte-identical spec output
- [x] 5.3 Property check: task phases never go backwards; task count ≥ 10 for every preset
- [x] 5.4 Keyboard-only pass: generate, check tasks, export without a mouse
- [x] 5.5 Mobile pass at 360px width: panels stack, lantern meter remains visible
