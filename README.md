# 🎃 Specenstein — The Spec Laboratory

**Drop a raw idea into the lab. Specenstein stitches it into a real specification.**

Specenstein is a spec-driven planning tool: paste one paragraph about the app you
want to build, and it generates a complete Kiro-style spec —

1. **Requirements** written in EARS notation (`WHEN … THE SYSTEM SHALL …`)
2. **A design summary** — components, data model, architecture overview
3. **An implementation task list** — phased, dependency-ordered, size-estimated,
   and checkable, with a jack-o'-lantern progress meter

Export the result as three Markdown files (`requirements.md`, `design.md`,
`tasks.md`) shaped exactly like a `.kiro/specs/<feature>/` folder, ready to drop
into your own Kiro workspace.

🔗 **Live app:** https://specenstein.pages.dev

## Why it exists

Most projects die as a vague idea in a notes app. Specenstein is the missing
first step: the same spec-driven workflow Kiro uses — steering docs, EARS
requirements, design, tasks — packaged as a friendly (slightly haunted) tool
that produces those artifacts for *any* idea in under 30 seconds.

And it practices what it preaches: **this repository was itself built spec-first.**
The [`.kiro/`](.kiro/) folder at the root contains the steering docs, the EARS
spec, and the task list that produced this app. The tool generates the same
artifacts it was built from.

## Kiroween 2026 — Costume Contest

The haunted-laboratory design is functional, not decorative:

| App concept | Treatment |
|---|---|
| Raw idea | A "specimen" in the input vat |
| The three artifacts | Three labeled specimen jars |
| Task progress | A jack-o'-lantern that fills with light as tasks are checked |
| Export | "Release the creature" — your spec leaves the lab as Markdown |

## Run it locally

No build step, no dependencies:

```bash
# any static server works
python3 -m http.server 8000
# then open http://localhost:8000
```

Or just open `index.html` in a browser.

## How it works

- **Deterministic, rule-based generation** — a capability table (auth, payments,
  search, messaging, upload, notifications, booking, dashboard) is matched
  against your idea; each detected capability contributes a signature EARS
  requirement, a design component, and implementation tasks. Baseline
  requirements (persistence, empty states, validation, accessibility) are
  always included. Same idea in → same spec out.
- **Persistence** — your plan and task checkmarks live in `localStorage`.
- **Privacy** — no servers, no accounts, no tracking. Everything runs in your browser.

## Project layout

```
index.html   styles.css   app.js        # the entire app (vanilla, zero deps)
.kiro/
├── steering/   # product.md · tech.md · structure.md · design-language.md
├── specs/spec-breakdown-tool/
│   ├── requirements.md   # EARS acceptance criteria for this app
│   ├── design.md         # generator architecture
│   └── tasks.md          # implementation checklist (kept honest by a Stop hook)
└── hooks/                # validate-spec-export.json · session-recap.json
```

## Built with

Kiro (spec-driven development: steering docs, specs, agent hooks) · Vanilla
HTML/CSS/JS · Cloudflare Pages

## License

MIT — see [LICENSE](LICENSE).
