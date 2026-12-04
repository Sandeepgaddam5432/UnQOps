# Progress Tracker

> **State of truth.** Update this file at the end of every working session.
> Format: flip the checkbox, add one line to `05-changelog.md`.
>
> ⚠️ **Verification status of Phases 1–5:** the code was written in an
> environment **without `node_modules`**, so `pnpm dev` / `pnpm build` could not
> be executed there. Phases 1–5 are *implemented but not yet locally verified*.
> Running `04-verify.md` §2 is the first task of the next session.

---

## Phase overview

| Phase | Description | Files | State |
|---|---|---|---|
| 0 | Branch + baseline screenshots | 0 | ⬜ not done |
| 1 | UnoCSS → Tailwind v4 build switch | 6 | ✅ implemented, ⚠️ unverified |
| 2 | Token bridge | 2 | ✅ implemented, ⚠️ unverified |
| 3 | SCSS directive fixes | 3 | ✅ implemented, ⚠️ unverified |
| 4 | Dark-mode variant bridge | 1 | ✅ implemented, ⚠️ unverified |
| 5 | Icon collection reimplementation | 2 | ✅ implemented, ⚠️ unverified |
| 6 | UI primitives → shadcn source | 39 | 🔶 **next** |
| 7 | Layout shells, hardcoded colours, editor theme | ~25 | ⬜ |
| 8 | Icons → `lucide-react` (optional) | ~40 | ⬜ |

---

## Phase 0 — Branch + baseline ⬜

- [ ] `git checkout -b feat/shadcn-redesign`
- [ ] Capture screenshots: landing (light/dark), chat, workbench, settings, models
- [ ] Store them in `DESIGN_MIGRATION/baseline/` so “before vs after” is provable
- [ ] `pnpm install && pnpm dev` → confirm the **pre-migration** app runs

---

## Phase 1 — Build switch ✅

| File | Change |
|---|---|
| `package.json` | `+tailwindcss@^4.3.5` `+@tailwindcss/vite@^4.3.5` `+tw-animate-css@^1.4.0` `+@radix-ui/react-slot@^1.1.2` `+@iconify-json/simple-icons` `−@unocss/reset` · `engines.node → >=20` |
| `vite.config.ts` | `+import tailwindcss` (first plugin) · UnoCSS kept **icons-only** |
| `vite-electron.config.ts` | same |
| `app/root.tsx` | `−@unocss/reset` `−Inter-only font` · `+globals.css?url` `+Geist` `+virtual:uno.css` |
| `app/styles/globals.css` | **new** — Tailwind entry + shadcn tokens |
| `.github/workflows/electron.yml` | `node-version: 18.18.0 → 20` |

---

## Phase 2 — Token bridge ✅

- [x] `globals.css` → `@theme inline` with ~60 `--color-unqops-elements-*`
- [x] `variables.scss` rewritten as a mapping layer (one `:root`, no duplication)
- [x] ANSI terminal palette kept as literal per-theme values
- [x] Layout constants (`--header-height`, `--chat-max-width`, …) preserved

---

## Phase 3 — SCSS directive fixes ✅

| File | Change |
|---|---|
| `app/styles/components/editor.scss` | 6× `theme('colors.…')` → `var(--color-gray-*)` / `rgb(… / %)` |
| `app/styles/components/toast.scss` | `--at-apply: shadow-md` → inlined `box-shadow` |
| `app/components/chat/BaseChat.module.scss` | `--at-apply: unqops-ease-cubic-bezier` → inlined `transition-timing-function` |
| `app/components/chat/ChatBox.tsx` | `rounded-4px` → `rounded-[4px]` (UnoCSS-only syntax) |
| 10 component files | `{text,bg,border,outline}-accent-<n>` → `-teal-<n>` (ADR-006) |

`grep -rn "at-apply\|theme('" app` must return **only comments**.

---

## Phase 4 — Dark-mode variant ✅

- [x] `@custom-variant dark (&:where([data-theme='dark'], [data-theme='dark'] *))`
- [x] Verified `[data-theme='dark']` block sits **after** `:root` (equal
      specificity → order decides)

---

## Phase 5 — Icons ✅

- [x] `uno.config.ts` rewritten: `presetIcons` only, no `presetUno`
- [x] `app/styles/brand-icons.scss` — 24 brand SVGs as CSS masks, wrapped in
      `:where()` so `w-8 h-8` still wins

⚠️ Deliberately **not** migrated to `lucide-react` — 551 usages, no visual gain
in this phase. See ADR-002.

---

## Phase 6 — UI primitives → shadcn  🔶 NEXT

### Recipe (follow exactly)

1. Copy the component source from <https://ui.shadcn.com/docs/components/base/…>
2. Keep the **export names and props identical** to the current file — call sites
   must not change.
3. Keep our `cva` variants unless shadcn's are a superset.
4. Replace `import { cn } from '@/lib/utils'` → `import { classNames } from '~/utils/classNames'`.
5. Replace `@/components/ui/…` → `~/components/ui/…`.
6. `forwardRef` is optional; shadcn v4 components are plain function components
   with a `data-slot` attribute. Adding `data-slot` is what unlocks
   `has-data-[slot=x]:` selectors in shadcn's own CSS.
7. Run `pnpm dev` and compare against <https://ui.shadcn.com> before moving on.

### Priority order

**Wave 1 — highest visual impact (do first, 12 files)**

- [ ] `Button.tsx` (needs `@radix-ui/react-slot`)
- [ ] `Input.tsx`
- [ ] `Label.tsx`
- [ ] `Card.tsx`
- [ ] `Badge.tsx`
- [ ] `Dialog.tsx`
- [ ] `Dropdown.tsx`
- [ ] `Popover.tsx`
- [ ] `Tooltip.tsx`
- [ ] `Tabs.tsx`
- [ ] `Switch.tsx`
- [ ] `Checkbox.tsx`

**Wave 2 — layout & feedback (11 files)**

- [ ] `Separator.tsx`
- [ ] `ScrollArea.tsx`
- [ ] `Progress.tsx`
- [ ] `Collapsible.tsx`
- [ ] `Slider.tsx`
- [ ] `LoadingDots.tsx` → shadcn `Spinner`
- [ ] `LoadingOverlay.tsx`
- [ ] `EmptyState.tsx` → shadcn `Empty`
- [ ] `Breadcrumbs.tsx` → shadcn `Breadcrumb`
- [ ] `TabsWithSlider.tsx`
- [ ] `SearchInput.tsx`

**Wave 3 — UnQOps-specific, restyle only (16 files)**

- [ ] `IconButton.tsx`
- [ ] `CloseButton.tsx`
- [ ] `PanelHeader.tsx`
- [ ] `PanelHeaderButton.tsx`
- [ ] `SettingsButton.tsx`
- [ ] `ThemeSwitch.tsx`
- [ ] `ColorSchemeDialog.tsx`
- [ ] `FileIcon.tsx`
- [ ] `FilterChip.tsx`
- [ ] `StatusIndicator.tsx`
- [ ] `RepositoryStats.tsx`
- [ ] `SearchResultItem.tsx`
- [ ] `GradientCard.tsx` ⚠️ gradient is anti-shadcn — consider deleting
- [ ] `GlowingEffect.tsx` ⚠️ 10 hardcoded hex — consider deleting
- [ ] `CodeBlock.tsx`
- [ ] `use-toast.ts` / toast → consider `sonner` (`pnpm add sonner`)

Also: `components/ui/index.ts` (keep exports in sync),
`components/ui/BackgroundRays/styles.module.scss` (bolt-era purple glow — likely delete).

---

## Phase 7 — Shells, colours, editor ⬜

### 7.1 Layout shells

- [ ] `components/header/Header.tsx` + `HeaderActionButtons.client.tsx`
- [ ] `components/sidebar/Menu.client.tsx` + `HistoryItem.tsx` → shadcn `Sidebar`
- [ ] `components/chat/BaseChat.tsx` + `BaseChat.module.scss` (hero + prompt box)
- [ ] `components/chat/ChatBox.tsx`
- [ ] `components/workbench/Workbench.client.tsx`
- [ ] `components/@settings/index.ts` (settings dialog shell)

### 7.2 Hardcoded hex cleanup (counts are pre-migration)

| File | hex | Note |
|---|---|---|
| `@settings/tabs/event-logs/EventLogsTab.tsx` | 54 | worst offender, semantic → `Badge` variants |
| `@settings/tabs/notifications/NotificationsTab.tsx` | 19 | |
| `chat/SupabaseConnection.tsx` | 14 | |
| `@settings/.../GitHubAuthDialog.tsx` | 13 | |
| `@settings/tabs/settings/SettingsTab.tsx` | 12 | |
| `workbench/Preview.tsx` | 11 | |
| `ui/GlowingEffect.tsx` | 10 | candidate for deletion |
| `chat/SupabaseAlert.tsx` | 9 | |
| `@settings/.../ConnectionForm.tsx` | 9 | |
| `chat/ChatBox.tsx` | 8 | |
| `@settings/.../CreateBranchDialog.tsx` | 8 | |
| `@settings/.../RepositorySelectionDialog.tsx` | 7 | |
| `@settings/.../VercelConnection.tsx` | 7 | |
| `@settings/.../NetlifyConnection.tsx` | 5 | |

Total ≈ `386` → target `0`.

### 7.3 Purple (bolt legacy brand)

- [ ] `297` occurrences of `purple-*` utilities → `primary` / `muted` / remove
- [ ] `app/styles/index.scss` → `--primary-color`, `--secondary-color`,
      `--accent-color` are purple `rgba(158,117,240,0.8)` — used by
      `BackgroundRays`. Remove with the component.
- [ ] `hover:text-purple-500` in `chat/StarterTemplates.tsx`

### 7.4 Editor & terminal

- [ ] `components/editor/codemirror/cm-theme.ts` — `vscodeDark`/`vscodeLight` are
      hardcoded. Swap for a shadcn-neutral-compatible theme (or build one from
      `--background` / `--foreground`).
- [ ] `app/styles/components/terminal.scss` + ANSI palette in `variables.scss` —
      review against `--background` contrast.
- [ ] `app/styles/diff-view.css` — `rgba(155,155,155,0.5)` → `var(--border)`.

### 7.5 Routes

- [ ] `routes/_index.tsx` (landing / hero)
- [ ] `routes/chat.$id.tsx`
- [ ] `routes/git.tsx`

### 7.6 Remove the bridge (only after all of the above)

- [ ] Migrate remaining `bg-unqops-elements-*` usages to shadcn names
- [ ] Delete the “LEGACY BRIDGE” block in `globals.css`
- [ ] Delete `app/styles/variables.scss` mappings (keep ANSI/layout sections)

---

## Phase 8 — Icons → `lucide-react` (optional) ⬜

- [ ] Replace 514 `i-ph:*` usages with `<Icon />` components
- [ ] Replace 12 `i-svg-spinners:*` with `Loader2`/`LoaderCircle` + `animate-spin`
- [ ] Replace 5 `i-si:*` with lucide equivalents or keep UnoCSS
- [ ] Then: `pnpm remove unocss @iconify-json/ph @iconify-json/svg-spinners @iconify-json/simple-icons`
- [ ] Delete `uno.config.ts` and the `virtual:uno.css` import

---

## Known temporary debt (expected — do not “fix” randomly)

| # | Debt | Why it exists | Resolved in |
|---|---|---|---|
| 1 | Two token names for one concept (`unqops-elements-*` + shadcn) | avoids a 113-file blast radius | Phase 7.6 |
| 2 | Teal still appears in 21 places (`teal-500/600/700`) | legacy brand, not shadcn | Phase 7 |
| 3 | Purple still appears ~297 places | bolt.new heritage | Phase 7.3 |
| 4 | `386` hardcoded hex values | pre-existing | Phase 7.2 |
| 5 | UnoCSS still installed | 551 icon usages | Phase 8 |
| 6 | `bolt_theme`, `boltHistory`, `bolt_*` naming | incomplete rebrand | separate task |
| 7 | Two CSS pipelines | ADR-002 | Phase 8 |

---

## Do NOT delete (yet)

```
app/styles/variables.scss                    ← compat layer
app/styles/globals.css  (@theme inline LEGACY BRIDGE block)
app/styles/brand-icons.scss                  ← 20 i-unqops usages
uno.config.ts                                ← 551 icon usages
app/root.tsx  → import 'virtual:uno.css'
```

Deleting any of these produces **no build error**, only silently broken UI.
