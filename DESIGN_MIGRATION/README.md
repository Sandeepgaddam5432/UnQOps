# UnQOps — Design System Migration (UnoCSS → Tailwind v4 + shadcn/ui)

> **Read this file first.** It is the single entry point for the frontend redesign.
> Everything here is written so that a human **or an AI agent with zero prior
> context** can resume the work exactly where it stopped.

**Goal:** make the UnQOps frontend visually **100% identical to shadcn/ui**
(`base-nova` style, `neutral` base colour, `--radius: 0.625rem`), while keeping
every existing feature working.

**Reference:** <https://ui.shadcn.com/docs/theming>

---

## 1. Status snapshot

| # | Phase | State |
|---|---|---|
| 0 | Branch + baseline | ⬜ not done (local-only step) |
| 1 | Build switch: UnoCSS → Tailwind v4 | ✅ **done** |
| 2 | Token bridge (`unqops-elements-*`) | ✅ **done** |
| 3 | SCSS directive fixes (`theme()`, `--at-apply`) | ✅ **done** |
| 4 | Dark-mode variant bridge | ✅ **done** |
| 5 | Icons (`i-unqops:*`) | ✅ **done** (CSS-mask reimplementation) |
| 6 | 39 UI primitives → shadcn source | 🔶 **next up** — see `03-progress.md` |
| 7 | Layout shells + hardcoded colours + editor theme | ⬜ not started |
| 8 | Icons → `lucide-react` (optional) | ⬜ not started |

Detailed state, file-by-file: **[`03-progress.md`](03-progress.md)**

---

## 2. Resume in 60 seconds

```bash
cd UnQOps
git status                      # what was changed
pnpm install                    # Node 20+ required
pnpm dev                        # http://localhost:5173
```

Then open the app and walk the matrix in **[`04-verify.md`](04-verify.md)**.
If it builds and the 8 screens pass, pick the first unchecked item in
`03-progress.md` and continue.

---

## 3. Golden rules (breaking these breaks the app)

1. **Never delete `app/styles/variables.scss` or the “LEGACY BRIDGE” block in
   `app/styles/globals.css`** until Phase 7 is complete. ~113 components depend
   on those token names and will silently lose styling.
2. **Never re-add `presetUno()` to `uno.config.ts`.** UnoCSS is an *icon
   generator only* now. Adding utilities back creates a second CSS layer that
   fights Tailwind.
3. **Dark mode is an attribute, not a class.** Use
   `[data-theme="dark"]` (see `@custom-variant dark` in `globals.css`).
   Do **not** introduce `.dark` or `darkMode: 'class'`.
4. **Never hardcode a hex value in a component.** Add a token to `globals.css`
   instead. (`02-token-map.md` §6 explains how.)
5. **Tailwind classes only from the bridged vocabulary.** `bg-background`,
   `text-foreground`, `border-border`, `bg-muted`, … — not `bg-gray-100`.
6. `.tsx` file count is irrelevant. Styling lives in **tokens**, not files.

---

## 4. Architecture after the migration

```
                        app/styles/globals.css            ← Tailwind v4 entry
                        ├── @import 'tailwindcss'
                        ├── @import 'tw-animate-css'
                        ├── @custom-variant dark  →  [data-theme="dark"]
                        ├── @theme            static palette (gray / fonts)
                        ├── :root / [data-theme='dark']
                        │      semantic tokens  --background --primary …
                        ├── @theme inline
                        │      ├── --color-*           shadcn utilities
                        │      └── --color-unqops-*    LEGACY BRIDGE
                        └── @layer base + @utility

     app/styles/variables.scss                           ← compat layer
        --unqops-elements-*  =  var(--shadcn-token)
        + ANSI palette + layout constants

     app/styles/index.scss                               ← legacy layer
        @use variables · brand-icons · terminal · code · editor · toast

     uno.config.ts                                       ← icons ONLY
        presetIcons → i-ph: / i-unqops: / i-si: / i-svg-spinners:
        imported once via `virtual:uno.css` in app/root.tsx
```

Direction of dependency: **component → `--color-*` → `--unqops-*` → shadcn token**.
Never the other way round.

---

## 5. Folder map

| File | Purpose |
|---|---|
| [`01-decisions.md`](01-decisions.md) | Why each choice was made (ADRs). Read before changing architecture. |
| [`02-token-map.md`](02-token-map.md) | Old → new token table, palette values, class cheat-sheet. |
| [`03-progress.md`](03-progress.md) | Phase tracker, exact file checklists, known temporary debt. |
| [`04-verify.md`](04-verify.md) | Commands, visual test matrix, troubleshooting. |
| [`05-changelog.md`](05-changelog.md) | Chronological log of what was actually edited, per session. |

---

## 6. What changed in one paragraph

UnoCSS used to own both utilities *and* icons through `uno.config.ts`. Tailwind
CSS v4 + its Vite plugin now own all utilities and design tokens
(`app/styles/globals.css`), because shadcn/ui v4 components are written against
Tailwind v4 (`@theme inline`, `oklch`, `has-*`/`in-*` variants) and cannot be
reproduced faithfully in UnoCSS 0.61. UnoCSS was kept **only** as an icon
generator, because the codebase uses **551 icon classes** (`i-ph:`, `i-unqops:`,
`i-si:`, `i-svg-spinners:`) that have no Tailwind equivalent. The 60 legacy
`unqops-elements-*` tokens were re-pointed at shadcn semantic tokens, which is
what lets the redesign land without touching ~113 component files.
