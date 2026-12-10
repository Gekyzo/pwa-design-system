# pwa-design-system

The shared design system of the six offline PWAs. Plain CSS and ES modules; no build
step and no dependencies. It has no app and no deploy.

## Commands

```sh
npm test         # unit tests (node --test)
npm run serve    # http://localhost:8090
```

## Conventions

Read `.claude/conventions/` (loaded at session start): GIT, WRITING, CANONICAL,
WORKFLOW, AUTONOMY, ARCHITECTURE, RELEVANT-FILES.

## DESIGN.md and the UI rules

`DESIGN.md` describes this system in Google's DESIGN.md format, for people and agents. The CSS
(`@layer tokens`) is the source: a token change updates `DESIGN.md` in the same commit, and its
Known Gaps lists the [UI rules](../../../.claude/custom/reference/ui-rules.md) this system fails,
by ID. Behaviour rules: [`ux-rules.md`](../../../.claude/custom/reference/ux-rules.md).
