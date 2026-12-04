# Host-fit research: building SPI Watch as a Copilot app extension

**Date:** 3 December 2026
**Scope:** How Copilot app extensions are built today, and where the v0.4 design does not yet match the host.
**Status:** Research, written against design v0.4 before the spike. The gap analysis in section 2 is kept as the historical record. The current position for each gap is in the table below and in [architecture v0.5](architecture.md).

### Resolution status at design v0.5 (4 December 2026)

| Gap | v0.5 position | Evidence |
|---|---|---|
| G1 tier | Decided: session extension, private-marketplace plugin | Operator decision |
| G2 shared service | Withdrawn. In-process store, committed on every change; no helper process | Spike P07 (reload means a new process); P08 off-host diagnosis (runtime is `copilot.exe`) |
| G3 build | `.mjs` bundle via esbuild. `node:sqlite` **is** available (embedded Node v24.22.3) | Spike P04, P09 |
| G4 packaging | Agent Plugins 1.0 plugin in a private marketplace; install is a rollout gate | Not yet probed (P20) |
| G5 theming | With a CSP allowing inline styles, all 12 host variables resolved; without it, none did. Inline host injection is the inferred cause. The production CSP keeps the allowance, and "documented" wording is removed from the visual design | Spike P02, light mode only |
| G6 attention | Accepted limit: no ambient signal | n/a |
| G7 limits | The 30 s open, 5 s action and 8-in-flight limits come from the app README's description of **app-hosted** runtime canvases. In the spike, session-canvas actions of up to 60 s returned. v0.5 adopts conservative self-imposed budgets (architecture §5) | Spike P16 |
| G8 credentials | Stage C chooses between prompted environment variables and allowlisted CLI sign-in | P13 observed; P14 not probed |
| G9 Send | Copy remains the baseline. One admission observed | Spike P11 (admission only) |
| G10 sessions | Drafts keyed by conversation `sessionId`; `/clear` continuity unverified, with a defined fallback (architecture §8) | Spike P01 |

Sources fall into two groups:

- **Local inspection.** The installed Copilot CLI runtime 1.0.120 at `%LOCALAPPDATA%\copilot\pkg\win32-x64\1.0.120\copilot-sdk\` (`canvas.d.ts`, `extension.d.ts`, `docs/extensions.md`, `docs/agent-author.md`, and the canvas scaffold template embedded in the runtime). Also the desktop app's bundled `app-extensions\` folder, including `README.md`, `catalog.json` and the `azure-devops` package.
- **Web research.** Public GitHub docs and the repositories cited inline.

Claims that are undocumented or were not checked are marked as such.

## 1. The extension model in one page

| Concept | What it is | Relevance to SPI Watch |
|---|---|---|
| **Session extension** | A JS module (`extension.mjs`) launched as a separate child process next to a session (documented as a Node.js process; the spike found the runtime executable is `copilot.exe` with embedded Node v24). It calls `joinSession()` from `@microsoft/copilot-sdk/extension` and registers tools, slash commands, hooks and canvases. Experimental. | This is the tier the v0.4 design targets. |
| **Canvas** | `createCanvas({id, displayName, description, inputSchema, actions, open, onClose})`. `open()` returns `{url, title, status}`. The extension serves the page itself from `127.0.0.1` on an ephemeral port. The page has no privileged bridge. Agents reach it through `open_canvas`, `invoke_canvas_action` and `list_canvas_capabilities`. | Matches the design's loopback renderer model. |
| **`extension.json`** | An optional sidecar of at most 256 KiB: `schemaVersion: 1`, `initialization: "module"`, and `tools`, `canvases` and `commands` arrays. With it, the extension is listed without starting and launches on first demand. It may not contain any other fields. | Request-driven activation, which v0.4 described in its section 5. v0.5 does not rely on activation timing, and the spike did not establish dormancy. |
| **Plugin** | A distributable bundle of skills, agents, hooks, MCP servers and extensions. It is installed from **Customize** or from a marketplace. | The design's packaging target in section 4. |
| **App-scoped extension** (newly found) | A provider package with a `manifest.json` (`engines.github-app`, `activations`, `contributes`). It calls `activate()` and gets `getHost()` from `@github/copilot-app`. It registers canvases with `host.registerCanvas`. The host owns sign-in, tokens and sidebar attention badges. Azure DevOps is the bundled reference implementation. | **Not covered by the design.** This is the path to an extension that could be made official. See gap G1. |
| ~~GitHub App Copilot Extensions~~ | Skillsets and `@agent` chat apps. Shut down on 10 November 2025. | Ignore any documentation for this model. |

### Authoring in brief

- **Scaffold.** Use `/create-canvas` in the app, or `extensions_manage({operation:"scaffold", kind:"canvas"})`. This writes `extension.mjs` and `extension.json`.
- **Location.** Put the extension in `.github/extensions/<name>/` for a repository, in `~/.copilot/extensions/<name>/` for a user, or inside a plugin.
- **Language.** Write plain JS (`.mjs`). TypeScript is not loaded. Do not add the SDK as a dependency, because the runtime injects it.
- **stdout.** Never write to stdout, because it is the JSON-RPC channel. Use `session.log()`.
- **Reload.** Use `extensions_reload`, `/clear` or a restart. Logs are written to `~/.copilot/logs/extensions/`.
- **Option shape.** The v2 SDK uses `tools: { definitions }`, `canvases: { definitions }` and `hooks: { handlers }`. Older samples use flat arrays.

## 2. Gaps in the v0.4 design

Ordered by how much they change the design.

### G1. Extension tier: **decided, session extension distributed as a plugin**

**Decision (3 December 2026):** SPI Watch is for a small group and will not be bundled with the Copilot app. It is a session extension (`joinSession` and `createCanvas`), delivered as a plugin from a private marketplace. The app-scoped tier is out of scope. As a result, SPI Watch has no host-managed sign-in, no sidebar attention marker and no `catalog.json` admission. These are accepted limits, not open questions. The background below is kept for reference.

#### Background

The Copilot desktop app has a second tier, the **app-scoped** tier. Its packages:

- declare `engines.github-app`;
- run one private runtime per `(packageId, activationId)` rather than per conversation;
- register canvases through `host.registerCanvas`;
- get **host-owned authentication**: the package requests a fresh scoped token per operation and never stores credentials;
- can set **canvas attention** (an unread dot on the sidebar Canvases row).

Bundled admission, rollout flags and authentication grants come from `catalog.json` inside the app. External packages may be placed in `$COPILOT_HOME/extensions/`, but they *receive no app authentication or action-telemetry grants*. Attention is unavailable to runtime-hosted `joinSession()` canvases.

Consequences:

- A session extension delivered as a plugin is the realistic path for stages A to D.
- To become official in the sense of being first-party and app-bundled, the extension would have to be repackaged against `@github/copilot-app` and admitted by the app team. That is the same route Azure DevOps took.
- The type definitions for `@github/copilot-app` are not shipped. The app README refers to internal ADRs (0052, 0053, 0061, 0063, 0089 and 0090), which were not available to inspect.

**Action:** add a decision-register row covering the tier, the plugin route and the bundled route. Keep the core and adapter split so the adapter can be swapped. `awesome-copilot`'s `github-security` canvas ships a `manifest.json` with `engines.github-app: ^0.2.0`; study it as the bridge between the two tiers (not verified).

### G2. The shared local service probably cannot outlive the extension process

The design's section 5 proposes a shared service that adapters attach to, with a two-minute idle grace period and a flush before exit. The host behaves differently:

- Extensions reload on `/clear` and whenever the foreground session is replaced.
- On Windows the process is **killed immediately, with no grace period**.
- The sandboxed launcher **cleans up descendants**, so a detached service spawned by the extension is likely to be killed along with it (not tested).

**Action:**

- Treat every commit as durable at the time it is written; never rely on an exit-time flush.
- For stages A and B, drop the cross-process service and run the snapshot store in-process.
- Defer "one collector per fleet" to stage C, and design it around leases in a shared on-disk store rather than a long-lived daemon. The existing fenced-lease work suits this.
- Use the SDK-recommended state location `<copilot-home>/extension-data/<canvas-id>/`, with atomic and versioned writes.

### G3. There is no TypeScript and no SDK dependency, so a build step is needed

The extension must be a plain `.mjs` file. `spi-code` is a TypeScript and React monorepo that already depends on `@microsoft/copilot-sdk` 2.0.2, which is good.

**Action:**

- Specify an esbuild (or similar) bundle that produces `extension.mjs` and prebuilt renderer assets.
- Mark `@microsoft/copilot-sdk/extension` as external in that bundle.
- Pin a minimum runtime version.

`node:sqlite`, which `spi-code` uses, avoids native-module packaging. Whether the extension runtime's Node build exposes `node:sqlite` is still unverified, so keep it in the stage A checklist.

### G4. The packaging layout and governance are not specified

"A plugin" needs a concrete layout. New plugins should use **Agent Plugins 1.0** `plugin.json`. Community plugins place extensions at `com.github.copilot/extensions/<name>/`, which the official reference table does not yet list. Legacy plugins use an `"extensions": "extensions/"` field, which the bundled `autoimprove` plugin still uses.

Distribution has three levels:

1. **Organization.** A private marketplace at `.github/plugin/marketplace.json` (template: `github/plugin-marketplace-starter`).
2. **Enterprise.** Managed settings: `extraKnownMarketplaces`, `enabledPlugins`, and `strictPluginOnlyCustomization: ["extensions"]`. Under that last setting, standalone `.github/extensions` canvases are **blocked** unless they come from an approved plugin. This matters for operators in managed tenants.
3. **Public.** A listing in the built-in `github/awesome-copilot` marketplace, gated by manifest checks, `vally lint`, an install smoke test and a 1280x720 preview image.

**Action:** add a packaging and distribution section to the architecture.

### G5. Theming tokens are injected, but they are not a documented contract

Canvas webviews receive host CSS variables. Bundled and sample code uses:

- `--font-sans` and `--font-mono`;
- `--text-color-default` and `--text-color-muted`;
- `--background-color-default` and `--background-color-muted`;
- `--border-color-default` and `--border-color-control-rest`;
- `--outline-color-focus-default`;
- the attributes `<html data-platform>` and `data-theme-tone`.

The visual design's section 4 calls these "documented". They are not.

**Action:** reword section 4. List the observed tokens with fallbacks and fall back to `prefers-color-scheme`. Bundle fonts locally if the canvas needs them; Azure DevOps bundles Monaspace.

### G6. Attention and today's badges are not available to session canvases

An operational console naturally wants a signal such as "2 blocked" when its panel is not visible. Session canvases cannot set attention. A canvas appears in the sidebar only while it is open; installing the extension never adds a row.

**Action:** state explicitly that v1 has no ambient signal. The only routes are the agent (a tool result) or a future app-tier package.

### G7. Host limits are not in the design

App-hosted runtime canvases have these limits:

| Limit | Value |
|---|---|
| Canvas `open` deadline | 30 s |
| Canvas action and close deadline | 5 s |
| Calls in flight per activation | 8 |
| Control CLI memory | 1 GiB |

**Action:**

- `open()` must return a URL immediately and load data asynchronously.
- A canvas action such as `pack_context` must finish well under 5 s, or return a receipt.
- Add these limits to the threat and recovery table.

### G8. The credential path for stage C exists and should be named

The host strips sensitive environment variables from extension processes. An extension can request them with `requestedEnvironmentVariables: ["GITHUB_TOKEN", ...]`, which shows a per-extension user prompt. `JoinedSession.fetch` (experimental) provides HTTP through the shared runtime transport.

GitLab or `glab` credentials have no host equivalent unless the extension moves to the app tier.

**Action:** replace "authenticate sources explicitly" with this concrete mechanism and its prompt and denial behavior. If the user denies the request, `joinSession` rejects and the extension does not load. Keep live collection gated as designed.

### G9. Native Send is less speculative than the design assumes

Official samples call `session.send({prompt})` and `sendAndWait` from canvas extensions: `awesome-copilot` `draw` and `sentry-triage`.

**Action:** keep Copy as the baseline, but move Send to a stage A or B check rather than a late enhancement. Correct the import path to `@microsoft/copilot-sdk` throughout; it was renamed from `@github/copilot-sdk` in v2.

### G10. Smaller items

- **Sessions.** Each `open` or action context carries `sessionId`, `instanceId` and `session.workingDirectory`. Key the per-conversation draft slot on `sessionId`.
- **Reopening.** Calling `open` again with the same `instanceId` must be idempotent and must focus the existing panel. `onClose` is best-effort, and a host may hide a panel without closing it.
- **Other hosts.** VS Code also hosts these canvases, which is worth noting as extra reach.
- **Testing.** Add a fake-SDK harness for unit tests, as `Sentry01/jira-workbench` and `bradygaster/merge-harbor` do.
- **Project extensions.** These are off in prompt mode (`-p`) by default.

## 3. Sample repositories to study

| Repository | Why |
|---|---|
| [github/awesome-copilot/extensions](https://github.com/github/awesome-copilot/tree/main/extensions) | About 45 official canvas extensions. Start with `draw` (loopback server, theme tokens, `session.send`), `github-security` (auth and `manifest.json`), `sentry-triage` (`sendAndWait`), and `chat-cards` or `diagram-viewer` (minimal). |
| [microsoft/copilot-sdk](https://github.com/microsoft/copilot-sdk) | `nodejs/src/extension.ts`, `canvas.ts` and `docs/v2-breaking-changes.md`. |
| [create-canvas SKILL.md](https://github.com/microsoft/vscode/blob/main/extensions/copilot/assets/prompts/skills/create-canvas/SKILL.md) | The most complete canvas authoring contract found. |
| [githubnext/gh-cao](https://github.com/githubnext/gh-cao) | GitHub Next. An Agent Plugins 1.0 plugin with a dashboard canvas. Closest in shape to SPI Watch. |
| [github/plugin-marketplace-starter](https://github.com/github/plugin-marketplace-starter) | Template for an organization marketplace. |
| [kwilcz/graphally](https://github.com/kwilcz/graphally), [davelosert/vim-copilot-canvas](https://github.com/davelosert/vim-copilot-canvas) | Community Agent Plugins canvas layouts. |
| [Sentry01/jira-workbench](https://github.com/Sentry01/jira-workbench), [bradygaster/merge-harbor](https://github.com/bradygaster/merge-harbor) | Fake-SDK test harnesses. |
| Bundled `app-extensions\azure-devops` (local, in the app install) | The only app-tier, first-party reference. Covers `manifest.json`, host auth, `canvas-loopback.mjs` and CSS token use. |

Docs entry points:

- [About extensions](https://docs.github.com/en/copilot/concepts/customizations/extensions). This is the canonical concept page. It establishes that extensions:
  - are JavaScript modules running as a separate Node.js process alongside a session;
  - have repository, personal and plugin scopes;
  - work in the Copilot app and the CLI;
  - are "currently an experimental feature and are subject to change";
  - "execute on your computer with your privileges", which supports the threat model's assumption that a read-only tool set is not a session-wide boundary.

  It does not cover canvases, theming, lifecycle or enterprise policy.
- [Canvas extensions](https://docs.github.com/en/copilot/how-tos/github-copilot-app/working-with-canvas-extensions)
- [Create an extension tutorial](https://docs.github.com/en/copilot/tutorials/create-an-extension) (it still uses the `@github` import)
- [Extension modes](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-command-reference#extension-modes)
- [Comparing Copilot customization features](https://docs.github.com/en/copilot/concepts/customizations/comparing-customizations)
- [Plugin marketplaces](https://github.com/github/docs/blob/main/content/copilot/how-tos/copilot-on-github/customize-copilot/create-and-share-plugin-marketplaces.md)
- [Managed plugin settings](https://github.com/github/docs/blob/main/content/copilot/how-tos/administer-copilot/manage-for-enterprise/use-managed-settings/manage-plugin-marketplaces-and-plugins.md)

## 4. Suggested stage A spike, revised

1. Run `/create-canvas` with user scope to get the official skeleton. Confirm that it opens in the app and that the import path resolves.
2. Bundle a tiny slice of `@spi-code/core` (fixture, then `buildModel`, then the Today rows) with esbuild into `extension.mjs` plus static assets. Confirm that `node:sqlite` loads.
3. Register one read tool (`spi_brief`) and one canvas action. Confirm that the canvas and the tool return the same snapshot key.
4. Apply the host CSS tokens and check light, dark and narrow widths.
5. Exercise `/clear`, a session switch and an app restart. Record what survives under `extension-data/`.
6. Try the Copy request, then `session.send` with `source` provenance. Record what the chat shows.
7. Wrap the result as an Agent Plugins plugin in a private marketplace and install it from **Customize**.
8. Record the app and runtime versions, and every place the host differed from this document.
