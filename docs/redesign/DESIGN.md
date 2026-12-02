# DESIGN — "Live Trace" (binding contract for stages 2–7)

> If a decision is not here, extend this file *first* (and log it in STATE.md), then implement.
> Never invent a second visual language. Token changes after Stage 2 are allowed only to fix contrast bugs (logged in STATE.md).

---

## 1. Concept

**One idea — software you can watch come alive.**
In UnQOps a sentence becomes files, a process, and a running page, all inside one browser tab. The interface is therefore a *quiet, matte instrument*: everything idle is graphite and still, and **only what is running, writing or changing gives off light.**

**Visual metaphor — the Trace.**
A single 1 px line follows the build from prompt → files → process → preview. It starts as **Ember** (heat: the agent is writing), and ends as **Signal** (current: the thing is live). The Trace is the product's signature: progress bars, the active tab underline, the streaming prompt border, hero art, and loading states are all the same line in different places. Blueprint **corner ticks** (`+` registration marks) and a faint **carbon grain** supply the "instrument" material; there are no blobs, no orbs, no purple.

### Three principles (each one is a testable rule)

1. **Light means live.** Glow, gradients and animation are reserved for a thing that is *actually* streaming, running, focused or primary. A screen at rest has no glow and no looping motion. *Test: take a screenshot with nothing running; it must contain zero glow and zero gradient fills except the single primary action.*
2. **Show the machine.** Real file paths, ports, commands, timings and states, set in mono with tabular numerals. No decorative fake terminals, no invented numbers, no stock illustrations. *Test: every number or label on screen is bound to real data or to a documented fact in the repo.*
3. **Calm density.** One focal point per screen. The prompt canvas is generous; the workbench is dense (32 px rows, 13 px text) but never cramped (≥ 8 px gutters, strong alignment on a 4-pt grid). *Test: squint — you find exactly one thing to click first.*

### Voice
Plain, technical, second person only when instructing. Verbs first ("Describe an app", "Open terminal"). No hype adjectives. Sentence case everywhere (no Title Case Buttons).

---

## 2. Tokens

Three layers. **Never skip a layer in component code.**

```
Layer 1  primitives   --uq-*           (this file §2.1–2.6; defined in app/styles/tokens.scss)
Layer 2  legacy map   --unqops-elements-*   (app/styles/variables.scss, values re-pointed to Layer 1; names unchanged so existing components re-theme without edits)
Layer 3  utilities    UnoCSS theme colors  (uno.config.ts: `uq.*` new + legacy `unqops.elements.*` kept + `gray`/`accent` primitive scales re-pointed)
```

Theme = `html[data-theme="dark"|"light"]` (existing mechanism, untouched). **Dark is the first-class theme and the fallback when the attribute is absent.** Stage 2 may change `DEFAULT_THEME` in `app/lib/stores/theme.ts` from `'light'` to `'dark'` (only used when neither localStorage nor the attribute exists); system preference still wins first. New code never writes `dark:` variants: tokens flip with the attribute.

### 2.1 Colour — semantic (hex, exact)

| Token | Dark | Light | Use |
| ----- | ---- | ----- | --- |
| `--uq-bg` | `#07090B` | `#F4F3EE` | app canvas |
| `--uq-surface-1` | `#0C0F12` | `#FAF9F6` | large panels (sidebar, workbench, editor chrome) |
| `--uq-surface-2` | `#11151A` | `#FFFFFF` | cards, inputs, message bubbles |
| `--uq-surface-3` | `#171C22` | `#ECEAE3` | raised controls, hovered rows, address bar |
| `--uq-surface-4` | `#1E242C` | `#E2E0D7` | tooltips, pressed, chips |
| `--uq-border-subtle` | `#1B2128` | `#E6E4DC` | dividers inside a surface |
| `--uq-border` | `#262E37` | `#D5D2C7` | default 1 px outline |
| `--uq-border-strong` | `#36414D` | `#B9B5A8` | inputs on hover, tick marks, focus-adjacent |
| `--uq-control-border` | `#626E7B` | `#807B6E` | **outline of interactive controls** (inputs, checkbox, switch track, outline button): ≥ 3:1 vs bg…surface-3 (WCAG 1.4.11) |
| `--uq-text` | `#EDF1F5` | `#0E1215` | primary text |
| `--uq-text-secondary` | `#A6B0BC` | `#46505A` | secondary text |
| `--uq-text-muted` | `#8491A0` | `#58626D` | captions, placeholders (**not** on surface-4) |
| `--uq-text-disabled` | `#56616D` | `#8A929B` | disabled only (exempt from AA; never carries meaning alone) |
| `--uq-primary` ("Signal") | `#2EE6C5` | `#006B57` | primary action, links, focus, "live" |
| `--uq-primary-hover` | `#5CF0D4` | `#00594A` | |
| `--uq-primary-press` | `#1DC9AA` | `#004A3D` | |
| `--uq-on-primary` | `#031512` | `#FFFFFF` | text on solid primary |
| `--uq-primary-subtle` | `rgb(46 230 197 / .12)` | `rgb(0 107 87 / .10)` | tinted backgrounds |
| `--uq-primary-subtle-hover` | `rgb(46 230 197 / .18)` | `rgb(0 107 87 / .16)` | |
| `--uq-accent` ("Ember") | `#FF7A45` | `#B03708` | *building / writing* state, secondary emphasis |
| `--uq-on-accent` | `#1A0A02` | `#FFFFFF` | |
| `--uq-accent-subtle` | `rgb(255 122 69 / .12)` | `rgb(176 55 8 / .10)` | |
| `--uq-success` | `#8FE04F` | `#356B0E` | |
| `--uq-warn` | `#F4B740` | `#7D5000` | |
| `--uq-danger` | `#FF5C7A` | `#B5183F` | |
| `--uq-on-danger` | `#1A0309` | `#FFFFFF` | |
| `--uq-*-subtle` (success/warn/danger) | colour @ 12 % | colour @ 10 % | status tints |
| `--uq-hover` | `rgb(255 255 255 / .05)` | `rgb(14 18 21 / .05)` | hover overlay |
| `--uq-active` | `rgb(255 255 255 / .08)` | `rgb(14 18 21 / .08)` | pressed / selected overlay |
| `--uq-focus` | `#2EE6C5` | `#006B57` | focus ring colour |
| `--uq-selection` | `rgb(46 230 197 / .28)` | `rgb(0 107 87 / .20)` | `::selection` |
| `--uq-scrim` | `rgb(3 5 7 / .64)` | `rgb(14 18 21 / .32)` | dialog backdrop |
| `--uq-code-bg` | `#090C0F` | `#F0EEE6` | code blocks, terminal |
| `--uq-glass-bg` | `rgb(17 21 26 / .72)` | `rgb(255 255 255 / .74)` | glass surfaces |
| `--uq-glass-border` | `rgb(255 255 255 / .08)` | `rgb(14 18 21 / .08)` | |

Status semantics: **Ember = building**, **Signal = live/primary**, **Success = completed**, **Warn = needs attention**, **Danger = failed/destructive**. Status is *never* colour alone: always icon or text as well.

**Contrast (computed, WCAG 2.x, relative luminance):**
Dark — `text` 17.6 on bg / 13.8 on surface-4; `text-secondary` 9.1 / 7.1; `text-muted` 6.2 / 4.9 (bg … surface-4); Signal 12.6 on bg, 9.9 on surface-4; Ember 7.7 / 6.0; success 12.3; warn 11.1; danger 6.7 / 5.3; `on-primary` on Signal 11.8; `on-accent` on Ember 7.5; `on-danger` on danger 6.7.
Light — `text` 16.9 on bg; `text-secondary` 7.4 / 6.2 (surface-4); `text-muted` 5.6 / 4.7; Signal-strong 5.8 on bg, 4.9 on surface-4; Ember-strong 5.6 / 4.7; success 5.8; warn 6.3; danger 6.0 / 5.0; white on Signal 6.5, on hover 8.3.
Non-text: `border*` tokens are decorative separators (1.2–2.1:1, not relied on to identify controls). **Interactive control outlines use `--uq-control-border`**: dark `#626E7B` is 3.8 on bg / 3.5 on surface-2 / 3.3 on surface-3; light `#807B6E` is 3.8 on bg / 4.2 on surface-2 / 3.5 on surface-3 (≥ 3:1 required). Focus ring vs bg: 12.6 dark / 5.8 light.
Any new colour pair must be verified ≥ 4.5:1 (text) / ≥ 3:1 (UI) and appended here.

### 2.2 Colour — primitive scales (for UnoCSS `accent-*`, `ember-*`, `gray-*`)

| Step | `accent` (Signal) | `ember` | `gray` (graphite) |
| ---- | ----------------- | ------- | ----------------- |
| 50 | `#E6FFF9` | `#FFF2EC` | `#EDF1F5` |
| 100 | `#BFFCEF` | `#FFE0D2` | `#D9DFE6` |
| 200 | `#8CF7E2` | `#FFC1A5` | `#BFC8D2` |
| 300 | `#5CF0D4` | `#FF9B72` | `#A6B0BC` |
| 400 | `#2EE6C5` | `#FF7A45` | `#8491A0` |
| 500 | `#14C8A9` | `#F2602A` | `#66727F` |
| 600 | `#0A8A74` | `#D44A18` | `#4A5561` |
| 700 | `#006B57` | `#B03708` | `#36414D` |
| 800 | `#0A5446` | `#8A2D0A` | `#262E37` |
| 900 | `#0B4137` | `#6B260C` | `#171C22` |
| 950 | `#04241E` | `#3A1204` | `#0C0F12` |

`green`, `orange`, `red` Tailwind-style primitives stay (used by status utilities) but new code uses `--uq-success|warn|danger`. **Purple, violet, indigo and blue Tailwind scales are retired:** after Stage 4 `grep -rE "(purple|violet|indigo)-" app/` must return nothing (syntax-highlight blues are tokens, see §2.7).

### 2.3 Gradients

| Token | Value | Allowed on |
| ----- | ----- | ---------- |
| `--uq-grad-trace` | `linear-gradient(in oklch 90deg, #FF7A45, #2EE6C5)` (sRGB fallback: `linear-gradient(90deg,#FF7A45,#F4B740 45%,#8FE04F 72%,#2EE6C5)`) | Trace lines, progress, streaming border, hero art strokes. **Never as a text fill, never as a full-area background.** |
| `--uq-grad-signal` | `linear-gradient(180deg,#5CF0D4,#2EE6C5 55%,#14C8A9)` (light: `#0A8A74 → #006B57`) | the single primary button per view |
| `--uq-grad-ember` | `linear-gradient(180deg,#FF9B72,#FF7A45 55%,#F2602A)` | building-state fills |
| `--uq-grad-sheen` | `linear-gradient(180deg, rgb(255 255 255 / .06), transparent 40%)` (light `.7 → 0`) | top highlight on elevated surfaces |
| `--uq-grad-fade-b` | `linear-gradient(to top, var(--uq-bg), transparent)` | scroll-fade masks |
| `--uq-mesh` (dark) | `radial-gradient(60% 50% at 18% -10%, rgb(46 230 197 / .10), transparent 70%), radial-gradient(50% 45% at 100% 0%, rgb(255 122 69 / .07), transparent 70%), radial-gradient(80% 60% at 50% 120%, rgb(46 230 197 / .05), transparent 70%)` | canvas only (§3) |
| `--uq-mesh` (light) | same geometry with `rgb(0 107 87 / .07)`, `rgb(176 55 8 / .05)`, `rgb(0 107 87 / .035)` | canvas only |

**Banned:** purple/violet/magenta anywhere in UI chrome; any gradient whose stops are both blue/purple; "aurora" made only of blurred circles; `mix-blend-mode: screen|multiply` on large layers (the old BackgroundRays).

### 2.4 Typography (self-hosted, OFL, `font-display: swap`)

| Role | Family | Axes used | Where | Why this one |
| ---- | ------ | --------- | ----- | ------------ |
| **Display** | **Bricolage Grotesque Variable** | `wght 500–750`, `opsz auto` (12–96), `wdth 100` | h1–h3, empty-state titles, big numerals, landing | Opsz grotesque with ink-trap-like quirks: engineered but human, instantly not-Inter. |
| **Body / UI** | **Instrument Sans Variable** | `wght 400–650`, `wdth 100` | all UI text, chat messages | Crisp at 13–15 px, slightly narrow, neutral enough for dense chrome. |
| **Mono** | **JetBrains Mono Variable** | `wght 400–600` | code, terminal, paths, ports, kbd, micro-labels | Highest legibility at 12–13 px, ligatures off, true tabular figures. |

Files: `public/fonts/*.woff2`, **latin subset only**, each ≤ 70 KB, plus `public/fonts/LICENSES.md` (SIL OFL texts). Source: `npm pack @fontsource-variable/{bricolage-grotesque,instrument-sans,jetbrains-mono}` at Stage 2 (versions 5.3.x), copy only `*-latin-wght-normal.woff2`; **do not add the fontsource packages as dependencies**. Declared in `app/styles/fonts.scss` with `font-display: swap`, `unicode-range` for latin. **Preload Display and Body only** (`<link rel="preload" as="font" type="font/woff2" crossorigin>`, same origin → COEP-safe); mono loads on demand.
CLS guard: define metric-matched fallback faces (`UQ Display Fallback`, `UQ Body Fallback`, `UQ Mono Fallback`) from Arial/Menlo with `size-adjust`, `ascent-override`, `descent-override`, `line-gap-override`.

Stacks:
```
--uq-font-display: 'Bricolage Grotesque Variable', 'UQ Display Fallback', ui-sans-serif, system-ui, sans-serif;
--uq-font-body:    'Instrument Sans Variable', 'UQ Body Fallback', ui-sans-serif, system-ui, sans-serif;
--uq-font-mono:    'JetBrains Mono Variable', 'UQ Mono Fallback', ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
```
Also apply to CodeMirror (`cm-theme.ts`), xterm (`Terminal.tsx`, currently `Menlo`) and `Markdown.module.scss` `$font-mono`.

Fluid scale (`--uq-fs-*` / `--uq-lh-*`; UI sizes are fixed rem, marketing sizes use `clamp()`):

| Token | Size | Line height | Use |
| ----- | ---- | ----------- | --- |
| `2xs` | `0.6875rem` (11) | `1rem` | micro-labels (mono, uppercase, +0.08em) |
| `xs` | `0.75rem` (12) | `1.125rem` | captions, badges, kbd |
| `sm` | `0.8125rem` (13) | `1.25rem` | **default dense UI** (workbench, menus, buttons) |
| `base` | `0.9375rem` (15) | `1.5rem` | chat messages, dialogs, forms |
| `md` | `1.0625rem` (17) | `1.625rem` | lead paragraph |
| `lg` | `clamp(1.125rem, 1.05rem + .4vw, 1.375rem)` | `1.5` | h4 / card titles |
| `xl` | `clamp(1.375rem, 1.2rem + .9vw, 1.875rem)` | `1.25` | h3 |
| `2xl` | `clamp(1.75rem, 1.4rem + 1.8vw, 2.75rem)` | `1.15` | h2 / prompt headline |
| `3xl` | `clamp(2.25rem, 1.6rem + 3.2vw, 4rem)` | `1.05` | section hero |
| `4xl` | `clamp(2.75rem, 1.5rem + 6vw, 6.5rem)` | `0.98` | landing hero only |

Tracking: display `-0.03em` (`4xl` `-0.04em`), headings `-0.02em`, body `0`, uppercase micro-labels `+0.08em`. Weights: Display 600 default / 700 hero; Body 400 / 500 (UI emphasis) / 600; Mono 400 / 500. Measure ≤ 62ch for prose.
**Tabular numerals** (`font-variant-numeric: tabular-nums slashed-zero`) on: all mono text, timestamps, ports, counts, file sizes, diff +/- counts, progress percentages, Lighthouse-style stats. Utility `.uq-tnum`. Display text: `font-optical-sizing: auto`.

### 2.5 Space, radii, size, layout

- **4-pt scale** `--uq-sp-{0,1,2,3,4,5,6,8,10,12,16,20,24}` = `0,4,8,12,16,20,24,32,40,48,64,80,96` px. No other spacing values in new code (half-steps `2px` allowed only for optical icon nudges).
- **Radii** `--uq-r-{xs,sm,md,lg,xl,2xl,full}` = `4,6,8,12,16,24,9999` px. Controls (button, input, select) `md`; cards/panels `lg`; dialogs/popovers/menus `xl`; chips, badges, toggles `full`; code blocks `md`; the Trace line has no radius.
- **Control heights** `xs 24`, `sm 28`, **`md 36` (default)**, `lg 44`. On `(pointer: coarse)` every interactive target is ≥ 44 × 44 CSS px (hit-area may exceed visuals).
- **Borders**: 1 px `--uq-border`. Focus ring: `outline: 2px solid var(--uq-focus); outline-offset: 2px` on `:focus-visible` (inputs: border `--uq-primary` + `box-shadow: 0 0 0 3px var(--uq-primary-subtle-hover)`). Never `outline: none` without a replacement.
- **Breakpoints** (Uno defaults, unchanged): `sm 640`, `md 768`, `lg 1024`, `xl 1280`, `2xl 1536`. Landing container `--uq-container: 1200px`, gutters `clamp(16px, 4vw, 40px)`. App shell: `--header-height: 52px` (was 54), chat column rules stay as today until Stage 4.
- **Z-index** (single source: `app/styles/z-index.scss`, legacy class names kept and re-pointed, relative order of legacy classes preserved): `base 0 · raised 1 · prompt 2 · workbench 3 · sticky 10 · header 20 · file-tree-breadcrumb 25 · iframe-overlay 30 · port-dropdown 40 · sidebar 50 · logo 55 · dropdown/popover 60 · scrim 70 · modal 71 · toast 80 · tooltip 90 · cursor 95 · skip-link 100 · max 999`.

### 2.6 Elevation, glow

| Level | Dark | Light | Use |
| ----- | ---- | ----- | --- |
| `--uq-e0` | none | none | flat |
| `--uq-e1` | `0 0 0 1px var(--uq-border), inset 0 1px 0 rgb(255 255 255 / .04)` | `0 0 0 1px var(--uq-border), 0 1px 2px rgb(14 18 21 / .05)` | cards |
| `--uq-e2` | `e1, 0 8px 24px -8px rgb(0 0 0 / .6)` | `e1, 0 8px 24px -8px rgb(14 18 21 / .14)` | dropdowns, popovers, hovered cards |
| `--uq-e3` | `0 0 0 1px var(--uq-border-strong), inset 0 1px 0 rgb(255 255 255 / .06), 0 24px 64px -16px rgb(0 0 0 / .7)` | `0 0 0 1px var(--uq-border-strong), 0 24px 64px -16px rgb(14 18 21 / .22)` | dialogs |
| `--uq-e4` | `e3, 0 0 0 1px rgb(46 230 197 / .12)` | `e3` | command surfaces, hero card |
| `--uq-glow-signal` | `0 0 0 1px rgb(46 230 197 / .35), 0 0 24px -4px rgb(46 230 197 / .35)` | none | *live* elements (dark only) |
| `--uq-glow-ember` | `0 0 0 1px rgb(255 122 69 / .35), 0 0 24px -4px rgb(255 122 69 / .30)` | none | *building* elements (dark only) |

In dark, depth comes from **lighter surfaces + hairline + top sheen**, not from bigger shadows.

### 2.7 Code and terminal palette (Stage 4 maps CodeMirror, xterm, shiki to these)

| Role | Dark (on `#090C0F`) | Light (on `#FAF9F6`) |
| ---- | ------------------- | -------------------- |
| comment | `#7C8896` | `#5E6872` |
| keyword / tag | `#FF9B72` | `#B03708` |
| string | `#8FE04F` | `#356B0E` |
| number / attr | `#F4B740` | `#7D5000` |
| function | `#5CF0D4` | `#006B57` |
| type | `#7DB7FF` | `#1F5FBF` |
| property | `#8CF7E2` | `#0B6A7A` |
| variable | `#EDF1F5` | `#0E1215` |
| operator | `#A6B0BC` | `#46505A` |
| invalid | `#FF5C7A` | `#B5183F` |
| selection | `rgb(46 230 197 / .22)` | `rgb(0 107 87 / .18)` |
| ANSI black / bright black | `#6E7A88` / `#7C8896` | `#46505A` / `#5E6872` |
| ANSI red / bright | `#FF5C7A` / `#FF8AA0` | `#B5183F` / `#D12B55` |
| ANSI green / bright | `#8FE04F` / `#B1F27F` | `#356B0E` / `#477F1B` |
| ANSI yellow / bright | `#F4B740` / `#FFD275` | `#7D5000` / `#946200` |
| ANSI blue / bright | `#6AA8FF` / `#9CC5FF` | `#1F5FBF` / `#2F74DB` |
| ANSI magenta / bright | `#D58BFF` / `#E5B5FF` | `#8A2BB0` / `#A33FCB` |
| ANSI cyan / bright | `#2EE6C5` / `#8CF7E2` | `#0B6A7A` / `#0E8296` |
| ANSI white / bright | `#D5DBE2` / `#EDF1F5` | `#262E37` / `#0E1215` |
| terminal bg / fg / cursor | `#07090B` / `#D5DBE2` / `#2EE6C5` | `#FAF9F6` / `#262E37` / `#006B57` |

(All code roles verified ≥ 4.5:1 on their backgrounds except ANSI black, to be checked in Stage 2 with the contrast script and adjusted if < 4.5.)

### 2.8 Legacy map (Layer 2) — exact re-pointing in `app/styles/variables.scss`

Names stay; values change. (`depth-N` = `--unqops-elements-bg-depth-N`.)

| Legacy token | → new |
| ------------ | ----- |
| `borderColor` | `--uq-border` |
| `borderColorActive` | `--uq-primary` |
| `bg-depth-1 / 2 / 3 / 4` | `--uq-bg` / `--uq-surface-2` / `--uq-surface-3` / `--uq-hover` |
| `textPrimary / Secondary / Tertiary` | `--uq-text` / `--uq-text-secondary` / `--uq-text-muted` |
| `code-background / code-text` | `--uq-code-bg` / `--uq-text` |
| `button-primary-background / -backgroundHover / -text` | `--uq-primary-subtle` / `--uq-primary-subtle-hover` / `--uq-primary` (light: `#006B57`) |
| `button-secondary-background / -backgroundHover / -text` | `--uq-hover` / `--uq-active` / `--uq-text` |
| `button-danger-background / -backgroundHover / -text` | `--uq-danger-subtle` / danger @ 18 % / `--uq-danger` |
| `item-contentDefault / Active / Accent / Danger` | `--uq-text-muted` / `--uq-text` / `--uq-primary` / `--uq-danger` |
| `item-backgroundDefault / Active / Accent / Danger` | `transparent` / `--uq-active` / `--uq-primary-subtle` / `--uq-danger-subtle` |
| `loader-background / loader-progress` | `--uq-border` / `--uq-primary` (progress uses `--uq-grad-trace` when streaming) |
| `artifacts-background / -backgroundHover / -borderColor` | `--uq-surface-2` / `--uq-hover` / `--uq-border` |
| `artifacts-inlineCode-*`, `messages-inlineCode-*` | `--uq-surface-3` / `--uq-text` |
| `actions-background / actions-code-background` | `--uq-surface-2` / `--uq-code-bg` |
| `messages-background / messages-code-background` | `--uq-surface-2` / `--uq-code-bg` |
| `messages-linkColor` | `--uq-primary` (light `#006B57`) |
| `icon-success / icon-error` | `--uq-success` / `--uq-danger` |
| `icon-primary / secondary / tertiary` | `--uq-text` / `--uq-text-secondary` / `--uq-text-muted` (fixes the dark-theme bug where `icon-primary` was `gray.950`) |
| `dividerColor` | `--uq-border-subtle` |
| `prompt-background` | `--uq-glass-bg` |
| `sidebar-buttonBackgroundDefault / Hover / Text` | `--uq-primary-subtle` / `--uq-primary-subtle-hover` / `--uq-primary` |
| `sidebar-dropdownShadow` | `rgb(0 0 0 / .45)` dark / `rgb(14 18 21 / .12)` light |
| `preview-addressBar-background / Hover / Active` | `--uq-surface-3` / `--uq-hover` / `--uq-surface-1` |
| `preview-addressBar-text / textActive` | `--uq-text-secondary` / `--uq-text` |
| `terminals-background / terminals-buttonBackground` | `--uq-code-bg` / `--uq-surface-3` |
| `cta-background / cta-text` | `--uq-active` / `--uq-text` |
| `--unqops-terminal-*` | §2.7 ANSI table |
| `--modern-scrollbar-thumb-background / -Hover` | `rgb(255 255 255 / .14)` / `.28` dark; `rgb(14 18 21 / .18)` / `.34` light |
| `--toastify-color-progress-*` | `--uq-success` / `--uq-danger`; neutral toast progress = `--uq-grad-trace` |

---

## 3. Surface language

| Surface | Look | **Allowed** | **Forbidden** |
| ------- | ---- | ----------- | ------------- |
| **Matte** (default) | flat `surface-*` + 1 px border + `--uq-grad-sheen` on e1+ | everything | — |
| **Glass** `.uq-glass` | `--uq-glass-bg`, `backdrop-filter: blur(20px) saturate(1.3)`, 1 px `--uq-glass-border`, `--uq-e2/e3`, top sheen | dialogs, popovers, menus, toasts, sticky header over scrolled content, landing navbar, prompt composer on `/` | nested glass; full-height panels (sidebar, workbench); editor, terminal, message bubbles; more than two large glass areas in one viewport. **Fallback:** solid `--uq-surface-2` when `@supports not (backdrop-filter)`, `prefers-reduced-transparency: reduce`, or `forced-colors: active` |
| **Carbon field** `.uq-field` | `--uq-bg` + `--uq-mesh` + grain tile (160 px SVG-turbulence data-URI, opacity .035 dark / .05 light, no blend-mode) + optional blueprint grid (1 px @ 64 px, 3 %, radial-masked) | app canvas on `/` and `/git` before a chat starts, empty states, 404/500, landing hero | behind editor, terminal, messages, dialogs; once `chat.started` the field fades to flat `--uq-bg` (≤ 320 ms opacity) |
| **Hairline card** | `surface-2`, 1 px border, radius `lg`, e1 | settings tiles, list rows, alert cards | gradients or glow as decoration |
| **Bento** `.uq-bento` | 12-col grid, gap 12/16 px, cells radius `lg`/`xl`, one 2×2 hero cell, varied spans | landing Features, settings overview, template picker | chat; three identical equal-span cells in a row; icon-title-paragraph clones |
| **Trace** `.uq-trace` | 1 px `--uq-grad-trace`, moves only by `transform`/`background-position` over ≥ 2 s | streaming prompt border, active tab underline, progress, hero strokes, loading overlay | decorative dividers; more than one animated trace per viewport |
| **Corner ticks** `.uq-ticks` | four 8 px `+`-style marks in `--uq-border-strong`, `aria-hidden` | hero art, feature hero cell, empty states, 404/500 card | dense UI |
| **Glow** | `--uq-glow-signal|ember` (dark only) | live element only: streaming send button, running action dot, active trace head, primary CTA on hover | text glow; static decoration; more than one glow per ~600×400 px |
| **Depth** | e0–e4 (§2.6) | per component convention (§5) | custom ad-hoc shadows |

No emoji as icons. No illustration clichés (isometric laptops, robots, floating blobs).

---

## 4. Motion

### 4.1 Tokens (CSS `--uq-dur-*`, `--uq-ease-*`; TS mirror in `app/lib/motion/tokens.ts`)

| Duration | ms | Use |
| -------- | -- | --- |
| `instant` | 80 | press feedback, colour swaps |
| `fast` | 120 | hover, tooltip, focus |
| `base` | 200 | menus, tabs, small enters |
| `moderate` | 320 | dialogs, drawers, toasts |
| `slow` | 480 | page/section reveals |
| `hero` | 800 | landing hero choreography (Stage 6) |

| Easing | Curve | Use |
| ------ | ----- | --- |
| `--uq-ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | **default for entering** |
| `--uq-ease-in` | `cubic-bezier(0.7, 0, 0.84, 0)` | exits (duration = 60 % of the enter) |
| `--uq-ease-inout` | `cubic-bezier(0.65, 0, 0.35, 1)` | on-screen moves, trace |
| `--uq-ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | colour/opacity |
| `--uq-ease-spring` | `linear(0, 0.009, 0.035 2.1%, 0.141 4.4%, 0.281 6.7%, 0.723 12.9%, 0.938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163 27%, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, 0.991, 0.977 51%, 0.974 53.8%, 0.975 57.1%, 0.997 69.8%, 1.003 76.9%, 1)` | small elements only (overshoot ≤ 16 %) |

Springs (framer-motion): `snappy {stiffness 520, damping 38, mass 0.8}` (controls, tab slider) · `smooth {stiffness 260, damping 30}` (drawers, layout) · `gentle {stiffness 140, damping 22}` (landing parallax) · `magnet {stiffness 300, damping 20, mass 0.6}` (magnetic buttons).

### 4.2 Rules

- **Zero layout shift:** animate only `transform`, `opacity`, `filter` (≤ 8 px blur), `clip-path`, `background-position`. Never `width/height/top/left/margin/padding`. Reserve space (skeletons match final dimensions). Exception: a *user-initiated* disclosure may animate `grid-template-rows: 0fr → 1fr` inside its own `contain: layout` box.
- Enter = `ease-out`, exit = `ease-in` at 60 % duration. Stagger 40 ms × ≤ 8 items, then all at once. Entrance offset ≤ 8 px (≤ 24 px for hero). Press = `scale(.97)`, 80 ms. Route transition = opacity + 8 px Y, 200–280 ms.
- Looping animation exists only for *live* things: pulse dot (2.4 s), trace head (3 s), skeleton shimmer (1.4 s, only while data is loading). Nothing loops at rest.
- Magnetic button (opt-in prop, landing/hero only): radius 80 px, pull ≤ 0.25 × offset, `magnet` spring, disabled on touch and reduced motion.
- Parallax ≤ 24 px, landing only. Custom cursor landing only, fine pointer only, never over inputs.
- Lenis (landing only): never active inside dialogs, inputs, scroll areas (`data-lenis-prevent`).

### 4.3 `prefers-reduced-motion: reduce` mapping (global rule in `base.scss` + `<MotionConfig reducedMotion="user">` in `root.tsx`)

| Normal | Reduced |
| ------ | ------- |
| transform/slide/scale enters | opacity fade ≤ 120 ms |
| springs | no spring; instant or ≤ 120 ms fade |
| looping pulse / shimmer / trace head | static (pulse dot = solid dot, shimmer = flat `surface-3`, trace = static gradient) |
| magnetic, parallax, custom cursor, marquee | disabled / static |
| Lenis smooth scroll | native scroll |
| 3D scene | static poster (the CSS/SVG art layer) |
| `scroll-behavior: smooth` | `auto` |

---

## 5. Component conventions

States for every interactive component: **default · hover · active/pressed · focus-visible · disabled · loading · error** (all designed, none left to browser defaults).

- **Button** (keep cva API: variants `default|destructive|outline|secondary|ghost|link`, sizes `default|sm|lg|icon`; add `magnetic?: boolean`). `default` ⇒ solid Signal (`--uq-grad-signal`, `--uq-on-primary`, e1; hover `--uq-primary-hover` + 1 px inner highlight; one per view). `secondary` ⇒ `surface-3` + border. `outline` ⇒ transparent + `--uq-control-border`. `ghost` ⇒ transparent, hover `--uq-hover`. `destructive` ⇒ `--uq-danger` + `--uq-on-danger`. Heights `md 36 / sm 28 / lg 44`. Loading ⇒ spinner replaces icon, width locked, `aria-busy`.
- **Input / Textarea / Select**: height 36 (textarea min 72), bg `surface-2` (dark) / `surface-1` (light), border `--uq-control-border` (hover: `--uq-text-muted`) → focus ring per §2.5, placeholder `--uq-text-muted`, error ⇒ `--uq-danger` border + icon + message (`aria-invalid`, `aria-describedby`).
- **Dialog**: glass, `--uq-e3`, radius `xl`, widths 440 / 600 / 840, scrim `--uq-scrim` + 4 px blur, enter 200 ms (opacity + scale .98→1 + Y 8), exit 120 ms. Radix focus trap, Esc closes, focus returns to trigger. Title always present (visually hidden if needed). Mobile (< 640): bottom sheet, radius `xl` top, drag handle.
- **Popover / Dropdown / Menu**: glass, `--uq-e2`, radius `xl`, items 32 px high, radius `md`, shortcut hints in mono `xs` right-aligned, destructive items last and separated.
- **Tooltip**: `surface-4`, `xs` text, 200 ms delay (existing), no glass, `role="tooltip"`; icon-only buttons always have `aria-label` *and* tooltip.
- **Toast** (react-toastify skin): glass, e2, 2 px left stripe in status colour, icon + text, bottom-right (bottom-center < 640), progress = Trace.
- **Tabs**: underline style, active = 2 px Signal bar that *slides* with `layoutId` (spring `snappy`); `TabsWithSlider` keeps pill slider restyled with `surface-3`. Keyboard arrows per Radix.
- **Badge / StatusIndicator**: pill, mono `2xs` uppercase, icon + label. Variants `live` (Signal + pulse dot), `building` (Ember), `done` (success), `warn`, `error`, `idle` (muted).
- **Skeleton**: `surface-3` base, shimmer `--uq-grad-sheen` sweep via `background-position`, same radius/size as content.
- **Header** (52 px): transparent over field, becomes glass + bottom hairline once the page or chat has scrolled / started. Logo is the SVG mark + wordmark (Stage 2 replaces PNGs; both themes).
- **Sidebar**: `surface-1`, 1 px right border, 280 px, items 32 px, active item has a 2 px Signal left bar. Slide with spring `smooth`.
- **Chat message**: user = right-aligned `surface-3` bubble radius `lg`; assistant = no bubble (text on canvas) with an artifact card (`surface-2`, hairline) for file/command actions; action rows use the status badges (running = Ember pulse, done = success check, failed = danger x).
- **Prompt composer**: glass on `/`; while streaming the border becomes a Trace and the send button glows Signal (the only glow on screen).
- **Workbench chrome**: `surface-1`, panel headers 36 px, resize handle 1 px hairline that thickens to 2 px Signal on hover/drag.
- **Empty states**: `.uq-field` mini-canvas, duotone Phosphor icon 24–32 px, title (display `lg`), one-line explanation, at most one action.
- **Icons**: Phosphor via UnoCSS `i-ph:*` (existing). Sizes 14/16/20/24. Weights: `regular` default, `bold` ≤ 14 px, `duotone` only for empty states and feature art. Custom icons stay `i-unqops:*`. No emoji icons. Decorative icons `aria-hidden`.
- **Links**: `--uq-primary`, underline on hover/focus, external links show an arrow icon.
- **Kbd**: mono `xs`, `surface-3`, 1 px border, radius `sm`, bottom border 2 px.

Accessibility baseline (every stage): `:focus-visible` rings, ≥ AA contrast, labels for every control, landmarks (`header`, `nav`, `main`, `aside`), skip link (Stage 2), `lang="en"`, no colour-only status, ≥ 44 px coarse-pointer targets, live regions for toasts/streaming status, `forced-colors` safe borders.

---

## 6. Folder & naming conventions

```
app/styles/
  tokens.scss        Layer 1 (--uq-*, both themes)            [stage 2]
  fonts.scss         @font-face + fallbacks                    [stage 2]
  base.scss          reset additions, focus, selection, scrollbars, reduced-motion  [stage 2]
  surfaces.scss      .uq-glass .uq-field .uq-grain .uq-trace .uq-ticks .uq-bento .uq-tnum  [stage 2]
  motion.scss        keyframes + --uq-dur/ease                  [stage 2]
  variables.scss     Layer 2 legacy map (values re-pointed)     [stage 2]
  z-index.scss       the only place z numbers live             [stage 2]
app/lib/motion/      tokens.ts, variants.ts, hooks (useMagnetic, useReducedMotionSafe)  [stage 2/6]
app/components/brand/    Logo, Wordmark, TraceLine, CornerTicks, PulseDot, CarbonField   [stage 2]
app/components/system/   SkipLink, RouteError (ErrorBoundary), NotFound               [stage 2]
app/components/ui/       primitives (restyle in place, same names/props)              [stage 3]
app/components/landing/  landing sections; landing/scene/* = lazy R3F chunk (client-only)  [stage 5/6]
app/content/             ALL marketing copy: landing.ts, faq.ts, integrations.ts, index.ts   [stage 5]
app/routes/welcome.tsx   landing route (never displaces `/`)                          [stage 5]
public/fonts/            self-hosted woff2 + LICENSES.md                              [stage 2]
qa/                      Playwright + Lighthouse + summary scripts (.mjs, own package.json)  [stage 1]
docs/redesign/           STATE.md, INVENTORY.md, DESIGN.md, baseline/
```
- Components `PascalCase.tsx`; hooks `useThing.ts`; browser-only `*.client.tsx`; CSS Modules `Component.module.scss` only for component-local keyframes; global custom classes use the `uq-` prefix.
- Utility colours in TSX: `bg-uq-surface-2`, `text-uq-text-muted`, `border-uq-border`, `text-uq-primary`, `ring-uq-focus`. Legacy `unqops-elements-*` utilities keep working; **no new usage** after Stage 3.
- Do not rename or remove any exported component, prop or element id listed in INVENTORY §10.
- three / @react-three/fiber / drei / Lenis are imported **only** under `app/components/landing/` (lazy, `React.lazy` + `ClientOnly`), never from `root.tsx`, `ui/`, or the app shell.
- Dependencies: keep the stack. Any addition must be logged in STATE.md with size (gz) and reason. Planned (Stage 5–6 only): `three`, `@react-three/fiber`, `@react-three/drei`, `lenis` (landing chunk only).

---

## 7. Content rules

- **One module:** all marketing copy lives in `app/content/` (typed objects; components render, never write copy). Agent-authored copy is listed in STATE.md for review.
- **Facts available** (from README/FAQ/code, safe to state): runs in the browser via WebContainer; multi-provider LLM support (Anthropic, OpenAI, Google, Mistral, Cohere, DeepSeek, xAI, Groq, Hugging Face, Hyperbolic, Together, Perplexity, OpenRouter, Amazon Bedrock, Ollama, LM Studio, OpenAI-compatible endpoints, GitHub models); editor + terminal + live preview; file diff; image attachments; export ZIP / GitHub / local folder; deploy to Netlify and Vercel; Supabase connection; MCP tools; Git import; open source, MIT licensed; Cloudflare Pages / Docker / local deploy.
- **"Works with"** row = real providers/integrations above, as text/wordmarks set in our fonts (no third-party logo files).
- **Never invent:** customers, logos, testimonials, ratings, user counts, speed/latency/uptime numbers, prices, security or compliance claims, "trusted by".
- **Omit** Pricing and Testimonials (no data in repo). Honest substitutes: Works with, Principles, FAQ, "Open source — MIT".
- **Banned words:** revolutionize, supercharge, game-changing, next-gen, seamless, effortless(ly), unleash, cutting-edge, magic, 10x, "AI-powered" as a headline, lorem ipsum, TODO.
- Buttons: verb + object, sentence case, ≤ 3 words. Errors: what happened, what to do. Empty states: one sentence, one action.

---

## 8. Stage checklist (what each later stage must prove)

| Stage | Proof |
| ----- | ----- |
| 2 | `grep -c "fonts.googleapis" app/root.tsx` = 0; `crossOriginIsolated` still true on `/`; 404 + error pages render; skip link works; both themes pass AA on `/`; CI green vs baseline |
| 3 | every `ui/*` primitive has all states; no `BackgroundRays` import left in shell; dialogs trap focus + Esc |
| 4 | no `purple|violet|indigo` classes; CodeMirror/xterm/shiki mapped to §2.7; each INVENTORY §9 state restyled |
| 5 | `/welcome` renders without WebGL, no horizontal scroll 360–1920, content only from `app/content` |
| 6 | initial `/welcome` JS ≤ ~200 KB gz excl. 3D chunk; DPR ≤ 1.5; reduced-motion static |
| 7 | zero axe serious/critical, Lighthouse targets, visual QA ≥ 9/10 per screen |
