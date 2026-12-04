# SPI Watch: development plan

**Status:** v0.3, 3 December 2026, written against [architecture v0.7](architecture.md). Replaces v0.2. No product code exists yet.

**The problem this plan solves.** The canvas renders inside the Copilot app, where neither a terminal agent nor CI can see it. So almost every check runs outside the app, against a real browser and a fake SDK. What only the host can show is small, scripted and read through a diagnostics tool. Because SPI Watch is an experiment, a probe step runs before any product code, and every result lands in the [findings log](findings.md).

**Weight.** This is an experiment, not a product. One CI platform, no soak runs, no screenshot baselines, and no release gates. The architecture's §12 checks guide the tests; its §13 scenarios and stop rule decide whether to keep going.

## 1. Checks behind this plan

From plan v0.1 (one Windows machine, Copilot CLI 1.0.120, app runtime 1.0.119-3):

| ID | Finding | Status |
|---|---|---|
| V1 | The built spike runs under a fake SDK; its canvas renders in headless Edge at 360, 520 and 960 px in both themes | Verified |
| V2 | axe-core runs inside the page despite the strict CSP | Verified |
| V4 | Playwright can use system Edge (`channel: "msedge"`); no browser download | Verified |
| V5 | `copilot -p` starts a dormant extension when its tool is called. One run: 29 s, one premium request. `--output-format json` gives JSONL | Verified |
| V6 | Prompt mode has no canvas tools | Verified |
| V8 | Windows force-kills an extension with no grace period | Verified |
| V10 | Runtime debug logs contain conversation text and file contents. Never attach them | Verified |
| V11 | The app's ADO extension tests canvases with `@playwright/test`, injected host variables and clipboard read-back | Verified by reading |
| V15 | The CLI runtime and the app's runtime differ in version, so a CLI pass is not an app pass | Verified |

## 2. Test layers

| Layer | Tools | Runs | Catches |
|---|---|---|---|
| **L0 static** | Biome, `tsc -b`, source scans, manifest check | Every change | Any `session.on` in product code; `child_process` outside the exec adapter; a command outside the allowlist patterns; `extension.json` drifting from registered tools; SDK bundled by mistake; an import of anything outside this repository |
| **L1 unit** | vitest (`node`; `happy-dom` for components) | Every change | Golden fixtures, count rules, packing, key comparison, `subjectId` derivation, allowlist matching, GraphQL query-only check, typed errors, renderer reducers |
| **L2 integration** | vitest driving the **built** `extension.mjs` under the fake SDK; real `node:sqlite` files; child processes; **recorded exec** replaying captured `gh`/`glab` output | Every change | Collectors against recorded output, per-area checkpoints, kill mid-sweep and resume, lease fencing, two-process store contention, conditional draft writes, stale-context Send, loopback authorization, budgets, event privacy |
| **L3 browser** | Playwright on system Edge, `@axe-core/playwright` | Every change | Layout at 360/520/960 px, both themes, keyboard paths, live regions, save states, disconnect banner, clipboard payload, CSP violations. Screenshots are saved for a person to look at, not compared to baselines |
| **L4 headless runtime** | `copilot -p` with JSONL output | On runtime upgrades; at most 3 prompts | Bundle loads, tools answer with the published key, `node:sqlite` opens the store, `spi_sweep` returns a receipt |
| **L5 in-host agent** | The Copilot app's agent: `extensions_reload`, `open_canvas`, `invoke_canvas_action`, `spi_watch_diagnostics` | While changing host-facing code | Real theme and width, real `sessionId`, canvas actions, Send, commands, budgets in the host |
| **L6 by hand** | You, or computer use | The probe step, per slice where noted, and on app upgrades | `/clear`, conversation switch, app restart, theme switch, narrow panel, how Send appears in chat, the §13 scenarios |

**Rule:** a check belongs to the lowest layer that can prove it.

**Live sweeps** are not a test layer. They run on a developer machine against real hosts when a slice says so, and their timings and budget costs go in the findings log. CI never calls a real forge.

## 3. Development loop

### Layout

```text
packages/
  domain/       copied schemas, model, readings, brief, inspect, evidence
  collect/      copied collectors, sweep, GraphQL budget, exec port and redaction
  store/        SQLite, migrations, leases, sweep checkpoints, snapshots, drafts
  extension/    joinSession, tools, canvas, commands, Send, loopback server
  renderer/     copied views and watch store; React; Vite
  testkit/      fake SDK, dev host, recorded exec, theme fixtures
fixtures/       copied golden snapshots and recorded exec captures
tests/          integration (L2), ui (L3), runtime (L4), host (L5/L6 sheets)
scripts/        build.mjs, dev.mjs, install.ps1, capture-exec.mjs
docs/           design, findings, provenance
spike/          probe step (throwaway; deleted after slice 0)
```

There is no `SPI_CODE_DIR` and no sibling checkout. Copied code lives here with its MIT header; `docs/provenance.md` records which spi-code commit each copy came from.

### Commands

| Command | What it does |
|---|---|
| `pnpm build` | esbuild bundles `extension.mjs` (SDK external); Vite builds the renderer; writes a build ID into both |
| `pnpm dev` | Watch build plus the fake-SDK dev host on port 4517, seeded from fixtures, with Vite hot reload |
| `pnpm test` | L0, L1, L2 |
| `pnpm test:ui` | L3 |
| `pnpm test:runtime` | L4 (opt-in; spends premium requests) |
| `pnpm check` | Lint, typecheck, `test`, `test:ui`. Run before a commit |
| `pnpm sweep:live` | One live sweep from the dev host against your real `gh`/`glab` sign-in; prints duration, GraphQL cost, calls and per-area time |
| `pnpm capture` | Records `gh`/`glab` output from a live sweep into `fixtures/exec/`, redacted, for L2 replay |
| `pnpm run install:user` | Builds and copies to `~/.copilot/extensions/spi-watch` |
| `pnpm run uninstall` | Removes the install and keeps the data folder |

### Fake-SDK dev host

`testkit` grows spike 1's fake SDK into a reusable host. It:

- loads the **built** `extension.mjs` with the SDK import pointed at the fake;
- sets `COPILOT_HOME` to a temporary folder;
- opens canvases for chosen `sessionId`s, calls tools and actions, and kills the process (including mid-sweep);
- starts several extension processes on one store;
- swaps the exec port for recorded output, or for real `gh`/`glab` under `pnpm sweep:live`.

The fake records what the extension registers. Nothing it shows is evidence about the host.

### Diagnostics the agent can read

`spi_watch_diagnostics` is a read-only tool. It returns:

- build ID, runtime and Node versions, process ID and start time;
- store path, schema version, epoch, each profile's latest `SnapshotKey`, lease holder;
- last sweep: start, end, duration, GraphQL cost, calls, per-area outcome and time, whether it resumed;
- per conversation: `sessionId`, first and last seen, process IDs;
- draft metadata only (never text);
- the last 50 typed errors, timing percentiles against the architecture §8 budgets, subscribed event types (expected: none), child-process count (expected: zero outside a sweep);
- the latest `run_self_check` result: theme attributes, resolved host variables, width, overflow, CSP violations.

Never chat content, tokens, canvas URLs, environment values or file contents. An L2 test plants a sentinel string in fake chat events and searches the store, data folder, logs and diagnostics for it.

### The in-app agent and computer use

- **The Copilot app's agent** owns L5. It can reload extensions, open the canvas, invoke actions and read diagnostics. It sees data, not pixels. Give it a fixed prompt file (`tests/host/inner-loop.md`), a conversation on this repository, and no operational tools.
- **Computer use** is for L6: real pixels, theme switches, dragging the panel, `/clear`, app restart. It's slow and flaky, so it's for the probe step, the scenarios and app upgrades, not a per-change loop.
- **Terminal agent** (Claude Code) does nearly all implementation and runs L0–L3 on every change.

## 4. Probe step (before slice 0)

Throwaway code in the existing `spike/`, installed as its own extension. No product code. It answers the host questions the lease, Send and activation designs depend on, so it runs before slices 0–2. Every row ends as a findings entry, pass or fail.

| # | Probe | How | Records |
|---|---|---|---|
| P1 | **Send A, inline** | Canvas button calls `session.send({prompt, mode: "enqueue"})` with evidence in the text | How it appears; whether the model uses the evidence |
| P2 | **Send B, attached** | Same, with an `ExtensionContextAttachment` and no `extensionId`/`capturedAt` | Accepted or rejected; how it appears |
| P3 | **Send C, staged** | `session.extensions.sendAttachmentsToMessage`, then the operator sends | Whether question text can be staged; what the operator has to do |
| P4 | **`/clear`** | Clear with the canvas open and a fake 60 s "sweep" checkpointing every 5 s | Whether `sessionId` changes; time from `/clear` to process exit; how many checkpoints survived |
| P5 | **Conversation switch** | Open the canvas in A, switch to B, return | Whether A's process keeps running, is stopped or is restarted |
| P6 | **Two conversations** | Canvas open in A and B together | Whether two processes run at once; both write a heartbeat to one SQLite file |
| P7 | **Session-start hook** | `onSessionStart` returns a marker string, in an eager build and a dormant build | Whether the model sees the marker in each; process start time |
| P8 | **`defer` in the manifest** | `defer: "never"` on one tool in `extension.json` | Any manifest diagnostic (a diagnostic is a fail); whether the tool is listed undeferred |
| P9 | **Slash command** | One `CommandDefinition` | Whether it appears and runs from a user-scoped extension |
| P10 | **Workflow** | One trivial `defineWorkflow` | Whether it's offered and runs |
| P11 | **Tool token cost** | Conversation usage with the probe's tool set installed and not installed | Cost per conversation as the host reports it; if it doesn't, estimate from the serialized definitions |

**Done when** every row has a result in the findings log, the Send variant is chosen, and the architecture is updated where a probe contradicts it. Check the §13 stop rule before slice 0.

## 5. Slices

Each slice ends with a demonstration, green tests at the named layers, and new rows in the findings log.

| # | Slice | Delivers | Proven at | Demonstration |
|---|---|---|---|---|
| 0 | **Skeleton** | Repo layout, build, fake-SDK dev host, empty canvas, `spi_watch_diagnostics`, CI. `spike/` deleted | L0, L2, L5 | `pnpm check` green; the empty canvas opens in the app |
| 1 | **Copied domain and store** | `domain` and `store` packages, the ADE replacements (architecture §2), golden fixtures, migrations, snapshot publish and read, read tools answering from a fixture snapshot | L1, L2 | A tool and the canvas header report the same key; golden tests green |
| 2 | **First live reading** | Exec adapter and allowlist, consent screen, profile setup, GitHub collectors (`fleet`, `github`, `runs`, `approvals`, `lifecycle`, `details`, `template`, `security`, `auth`), lease, per-area checkpoints and resume, sweep job with progress, cadence from measured duration, recorded-exec tests | L0, L1, L2, live | `pnpm sweep:live` publishes a real reading. A sweep killed mid-run resumes. Duration, GraphQL cost and projection time recorded |
| 3 | **Host walking skeleton** | `install:user`, `run_self_check`, the L5 prompt file, first host run sheet | L4, L5, L6 | Light, dark and narrowest width recorded; a live sweep inside the host, timed |
| 4 | **Today** | Today (Yours and Forks), inline rows, footer with sweep time and **Sweep now**, all reading states | L1, L3, axe | S1 and S5 run in the app |
| 5 | **Evidence, Service, Environment** | Evidence page with its return contract; Service overview; Environment | L1, L3 | Notice → inspect → evidence → back, on a live reading |
| 6 | **Ask about this** | `spi_pack_context`, review panel, **Send** (chosen variant) and **Copy**, stale-context Send, Send receipts and uncertain outcomes | L2, L3, L5 | S2 and S4 run in the app. Check the stop rule |
| 7 | **Durable drafts** | Per-subject drafts, conditional writes, save states, drafts list, delete by hand | L2 (kill and two-process), L3, L6 | A draft survives a kill and an app restart |
| 8 | **Upstream and the rest** | GitLab collector (`upstream`), `radar`, release notes, security cadence; Upstream view | L1, L2, L3, live | S3 runs in the app |
| 9 | **Boundary features** | Whatever the probe step proved: session-start brief (opt-in eager build), `/spi` commands, investigation workflow | L2, L5 | Each feature demonstrated, or its limit recorded |
| 10 | **Findings write-up** | `docs/findings.md` complete, with the §13 scenario results: what the Copilot app can and can't do for a product like this | Review | Read by you; decision on what's next |

## 6. CI

| When | What | Where |
|---|---|---|
| Every change | L0, L1, L2, L3 functional and axe | `windows-latest` |

Windows specifics: Node 24 to match the embedded runtime, `core.autocrlf false` for stable fixture digests, kills with `taskkill /F` semantics (V8).

## 7. Risks

| Risk | Consequence or next step |
|---|---|
| Sweeps take minutes (43–718 s in the ADE) and the host kills processes without warning | Per-area checkpoints and resume (architecture §3). P4 measures how much survives a `/clear` |
| GraphQL cost grows on a larger fleet | 45–114 points per sweep in the ADE is far under budget. Slice 2 re-measures; per-area deferral stays |
| Copied code drags in more of `core` than expected | Prune in slice 1; record the line count in provenance |
| No Send variant works well | Copy stays the fallback; record the finding; check the stop rule |
| `onSessionStart` needs eager start and costs too much | Keep it in an opt-in build, off by default; record the finding |
| Tool definitions cost too many tokens per conversation | Merge or hide tools before adding more (P11) |
| The host runs only the foreground conversation's process | Fine: the store design works with one process or several |
| Projection blocks the event loop on a live fleet | Move it to a `worker_thread` |
| Debug logs hold conversation content (V10) | Diagnostics are the only evidence channel. Never attach logs |
| App updates change the extension API (it is experimental) | Re-run L4 and the L6 sheet on each app update; re-check `external_app_extensions` |
