# Redesign QA · `5d45b55`

- Tested commit: `5d45b5592f37e6e4f1720ad95b532c2269b33d8e` on `redesign/futuristic-ui-v1`
- Run: https://github.com/Sandeepgaddam5432/UnQOps/actions/runs/46796474860
- Date: 2026-12-02T02:45:30.665Z
- Baseline: _not recorded yet – this run is a baseline candidate_

## Pipeline

| Step | Result | Detail | Baseline Δ |
| ---- | ------ | ------ | ---------- |
| install | ✅ | 16 s | |
| typecheck (`tsc`) | ⚠️ | 1 error(s): `functions/[[path]].ts:5 TS2307 Cannot find module '../build/server' or its corresponding type declarations.` |  |
| lint (`eslint app`) | ⚠️ | 8 error(s), 0 warning(s) in 8 file(s) |  |
| tests (vitest) | ⚠️ | 30/31 passed · failing: message-parser.spec.ts › StreamingMessageParser invalid or incomplete artifacts should correctly parse chunks and strip out unqops artifacts |  |
| production build | ✅ | 43 s |  |
| serve (wrangler pages dev) + `/api/health` | ✅ | | |
| COOP/COEP on `/` | ✅ | COOP `same-origin`, COEP `require-corp`, crossOriginIsolated=true | |
| Playwright tour | ✅ | 179 s, 21 page captures | |
| Lighthouse | ✅ | 167 s | |

## Client bundle

JS: **3147.4 KB gz** (13752.9 KB raw, 321 files)  · CSS: **60.6 KB gz** · fonts: 0.0 KB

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
- `net::ERR_ABORTED blob:https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/02ceee5e-a85e-42da-8bee-9762a1db9904` — git
- `net::ERR_ABORTED blob:https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/72c269dc-b793-4935-8f59-d734570c9fcb` — git
- `net::ERR_ABORTED blob:https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/1eb1d4d1-abc6-458c-8fac-03c3d4f2924c` — git
- `net::ERR_ABORTED blob:https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/60422c7a-935e-4684-800c-2f9debeec52b` — git
- `net::ERR_ABORTED blob:https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/695a0844-1d3d-4f06-b333-51d2b48733c7` — git
- `net::ERR_ABORTED https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/blitz.343e849c.js` — git
- `net::ERR_ABORTED https://stackblitz.com/.localservice@preview.shared_worker.343e849c.js` — git
- `net::ERR_ABORTED blob:https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/f6ce3eea-8eb0-49be-aaf5-df0293b327c8` — git
- `net::ERR_ABORTED blob:https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/11e37b18-401a-49aa-91e6-33c7e0204588` — git
- `net::ERR_ABORTED blob:https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/84c46143-0ea0-4356-8366-4219c03365c8` — git
- `net::ERR_ABORTED blob:https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/c0a6d26a-9197-4eba-b920-ea63ae04499a` — git
- `net::ERR_ABORTED blob:https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/8e4fd328-af72-4561-8349-3f96d32cf611` — git
- `net::ERR_ABORTED blob:https://zpiughoqw4i5i83o6w8nngu1efc1vr-ztj3.w-credentialless-staticblitz.com/838f0657-9478-49a9-84c9-514c4a0cfa33` — git

## HTTP ≥ 400 responses

- `403 https://qa-demo.local-credentialless.webcontainer-api.io/.localservice@sw-install-error.88d3a49b591611919d7d64c44b90ff5f8e939906.html` — wc-preview
- `404 http://127.0.0.1:8788/__qa-not-found` — not-found

## Lighthouse

| Route | Form | Perf | A11y | BP | SEO | LCP | CLS | TBT | FCP | Payload |
| ----- | ---- | ---- | ---- | -- | --- | --- | --- | --- | --- | ------- |
| `/` | mobile | 33 | 84 | 100 | 91 | 37.14 s | 0.025 | 1060 ms | 10.62 s | 8343.8 KB |
| `/` | desktop | 59 | 84 | 100 | 91 | 6.21 s | 0.004 | 107 ms | 2.23 s | 8342.1 KB |
| `/git` | mobile | 36 | 84 | 100 | 91 | 47.31 s | 0.025 | 799 ms | 18.19 s | 9549.5 KB |
| `/git` | desktop | 58 | 84 | 100 | 91 | 8.08 s | 0.004 | 68 ms | 2.22 s | 9549.5 KB |
| `/welcome` | – | _skipped: not built yet (404)_ | | | | | | | | |

- `/` mobile audits < 90: first-contentful-paint (0), largest-contentful-paint (0), speed-index (7), total-blocking-time (25), max-potential-fid (12), interactive (0), mainthread-work-breakdown (0), bootup-time (0), largest-contentful-paint-element (0), unsized-images (50), valid-source-maps (0), aria-input-field-name (0)
- `/` desktop audits < 90: first-contentful-paint (21), largest-contentful-paint (3), speed-index (24), interactive (24), largest-contentful-paint-element (0), unsized-images (50), valid-source-maps (0), aria-input-field-name (0), button-name (0), image-alt (0), total-byte-weight (50), offscreen-images (50)
- `/git` mobile audits < 90: first-contentful-paint (0), largest-contentful-paint (0), speed-index (0), total-blocking-time (36), max-potential-fid (27), interactive (0), redirects (0), mainthread-work-breakdown (0), bootup-time (0), largest-contentful-paint-element (0), unsized-images (50), valid-source-maps (0)
- `/git` desktop audits < 90: first-contentful-paint (21), largest-contentful-paint (1), speed-index (13), interactive (10), redirects (0), mainthread-work-breakdown (0), bootup-time (0), largest-contentful-paint-element (0), unsized-images (50), valid-source-maps (0), aria-input-field-name (0), button-name (0)

## Screenshots

All files are in `shots/` (webp, ≤ 1000 px wide). Naming: `<route>__<viewport>[__light][__<state>].webp`.
