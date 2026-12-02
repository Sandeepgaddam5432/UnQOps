# Redesign QA · `23dfc2e`

- Tested commit: `23dfc2e8e9975ae41822191c6d7fa473d6d31891` on `redesign/futuristic-ui-v1`
- Run: https://github.com/Sandeepgaddam5432/UnQOps/actions/runs/46797662247
- Date: 2026-12-02T02:55:14.081Z
- Baseline: `5d45b55` (qa/baseline.json)

## Pipeline

| Step | Result | Detail | Baseline Δ |
| ---- | ------ | ------ | ---------- |
| install | ✅ | 9 s | |
| typecheck (`tsc`) | ⚠️ | 1 error(s): `functions/[[path]].ts:5 TS2307 Cannot find module '../build/server' or its corresponding type declarations.` | = baseline |
| lint (`eslint app`) | ⚠️ | 8 error(s), 0 warning(s) in 8 file(s) | = baseline |
| tests (vitest) | ⚠️ | 30/31 passed · failing: message-parser.spec.ts › StreamingMessageParser invalid or incomplete artifacts should correctly parse chunks and strip out unqops artifacts | = baseline |
| production build | ✅ | 48 s |  |
| serve (wrangler pages dev) + `/api/health` | ✅ | | |
| COOP/COEP on `/` | ✅ | COOP `same-origin`, COEP `require-corp`, crossOriginIsolated=true | |
| Playwright tour | ✅ | 181 s, 21 page captures | |
| Lighthouse | ✅ | 159 s | |

## Client bundle

JS: **3147.4 KB gz** (13752.9 KB raw, 321 files) · = baseline KB vs baseline · CSS: **60.6 KB gz** · fonts: 0.0 KB

| Largest JS chunks | gz |
| ----------------- | -- |
| `Header-BHrMYVe0.js` | 1082.0 KB |
| `wasm-CG6Dc4jp.js` | 224.9 KB |
| `emacs-lisp-BX77sIaO.js` | 192.3 KB |
| `components-xz3w7t4N.js` | 80.7 KB |
| `wolfram-C3FkfJm5.js` | 75.2 KB |
| `index.es-CFvIDR7M.js` | 50.3 KB |

## Route × viewport

Axe column = critical/serious/moderate/minor violation rules. Overflow = horizontal scroll at that viewport.

| Route | Theme/state | VP | HTTP | Console err | Failed req | Overflow | Axe c/s/m/m | Screenshot |
| ----- | ----------- | -- | ---- | ----------- | ---------- | -------- | ----------- | ---------- |
| `/` | dark | 375 | 200 | 2 | 1 | ✅ | 2/1/2/0 | [img](shots/home__375.webp) |
| `/` | dark | 768 | 200 | 2 | 1 | ✅ | 2/2/2/0 | [img](shots/home__768.webp) |
| `/` | dark | 1440 | 200 | 2 | 1 | ✅ | 2/2/2/0 | [img](shots/home__1440.webp) |
| `/` | light | 1440 | 200 | 2 | 1 | ✅ | 2/1/2/0 | [img](shots/home__1440__light.webp) |
| `/` | dark / sidebar-open | 1440 | 200 | 2 | 1 | ✅ | 2/2/2/0 | [img](shots/home__1440__sidebar-open.webp) |
| `/chat/qa-missing` → `/` | dark | 375 | 200 | 2 | 2 | ✅ | 2/2/2/0 | [img](shots/chat-missing__375.webp) |
| `/chat/qa-missing` → `/` | dark | 768 | 200 | 2 | 2 | ✅ | 2/3/2/0 | [img](shots/chat-missing__768.webp) |
| `/chat/qa-missing` → `/` | dark | 1440 | 200 | 2 | 2 | ✅ | 2/3/2/0 | [img](shots/chat-missing__1440.webp) |
| `/git` → `/` | dark | 375 | 200 | 3 | 8 | ✅ | 2/1/2/0 | [img](shots/git__375.webp) |
| `/git` → `/` | dark | 768 | 200 | 3 | 8 | ✅ | 2/2/2/0 | [img](shots/git__768.webp) |
| `/git` → `/` | dark | 1440 | 200 | 3 | 8 | ✅ | 2/2/2/0 | [img](shots/git__1440.webp) |
| `/git` → `/` | light | 1440 | 200 | 3 | 8 | ✅ | 2/1/2/0 | [img](shots/git__1440__light.webp) |
| `/webcontainer/preview/qa-demo` | dark | 375 | 200 | 3 | 0 | ✅ | 0/2/2/0 | [img](shots/wc-preview__375.webp) |
| `/webcontainer/preview/qa-demo` | dark | 768 | 200 | 3 | 0 | ✅ | 0/2/2/0 | [img](shots/wc-preview__768.webp) |
| `/webcontainer/preview/qa-demo` | dark | 1440 | 200 | 3 | 0 | ✅ | 0/2/2/0 | [img](shots/wc-preview__1440.webp) |
| `/webcontainer/connect/qa-demo` | dark | 375 | 200 | 1 | 0 | ✅ | 0/0/2/0 | [img](shots/wc-connect__375.webp) |
| `/webcontainer/connect/qa-demo` | dark | 768 | 200 | 1 | 0 | ✅ | 0/0/2/0 | [img](shots/wc-connect__768.webp) |
| `/webcontainer/connect/qa-demo` | dark | 1440 | 200 | 1 | 0 | ✅ | 0/0/2/0 | [img](shots/wc-connect__1440.webp) |
| `/__qa-not-found` | dark | 375 | 404 | 2 | 0 | ✅ | 0/1/2/0 | [img](shots/not-found__375.webp) |
| `/__qa-not-found` | dark | 768 | 404 | 2 | 0 | ✅ | 0/1/2/0 | [img](shots/not-found__768.webp) |
| `/__qa-not-found` | dark | 1440 | 404 | 2 | 0 | ✅ | 0/1/2/0 | [img](shots/not-found__1440.webp) |
| `/welcome` | – | – | – | – | – | – | – | _skipped: not built yet (404)_ |
| `/api/health` | api | – | 200 | – | – | – | – | – |

## Axe violations (aggregated)

| Rule | Impact | Captures | Nodes | Example |
| ---- | ------ | -------- | ----- | ------- |
| `button-name` – Buttons must have discernible text | critical | 12 | 12 | `.p-1\.5` |
| `image-alt` – Images must have alternative text | critical | 12 | 12 | `img[height="20"]` |
| `aria-input-field-name` – ARIA input fields must have an accessible name | serious | 12 | 24 | `div[aria-controls="provider-listbox"]` |
| `document-title` – Documents must have <title> element to aid in navigation | serious | 9 | 9 | `html` |
| `color-contrast` – Elements must meet minimum color contrast ratio thresholds | serious | 7 | 7 | `.gap-4.flex-col.items-center > .text-gray-500` |
| `frame-title` – Frames must have an accessible name | serious | 3 | 3 | `iframe iframe` |
| `landmark-one-main` – Document should have one main landmark | moderate | 21 | 24 | `html` |
| `region` – All page content should be contained by landmarks | moderate | 15 | 69 | `#intro` |
| `page-has-heading-one` – Page should contain a level-one heading | moderate | 6 | 9 | `html` |

## Console / page errors

- `Access to image at 'https://cdn.simpleicons.org/supabase' from origin 'http://127.0.0.1:8788' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resou` — home, chat-missing, git
- `Failed to load resource: net::ERR_FAILED @ https://cdn.simpleicons.org/supabase` — home, chat-missing, git
- `A bad HTTP response code (403) was received when fetching the script. @ ` — wc-preview
- `TypeError: Failed to register a ServiceWorker for scope ('https://qa-demo.local-credentialless.webcontainer-api.io/') with script ('https://qa-demo.local-credentialless.webcontainer-api.io/.localservi` — wc-preview
- `Failed to load resource: the server responded with a status of 403 () @ https://qa-demo.local-credentialless.webcontainer-api.io/.localservice@sw-install-error.88d3a49b591611919d7d64c44b90ff5f` — wc-preview
- `Failed to load resource: the server responded with a status of 404 (Not Found) @ http://127.0.0.1:8788/__qa-not-found` — not-found
- `Fn @ http://127.0.0.1:8788/assets/components-xz3w7t4N.js` — not-found

## Page errors (uncaught)

- `Error: This page must have an opener. You must serve it with appropriate headers` — wc-connect

## Failed requests

- `net::ERR_FAILED https://cdn.simpleicons.org/supabase` — home, chat-missing, git
- `net::ERR_ABORTED http://127.0.0.1:8788/?_data=routes%2F_index` — chat-missing
- `net::ERR_ABORTED blob:https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/c7543e29-914e-4a9a-b697-f839cfda4f73` — git
- `net::ERR_ABORTED blob:https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/56ceab4d-b679-4975-82d3-9c798671e3b3` — git
- `net::ERR_ABORTED blob:https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/9c5213f5-bcab-457d-b83a-3265312827aa` — git
- `net::ERR_ABORTED blob:https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/0c1f66ab-3823-422b-82be-aa7e30603bdc` — git
- `net::ERR_ABORTED blob:https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/94452106-9aea-4db8-8385-cff74143ffac` — git
- `net::ERR_ABORTED https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/blitz.343e849c.js` — git
- `net::ERR_ABORTED https://stackblitz.com/.localservice@preview.shared_worker.343e849c.js` — git
- `net::ERR_ABORTED blob:https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/e72e32b0-55d0-4177-8efc-6546e67a410d` — git
- `net::ERR_ABORTED blob:https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/b543093e-6887-45b5-86d3-28a5657299e4` — git
- `net::ERR_ABORTED blob:https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/d4186c62-109b-4a10-8be7-857f5cd6d83f` — git
- `net::ERR_ABORTED blob:https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/e7196618-b2fd-415a-94ff-f953a8523803` — git
- `net::ERR_ABORTED blob:https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/5864c961-c8f2-413d-b224-6c999ee24151` — git
- `net::ERR_ABORTED blob:https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/05207fef-9210-406b-8737-deabc82371aa` — git

## HTTP ≥ 400 responses

- `403 https://qa-demo.local-credentialless.webcontainer-api.io/.localservice@sw-install-error.88d3a49b591611919d7d64c44b90ff5f8e939906.html` — wc-preview
- `404 http://127.0.0.1:8788/__qa-not-found` — not-found

## Lighthouse

| Route | Form | Perf | A11y | BP | SEO | LCP | CLS | TBT | FCP | Payload |
| ----- | ---- | ---- | ---- | -- | --- | --- | --- | --- | --- | ------- |
| `/` | mobile | 30 | 84 | 100 | 91 | 38.01 s | 0.025 | 1505 ms | 11.39 s | 8344.6 KB |
| `/` | desktop | 57 | 84 | 100 | 91 | 6.35 s | 0.004 | 156 ms | 2.20 s | 8342.9 KB |
| `/git` | mobile | 33 | 84 | 100 | 91 | 47.48 s | 0.025 | 1041 ms | 18.37 s | 9550.3 KB |
| `/git` | desktop | 57 | 84 | 100 | 91 | 8.40 s | 0.004 | 105 ms | 2.28 s | 9550.8 KB |
| `/welcome` | – | _skipped: not built yet (404)_ | | | | | | | | |

- `/` mobile audits < 90: first-contentful-paint (0), largest-contentful-paint (0), speed-index (5), total-blocking-time (14), max-potential-fid (5), interactive (0), mainthread-work-breakdown (0), bootup-time (0), largest-contentful-paint-element (0), unsized-images (50), valid-source-maps (0), aria-input-field-name (0)
- `/` desktop audits < 90: first-contentful-paint (22), largest-contentful-paint (3), speed-index (23), total-blocking-time (88), interactive (23), largest-contentful-paint-element (0), unsized-images (50), valid-source-maps (0), aria-input-field-name (0), button-name (0), image-alt (0), total-byte-weight (50)
- `/git` mobile audits < 90: first-contentful-paint (0), largest-contentful-paint (0), speed-index (0), total-blocking-time (26), max-potential-fid (9), interactive (0), redirects (0), mainthread-work-breakdown (0), bootup-time (0), largest-contentful-paint-element (0), unsized-images (50), valid-source-maps (0)
- `/git` desktop audits < 90: first-contentful-paint (19), largest-contentful-paint (1), speed-index (8), interactive (9), redirects (0), mainthread-work-breakdown (0), bootup-time (0), largest-contentful-paint-element (0), unsized-images (50), valid-source-maps (0), aria-input-field-name (0), button-name (0)

## Screenshots

All files are in `shots/` (webp, ≤ 1000 px wide). Naming: `<route>__<viewport>[__light][__<state>].webp`.
