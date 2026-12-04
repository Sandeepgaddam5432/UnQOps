# Verification & Troubleshooting

---

## 1. Prerequisites

| Requirement | Value | Why |
|---|---|---|
| Node.js | **≥ 20** | Tailwind v4 (`@tailwindcss/oxide`) needs it |
| pnpm | 9.x | `packageManager: pnpm@9.4.0` |
| Browser | not Chrome 129 | existing dev-server guard |

Cloudflare Pages: make sure the project's build environment uses **Node 20+**.

---

## 2. First run after the migration (do this before anything else)

```bash
cd UnQOps
rm -rf node_modules .cache      # stale lockfile resolution
pnpm install
pnpm dev                        # http://localhost:5173
```

Expected console output:

- No `Failed to resolve import "virtual:uno.css"`
- No `Unexpected token` / PostCSS errors
- No `Cannot find module '@tailwindcss/vite'`

Then hard-reload (`Ctrl/Cmd + Shift + R`) so old CSS is not cached.

### Production build

```bash
pnpm build          # remix vite:build → build/client
pnpm typecheck      # tsc
```

### Electron

```bash
pnpm electron:build:unpack
```

Both `vite.config.ts` **and** `vite-electron.config.ts` were modified — if the
web build works but Electron is unstyled, the second file is the culprit.

---

## 3. CSS sanity checks (fastest way to catch a broken token bridge)

```bash
# 1. Is Tailwind actually generating the bridge utilities?
pnpm build
grep -o "\-\-color-unqops-elements-bg-depth-1" build/client/assets/*.css | head

# 2. Is the dark variant compiled against the attribute (not prefers-color-scheme)?
grep -o 'data-theme=..dark..' build/client/assets/*.css | head

# 3. Is the old slate hex gone? (should be 0 hits)
grep -c "#0D1117" build/client/assets/*.css

# 4. Are icon classes emitted?
grep -o "i-ph:check" build/client/assets/*.css | head -1
```

---

## 4. Visual test matrix

Run each cell in **light and dark**. A cell passes when it looks like the
corresponding shadcn/ui demo page.

| # | Screen | Route | Look for |
|---|---|---|---|
| 1 | Landing / hero | `/` | Geist font, monochrome, `0.625rem` radii, subtle borders |
| 2 | Chat — empty state | `/` | starter template icons visible (24 brand masks) |
| 3 | Chat — conversation | `/chat/:id` | user bubble, assistant markdown, code block, `kdb` styling |
| 4 | Prompt box | `/` | `--prompt-background` blur, send button = `primary` |
| 5 | Sidebar + history | — | hover = `accent`, active row legible in dark |
| 6 | Workbench | `/chat/:id` | file tree, editor, terminal ANSI colours, preview address bar |
| 7 | Settings dialog | — | tabs, inputs, switches, scrollbars |
| 8 | Model selector / dropdowns | — | popover = `--popover`, focus ring = `--ring` |

Extra checks:

- [ ] Toggle theme → **no flash** of the wrong theme on reload
- [ ] Toggle theme → no element keeps the old background
- [ ] Terminal text readable on `--background` in both themes
- [ ] Scrollbars visible in both themes
- [ ] CodeMirror editor readable (its theme is still `vscodeDark/Light` — Phase 7.4)

---

## 5. Troubleshooting

### 5.1 App renders completely unstyled

1. `tailwindcss()` must be the **first** plugin in `vite.config.ts`.
2. `app/root.tsx` must import `./styles/globals.css?url` and put it **first** in
   `links`.
3. Check the browser Network tab: `globals-*.css` should be several hundred KB in
   dev. If it is 0 bytes, Tailwind content detection found nothing → confirm
   `@import 'tailwindcss'` is the first line of `globals.css`.

### 5.2 All icons are empty boxes

`import 'virtual:uno.css'` was removed from `app/root.tsx`.
This is the single most likely regression — re-add it (see ADR-002).

### 5.3 Everything is white/black but dark mode does nothing

- `@custom-variant dark` must be present in `globals.css`.
- The `[data-theme='dark']` block must appear **after** the `:root` block
  (equal specificity ⇒ source order decides).
- `document.documentElement.dataset.theme` should read `dark` in DevTools.

### 5.4 Old components look right but shadcn components look plain

The bridge works in one direction only. If a shadcn component uses
`bg-muted` and nothing happens, the `@theme inline` block is missing
`--color-muted`. Compare against `02-token-map.md` §3.

### 5.5 Classes like `bg-unqops-elements-bg-depth-1` silently do nothing

- The utility name is generated from `--color-unqops-elements-bg-depth-1`.
  CamelCase and dash positions matter: `background-depth-1` (not `bg-depth-1`).
- Both halves must exist:
  1. `variables.scss` → `--unqops-elements-bg-depth-1: …`
  2. `globals.css` → `--color-unqops-elements-background-depth-1: var(--unqops-elements-bg-depth-1)`

### 5.6 `@apply` errors during build

`@apply border-border` needs `--color-border` to exist. If you see
`Cannot apply unknown utility class`, the token was renamed or the `@theme inline`
block is broken.

### 5.7 SCSS compiler error on `color-mix` / `oklch`

Those are native CSS values — Sass passes them through. If Sass complains, the
value is inside a Sass function; keep raw CSS values in `.css`/plain declarations
rather than Sass colour functions (`darken()`, `lighten()`, `rgba($var, x)`).

### 5.8 Build works locally, Cloudflare Pages fails

`engines.node` is now `>=20`. Set the Pages project's `NODE_VERSION=20` env var.

### 5.9 Everything shifted a few pixels

Expected — `--radius` changed from the old `rounded-md` (6px) default to
`0.625rem` (10px) and the gray scale lost its blue tint. Verify against
<https://ui.shadcn.com>, not against the old screenshots.

---

## 6. Definition of done (whole migration)

- [ ] `pnpm build` + `pnpm typecheck` clean
- [ ] 8/8 screens in §4 pass in light **and** dark
- [ ] `grep -rn "theme('" app` → comments only
- [ ] `grep -rn "at-apply" app` → comments only
- [ ] hardcoded hex count `≈ 0`
- [ ] `purple-*` count `= 0`
- [ ] bridge block deleted, `variables.scss` reduced to ANSI + layout
- [ ] `unocss` removed from `package.json`
