---
name: spec
description: Write a dated design spec in docs/superpowers/specs/ before implementing a large, multi-file feature. Not for small fixes or bug fixes.
---

Write a design spec for a substantial feature. Topic: $ARGUMENTS

Only do this for large, multi-file work. Small fixes go straight to code.

## Before writing

- Read the existing specs in `docs/superpowers/specs/` and match their voice and structure. `2026-09-02-mileage-expenses-design.md` is the best model.
- Read the code the feature touches. A spec written without reading the code is worthless here — the good specs name real files, real columns, and real routes.
- Check `git log --oneline -20` for related work, and ask the user about anything ambiguous rather than inventing requirements.

## File

`docs/superpowers/specs/YYYY-MM-DD-<kebab-topic>-design.md`, using today's date.

## Structure

```markdown
# <Title: short, names the feature>

- **Date:** YYYY-MM-DD
- **Status:** Design — awaiting review
- **Branch target:** `main`

## Goal
What is broken or missing today, and what this changes. Concrete, grounded in the
current code ("Today a user picks X and types Y — the value exists only in their head").

## Scope
**In scope** — bulleted, each item a thing that gets built, naming the file/column/route.
**Out of scope** — explicitly excluded, so the implementer doesn't drift.

## Design
The actual decisions: schema changes, new modules, route changes, UI flow.

## Open questions
Anything unresolved. Leave this section in until it's empty.
```

## Keep in mind while writing

- **Optional-integration ethos.** Any Google/Gemini-powered feature must degrade to a working manual mode when the API key is unset — that is a hard convention in this app.
- **Schema changes** are `ensureColumn()` calls in `src/lib/db.js`, not migration files. Say so in the spec if columns are involved.
- **Secrets stay server-side.** New external API calls go through `src/lib/maps.js`-style proxies under `/api`, never from the browser.
- Prefer extending the existing receipt/report pipeline over adding a parallel one.

Set **Status:** to `Design — awaiting review`. Don't start implementing until the user approves the spec.
