# Changelog — Design System Migration

One entry per working session. Newest at the top.

---

## Session 1b — CI fix: `pnpm-lock.yaml` synchronisation

**Trigger:** Cloudflare Pages build failed at `pnpm install`:

```
ERR_PNPM_OUTDATED_LOCKFILE  Cannot install with "frozen-lockfile" because
pnpm-lock.yaml is not up to date with package.json
```

**Cause:** session 1 edited `package.json` (+tailwindcss, +@tailwindcss/vite,
+tw-animate-css, +@radix-ui/react-slot, +@iconify-json/simple-icons,
−@unocss/reset) but the lockfile was never regenerated — there was no `pnpm`
and no working `npm` in the authoring environment.

**Fix:** vendored the standalone pnpm 9.4.0 CLI (downloaded the npm tarball with
`curl`, ran `node bin/pnpm.cjs`) and regenerated only the lockfile:

```bash
node /tmp/pnpm/package/bin/pnpm.cjs install --lockfile-only --ignore-scripts
```

**Drift audit** (old lockfile vs new):

| Check | Result |
|---|---|
| `vite` | `5.4.19` → `5.4.19` ✅ |
| `react` | `18.3.1` → `18.3.1` ✅ |
| `@remix-run/*` | `2.16.8` → `2.16.8` ✅ |
| Packages removed | **none** ✅ |
| Packages added | 33 — exactly the Tailwind/lightningcss/oxide stack + `@iconify-json/simple-icons` ✅ |
| Real version changes | 0 (only peer-suffix strings changed, e.g. `jiti@1.21.7` → `jiti@2.7.0`) |

**Validated:** `pnpm install --frozen-lockfile --lockfile-only` exits `0`,
which is the exact check Cloudflare performs.

**Lesson for future sessions:** any `package.json` dependency edit **must** be
followed by a lockfile regeneration, otherwise CI fails before compiling a
single line. Add to the pre-push checklist:

```bash
pnpm install --frozen-lockfile --lockfile-only   # must exit 0
```

---

## Session 1 — Foundation: UnoCSS → Tailwind v4 + shadcn token layer

**Scope:** Phases 1–5. No component redesign yet (that is Phase 6).

**Verification:** ⚠️ written without `node_modules`; `pnpm dev` not run.
First task next session = `04-verify.md` §2.

### Created

| File | Purpose |
|---|---|
| `app/styles/globals.css` | Tailwind v4 entry: preflight, `@custom-variant dark`, static palette, shadcn semantic tokens (light + dark), `@theme inline` bridge, `@layer base`, `@utility` ports |
| `app/styles/brand-icons.scss` | 24 `i-unqops:*` brand icons as CSS masks (`:where()` ⇒ specificity 0), replaces UnoCSS `presetIcons` for this collection |
| `DESIGN_MIGRATION/` | this documentation set |

### Modified

| File | Change |
|---|---|
| `app/styles/variables.scss` | **rewritten.** 214 lines of duplicated light/dark `theme('colors.*')` → one `:root` mapping onto shadcn tokens + per-theme ANSI palette + layout constants |
| `app/styles/index.scss` | `+@use 'brand-icons.scss'` |
| `app/styles/components/editor.scss` | 6× `theme('colors.…')` → `var(--color-gray-*)` / `rgb(… / α)` |
| `app/styles/components/toast.scss` | `--at-apply: shadow-md` → inline `box-shadow` |
| `app/components/chat/BaseChat.module.scss` | `--at-apply: unqops-ease-cubic-bezier` → inline `transition-timing-function` |
| `app/components/chat/ChatBox.tsx` | `rounded-4px` → `rounded-[4px]`; `bg-accent-500` → `bg-teal-500` |
| `app/components/ui/Dialog.tsx` | `accent-*` → `teal-*` |
| `app/components/chat/CodeBlock.tsx` | `accent-*` → `teal-*` |
| `app/components/chat/SendButton.client.tsx` | `accent-*` → `teal-*` |
| `app/components/chat/ToolInvocations.tsx` | `accent-*` → `teal-*` |
| `app/components/chat/UserMessage.tsx` | `accent-*` → `teal-*` |
| `app/components/chat/chatExportAndImport/ExportChatButton.tsx` | `accent-*` → `teal-*` |
| `app/components/deploy/DeployButton.tsx` | `accent-*` → `teal-*` |
| `app/components/workbench/Workbench.client.tsx` | `accent-*` → `teal-*` |
| `app/components/@settings/tabs/data/DataTab.tsx` | `accent-*` → `teal-*` |
| `app/root.tsx` | `−@unocss/reset` · `+globals.css?url` (first in `links`) · `+index.scss?url` (last) · `+virtual:uno.css` · Inter → **Geist / Geist Mono** |
| `uno.config.ts` | **rewritten.** `presetUno`/`shortcuts`/`rules`/`theme` removed. `presetIcons` only (551 icon usages) |
| `vite.config.ts` | `+tailwindcss()` as first plugin · `UnoCSS()` kept for icons only |
| `vite-electron.config.ts` | same |
| `package.json` | `+tailwindcss@^4.3.5` `+@tailwindcss/vite@^4.3.5` `+tw-animate-css@^1.4.0` `+@radix-ui/react-slot@^1.1.2` `+@iconify-json/simple-icons` · `−@unocss/reset` · `engines.node: >=18.18 → >=20` |
| `.github/workflows/electron.yml` | `node-version: 18.18.0 → '20'` |

### Investigation that drove the decisions

- `unocss@0.61.9` source audit: `size-4` ✅, `data-[…]:` ✅, but `has-*`, `in-*`,
  `not-*`, `nth-*`, `starting:`, `shadow-xs` ❌, and `@theme`/`@custom-variant`
  not parsed → **not viable** for shadcn v4 parity.
- Icon inventory: `i-ph:` 514, `i-unqops:` 20, `i-svg-spinners:` 12, `i-si:` 5
  → UnoCSS must stay as an icon generator (ADR-002).
- UnoCSS-only utility scan: **1** offender (`rounded-4px`).
- `dark:` usage scan: **898 occurrences / 58 files** → variant remap instead of
  a rename (ADR-003).
- Token usage scan: **113 files** use `unqops-elements-*` → bridge (ADR-004).
- `theme('…')` usage: **109** in `variables.scss`, **6** in `editor.scss`.

### Left intentionally broken / incomplete

- Phase 6+ unreviewed — components are still the bolt-era ones, now re-skinned by
  the token bridge.
- 21 `teal-*` usages remain (legacy brand, Phase 7).
- ~297 `purple-*` usages remain (Phase 7.3).
- CodeMirror still uses `vscodeDark` / `vscodeLight` (Phase 7.4).
