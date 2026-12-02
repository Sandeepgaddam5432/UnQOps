# Redesign state — `redesign/futuristic-ui-v1`

> The single source of truth between runs. Every run reads this first and updates it last.
> Binding contract: `DESIGN.md`. What exists today: `INVENTORY.md`. QA harness: `qa/` + `.github/workflows/redesign-qa.yml`.

| Stage | Name | Status |
| ----- | ---- | ------ |
| 1 | Recon, contract, QA pipeline | **COMPLETE** |
| 2 | Foundations + resilience | NOT STARTED |
| 3 | Primitives + app shell | NOT STARTED |
| 4 | Core screens | NOT STARTED |
| 5 | Landing `/welcome` (no WebGL) | NOT STARTED |
| 6 | 3D + motion | NOT STARTED |
| 7 | QA, polish, final | NOT STARTED |

Branch created from `main` @ `b404698`.

## Stage 1 — what was done

- Verified project facts (all matched the brief) and wrote **INVENTORY.md** (routes, shell, 40+ ui primitives, overlays, forms, every loading/empty/error state, do-not-touch list, baseline findings §12).
- Wrote **DESIGN.md** "Live Trace": concept, 3 testable principles, exact hex tokens (dark + light, AA-verified by `node qa/contrast.mjs`), primitive scales, gradients, fonts (Bricolage Grotesque / Instrument Sans / JetBrains Mono, self-hosted latin woff2), fluid type scale, 4-pt spacing, radii, z-index ladder, elevation, code/ANSI palette, **exact legacy-token map** (`--unqops-elements-*` → `--uq-*`), surface rules (allowed/forbidden), motion tokens + reduced-motion table, component conventions, folder/naming conventions, content rules.
- Built the QA pipeline: `.github/workflows/redesign-qa.yml` (push to `redesign/**` except docs-only pushes, + manual dispatch; `permissions: contents: write`; 6 GB heap; reporting steps `if: always()`; concurrency cancels superseded runs) and `qa/` (Playwright tour × 3 viewports, axe, COOP/COEP + `crossOriginIsolated` assertion, Lighthouse mobile+desktop, bundle sizes, summary generator, orphan-branch publisher). Existing workflows do not trigger on `redesign/**` (checked), so no noise.
- Ran the pipeline on `5d45b55` — success (≈ 7 min). Results branch: `redesign-qa-results` (force-pushed each run; **baseline copy kept in `docs/redesign/baseline/`** so the "before" screenshots survive).
- No application code was touched.

## BASELINE (commit `5d45b55`, "before" — do not edit; later stages compare to `qa/baseline.json`)

| Check | Baseline |
| ----- | -------- |
| `tsc` | 1 error — `functions/[[path]].ts` can't find `../build/server` (typecheck runs *before* build in CI, as documented) |
| `eslint app` | 8 errors / 0 warnings in 8 files (prettier-as-eslint) |
| vitest | 30 / 31 pass — `message-parser.spec.ts` "invalid or incomplete artifacts" fails |
| build | ✅ 43 s |
| serve + `/api/health` | ✅ |
| COOP / COEP on `/` | ✅ `same-origin` / `require-corp`, `crossOriginIsolated = true` |
| Client bundle | JS 3.1 MB gz (321 files; `Header-*.js` ≈ 1.08 MB gz), CSS 61 KB gz, fonts 0 |
| Axe (21 captures, rule counts) | critical 24 · serious 31 · moderate 42 · minor 0 |
| Console/page errors · failed requests | 46 · 43 (mostly supabase icon CORS/COEP + WebContainer iframes) |
| Horizontal overflow (page level) | 0 / 21 (but inner clipping at 375 px on `/`, see below) |
| Lighthouse `/` | mobile P33 · A84 · BP100 · SEO91 · LCP 37 s (throttled) · CLS .025 · TBT 1060 ms; desktop P59 · A84 · BP100 · SEO91 · LCP 6.2 s |
| Lighthouse `/git` | mobile P36 · A84 · BP100 · SEO91; desktop P58 · A84 · BP100 · SEO91 |

Screenshots (21 webp): `docs/redesign/baseline/shots/`. Full summary: `docs/redesign/baseline/summary.md`. Raw: `meta.json`, `lighthouse.json`.

Visual baseline notes (viewed): purple blurred rays top of canvas; default system sans; centred "Where ideas begin" headline; prompt box with provider selects; import buttons clipped at 375 px; unmatched route = unstyled "404 Not Found"; light-theme variants exist.

## Decisions

1. Concept **"Live Trace"** — light means live; Ember (building) → Signal (live) hairline is the signature; blueprint corner ticks + carbon grain; no purple, no blobs.
2. Signal `#2EE6C5` (dark) / `#006B57` (light) replaces the old teal accent family; Ember `#FF7A45` / `#B03708` is the secondary state colour.
3. Fonts self-hosted from fontsource tarballs (`npm pack`, latin woff2 only, copied to `public/fonts/`); fontsource packages are **not** added as dependencies.
4. `variables.scss` stays as the legacy-name layer so ~140 components re-theme without edits; `purple|violet|indigo` utility classes are swept in Stage 4.
5. QA publishes via the workflow's own `GITHUB_TOKEN` (ephemeral) to the orphan branch; typecheck runs before build to keep the documented 1-error baseline comparable.
6. Docs-only pushes (`docs/redesign/**`) do not trigger CI; always end a code stage with a code/qa commit that CI has seen.
7. Control outlines use a dedicated `--uq-control-border` (3:1 non-text contrast) instead of `border-strong`.

## Agent-authored copy (for your review)

None in the app yet (stage 1 touches no UI). The brand voice rules, concept name ("Live Trace"), colour names ("Signal", "Ember") and the Banned-words list in DESIGN.md §1/§7 are agent-authored proposals.

## New dependencies

- Root `package.json`: **none**.
- `qa/package.json` (CI only, never in the app bundle): `playwright`, `@axe-core/playwright`, `lighthouse`, `chrome-launcher`, `sharp` (lockfile committed; installed only in GitHub Actions).
- Planned (later, landing chunk only, to be logged with gz size): `three`, `@react-three/fiber`, `@react-three/drei`, `lenis`.

## Known issues / carry-overs (not caused by redesign)

- Baseline failures above (tsc 1, eslint 8, vitest 1).
- Supabase icon loaded from `cdn.simpleicons.org` is blocked by COEP → self-host in Stage 2/4.
- Axe criticals `button-name`, `image-alt`; serious `aria-input-field-name`, `document-title`, `color-contrast`, `frame-title` → Stages 2–4.
- 375 px: import-button row clipped; QA only catches page-level overflow (extend with inner-clipping check in Stage 7).
- `/webcontainer/connect/*` is a popup helper — console error when visited directly is expected; it also loads `@webcontainer/api` from jsDelivr (cross-origin, not under COEP).
- `.env.production` is tracked in `main` (template); never touched or staged.
- A pre-existing, unrelated branch `redesign/foundry` exists on the remote; it was not touched.

## Commands that worked

- Auth per command: `AUTH=$(printf 'x-access-token:%s' "$GITHUB_TOKEN" | base64 | tr -d '\n'); git -c credential.helper= -c http.extraheader="Authorization: Basic $AUTH" <push|fetch|ls-remote>` (the token has `workflow` scope: pushing `.github/workflows/*` worked).
- Poll CI: `ls-remote origin refs/heads/redesign-qa-results`, then `git fetch --depth 1 origin refs/heads/redesign-qa-results:refs/remotes/origin/redesign-qa-results` and check `git log -1 --format=%s` contains the full SHA. A run takes ≈ 7–8 min, so allow ~12 polls × 45 s (poll more if needed); the Actions API (`/actions/runs?branch=…`) shows live status.
- Local, instant checks: `node qa/contrast.mjs` (token contrast), `npx tsc --noEmit` / `npx eslint <changed files>` once deps are installed (not done in stage 1: no app code changed).
- Webp → png for viewing: `sharp` in a scratch dir.

## CI results log

| Commit | Run | Result |
| ------ | --- | ------ |
| `5d45b55` | #46796474860 | success — BASELINE (above) |

## Next: Stage 2 checklist (from DESIGN.md §6, §8)

`tokens.scss`, `fonts.scss` (+ `public/fonts`, metric fallbacks, remove Google Fonts links in `root.tsx`), `base.scss`, `surfaces.scss`, `motion.scss`, re-point `variables.scss` (§2.8) and `uno.config.ts` (`uq.*`, `accent`/`gray`/`ember` scales), rewrite `z-index.scss`, replace `BackgroundRays` with CSS carbon field, `<MotionConfig reducedMotion="user">`, `SkipLink` + landmarks + `<main>`, `RouteError`/`NotFound` (ErrorBoundary in `root.tsx`, keep 404 status), `lang`, document titles, SVG logo mark, self-host supabase icon, optional `DEFAULT_THEME='dark'`. Behaviour must stay identical; COOP/COEP untouched.
