# AGENTS.md

Context for AI agents / new contributors working on this repo.

## Read these first, in order

1. [`DESIGN_MIGRATION/README.md`](DESIGN_MIGRATION/README.md) — what the redesign
   is, current state, golden rules
2. [`DESIGN_MIGRATION/03-progress.md`](DESIGN_MIGRATION/03-progress.md) — what is
   done and what is literally next
3. [`DESIGN_MIGRATION/02-token-map.md`](DESIGN_MIGRATION/02-token-map.md) — the
   token vocabulary you must use
4. [`DESIGN_MIGRATION/01-decisions.md`](DESIGN_MIGRATION/01-decisions.md) — why
   the architecture looks the way it does

## Non-negotiables

- **Styling:** Tailwind CSS v4 utilities only. Tokens live in
  `app/styles/globals.css`. Design language = **shadcn/ui** (`neutral`, radius
  `0.625rem`). No raw hex in components.
- **Dark mode:** `[data-theme="dark"]` attribute on `<html>`. Never `.dark`.
- **CSS framework split:** Tailwind owns utilities; **UnoCSS owns icons only**
  (`uno.config.ts` must never re-import `presetUno`).
- **Legacy tokens:** `--unqops-elements-*` still exist as a bridge. Keep them
  until `03-progress.md` Phase 7.6.
- **Node:** ≥ 20 (Tailwind v4 requirement).

## Verify before claiming a change works

```bash
pnpm typecheck && pnpm build && pnpm dev
```

Then use the visual matrix in `DESIGN_MIGRATION/04-verify.md` §4. This repo has
**no visual regression tests** — a green build does not mean the design is right.

## Update the docs

Any change to the design system must update:

- `DESIGN_MIGRATION/03-progress.md` (flip the checkbox)
- `DESIGN_MIGRATION/05-changelog.md` (one entry per session)

That is what makes the work resumable after a context loss.
