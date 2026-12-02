---
inclusion: always
---

# Tech — Specenstein

## Stack

- **Vanilla HTML/CSS/JS only.** No framework, no bundler, no build step. The three
  files `index.html`, `styles.css`, `app.js` are the entire application.
- **Hosting:** Cloudflare Pages (static, direct upload). Any static host works.
- **Persistence:** `localStorage` under the key `specenstein.plan.v1`.
- **Fonts:** Google Fonts (Creepster for display headings, Inter for body) with
  system-font fallbacks so the app still works fully offline.

## Hard constraints

- No network calls at runtime other than the optional font stylesheet.
- No API keys anywhere in the codebase. Nothing to leak, nothing to configure.
- All generation logic is deterministic: same input idea → same spec output.
  Randomness is forbidden in `app.js` (no `Math.random` in generation paths).

## Quality bar

- Keyboard accessible: every control reachable and operable without a mouse,
  visible focus states.
- Responsive from 360px to desktop; the three output panels stack on mobile.
- Every requirement the generator emits must match the EARS patterns declared in
  the feature spec (see `.kiro/specs/spec-breakdown-tool/requirements.md`).

## Verification

- Manual smoke checklist in the spec's tasks.md (section "Verification").
- A `PostFileSave` hook (`.kiro/hooks/validate-spec-export.json`) lints exported
  Markdown for the three required section headers.
