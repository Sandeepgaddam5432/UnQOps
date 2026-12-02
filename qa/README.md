# qa/ — redesign QA harness

Runs **only in GitHub Actions** (`.github/workflows/redesign-qa.yml`); do not run Playwright/Lighthouse/builds on small sandboxes.

| File | Purpose |
| ---- | ------- |
| `routes.mjs` | routes × viewports × states to visit (extend per stage; keep ids stable) |
| `run.mjs` | Playwright tour: status, console errors, failed requests, overflow, axe, COOP/COEP, webp screenshots |
| `lighthouse.mjs` | Lighthouse mobile + desktop on routes flagged `lighthouse` |
| `collect.mjs` | parses tsc / eslint / vitest / build logs + bundle sizes → `meta.json`, `baseline-candidate.json` |
| `summary.mjs` | writes `summary.md` (compares with `baseline.json` when present) |
| `contrast.mjs` | instant WCAG check of every token pair promised in `docs/redesign/DESIGN.md` — safe to run locally |
| `ci/*.sh` | step wrapper, server launcher, orphan-branch publisher |

Results are force-pushed to the orphan branch `redesign-qa-results` (one commit per run, message contains the tested SHA).
