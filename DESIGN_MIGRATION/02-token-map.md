# Token Map — old UnQOps tokens → shadcn/ui tokens

Reference sheet. Everything in this file reflects the code as it exists **now** in
`app/styles/globals.css` and `app/styles/variables.scss`.

---

## 1. The three layers

| Layer | Lives in | Changes per theme? | Used by |
|---|---|---|---|
| **1. Static palette** | `globals.css` → `@theme` | ❌ never | `bg-gray-800`, `text-teal-500` |
| **2. Semantic tokens** | `globals.css` → `:root` / `[data-theme='dark']` | ✅ yes | `bg-background`, `text-primary-foreground` |
| **3. Legacy bridge** | `variables.scss` + `@theme inline` | inherit | `bg-unqops-elements-bg-depth-1` |

Rule of thumb: **new code → layer 2. Old code → layer 3 is fine until Phase 7.**

---

## 2. Static palette

`@theme` in `globals.css`:

| Scale | Source | Notes |
|---|---|---|
| `white`, `black` | literal | — |
| `gray-50 … 950` | **neutral** `oklch(n 0 0)` | ⚠️ repointed from blue-tinted slate (ADR-005) |
| `green-*`, `orange-*`, `red-*` | Tailwind defaults | status colours, untouched |
| `teal-*` | Tailwind defaults | replaced the old custom `accent-*` scale (ADR-006) |
| `--font-sans` | `Geist` → `Inter` fallback | ADR-007 |
| `--font-mono` | `Geist Mono` → `ui-monospace` | code/terminal |

### The gray remap (highest-impact single change)

| Token | Old (slate-ish) | New (neutral, shadcn) |
|---|---|---|
| `gray-50` | `#F9FAFB` | `oklch(0.985 0 0)` |
| `gray-100` | `#F3F4F6` | `oklch(0.97 0 0)` |
| `gray-200` | `#E5E7EB` | `oklch(0.922 0 0)` |
| `gray-300` | `#D1D5DB` | `oklch(0.87 0 0)` |
| `gray-400` | `#9CA3AF` | `oklch(0.708 0 0)` |
| `gray-500` | `#6B7280` | `oklch(0.556 0 0)` |
| `gray-600` | `#4B5563` | `oklch(0.439 0 0)` |
| `gray-700` | `#374151` | `oklch(0.371 0 0)` |
| `gray-800` | `#1F2937` | `oklch(0.269 0 0)` |
| `gray-900` | `#111827` | `oklch(0.205 0 0)` |
| `gray-950` | `#0D1117` | `oklch(0.145 0 0)` |

`~400` legacy usages changed appearance with **zero file edits**.

---

## 3. Semantic tokens (shadcn `neutral`, `--radius: 0.625rem`)

Defined twice — `:root` (light) and `[data-theme='dark']`.

| Token | Light | Dark |
|---|---|---|
| `--background` | `oklch(1 0 0)` | `oklch(0.145 0 0)` |
| `--foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` |
| `--card` | `oklch(1 0 0)` | `oklch(0.205 0 0)` |
| `--card-foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` |
| `--popover` | `oklch(1 0 0)` | `oklch(0.205 0 0)` |
| `--popover-foreground` | `oklch(0.145 0 0)` | `oklch(0.985 0 0)` |
| `--primary` | `oklch(0.205 0 0)` | `oklch(0.922 0 0)` |
| `--primary-foreground` | `oklch(0.985 0 0)` | `oklch(0.205 0 0)` |
| `--secondary` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` |
| `--secondary-foreground` | `oklch(0.205 0 0)` | `oklch(0.985 0 0)` |
| `--muted` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` |
| `--muted-foreground` | `oklch(0.556 0 0)` | `oklch(0.708 0 0)` |
| `--accent` | `oklch(0.97 0 0)` | `oklch(0.269 0 0)` |
| `--accent-foreground` | `oklch(0.205 0 0)` | `oklch(0.985 0 0)` |
| `--destructive` | `oklch(0.577 0.245 27.325)` | `oklch(0.704 0.191 22.216)` |
| `--destructive-foreground` | `oklch(0.985 0 0)` | `oklch(0.985 0 0)` |
| `--border` | `oklch(0.922 0 0)` | `oklch(1 0 0 / 10%)` |
| `--input` | `oklch(0.922 0 0)` | `oklch(1 0 0 / 15%)` |
| `--ring` | `oklch(0.708 0 0)` | `oklch(0.556 0 0)` |
| `--success` ⭐ | `oklch(0.627 0.17 149.214)` | `oklch(0.723 0.16 149.579)` |
| `--warning` ⭐ | `oklch(0.769 0.188 70.08)` | `oklch(0.828 0.189 84.429)` |
| `--info` ⭐ | `oklch(0.646 0.222 41.116)` | `oklch(0.704 0.191 22.216)` |
| `--chart-1 … 5` | shadcn defaults | shadcn defaults |
| `--sidebar*` (8 tokens) | shadcn defaults | shadcn defaults |

⭐ = UnQOps extension, **not** part of upstream shadcn. Needed because ~40 legacy
components used green/orange status colours. Documented so a future shadcn
upgrade knows these are ours.

### Radius

| Token | Value |
|---|---|
| `--radius` | `0.625rem` |
| `--radius-sm` | `calc(var(--radius) * 0.6)` |
| `--radius-md` | `calc(var(--radius) * 0.8)` |
| `--radius-lg` | `var(--radius)` |
| `--radius-xl` | `calc(var(--radius) * 1.4)` |
| `--radius-2xl … 4xl` | `* 1.8 / 2.2 / 2.6` |

Never write `rounded-lg` expecting a fixed size — it scales with `--radius`.

---

## 4. Legacy bridge — `--unqops-elements-*` → shadcn

Defined in `variables.scss` (mapping) and re-exported in `globals.css`
(`--color-unqops-elements-*`).

| Legacy token | → | shadcn token |
|---|---|---|
| `borderColor` | → | `--border` |
| `borderColorActive` | → | `--ring` |
| `bg-depth-1` | → | `--background` |
| `bg-depth-2` | → | `--card` |
| `bg-depth-3` | → | `--secondary` |
| `bg-depth-4` | → | `--accent` |
| `textPrimary` | → | `--foreground` |
| `textSecondary`, `textTertiary` | → | `--muted-foreground` |
| `code-background` | → | `--muted` |
| `code-text` | → | `--foreground` |
| `button-primary-background` | → | `--primary` |
| `button-primary-backgroundHover` | → | `color-mix(in oklab, --primary 90%, transparent)` |
| `button-primary-text` | → | `--primary-foreground` |
| `button-secondary-background` | → | `--secondary` |
| `button-secondary-backgroundHover` | → | `--accent` |
| `button-secondary-text` | → | `--secondary-foreground` |
| `button-danger-background` | → | `--destructive` |
| `button-danger-backgroundHover` | → | `color-mix(in oklab, --destructive 90%, transparent)` |
| `button-danger-text` | → | `--destructive-foreground` |
| `item-contentDefault` | → | `--muted-foreground` |
| `item-contentActive` | → | `--foreground` |
| `item-contentAccent` | → | `--foreground` |
| `item-contentDanger` | → | `--destructive` |
| `item-backgroundDefault` | → | `transparent` |
| `item-backgroundActive`, `item-backgroundAccent` | → | `--accent` |
| `item-backgroundDanger` | → | `color-mix(in oklab, --destructive 12%, transparent)` |
| `loader-background` | → | `--muted` |
| `loader-progress` | → | `--primary` |
| `artifacts-background` | → | `--card` |
| `artifacts-backgroundHover` | → | `--accent` |
| `artifacts-borderColor` | → | `--border` |
| `artifacts-inlineCode-background` | → | `--muted` |
| `artifacts-inlineCode-text` | → | `--foreground` |
| `actions-background` | → | `--card` |
| `actions-code-background` | → | `--muted` |
| `messages-background` | → | `--muted` |
| `messages-linkColor` | → | `--primary` |
| `messages-code-background` | → | `--muted` |
| `messages-inlineCode-background` | → | `--muted` |
| `messages-inlineCode-text` | → | `--foreground` |
| `icon-success` | → | `--success` |
| `icon-error` | → | `--destructive` |
| `icon-primary` | → | `--foreground` |
| `icon-secondary`, `icon-tertiary` | → | `--muted-foreground` |
| `dividerColor` | → | `--border` |
| `prompt-background` | → | `color-mix(in oklab, --background 80%, transparent)` |
| `sidebar-dropdownShadow` | → | `--border` ⚠️ name says shadow, value is a colour |
| `sidebar-buttonBackgroundDefault` | → | `--secondary` |
| `sidebar-buttonBackgroundHover` | → | `--accent` |
| `sidebar-buttonText` | → | `--foreground` |
| `preview-addressBar-background` | → | `--muted` |
| `preview-addressBar-backgroundHover` | → | `--accent` |
| `preview-addressBar-backgroundActive` | → | `--card` |
| `preview-addressBar-text` | → | `--muted-foreground` |
| `preview-addressBar-textActive` | → | `--foreground` |
| `terminals-background` | → | `--background` |
| `terminals-buttonBackground` | → | `--secondary` |
| `cta-background` | → | `--muted` |
| `cta-text` | → | `--foreground` |

---

## 5. Class cheat-sheet (use in **new** code)

| Don't | Do |
|---|---|
| `bg-unqops-elements-bg-depth-1` | `bg-background` |
| `bg-unqops-elements-bg-depth-2` | `bg-card` |
| `text-unqops-elements-textPrimary` | `text-foreground` |
| `text-unqops-elements-textSecondary` | `text-muted-foreground` |
| `border-unqops-elements-borderColor` | `border-border` |
| `bg-unqops-elements-item-backgroundActive` | `bg-accent` |
| `bg-teal-500 text-white` | `bg-primary text-primary-foreground` |
| `text-gray-500` | `text-muted-foreground` |
| `bg-gray-100` / `bg-gray-50` | `bg-muted` |
| `bg-white dark:bg-gray-900` | `bg-background` |
| `border-gray-200 dark:border-gray-800` | `border-border` |
| `rounded-md` (hardcoded feel) | `rounded-md` is fine — it follows `--radius` |
| `focus:ring-2 ring-blue-500` | `focus-visible:ring-ring/50` |
| `shadow-md` (on cards) | `shadow-xs` (shadcn v4 naming) |

---

## 6. How to add a new token (3 steps)

```css
/* 1. define the value for both themes */
:root { --warning-strong: oklch(0.6 0.2 60); }
[data-theme='dark'] { --warning-strong: oklch(0.8 0.2 80); }

/* 2. expose it to Tailwind (inside @theme inline) */
--color-warning-strong: var(--warning-strong);
```

3. Use `bg-warning-strong` / `text-warning-strong` / `border-warning-strong`.

**Never** add a raw value directly into a component, and **never** add a
`--color-*` token that does not resolve to a `:root` variable (it would break
dark mode).

---

## 7. Gotchas

- `accent` (shadcn hover surface) and `teal` (legacy brand) are **different**.
  `bg-accent` ≠ `bg-teal-500`.
- `--unqops-elements-sidebar-dropdownShadow` holds a **colour**, not a shadow.
  It was already misnamed before the migration; kept for compatibility.
- `color-mix()` is required for alpha on non-hex tokens. Don't use
  `rgb(var(--primary) / 0.5)` — the tokens are `oklch()`.
- Tailwind v4 renamed several utilities shadcn relies on: `shadow-sm → shadow-xs`,
  `outline-none → outline-hidden`, `bg-opacity-* → bg-*/50`.
