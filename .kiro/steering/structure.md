---
inclusion: always
---

# Structure — Specenstein

## Repository layout

```
/
├── index.html                  # App shell: header, input lab, output panels
├── styles.css                  # Haunted-laboratory theme (see design-language.md)
├── app.js                      # Generator engine + UI wiring + persistence
├── README.md
├── LICENSE                     # MIT
└── .kiro/
    ├── steering/               # product.md, tech.md, structure.md, design-language.md
    ├── specs/
    │   └── spec-breakdown-tool/
    │       ├── requirements.md # EARS acceptance criteria for this app itself
    │       ├── design.md       # Architecture of the generator engine
    │       └── tasks.md        # Implementation checklist (kept in sync with code)
    └── hooks/
        ├── validate-spec-export.json
        └── session-recap.json
```

## Conventions

- `.kiro` is **never** gitignored — it is a first-class part of the project.
- `tasks.md` checkboxes must reflect reality: a task is checked only when the
  behavior exists in `app.js` and was smoke-tested.
- Feature logic lives in pure functions (`analyzeIdea`, `buildRequirements`,
  `buildDesign`, `buildTasks`, `renderMarkdown`) so the generation pipeline can
  be reasoned about — and tested — independently of the DOM.
- DOM wiring is confined to the bottom section of `app.js`.
