---
inclusion: always
---

# Product — Specenstein

## What it is

Specenstein is a spec-driven planning tool that stitches a raw product idea into a
complete, Kiro-style specification: EARS-format requirements, an architecture
design summary, and a dependency-ordered implementation task list. It exists to
show — in the product itself — how spec-driven development works: the same three
artifacts this repository keeps under `.kiro/specs/` are what the app generates
for any idea a user types in.

## Target users

- Hackathon builders and indie developers who jump straight into code and lose
  track of scope.
- Students learning structured requirements writing (EARS notation).
- Anyone who wants a shareable Markdown spec before writing the first line of code.

## Core value

1. **Idea in, spec out.** One textarea, one click: requirements, design, tasks.
2. **Exportable.** The generated plan downloads as Markdown files laid out exactly
   like a `.kiro/specs/<feature>/` folder (requirements.md / design.md / tasks.md),
   ready to drop into a real Kiro workspace.
3. **Trackable.** Generated tasks are checkable; progress persists in localStorage.

## Non-goals

- No accounts, no backend, no telemetry. Everything runs in the browser.
- No AI API calls. Generation is deterministic and rule-based so the demo works
  offline and the behavior is reproducible for judges.

## Success criteria

- A first-time visitor can go from landing to a full generated spec in under 30 seconds.
- Every generated requirement is valid EARS syntax.
- The exported Markdown, pasted into a `.kiro/specs/` folder, reads as a coherent spec.
