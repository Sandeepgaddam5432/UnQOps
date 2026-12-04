# Architecture Decision Records

Each decision is written so that a future reader (person or AI) can tell **why**
something is the way it is, and when it is safe to change.

---

## ADR-001 — Adopt Tailwind CSS v4, retire UnoCSS as a utility framework

**Date:** migration session 1
**Status:** accepted

### Context

shadcn/ui's current distribution (`base-nova` style) targets **Tailwind v4**. Its
entry stylesheet is:

```css
@import "tailwindcss";
@import "shadcn/tailwind.css";
@custom-variant dark (&:is(.dark *));
@theme inline { --color-background: var(--background); /* … */ }
```

Component sources rely on Tailwind v4-only features. The project was on
**UnoCSS 0.61.9** (released mid-2024, i.e. before v4 stabilised).

### Evidence gathered before deciding

Verified against `unocss` v0.61.9 source, not assumed:

| Feature shadcn needs | UnoCSS 0.61.9 |
|---|---|
| `size-4` | ✅ `preset-mini/src/_rules/size.ts` |
| `data-[state=open]:…` | ✅ `preset-mini/src/_variants/data.ts` |
| `has-[[data-slot=x]]:…` | ❌ no `has` variant |
| `in-data-[sidebar]:…` | ❌ no `in` variant |
| `not-first:`, `nth-*`, `starting:` | ❌ absent |
| `shadow-xs` | ❌ `xs` missing from `theme.boxShadow` |
| `@theme inline`, `@custom-variant` | ❌ not parsed at all |

Result would be ~90% fidelity with the remaining 10% **failing silently** — the
worst possible outcome for a design system.

### Decision

Migrate to `tailwindcss@^4.3.5` + `@tailwindcss/vite@^4.3.5`. Delete the UnoCSS
utility layer.

### Consequences

- ✅ shadcn components can be pasted in verbatim → true 100% parity.
- ✅ `tw-animate-css` provides `animate-in`, `fade-in-0`, `zoom-in-95`.
- ⚠️ `theme('colors.x.y')` (UnoCSS build-time function) no longer exists —
  **109 occurrences** in `variables.scss` had to be converted. Done.
- ⚠️ Node 20+ required. `package.json#engines` bumped, CI workflow bumped.
- ⚠️ UnoCSS-specific syntax (`rounded-4px`, non-bracketed px values) unsupported.
  Only **one** occurrence existed (`ChatBox.tsx`) — fixed.

---

## ADR-002 — Keep UnoCSS, but **only** as an icon generator

**Status:** accepted

### Context

Removing `presetUno` is easy. Removing `presetIcons` is not — the codebase uses:

| Collection | Usages |
|---|---|
| `i-ph:*` (Phosphor, 194 unique) | **514** |
| `i-unqops:*` (custom SVGs) | 20 |
| `i-svg-spinners:*` | 12 |
| `i-si:*` (simple-icons) | 5 |
| **Total** | **551** |

Rewriting 551 icon usages into React components is a multi-week refactor with
zero visual benefit.

### Decision

`uno.config.ts` keeps `presetIcons` **only** — no `presetUno`, no `shortcuts`,
no `theme`, no `rules`. Its output is imported once in `app/root.tsx`:

```ts
import 'virtual:uno.css';
```

### Consequences

- ✅ Zero component changes for icons.
- ⚠️ Two CSS pipelines coexist. Acceptable because UnoCSS emits **only** `i-*`
  classes, which cannot collide with Tailwind utilities.
- ⚠️ Bundle size: only the icons actually used are emitted (~550 rules).
- 🔁 **Revisit when** Phase 8 starts (migrating to `lucide-react`, which is what
  shadcn itself uses). At that point `unocss` can be removed entirely.

---

## ADR-003 — Dark mode stays `[data-theme="dark"]`, not `.dark`

**Status:** accepted

### Context

shadcn expects a `.dark` class on an ancestor. UnQOps sets a `data-theme`
attribute on `<html>` (`app/lib/stores/theme.ts` → `bolt_theme` in
localStorage, plus the inline bootstrap script in `app/root.tsx`).

There are **898 `dark:` usages across 58 files**. Renaming to `.dark` means
touching all of them *and* rewriting the theme store.

### Decision

Remap the variant instead:

```css
@custom-variant dark (&:where([data-theme='dark'], [data-theme='dark'] *));
```

### Consequences

- ✅ All 898 `dark:` usages keep working, untouched.
- ✅ shadcn components' `dark:` classes work too.
- ⚠️ If a third-party snippet ships `.dark`-based CSS, it must be converted.
- ⚠️ The `bolt_theme` localStorage key is legacy branding — renaming it is a
  separate cosmetic task (see `03-progress.md` → debt).

---

## ADR-004 — Token **bridge** instead of a mass file rewrite

**Status:** accepted

### Context

**113 files** reference `unqops-elements-*` classes (~60 distinct tokens).
Rewriting them all in one go is high risk and gives no extra visual benefit: the
class names are semantic (`textPrimary`, `borderColor`), only their *values* are
old.

### Decision

Two thin layers:

1. `app/styles/variables.scss` maps `--unqops-elements-*` → shadcn tokens.
2. `app/styles/globals.css` (`@theme inline`) re-exports those as
   `--color-unqops-elements-*`, which Tailwind turns back into utilities.

Net effect: `bg-unqops-elements-bg-depth-1` now resolves to `var(--background)`
— i.e. old components instantly inherit the new design.

### Consequences

- ✅ Deep redesign possible without a 113-file blast radius.
- ✅ Components can migrate to `bg-background` lazily, file by file.
- ⚠️ Two names exist for one concept during the transition. Tracked in
  `03-progress.md` → "temporary debt".
- ⚠️ Deleting the bridge prematurely = invisible styling loss (no build error).

---

## ADR-005 — `gray-*` scale is repointed to Tailwind `neutral`

**Status:** accepted

### Context

The old palette was blue-tinted slate (`#F9FAFB`, `#111827`, `#0D1117`).
shadcn's default base colour is **neutral** (chroma `0`). ~400 legacy `gray-*`
utility usages exist.

### Decision

Redefine `--color-gray-50 … 950` in `@theme` to the neutral ramp
(`oklch(… 0 0)`), matching shadcn's own token values.

### Consequences

- ✅ The whole app loses its blue tint with **zero** file edits — the single
  highest-leverage change in the migration.
- ⚠️ Anyone expecting the old slate look should use `slate-*` explicitly.

---

## ADR-006 — Legacy brand scale renamed `accent-*` → `teal-*`

**Status:** accepted

### Context

The old `accent` scale was literally Tailwind `teal`:

| Token | Old value | Tailwind teal |
|---|---|---|
| `accent-500` | `#14b8a6` | `#14b8a6` ✅ |
| `accent-600` | `#0d9488` | `#0d9488` ✅ |
| `accent-700` | `#0f766e` | `#0f766e` ✅ |

All 21 usages lived in 10 files.

Problem: shadcn uses `accent` for the **hover surface** token
(`--accent`). Keeping both meanings is a permanent footgun
(`bg-accent` vs `bg-accent-500` = completely different things).

### Decision

`sed` all `{text,bg,border,outline,ring}-accent-<n>` → `-teal-<n>`.
Palette deleted from the theme; Tailwind's built-in `teal` is used.

### Consequences

- ✅ Visually lossless (identical hex values).
- ✅ `accent` now unambiguously means shadcn's hover surface.
- ℹ️ In a monochrome shadcn theme, teal is **not** part of the design language.
  These 21 spots are scheduled for replacement with `primary`/`ring` in Phase 7.

---

## ADR-007 — Font: Geist (was Inter)

**Status:** accepted

### Context

shadcn's reference UI uses **Geist** (Vercel). The project loaded Inter from
Google Fonts.

### Decision

Load `Geist` + `Geist Mono` from Google Fonts in `app/root.tsx`
(verified available: `family=Geist:wght@400;500;600;700`), with `Inter` kept as
the first fallback so nothing shifts if the CDN is blocked.

### Consequences

- ✅ Typography matches the reference.
- ⚠️ Offline/Electron builds fall back to Inter → nearly identical metrics.

---

## ADR-008 — `app/styles/variables.scss` becomes a compat layer, not a palette

**Status:** accepted

### Context

The file used to hold two duplicated theme blocks (~214 lines) where every token
was written twice using `theme('colors.x')`. It was the file with the most
build-time coupling to UnoCSS.

### Decision

Collapse to **one** `:root` block that points at shadcn tokens. Keep only
genuinely theme-dependent literals (ANSI terminal palette, scrollbar colours) in
`[data-theme='light']` / `[data-theme='dark']` blocks.

### Consequences

- ✅ Single definition per token — no light/dark drift.
- ✅ Theme switching is driven by shadcn tokens in one place.
- ⚠️ The old `:root, :root[data-theme='light']` selector pair (which relied on
  specificity rather than order) is gone — do not reintroduce it.
