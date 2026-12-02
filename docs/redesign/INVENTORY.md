# INVENTORY — what exists today (Stage 1 recon, verified against `main` @ `b404698`)

Scope of the redesign = **presentation layer only**. Everything in §10 ("Do-not-touch") must keep behaving identically.

## 0. Verified project facts

| Fact | Verified value |
| ---- | -------------- |
| Framework | Remix 2.15 + Vite 5 (`remix vite:build`), React 18, **Cloudflare Pages** target (`wrangler.toml`, `functions/[[path]].ts`) |
| Package manager | **pnpm 9.4** (`pnpm-lock.yaml`); repo CI uses Node 20.15.1 |
| Styling | UnoCSS (`uno.config.ts`, presetUno + presetIcons: `i-ph:*` Phosphor + `i-unqops:*` custom icons from `/icons`), SCSS (`app/styles/*.scss`; CSS Modules for `BaseChat`, `Markdown`, `CodeBlock`, `BackgroundRays`), `@unocss/reset/tailwind-compat.css`, `react-toastify` CSS |
| UI libs | Radix (checkbox, collapsible, context-menu, dialog, dropdown-menu, label, popover, progress, scroll-area, separator, switch, tabs, tooltip), Headless UI (`Popover` in Workbench), framer-motion 11 (44 files), react-resizable-panels, react-dnd (settings tab ordering), cva + clsx + tailwind-merge |
| State | nanostores (`app/lib/stores/*`), zustand in a few places |
| Runtime | WebContainer (`@webcontainer/api` 1.6.1-internal.1), xterm, CodeMirror 6, isomorphic-git, IndexedDB chat persistence |
| Theme switch | `html[data-theme="dark"|"light"]`; inline script in `root.tsx` reads `localStorage.bolt_theme`, else `prefers-color-scheme`; store `app/lib/stores/theme.ts` (`DEFAULT_THEME = 'light'`). In `variables.scss` the dark block is `:root, :root[data-theme='dark']` and comes last, so **no attribute ⇒ dark tokens**. |
| **Cross-origin isolation** | `app/entry.server.tsx` sets `Cross-Origin-Embedder-Policy: require-corp` and `Cross-Origin-Opener-Policy: same-origin` on every **SSR HTML** response. Static assets are same-origin, fine under COEP. **Anything we add must be same-origin or CORP/CORS-enabled.** |
| Rendering | `root.tsx` `Layout` renders `children` inside `<ClientOnly>`, so the SSR HTML is an empty shell. **No error boundary and no 404 UI anywhere** (`grep ErrorBoundary app` = 0 hits). Unmatched routes fall through to Remix's default boundary: a **plain unstyled "404 Not Found"** text on a white page (HTTP 404), ignoring the theme. |
| Fonts today | Inter 400–700 hot-linked from `fonts.googleapis.com` (in `root.tsx` `links`); CodeMirror asks for `Roboto Mono` (never loaded); terminal asks for `Menlo` |
| Baseline problems (not ours) | 1 `tsc` error in `functions/[[path]].ts` (needs `build/`), 8 prettier-as-eslint errors, `message-parser.spec.ts` 30/31 pass |
| Tracked env files | `.env.example`, `.env.production` (templates). **Never edit or stage `.env*`.** |
| Style debt (grep counts in `app/`) | 899 `dark:` variants, 477 hard-coded `bg|text|border-(white|gray-N|black)`, 364 purple/violet/indigo/blue utility classes, 514 `i-ph:` icon usages, 142 `.tsx` files |
| Lint scope | `pnpm lint` = `eslint app`; `prettier` config: 120 cols, single quotes, semi |
| Husky | `prepare` installs a pre-commit hook; the QA pipeline and agent runs do not install hooks |

## 1. Routes (`app/routes/`)

| # | URL | File | Kind | Visible UI today | QA |
| - | --- | ---- | ---- | ---------------- | -- |
| R1 | `/` | `_index.tsx` | page | `Header` + `BackgroundRays` + `<ClientOnly fallback={<BaseChat/>}><Chat/></ClientOnly>`: intro headline, prompt box, example prompts, starter templates, import buttons | screenshot, axe, Lighthouse |
| R2 | `/chat/:id` | `chat.$id.tsx` (re-exports `_index` default) | page | same layout; loads a persisted chat from IndexedDB; missing chat → toast + `navigate('/')` | `/chat/qa-missing` |
| R3 | `/git?url=…` | `git.tsx` | page | `Header` + `GitUrlImport` (isomorphic-git clone, `LoadingOverlay`, then redirects into a chat). Without `url` only the shell shows | no `url`; Lighthouse |
| R4 | `/webcontainer/preview/:id` | `webcontainer.preview.$id.tsx` | standalone iframe host | bare full-viewport iframe + BroadcastChannel; no chrome, no loading/empty state | screenshot, axe |
| R5 | `/webcontainer/connect/:id` | `webcontainer.connect.$id.tsx` | HTML response | hand-written HTML string; loads `@webcontainer/api` connect from **jsDelivr** (cross-origin). Leave as is | status + console |
| R6 | any unmatched URL | — | **missing 404** | Remix default: unstyled white "404 Not Found" text | `/__qa-not-found` (baseline = unstyled default 404) |
| A* | `/api/*`: health, chat, enhancer, llmcall, models, models/:provider, check-env-key, export-api-keys, git-proxy/*, github-template, mcp-check, mcp-update-config, netlify-deploy, vercel-deploy, supabase (+query, +variables), system/{diagnostics,disk-info,git-info}, update | `api.*.ts` | JSON / streams | **No UI. Contract frozen.** | `/api/health` status only |

`/welcome` (landing) does **not** exist yet. It is created in Stage 5 and must not displace `/`.

## 2. Layout / document shell

| Piece | File | Notes for the redesign |
| ----- | ---- | ---------------------- |
| Document + head | `app/root.tsx` (`Head`, `Layout`, `App`, `links`) | links: favicon svg, toastify css, tailwind reset, `styles/index.scss`, xterm css, Google Fonts (remove in Stage 2). Wraps in `DndProvider` + `ClientOnly`. No skip link / landmarks yet. |
| SSR entry | `app/entry.server.tsx` | sets COOP/COEP. **Must stay.** |
| Global styles | `app/styles/index.scss` (+ `variables.scss`, `z-index.scss`, `animations.scss`, `components/{terminal,resize-handle,code,editor,toast}.scss`) | `--primary-color` rays are purple `rgba(158,117,240)` and get replaced. |
| Background | `components/ui/BackgroundRays/*` | 8 blurred purple blobs with `mix-blend-mode`. **Banned pattern**; replace with the CSS mesh + grain "carbon field". Used on R1/R2/R3. |
| Header | `components/header/Header.tsx`, `HeaderActionButtons.client.tsx` | logo PNGs (`logo-light-styled.png` / `logo-dark-styled.png`), editable `ChatDescription`, workbench toggle + deploy once chat started. `--header-height: 54px`. |
| Sidebar | `components/sidebar/Menu.client.tsx`, `HistoryItem.tsx`, `date-binning.ts` | hover-reveal left drawer: chat search, date-grouped history, selection mode, delete / bulk-delete dialogs, settings entry (opens ControlPanel), theme toggle. Uses raw `gray-*` / `purple` classes. |
| Chat shell | `components/chat/BaseChat.tsx` (+`.module.scss`), `Chat.client.tsx` | intro, messages (`Messages.client`), input (`ChatBox`), alerts, `ScrollToBottom`, `Workbench` beside chat on `lg`. `Chat.client` also hosts `<ToastContainer>`. |
| Workbench | `components/workbench/Workbench.client.tsx` | slider Code / Diff / Preview, resizable panels, header actions (terminal toggle, sync, push to GitHub, download, lock manager), framer-motion slide transitions. |

## 3. Shared UI primitives (`app/components/ui/`)

Barrel: `ui/index.ts`. **Restyle in place; keep file names, exports and props** (Stage 3).

| Group | Components |
| ----- | ---------- |
| Actions | `Button` (cva: default, destructive, outline, secondary, ghost, link; sizes default/sm/lg/icon), `IconButton`, `CloseButton`, `SettingsButton`, `PanelHeaderButton`, `FilterChip` |
| Inputs | `Input`, `SearchInput`, `Checkbox`, `Switch`, `Slider`, `Label`, `ThemeSwitch`, `ColorSchemeDialog` (palette / font picker) |
| Overlays | `Dialog` (+`DialogRoot/Title/Description/Button`, `ConfirmationDialog`, `SelectionDialog`; framer-motion variants), `Popover`, `Dropdown` (Radix), `Tooltip` (`WithTooltip`) |
| Containers | `Card`, `GradientCard`, `Collapsible`, `Tabs`, `TabsWithSlider`, `ScrollArea`, `Separator`, `PanelHeader`, `Breadcrumbs`, `RepositoryStats`, `SearchResultItem` |
| Status / feedback | `Badge`, `StatusIndicator`, `Progress`, `LoadingDots`, `LoadingOverlay`, `EmptyState`, `use-toast.ts` |
| Misc | `FileIcon`, `CodeBlock`, `BackgroundRays/` |

Toasts use **react-toastify** (36 files call `toast.*`; container + custom transition live in `Chat.client.tsx`; skin in `styles/components/toast.scss`). Keep the API and restyle via CSS.

## 4. Chat feature components (`app/components/chat/`)

`AssistantMessage`, `UserMessage`, `Messages.client` (loading dots, per-message fork / revert), `Markdown` (+scss, spec), `CodeBlock` (+scss), `Artifact` (action list with running / complete / failed icons), `ThoughtBox`, `ToolInvocations`, `ProgressCompilation`, `ChatBox` (textarea, model / provider selector, attachments, enhance prompt, speech, send / stop), `ModelSelector`, `APIKeyManager`, `SendButton.client`, `SpeechRecognition`, `FilePreview`, `ExamplePrompts`, `StarterTemplates`, `GitCloneButton`, `ImportFolderButton`, `chatExportAndImport/{ExportChatButton,ImportButtons}`, `DicussMode`, `MCPTools`, `ScreenshotStateManager`, `SupabaseConnection`, `NetlifyDeploymentLink.client`, `VercelDeploymentLink.client`.

## 5. Workbench components (`app/components/workbench/`)

`EditorPanel` (file tree + CodeMirror + terminal split, `react-resizable-panels`), `FileTree`, `FileBreadcrumb`, `DiffView`, `Search`, `LockManager`, `Preview` (address bar, device-frame toggle, port dropdown, inspector, screenshot selector, expo QR), `PortDropdown`, `Inspector`, `InspectorPanel`, `ScreenshotSelector`, `ExpoQrModal`, `terminal/{Terminal,TerminalTabs,theme}`. Editor: `editor/codemirror/{CodeMirrorEditor,cm-theme,BinaryContent,…}`. The CodeMirror theme is a **separate** token set and must be mapped in Stage 4.

## 6. Settings / control panel (`app/components/@settings/`)

Opened only from the sidebar (the comment in `_index.tsx` is a contract: **no settings button on the landing/prompt screen**). `core/ControlPanel` (modal, tab grid, search, drag-reorder via react-dnd), `core/AvatarDropdown`, `shared/components/{TabTile,DraggableTabList}`.

Tabs (11): `profile`, `settings`, `notifications`, `features`, `data` (+`DataVisualization` charts), `cloud-providers`, `local-providers` (+`OllamaModelInstaller`), `service-status`, `connection` (`GithubConnection`, `NetlifyConnection`, `VercelConnection`, `ConnectionDiagnostics`, repo list / cards), `event-logs`, `mcp` (`McpTab`, `McpServerList`, `McpServerListItem`, `McpStatusBadge`).

## 7. Modals, drawers, popovers (every overlay)

| Overlay | Where | Mechanism |
| ------- | ----- | --------- |
| Delete chat / bulk delete chats | `sidebar/Menu.client.tsx` | `Dialog` |
| Control panel (settings) | `@settings/core/ControlPanel.tsx` | Radix Dialog |
| GitHub auth, repository selection, create branch, push to GitHub, repo stats | `@settings/tabs/connections/components/*Dialog.tsx` | `Dialog` |
| Event-log dialogs | `EventLogsTab.tsx` | `Dialog` |
| MCP tools | `chat/MCPTools.tsx` | `Dialog` |
| Supabase connection | `chat/SupabaseConnection.tsx` | Dialog / Popover |
| Colour-scheme picker | `ui/ColorSchemeDialog.tsx` | `Dialog` |
| Expo QR | `workbench/ExpoQrModal.tsx` | Dialog |
| Generic confirm / selection | `ui/Dialog.tsx` `ConfirmationDialog`, `SelectionDialog` | — |
| File search popover, device-frame menu | `workbench/Workbench.client.tsx` | Headless UI `Popover` |
| Port dropdown, deploy menu, avatar dropdown, model selector | `PortDropdown`, `DeployButton`, `AvatarDropdown`, `ModelSelector` | Popover / Radix dropdown |
| Sidebar drawer | `sidebar/Menu.client.tsx` | hover-reveal, framer-motion |
| Toasts | `react-toastify` | bottom-right, 3 s |

## 8. Forms and inputs

Prompt textarea (`ChatBox`), model / provider select + API-key inputs (`APIKeyManager`), chat search (`Menu`), file search (`workbench/Search`), connection forms (GitHub token, Netlify token, Vercel token, Supabase), commit / push dialog fields, Ollama model installer, profile form (name, email, bio, language, timezone, avatar), MCP server config (JSON / URL), settings switches and sliders, event-log filters, git URL import (`/git?url=`).

## 9. Loading / empty / error states (each needs a designed treatment by Stage 4)

| State | Source today |
| ----- | ------------ |
| Pre-hydration shell | `ClientOnly fallback={<BaseChat/>}` (R1/R2/R3) |
| Streaming / thinking | `LoadingDots` in `Messages.client`, `ProgressCompilation`, `ThoughtBox`, send button → stop |
| Git import in progress | `LoadingOverlay` (`GitUrlImport`) |
| Artifact action running / done / failed | `chat/Artifact.tsx` spinners (`i-svg-spinners:*`) and check / x icons |
| Terminal / preview error → "ask UnQOps to fix" | `ChatAlert` |
| LLM API error | `LLMApiAlert` |
| Supabase / deploy alerts | `SupabaseAlert`, `DeployAlert` |
| Empty history | "No previous conversations" / "No matches found" (`Menu`) |
| Empty file search / empty tabs / empty providers | inline text + `EmptyState` |
| Preview with no server | `Preview.tsx` |
| Binary / unsupported file | `editor/codemirror/BinaryContent` |
| Chat not found / DB unavailable | toast + redirect (`useChatHistory`) |
| **404 / 500 / route error** | **none (Remix default unstyled text)** |
| Rate-limit and starter-template failures | toasts in `Chat.client` |

## 10. Do-not-touch (behaviour contract)

- Routes, loaders, actions, `/api/*` response shapes, the streaming protocol (`api.chat.ts`).
- `entry.server.tsx` COOP/COEP headers; WebContainer boot (`app/lib/webcontainer`), runtime (`app/lib/runtime`), stores, persistence, `useChatHistory`, `message-parser`.
- Env usage (`.env*`, `worker-configuration.d.ts`, `bindings.sh`, `vite.config.ts` `envPrefix`).
- Element ids / hooks that code queries (`#intro`, `#examples`, `#root`, `/inspector-script.js`, `html[data-theme]`).
- Public prop and export names of `app/components/ui/*` (restyle internals only).

## 11. QA route matrix (Stage 1 pipeline)

`qa/routes.mjs` visits R1 `/`, R2 `/chat/qa-missing`, R3 `/git`, R4 `/webcontainer/preview/qa-demo`, R5 `/webcontainer/connect/qa-demo`, R6 `/__qa-not-found`, `/api/health` (status only) × **375×812, 768×1024, 1440×900** (dark forced via `localStorage.bolt_theme`) + light variants of R1/R3 at 1440×900. Lighthouse (mobile + desktop) on R1 and R3, plus `/welcome` once it exists.

## 12. Baseline findings from the first CI run (commit `5d45b55`, see `docs/redesign/baseline/`)

Facts observed in the *old* UI that stages 2–4 must address (none are caused by the redesign):

- `/git` and `/chat/qa-missing` both end on `/` (no `url` → redirect; missing chat → redirect).
- Two **critical** axe rules on every app page: `button-name` (icon-only buttons without labels) and `image-alt` (logo `<img alt="logo">` duplicates / other imgs without alt). Serious: `aria-input-field-name` (provider/model comboboxes), `document-title` (webcontainer pages + 404 have no `<title>`), `color-contrast` (`text-gray-500` on dark), `frame-title`. Moderate: no `<main>` landmark, content outside landmarks, no `<h1>` on some pages.
- `https://cdn.simpleicons.org/supabase` is loaded as a cross-origin image and **blocked by COEP** (console error + failed request on every app page) → self-host the icon.
- At 375 px the import-button row (`Import Chat / Import Folder / Clone a Git Repo`) is clipped inside its container (the page-level overflow check passes because the clipping happens in an inner flex row) → fix in Stage 4; QA should also check inner clipping.
- The purple `BackgroundRays` blobs and the default system sans (Inter is hot-linked and unavailable under CI) are the whole visual identity today.
- `/webcontainer/connect/*` throws `This page must have an opener` when opened directly (expected; it is a popup helper) and `/webcontainer/preview/*` registers a service worker against `*.webcontainer-api.io` (403 in CI). These are normal for direct visits, treat as known noise.
- Client bundle is huge: **3.1 MB gz JS / 321 files**; largest chunk `Header-*.js` ≈ 1.08 MB gz (shiki languages, CodeMirror, etc.). Lighthouse mobile perf on `/` is 33. Out of scope for the redesign except: do not make it worse, keep landing (`/welcome`) in its own lean chunk.
