---
inclusion: always
---

# Design Language — "Haunted Laboratory"

Specenstein competes in the Kiroween **Costume Contest** category: the spooky
design is not decoration, it is the information architecture.

## Metaphor mapping (design must enhance function)

| App concept | Haunted-lab treatment | Why it helps |
|---|---|---|
| The input idea | "Specimen" dropped into the lab vat | Signals: raw material goes here |
| Generating a spec | "Stitching" the three artifacts together | Matches the product name and the act of assembling parts |
| Requirements / Design / Tasks | Three labeled specimen jars | Three distinct artifacts, scannable at a glance |
| Task completion | A jack-o'-lantern that fills with light as tasks are checked | Progress is ambient and rewarding, visible from anywhere |
| Export | "Release the creature" — downloads the Markdown spec | The spec leaves the lab and lives in the user's own repo |

## Palette

- Background: deep lab black-violet `#12081f` → `#1b0f2e` gradient
- Pumpkin orange `#ff7a1a` — primary actions, the lantern meter
- Spectral green `#8dff6a` — success states, completed tasks
- Bone `#f3ead8` — body text
- Witch purple `#8b5cf6` — secondary accents, jar labels

## Rules

- Dashed "stitched seam" borders on panels — the Frankenstein stitch motif.
- Creepster only for the wordmark and panel titles; body text stays Inter for
  readability. Spookiness never trades away legibility.
- Reduced-motion: honor `prefers-reduced-motion` for the flicker/pulse animations.
