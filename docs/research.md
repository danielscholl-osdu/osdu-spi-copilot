# Research: building extensions for the GitHub Copilot desktop app

| Field | Value |
|---|---|
| Status | Current. Host facts as inspected; each claim says how it was established |
| Last verified | 11 December 2026 (Windows process probe, catalog last checked 7 December) |
| Process-governing | No |
| Read when | You need what the Copilot app host allows: tiers, loopback, theming, Send, packaging |
| Index | [docs/README.md](README.md). Terms: [glossary](glossary.md) |

This document distills what we learned before writing SPI Watch product code by probing the GitHub Copilot desktop host directly and inspecting the bundled first-party extensions inside the installed app. Treat it as a practical reference for what can be built today, how first-party teams build rich canvases, and where the platform draws hard lines.

> **Versions inspected:** Host probes ran on Copilot desktop `1.6.1` (Windows, extension runtime `1.0.119-3`, embedded Node `v24.22.3`). A later process probe used Windows `1.7.0` with runtime `1.0.124-3` ([F26–F30](findings.md)). It did not reverify the embedded Node or SDK protocol. Bundle inspection ran on `/Applications/GitHub Copilot.app` `1.5.0` (macOS arm64, Tauri 2 shell, bundled SDK CLI `1.0.115-7`, protocol v4); `catalog.json` was rechecked on `1.6.2`. Because builds and OSes differ, every claim below notes whether it was directly observed in the host or bundle, documented by the SDK, or still unverified.

---

## 1. The headline finding

Based on our Windows `1.6.1` host probes and macOS `1.5.0` bundle inspection, **session canvas extensions are the only UI extension model practically available to external builders today** (unless an account has the server-gated `external_app_extensions` feature flag enabled).

Inspecting the installed desktop app also corrected three assumptions we started with:

1. **Only Azure DevOps is an app-tier extension.** The app's `catalog.json` has exactly one entry (`azure-devops`), still true on macOS `1.6.2`. Azure DevOps also ships a public session-tier plugin ([section 6](#6-public-sources)).
2. **Word, Excel, and PowerPoint are session canvas extensions.** They ship as bundled **Agent Plugins 1.0** plugins under `plugins/<name>/com.github.copilot/extensions/<canvas>/extension.mjs` and call `joinSession()` + `createCanvas()`, the exact same tier third parties use. Rich first-party document canvases do not require app-tier privileges.
3. **PDF preview is not an extension at all.** It is a native host feature implemented inside the desktop binary (`pdf_preview.rs`, custom `app-pdf:` URI scheme, and the system webview's built-in PDF viewer).

---

## 2. The two extension tiers

The Copilot desktop app has two completely separate extension architectures: **app-scoped extensions** (privileged, bundled-only today) and **session extensions** (open to external developers and plugins).

| Capability | App-scoped extension | Session extension (what we can build) |
|---|---|---|
| **SDK import** | `getHost` from `@github/copilot-app` | `joinSession`, `createCanvas` from `@microsoft/copilot-sdk/extension` (`@github/copilot-sdk/extension` aliases to the same files) |
| **Manifest** | `manifest.json` (`engines.github-app`, `activations[]`, `owner: "app"`, `contributes`) | Optional `extension.json` sidecar (`schemaVersion: 1`, `initialization: "module"`, `tools`, `canvases`, `commands`) |
| **Entry point** | `export default async function activate()`, returning a disposer | Top-level JS module awaiting `joinSession()` |
| **Process lifetime** | One private no-turn runtime per `(packageId, activationId)`, independent of conversations | One process per conversation. In Windows 1.7.0 a clear killed it, while a switch left it running |
| **Canvas registration** | `host.registerCanvas(id, {open, actions, onClose})`; schemas live in `manifest.json` | `createCanvas({id, displayName, description, inputSchema, actions, open, onClose})` |
| **Admission** | Bundled `catalog.json` grants feature flags, auth resources, and telemetry | Folder discovery, plugin install, user approval, and enterprise policy |
| **Authentication** | Host-owned (`host.authentication.listAccounts`, `getAccessToken` with fresh per-call tokens) | None from the host. Bring your own sign-in, reuse local CLI auth (`gh`/`glab`), or use `requestedEnvironmentVariables` |
| **Sidebar & attention** | Listed in sidebar Canvases; unread attention dot via `setAttention({key, label})` (`^0.3.0`) | No sidebar listing when closed and no attention dot (explicitly unavailable to `joinSession` canvases) |
| **Forge & PR hooks** | `host.registerProvider` (repo picker, Quick Open URLs, PR view, PR UI actions, agent merge) | None |
| **Agent surface** | Manifest-declared tools executed by the host | Tools, canvas actions, hooks, slash commands, Dynamic Workflows, `session.send`, composer attachments, session events |

### Why external developers are limited to the session tier

Even though the app's internal extension README mentions external app-tier packages under `$COPILOT_HOME/extensions/`, they cannot be used in practice today:

- **`catalog.json` owns all privileged grants.** A manifest can declare what it wants, never grant itself authority. Even if admitted, external packages receive no host authentication or action-telemetry grants.
- **External scanning is behind a feature flag.** `external_app_extensions` sits in the desktop binary's feature-flag table (next to `cloud_sessions` and `agent_factories`), with no local setting to turn it on. When we installed a valid `^0.3.0` app-tier package under `~/.copilot/extensions/`, the app never scanned it and emitted no manifest diagnostics.
- **Access-ring gates exist.** The binary carries staff/developer ring checks for app extensions, and even bundled Azure DevOps defaults on only for the Staff ring (user-toggleable in Experimental settings).
- **Tiers cannot be mixed.** A `^0.3.0` app manifest that also declares a session activation (or `attention: true` on a session canvas) is rejected.
- **No public SDK typings.** `@github/copilot-app` type definitions are not shipped in the bundle.

### Other customization mechanisms in the ecosystem

| Mechanism | Notes |
|---|---|
| **Agent Plugins 1.0** | `plugin.json` (`https://agent-plugins.org/schemas/1.0.0/plugin.schema.json`) bundling `skills/<name>/SKILL.md`, `mcp.json`, and session extensions under `com.github.copilot/extensions/<name>/`. First-party Office plugins use this exact layout. |
| **Skills** | `SKILL.md` files with `name` and `description` frontmatter used to steer the agent toward extension tools (used by the bundled Word plugin). |
| **MCP servers** | Supported via `mcp.json` with `${PLUGIN_ROOT}` (used by the bundled `computer-use` plugin). |
| **Hooks** | `onSessionStart`, `onUserPromptSubmitted`, `onUserPromptTransformed`, `onPreToolUse`, `onPreMcpToolCall`, `onPostToolUse`, `onPostToolUseFailure`, `onSessionEnd`, `onErrorOccurred`, `onAgentStop`, `onSubagentStart`, `onSubagentStop`. |
| **Slash commands** | Declared in `joinSession({commands})` and optionally in `extension.json` (`name`, `description`). |
| **Dynamic Workflows** | Experimental (`defineWorkflow` + `joinSession({workflows})`); must not be declared in `extension.json`. |
| **Session-scoped extensions** | Documented third discovery root: `<copilot-home>/session-state/<sessionId>/extensions/<name>/`. |
| **GitHub App `@agent` extensions** | Retired on 10 November 2025. Ignore older docs referencing this model. |

---

## 3. How the bundled first-party features actually work

Summary of what ships inside `/Applications/GitHub Copilot.app` (`1.5.0`):

| Feature | Tier | Location in app bundle | Summary |
|---|---|---|---|
| **Azure DevOps** | App-scoped | `app-extensions/azure-devops/` | Forge provider + 4 canvases (`repository-picker`, `create-from`, `pull-request`, `repository-pull-requests`) |
| **Word** | Session extension (plugin) | `plugins/word-agent/` | 8 tools, `word-canvas`, 2 skills, packaged MSAL auth worker |
| **Excel** | Session extension (plugin) | `plugins/excel-agent/` | 10 tools, canvas, pushes cell selection as chat attachments via `sendAttachmentsToMessage` |
| **PowerPoint** | Session extension (plugin) | `plugins/powerpoint-agent/` | 11 tools, canvas, resumable operations |
| **Computer Use** | Plugin (MCP only) | `plugins/computer-use/` | Stdio MCP server + helper app; no canvas extension |
| **PDF preview** | Native host | Compiled into binary | Custom `app-pdf:` URI scheme in an `<iframe>`; no extension package |

### Azure DevOps (app tier)

This section describes the app-tier build bundled in the app. The public session-tier plugin (`microsoft/azure-devops-copilot-plugin`, §6) lacks most of this hardening: no CSP, no `Origin` check, no body cap, no server timeouts, the `Host` check skipped for static files, and `GET /api/config` returns its nonce on a `Host` check alone. Take patterns from the public plugin, never its request gate; `docs/architecture.md` §8 is the security baseline.

ADO is the reference implementation of a tightly hardened loopback canvas, and most of its HTTP/UI patterns translate directly to third-party session extensions:

- **Host wiring (bundled-only):** `app.mjs` calls `getHost()`, registers the `"azure-devops"` forge provider, and calls `host.registerCanvas` four times. `open()` can return both `url` and `embeddedUrl` (when the host draws the PR header, the page gets `<body data-header-owner="host">`). Tokens come fresh per operation from `host.authentication` and are attached only to three allowlisted ADO origins (`redirect: "error"`, 2 MiB JSON cap); tokens never reach the webview, URLs, logs, or disk.
- **Frontend (reusable):** Plain HTML, CSS, and ES modules with no heavy framework, inline Lucide SVGs, and two esbuild browser bundles for Markdown/diff rendering. CSS sets low-specificity light/dark fallbacks under `:where(:root)` so the host's injected theme stylesheet overrides them cleanly.
- **Loopback hardening (reusable):** One lazy loopback HTTP server per canvas type on `127.0.0.1:0` with `maxHeaderSize: 8192`, `requestTimeout: 5000`, strict `Host` and `Origin` checks, exact `Content-Type: application/json` on POST, no `Transfer-Encoding`, and tight `Content-Length` caps (2 KiB to 256 KiB by route).
- **Auth & transport (reusable):** Instead of cookies or fragment tokens, ADO addresses instances by an unguessable instance UUID in the path (`/canvases/<instanceId>`) plus a rotated per-document token rendered into a `<meta>` tag. State streams over SSE (`/events/<instanceId>`) pushing full snapshots, with optimistic concurrency via `X-Canvas-Binding` and `X-Canvas-Changes` revision headers (409 on mismatch). Avatars and attachments go through a same-origin proxy route checking `Sec-Fetch-Site` and setting `Cross-Origin-Resource-Policy: same-origin`.
- **CSP (reusable):** `default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'`.
- **Testing pattern (reusable):** Vitest for logic (`*.test.mjs`) and DOM (`*.dom.test.mjs`), plus Playwright (`*.browser.spec.ts`) running a real loopback HTTP/SSE server with fixture responses and injected credentials. Its own README explicitly notes: *"Browser tests do not prove native embedding or live authorization."*

### Word, Excel, and PowerPoint (session tier inside plugins)

This is the strongest blueprint for third-party developers, because **virtually everything these plugins do uses public session-extension APIs**:

- **Packaging:** Standard Agent Plugins 1.0 layout (`plugin.json` + `skills/` + `com.github.copilot/extensions/<name>/extension.mjs`). Word ships a single unminified esbuild bundle (`~214 KB`) and omits `extension.json` so it starts eagerly.
- **Self-driven canvases:** Word's `open_word_canvas` tool calls `session.rpc.canvas.open({canvasId, instanceId, input})` directly from the extension process (re-opening with the same `instanceId` refreshes the panel). Excel likewise uses `session.rpc.canvas.close`.
- **Staging context into chat:** Excel pushes a selected cell range directly into the user's chat composer as a reviewable attachment chip via `session.rpc.extensions.sendAttachmentsToMessage({instanceId, attachments: [{type: "extension_context", title, payload}]})`. That is the exact first-party pattern for "user reviews context in the canvas, then sends in chat."
- **Rendering & local security:** Word runs one loopback server serving both a local proxy and a viewer page (`/viewer/session/<32-hex>`, 1-hour TTL, max 16 sessions) that embeds Microsoft's hosted Office web editor in an `<iframe>` over `postMessage`. Non-viewer local routes check a 32-byte capability header (`timingSafeEqual`); viewer routes check `Host`, `Origin`, and `Sec-Fetch-Site`. (Because of the remote Office iframe, Word uses a permissive CSP and hardcoded colors rather than host theme tokens.)
- **Auth & helper process:** Rather than host auth or `requestedEnvironmentVariables`, Word bundles its own MSAL auth worker and stores account selection in the OS app-data folder (`Library/Application Support` or `LOCALAPPDATA`). To launch the worker without requiring system Node, it relaunches `process.execPath` using the bundled `extension_bootstrap.mjs` path from `process.argv` plus `EXTENSION_PATH` and `COPILOT_EXTENSION_PARENT_PID`. Because the bootstrap polls the parent PID every second and exits when the parent dies, it only supports short-lived helpers, never a persistent daemon.
- **Other session RPCs used:** Word reads bounded chat history via `session.getEvents()` (20 turns, 512 KiB cap) to pass context to its service; Excel and PowerPoint use `session.rpc.ui.elicitation`; all three read `session.rpc.mcp.apps.getHostContext()` for locale and time zone.

### PDF preview (native host)

PDF viewing is built directly into the Tauri desktop shell: the main window CSP allows `frame-src 'self' app-pdf:`, and a locked-down wrapper iframe (`default-src 'none'; frame-src app-pdf:; style-src 'unsafe-inline'`) delegates rendering to the system webview's built-in PDF viewer. Custom URI schemes are host-only; a third-party canvas that needs PDF rendering would serve PDF bytes from loopback or bundle a JS renderer.

---

## 4. Blueprint for building a third-party canvas extension today

### 4.1 Runtime, lifecycle, and storage

- **Embedded Node 24 with `node:sqlite`:** Observed working (`v24.22.3` on Windows 1.6.1). Product code should stick to Node 24 APIs even if your dev machine runs newer Node.
- **Plain JS bundle, SDK external:** Entry can be `extension.mjs`, `.cjs`, or `.js` (no TypeScript at runtime; use `.mjs` for consistency across docs). Bundle dependencies with esbuild and mark `@microsoft/copilot-sdk/extension` external so the host injects it.
- **Never write to `stdout`:** `stdout` is the JSON-RPC channel between the host and the extension. Log only via `session.log()`.
- **No persistent daemon or exit flush:** Each extension reload starts a brand-new process for the same conversation (the old process sees `stdin` end). On macOS/Linux the host sends `SIGTERM` with a 5 s grace period before `SIGKILL` (1 s on CLI teardown); on Windows the process is killed immediately with zero grace period. `process.execPath` is the Copilot CLI executable (`copilot.exe` on Windows), which refuses to execute `execPath child.mjs` directly. (First-party Word relaunches via `extension_bootstrap.mjs`, which is undocumented and still dies with the parent.)
- **Consequence for architecture:** Treat memory as volatile. Persist durable state immediately on write (e.g., SQLite with WAL + `synchronous = FULL`), checkpoint long-running jobs so a new process can resume them, and never key durable data by `instanceId`.
- **Where to store data:** There is no single mandated path. Our host probes confirmed `<copilot-home>/extension-data/<name>/` is writable; the bundled `create-canvas` skill recommends `session.workspacePath` for per-session files and `$COPILOT_HOME/extensions/<name>/artifacts/` for user-global data; Word uses the OS app-data folder.
- **Tool errors:** Throwing from a tool handler reaches the model only as `"Tool execution failed"`. Return `{textResultForLlm, resultType: "failure"}` to give the model an actionable error message. Tool name collisions cause the second extension to fail to load.

### 4.2 Loopback server, bootstrap, and streaming

- **Loopback only, no privileged bridge:** Bind `127.0.0.1:0` (the host only embeds loopback URLs). The canvas runs in a native webview (not an iframe) and talks to your extension process strictly over loopback HTTP.
- **Auth bootstrap options:**
  - *Fragment token (verified in host):* `open()` returns `http://127.0.0.1:<port>/c/<slug>/#t=<token>`. The page extracts the token, strips it via `history.replaceState`, exchanges or sends it in `Authorization: Bearer`, and uses authenticated `fetch` streaming for change notifications (with a path-scoped `SameSite=Strict; HttpOnly` cookie only if falling back to `EventSource`).
  - *Path UUID + per-document `<meta>` token (ADO pattern):* Unguessable instance UUID in the URL path plus a per-load token in `<meta>` and strict `Host` / `Origin` checks.
- **Idempotency & rehydration:** `open()` must be idempotent per `instanceId` (matching `^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$`). After `extensions_reload`, the runtime re-invokes `open()` with `reason: "rehydrate"`.
- **UI ownership:** Canvas `actions` are strictly agent-facing. The host renders no action buttons or toolbars; every human control lives in your webview page.

### 4.3 Theming and CSP

We now know the exact host theming mechanism from both host observation and binary inspection:

- At document start, the host injects `<style data-copilot-canvas-theme="<name>">` and `<style data-copilot-canvas-theme-defaults="variables">` containing a `:root { ... }` block, and sets attributes/classes on `<html>` and `<body>`.
- Because injected `<style>` tags are governed by `style-src` while DOM attributes are not, **`style-src 'self' 'unsafe-inline'` is required** for theme CSS variables to resolve. (In our host probe, 0 of 12 variables resolved under `style-src 'self'`, while 12 of 12 resolved once `'unsafe-inline'` was added.) Keep `script-src 'self'` strict.
- The theme contract is documented in the bundled `create-canvas` skill (`extensionCanvasThemeContract.json`):
  - **Attributes:** `data-color-mode`, `data-dark-theme`, `data-light-theme`, `data-theme-source`, `data-theme-tone`, `data-visual-mode`.
  - **Variables:** 305 tokens covering `--background-color-*` (87), `--text-color-*` (64), `--border-color-*` (46), `--color-data-*` (34), `--true-color-*` (22), `--syntax-color-*` (12), typography (`--font-sans`, `--font-sans-display`, `--font-mono`, `--font-system`, `--text-*`, `--leading-*`), `--radius-large`, and focus outlines (`--color-focus-outline`, `--outline-color-focus-default`).
  - **Header tint:** Set an opaque `--status-bar-color` on `:root` or `<meta name="theme-color">`, otherwise the host samples the top pixel row.
  - **Best practice:** Define fallback values under `:where(:root)` (ADO's pattern) so host tokens override them automatically, and keep SPI-owned semantic status colors checked for contrast against both light and dark themes.

### 4.4 Agent surface and getting context into chat

- **Lazy activation via `extension.json`:** Declaring tools, canvases, and commands in `extension.json` (max 256 KiB) lets the host advertise them before starting your process. **Gotcha:** any unknown field, missing metadata, or unsupported version emits a diagnostic and silently forces eager start.
- **Eager-start features:** Hooks (`onSessionStart`), event observers, Dynamic Workflows, skills, and system-message customization must not rely on lazy activation. Anything using `onSessionStart` needs an eager-start build.
- **Canvas actions & budgets:** Action names must not start with `canvas.`, `inputSchema` is validated before dispatch, and errors should throw `CanvasError`. While actions up to 60 s returned in our Windows host probe, runtime canvas activations under the `canvas_failure_isolation` flag document tighter limits (**30 s open, 5 s action/close, 8 calls in flight, 1 GiB memory**). Keep your own budgets well under those ceilings (e.g., open < 1 s, actions/tools < 2 s).
- **Three ways to send canvas context to chat:**
  1. **`session.send({prompt, source?, attachments?, mode?, displayPrompt?})`:** Direct send into the conversation. One default-source call was admitted in our probe, though appearance and model pickup still need verification.
  2. **`session.rpc.extensions.sendAttachmentsToMessage({instanceId, attachments})`:** JavaScript SDK method (sending RPC `"session.extensions.sendAttachmentsToMessage"`) that stages an `extension_context` attachment pill in the user's composer so the user reviews and sends it themselves (used by first-party Excel).
  3. **Clipboard (`navigator.clipboard.writeText`):** Verified working from the canvas webview; reliable fallback.
- **Headless CLI (`copilot -p`):** Starts dormant extensions when a tool is called, but exposes no canvas tools.

### 4.5 Auth, security, and privacy

- **Environment stripping:** The host strips `GITHUB_TOKEN` and other sensitive environment variables before launching an extension process.
- **Credential paths:**
  - *Existing CLI sign-in (verified):* Spawning `gh` and `glab` via `execFile` (no shell, strict command allowlist) inherits the operator's existing CLI auth without ever reading or storing a token.
  - *Prompted env vars (documented, unverified):* `requestedEnvironmentVariables` prompts the user for an exact list of variable names; denying rejects `joinSession`.
  - *Own OAuth/MSAL worker (Word pattern):* Viable for services without local CLIs.
- **Not a security sandbox:** Extensions run as the local user with the user's privileges. SPI Watch's read-only tool allowlist protects against accidental writes from SPI Watch itself, not against the rest of the Copilot session.
- **Chat privacy boundary:** Extensions can observe `user.message` and `assistant.message` events and read history via `session.getEvents()`, and Copilot's own extension debug logs under `<copilot-home>/logs/extensions/` can contain conversation text. Product code in SPI Watch subscribes to **no** session events and never reads or attaches host debug logs.

### 4.6 Packaging and distribution

| Distribution route | Location / mechanism | Notes |
|---|---|---|
| **User folder** | `<copilot-home>/extensions/<name>/` (`user:<name>`) | Easiest for local development and experiments; verified in host |
| **Repo folder** | `.github/extensions/<name>/` (`project:<name>`) | Off by default in headless `copilot -p` mode |
| **Session folder** | `<copilot-home>/session-state/<sessionId>/extensions/<name>/` | Documented in bundled `create-canvas` skill |
| **Agent Plugin 1.0** | `plugin.json` + `com.github.copilot/extensions/<name>/extension.mjs` | First-party pattern (Word/Excel/PowerPoint); can bundle skills and MCP too |
| **Public marketplace** | A plugin listed in a marketplace such as Awesome Copilot ([section 6](#6-public-sources)) | How a published plugin reaches users; not yet exercised |
| **Private marketplace** | `.github/plugin/marketplace.json` | Org distribution; not yet exercised |
| **Enterprise policy** | `strictPluginOnlyCustomization` | When it applies to extensions, the runtime reports the policy as `plugin_only`: standalone folder extensions are blocked and only approved plugins run. Marketplace restrictions are a separate setting |

---

## 5. Status matrix: confirmed vs. documented vs. open

| Status | Items |
|---|---|
| **Confirmed by observation (host probes + app bundle)** | User-folder session extension loads and opens from agent; canvas and joined session share `sessionId`; theme `<style>` injection + `style-src 'unsafe-inline'` requirement (12/12 tokens in light mode); `node:sqlite`, `extension-data/` writes, fragment bootstrap, `fetch` streaming, clipboard write, `gh`/`glab` CLI auth, reload spawns new process (`stdin` ends on old), session event names visible; ADO is the sole app-tier package; Word/Excel/PowerPoint are session extensions inside plugins; PDF is native; external app-tier packages are not scanned on our account. |
| **Observed on Windows 1.7.0** | Conversations had concurrent processes. Switching chats or closing the canvas left the job running. `/clear` killed the old process and changed `sessionId`. Another process resumed checkpointed test jobs. See [F26–F30](findings.md). |
| **Documented by SDK / app READMEs (not yet host-verified)** | macOS/Linux `SIGTERM` 5 s grace; `extension.json` validation & `defer` acceptance; `requestedEnvironmentVariables` prompt UX; `onSessionStart` hooks, slash commands, Dynamic Workflows; `canvas_failure_isolation` limits; managed `strictPluginOnlyCustomization` enforcement; installing from a public or private plugin marketplace. |
| **Still open (scheduled in SPI Watch slices)** | Exact appearance and model pickup of all three native Send variants (Inline, Attached, Staged, with Copy as fallback; slice 0 spike, built at slice 6); lone-conversation recovery (slice 2) and the cause of unexpected background stops (Q14); dark mode (slice 0 on the empty canvas, slice 3 populated) and narrowest allowed panel width (slice 3); tool-definition token overhead and `defer` manifest acceptance (slice 0); macOS host parity for Windows-observed behaviors; live duration and GraphQL cost off-host in slice 2 and in the host in slice 3. |

---

## 6. Public sources

GitHub publishes no single reference for building a canvas: no API reference and no contract for the desktop host (theme tokens, loopback rules, time limits). The SDK has its own authoring guide ([`nodejs/docs/agent-author.md`](https://github.com/microsoft/copilot-sdk/blob/main/nodejs/docs/agent-author.md), written for the CLI, also bundled in the app as `docs/agent-author.md`) and ships a JSON schema for `extension.json`, and GitHub documents plugin marketplaces in general. Sections 2 to 4 cover the host side from the SDK and the app bundle. These public sources cover the rest, checked December 2026:

| Source | What it gives you |
|---|---|
| [docs.github.com: Working with canvas extensions](https://docs.github.com/en/copilot/how-tos/github-copilot-app/working-with-canvas-extensions) | Where a canvas lives (`.github/extensions` or `~/.copilot/extensions`) and the `/create-canvas` skill. A how-to, not a reference |
| [microsoft/copilot-sdk](https://github.com/microsoft/copilot-sdk) | The SDK source. `nodejs/src/canvas.ts` and `nodejs/src/extension.ts` define `createCanvas` and `joinSession`; the same typings ship in the app at `Contents/Resources/copilot-sdk/`. The npm package `@microsoft/copilot-sdk` ships [`extension-manifest.schema.json`](https://unpkg.com/@microsoft/copilot-sdk@2.0.8/dist/extension-manifest.schema.json), the build-time schema for `extension.json` |
| [awesome-copilot `extensions/sentry-triage`](https://github.com/github/awesome-copilot/tree/main/extensions/sentry-triage) | A small, complete session canvas: loopback server, external API client, settings, hand-off to Copilot |
| [microsoft/azure-devops-copilot-plugin](https://github.com/microsoft/azure-devops-copilot-plugin) | Azure DevOps as a public session extension (`joinSession` + `createCanvas`), with its UI modules and `node:test` tests (jsdom for DOM). The larger reference; its README marks it a preview, not supported for production |
| [awesome-copilot CONTRIBUTING: Adding Canvas Extensions](https://github.com/github/awesome-copilot/blob/main/CONTRIBUTING.md#adding-canvas-extensions) | How to get listed: a canvas ships inside a plugin (`plugins/<id>/plugin.json`, `assets/preview.png`); source kept in awesome-copilot arrives by pull request, which runs the repository's canvas checks; a plugin hosted in its own public GitHub repository goes through the [external-plugin review issue](https://github.com/github/awesome-copilot/blob/main/CONTRIBUTING.md#adding-external-plugins) instead of a pull request |
| [docs.github.com: Create and share plugin marketplaces](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/create-and-share-plugin-marketplaces) | Running your own marketplace, the route for an organization's private distribution |

No public source was found for the Jira or Azure SRE Agent canvases in the app's Browse list.

---

**Next:** [Product description](product-description.md) (what SPI Watch is and how an SPI engineer uses it within these platform boundaries).
