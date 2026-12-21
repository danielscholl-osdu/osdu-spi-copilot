# Engineering rules

| Field | Value |
|---|---|
| Status | Current. Rule IDs E1 onward are stable; new rules append |
| Last verified | 11 December 2026 |
| Process-governing | No |
| Read when | Before writing or reviewing code, tests or a workflow in any bead |
| Index | [docs/README.md](README.md). Terms: [glossary](glossary.md) |

How SPI Watch code, tests and CI are written. Read before writing code in any bead. `docs/architecture.md` says what to build; this file says how it is laid out. Versions and build targets: `docs/development-plan.md` §3, "Toolchain and versions".

Sources: a study of `microsoft/azure-devops-copilot-plugin` (commit `c7cefbb`) and `github/awesome-copilot` canvas code and workflows (commit `43a1165`), 6 December 2026. References below use `ado:` and `ac:` with paths relative to `extensions/azure-devops/` and the repository root.

## 0. Precedence

- `docs/architecture.md` §8 is the security baseline for the loopback canvas. Where this file adds detail, both apply.
- The public Azure DevOps plugin is a source of patterns, never of its request gate. It has no CSP, no `Origin` check, no body cap and no server timeouts (`docs/research.md` §3). Do not copy `ado:canvas-server.mjs` request handling.
- A `packages/<name>/AGENTS.md` says only how code in that package is written: module map, never-list, how to add a route or tool, errors, which test layer, fixtures. It is not process-governing and must not state review, landing or authority rules. A reviewer rejects one that does.

## 1. Code structure

| ID | Rule | Check |
|---|---|---|
| E1 | `extension.mjs` only wires: `joinSession`, tool and canvas declarations, lifecycle. No domain logic, no HTTP handling. Pattern: `ado:extension.mjs` (137 lines) | Review |
| E2 | A product module holds one reason to change and at most 400 lines, excluding the license header. A longer module needs a line in the bead saying why | L0 line count over `packages/*/src/**`, excluding tests. Files copied from spi-code and listed in `docs/provenance.md` are exempt until slice 1 closes; slice 1 splits any copy over the cap. Counter-example: `ado:canvas-server.mjs` (5,476 lines) |
| E3 | Pure mappers take forge JSON and return our shape, with no I/O, in their own module. Pattern: `ado:pull-request.mjs` | L1 tests on plain objects |
| E4 | Normalize at the boundary, once. Callers never re-check a shape. Pattern: `ado:common.mjs:22-32` | Review |
| E5 | No module-level mutable state in product code. State lives in the store, or in an object made by a factory and passed in. Counter-example: `ado:canvas-server.mjs:104-120` | L0 scan: top-level `let` or mutated top-level collections in `packages/extension`, `collect`, `store` |
| E6 | I/O enters through ports passed as arguments: exec, clock, paths, random. Logic modules never import `node:child_process`, call `os.homedir()`, `Date.now()` or `Math.random()` directly | L0 scan (already planned for `child_process`); boundary check (§5) |
| E7 | Identifiers that choose a target come from the route path and are validated there. A body never retargets a request. Pattern: `ado:canvas-server.mjs:4884-4900` | L2 gate table |
| E8 | Build an outbound command from validated parts, never pass a caller's string through. For SPI Watch: exec argv is assembled from allowlist pieces | L1 allowlist tests |
| E9 | Fan-out and caches are bounded. No unbounded `Promise.all` over forge data. Pattern: `ado:canvas-server.mjs:52-56` | Review |
| E10 | Every write carries a revision; a conflict is a typed outcome (`snapshot_changed`) | L2 |
| E11 | `domain` imports nothing from Node, the DOM or the SDK | Boundary check (§5) |
| E12 | No feature-flag constants, dead preview branches or post-build code stripping. Unfinished work stays on its branch. Counter-example: `ado:common.mjs:1-9` | Review |
| E13 | Comments say why, at the line that makes a decision. No history or change narration | Review (`rules.md`, Commits) |

## 2. Loopback server

Additions to `docs/architecture.md` §8.

| ID | Rule | Check |
|---|---|---|
| E14 | Routes are one declared table: method, path, class (shell, exchange, authenticated read, authenticated write), body schema, handler. No `if` chain, no per-route opt-out flags. Counter-example: `ado:canvas-server.mjs:4921-5370` | L2 gate table is generated from the route table; a route with no row cannot exist |
| E15 | The gate runs first, before routing, on every request including the shell and static files | L2 gate table |
| E16 | No route returns the canvas capability. It arrives only in the URL fragment; the token exchange checks it and returns an in-memory bearer, which no other route returns. Counter-example: `GET /api/config` returning the nonce, `ado:canvas-server.mjs:4923-4936` | L2 |
| E17 | No secret in a query string | L0 scan; review |
| E18 | Secrets compare with `crypto.timingSafeEqual`, through one helper in `packages/extension` | L0 scan for `===`/`!==` on token variables; review |
| E19 | Read the body with a running byte count; over the cap answer 413 and destroy the socket. Pattern: `ac:extensions/sentry-triage/server.mjs:11-40` | L2 gate table (oversize row) |
| E20 | The server sets `requestTimeout`, `headersTimeout` and `maxHeaderSize` | L2 |
| E21 | Every response: `X-Content-Type-Options: nosniff`, `Cache-Control: no-store`. Every HTML response: the CSP from architecture §8 as a header | L2 asserts headers; L3 asserts zero CSP violations |
| E22 | Static files: a content-type allowlist; resolve the path, then prove it is inside the root; unknown extension or outside the root is 404. Pattern: `ado:canvas-server.mjs:4648-4669` | L2 gate table (traversal and unknown-type rows) |
| E23 | Nothing identifying (account, host, token claims) goes to `session.log`. Counter-example: `ado:canvas-server.mjs:1110-1116` | L2 sentinel test (development-plan §3, Diagnostics) |
| E24 | Text packed for the conversation is labelled untrusted, fenced, stripped of control characters and length-capped. Pattern: `ac:extensions/sentry-triage/escape.mjs:51-70` | L1 corpus |

### Errors

One error class with a stable `code`. The HTTP layer maps code to status in one table; handlers never choose a status. An unexpected error returns status 500 with the fixed body `{"code":"internal"}`, never `error.message`. Counter-example: every typed error is 400 and a 500 returns the raw message (`ado:canvas-server.mjs:5368`).

| Code | Status |
|---|---|
| `bad_request` (schema, unknown field) | 400 |
| `unauthorized` (missing or wrong bearer, bad exchange token) | 401 |
| `forbidden` (wrong `Host`, foreign `Origin`) | 403 |
| `not_found` | 404 |
| `snapshot_changed` | 409 |
| `payload_too_large` | 413 |
| `unsupported_media_type` | 415 |
| `extension_busy` | 503 |
| `store_busy` | 503 |
| `internal` | 500 |

Tool handlers return `{ textResultForLlm, resultType: "failure" }` with the code; they never throw (`docs/research.md` §4.1).

## 3. Renderer

React, built by Vite (architecture, Decisions).

| ID | Rule | Check |
|---|---|---|
| E25 | Remote text reaches the DOM as text. `dangerouslySetInnerHTML` and `innerHTML` are banned in `packages/renderer` | L0 scan |
| E26 | Components never call `fetch`. One wrapper adds the bearer, parses, and maps error codes to UI states. Pattern: `ado:ui/app.mjs:161-185` | L0 scan for `fetch(` outside the wrapper |
| E27 | The reading and failure states in `docs/visual-design.md` §7 are members of one reducer's state union, each rendered with `role="status"` or a live region | L1 reducer tests; L3 axe |
| E28 | Every neutral color is a host token; status colors are SPI-owned tokens ([visual design §4](visual-design.md#semantic-color)). Fallbacks and status tokens are defined once, in one `:where(:root)` block, for light and dark. No hex value outside that block. Counter-example: a light-only fallback repeated 344 times in `ado:ui/styles.css` | L0 scan for hex outside the token block |
| E29 | Use only token names in the host theme contract (`testkit` theme fixtures carry the list), plus the SPI status tokens declared in the E28 block. Never chain two token families. Counter-example: `ado:ui/styles.css:22` | L0 scan against the fixture list |
| E30 | Container queries for layout, `prefers-reduced-motion` on every animation, `:focus-visible` on every control | L3 |
| E31 | The build id is visible in Sources | L3 |
| E32 | No in-canvas log panel. `spi_watch_diagnostics` is the one evidence channel | Review |
| E33 | Everything the canvas loads is bundled by Vite and served from loopback. No CDN | L3 CSP check |

## 4. Tests

Layer names: `docs/development-plan.md` §2. What to test: `rules.md`, "What to test".

| ID | Rule | Layer |
|---|---|---|
| E34 | Pure mappers and policies: table tests on plain objects, no stubs | L1 |
| E35 | A corpus file per untrusted input (forge text, packed prompts), each case saying what must survive and what must not. Pattern: `ado:rich-text.corpus.mjs` | L1; files under `fixtures/corpus/` |
| E36 | Generate cases from the route table and [architecture §8](architecture.md#8-canvas-and-transport). Check Host on every route. Authenticated GET and SSE require the exchanged bearer and permit absent or exact Origin. Reject foreign and `null` origins. Exchange and state-changing POST require exact Origin and JSON, with bootstrap token and bearer respectively. Include missing and wrong credentials, unsupported content types, oversize bodies, traversal and unknown static types. Verify rejection before data access | L2 |
| E37 | Start the real server on port 0 and speak HTTP to it. Close with `server.closeAllConnections()` so a hung handler fails the test instead of hanging the run. Pattern: `ado:canvas-server.test.mjs:148-199` | L2 |
| E38 | A blocking handler fails the test: race each call against a timer at its §8 budget. Pattern: `ado:canvas-server.test.mjs:175-184` | L2 |
| E39 | Each test gets its own temporary `COPILOT_HOME` and data folder. Never touch the developer's `~/.copilot` | L2 |
| E40 | Replace I/O by passing a port. Never rewrite the module graph (`node:vm` linkers, module mocking of Node builtins). Counter-example: `ado:canvas-server.test.mjs:23-75` | All |
| E41 | Component tests render one component in one state. A flow across views is L3. Counter-example: `ado:tabs.test.mjs` boots the whole app with a 300-line fake `fetch` | L1, L3 |
| E42 | No wall-clock waits. Await the state, or use fake timers. Counter-example: `setTimeout(r, 40)` in `ado:tabs.test.mjs:352` | All |
| E43 | No test reads a source or style file and matches it with a regex. Looks are judged from L3 captures | All |
| E44 | A test never skips itself. A skip needs a reason and a bead id in the skip message; CI fails on any skip without one | All |
| E45 | Unit tests sit beside their module as `<module>.test.ts`. L2 and L3 live under `tests/` | All |
| E46 | Each layer's README says what it cannot prove (for example: L3 is not evidence about the host) | All |

## 5. CI

The planned verification workflow, `.github/workflows/check.yml`, runs on push to `bead/**`, `land/**` and `main`, on `windows-latest` (development-plan §6). The `main` run detects a red `main`; landing never counts it as a bead's run.

| Job | Needs | Runs |
|---|---|---|
| `static` | | Biome, `tsc -b`, license headers, privacy scan, the L0 scans in this file, SDK protocol pin check, bundle report, boundary check, manifest check, parse-only smoke, workflow lint when `.github/**` changed |
| `test` | | L1, L2 |
| `ui` | | L3 on Edge and WebKit with axe; uploads `ui-<head sha>` with `if: always()` and 7-day retention |
| `check` | `static`, `test`, `ui` | Passes only if all three passed. The one required status (`docs/sdlc.md` §5) |

Include `node site/build.mjs` in the proposed site-only rehearsal on a dedicated `land/**` ref ([development plan §6](development-plan.md#6-ci)). Verify the same required `check` is produced on the exact candidate before enabling protection. Only the separate Pages workflow on `main` deploys.

Steps in `static`:

| Step | What | Source |
|---|---|---|
| Bundle report | From the esbuild metafile: bundle size, every Node builtin reachable, every external package, SDK external. Written to the job summary | Adapted from `ac:.github/scripts/canvas/canvas-smoke-test.mjs:53-66`, exact instead of regex |
| Boundary check | From the same metafile: `domain` imports no Node, DOM or SDK module; `node:child_process` reachable only through the exec adapter; nothing resolves outside the repository | Makes architecture §1 and `AGENTS.md` rule 5 mechanical |
| Manifest check | `extension.json` validates against the pinned SDK's `extension-manifest.schema.json` from `node_modules`; declared tools and canvases equal those registered under the fake SDK | Adapted from `ac:.github/workflows/validate-canvas-extensions.yml` |
| Parse-only smoke | The built `extension.mjs` parses as a module and its only bare import is the SDK | `ac:.github/scripts/canvas/canvas-smoke-test.mjs:378-388` |
| Workflow lint | Every `uses:` is a 40-character SHA; `permissions:` present and read-only; no `pull_request_target`, no `workflow_run` | New |

Every workflow file:

- Actions pinned to a commit SHA, the version in a comment.
- `permissions: contents: read` at the top level; a job widens only what it needs.
- `actions/checkout` with `persist-credentials: false`.
- `pnpm install --frozen-lockfile --ignore-scripts`.
- `concurrency` per ref: cancel in progress on `bead/**`; never on `land/**`, where landing waits on that exact SHA, or on `main`.
- Exit codes separate "the change is wrong" from "the checker broke", and the job summary says which.
- Untrusted values reach `run:` through `env:`, never through `${{ }}` inside the script.
- No secrets in `check.yml`. A job that needs one is a separate workflow with its own review.
- No pull-request comment bots: the factory lands without pull requests, and bead evidence is the run id.

A runtime canary (Copilot CLI in CI under an isolated `COPILOT_HOME`) is not planned until a spike (not yet scheduled) shows the CLI loads an extension with no sign-in and no premium request. Until then L4 stays local.

## 6. Package AGENTS.md

`packages/extension/AGENTS.md` and `packages/renderer/AGENTS.md` are written with slice 0. Each holds:

| Section | Says |
|---|---|
| Module map | File, one line, what it may import |
| Never | Package-specific bans from §1 to §3 (for `extension`: write to `stdout`; throw from a tool handler; call `session.on`; send with `source: "system"`; import `child_process` outside the exec adapter; module state; a secret in a URL other than the canvas capability in the fragment, E16) |
| Adding a route | Add a row to the route table with class and schema; the gate table picks it up |
| Adding a tool | Declare it in `extension.json` and register it; the manifest check compares them; result under 12,000 bytes, with the `SnapshotKey` when it describes a reading |
| Errors | The codes this package raises and the UI state each becomes |
| Tests | Which layer for which change, one line each |
| Reference | One line: the public Azure DevOps plugin has no CSP, no `Origin` check and no body cap; do not copy its gate |
