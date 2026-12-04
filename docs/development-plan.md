# SPI Watch: development and test plan

**Status:** Plan v0.1, 3 December 2026, written against [architecture v0.5](architecture.md). Covers stage B (the read-only slice) in detail and stage C as an outline. No product code exists yet; `spike/` stays a throwaway.

**The problem this plan solves.** The canvas renders inside the Copilot desktop app, where neither a developer's terminal agent nor CI can see it. The plan moves almost every check out of the app, and makes what remains small, scripted and readable by an agent.

**Recommendations in brief**

1. Treat the canvas as what it is: an ordinary web page on `127.0.0.1`. Develop and test it in a normal browser and in headless Playwright, against the extension running under a fake SDK. This was verified on the spike (§1).
2. Use the Copilot CLI in `-p` mode as a headless real-runtime check for bundle loading and read tools. It cannot open canvases (§1, V5).
3. Use the **Copilot app's own agent** as the in-host inner loop for the checks that need the real host: it can reload extensions, open the canvas, invoke actions and read a diagnostics tool. It sees structured data, not pixels.
4. Keep **computer use** for a short pre-release and runtime-upgrade smoke test. It is the only automated layer that sees real pixels in the real panel, and it is the slowest, least deterministic and most privileged one.
5. Ship an agent-readable `spi_watch_diagnostics` tool and an in-page self-check, so in-host results are recorded as data rather than described from memory.

Every capability claim below is labelled **verified** (with how) or **unverified**.

## 1. What was checked for this plan

All checks were read-only, or wrote only to a scratch folder outside the repository. Two Copilot CLI prompt runs were made (one premium request each); they started the installed spike extension, which appended its usual start-up records to its own probe log.

| ID | Finding | Status and how |
|---|---|---|
| V1 | The built spike runs under the fake SDK and its canvas loads in a real browser engine. Headless Edge rendered 13 service rows and the snapshot key at 360, 520 and 960 px, in light and dark, with theme attributes and CSS variables injected by the test. No page overflow, no CSP messages, token removed from the URL. Six cases plus axe took 15 s | **Verified.** Scratch script using `playwright-core` with `channel: "msedge"` and `@axe-core/playwright` |
| V2 | axe-core runs inside the page despite the strict CSP. It reported `color-contrast`, `page-has-heading-one` and `region` findings on the spike page | **Verified** that it runs. The contrast findings are not conclusive: the test injected 4 of the 12 observed variables |
| V3 | `spi-code` has no Playwright or other real-browser tests. It uses pnpm 10, vitest 4 (`node` projects, `happy-dom` for `apps/window`), Biome, `tsc -b`, Vite 8 and React 19. Its own helper notes that happy-dom skips `@container` rules | **Verified.** Read `vitest.config.ts`, package manifests and `container-rules.test-helper.ts` |
| V4 | No Playwright browser download exists on the development machine. Edge and Chrome are installed, so `channel: "msedge"` needs no download | **Verified.** No `ms-playwright` cache; V1 ran on system Edge |
| V5 | `copilot -p` (CLI 1.0.120) lists the user-scoped extension as `dormant`, starts it when its tool is called, and returns the tool result. One run: 29 s, 1 premium request. `--output-format json` gives JSONL including `tool.execution_complete` with the result and `session.info` lines from `session.log()` | **Verified.** One run calling `spike_snapshot`, with `--allow-all-tools --available-tools spike_snapshot` |
| V6 | Prompt mode offers **no** `open_canvas`, `invoke_canvas_action` or `list_canvas_capabilities` tools. The model reported them unavailable, and they are absent from the run's own tool list, which does contain `extensions_manage`, `extensions_reload`, `browser-use-*` and `computer-use-exec_js` | **Verified** for CLI 1.0.120 in `-p` mode (second run). Interactive CLI was not tried |
| V7 | `--session-id <uuid>` sets the session ID of a prompt-mode run | **Verified.** The result record carried the UUID passed in |
| V8 | When a prompt-mode run ends on Windows the extension is force-killed (`=== force-killed ===`, exit code 1). This matches the documented "no grace period" | **Verified.** Extension launch log from V5 |
| V9 | `~/.copilot/logs/extensions/` does not exist on this machine. Each extension launch writes `process-<time>-<pid>.log` in the log directory, and `--log-dir` redirects it. The main process log prints `prompt mode: loaded 0 extension(s)` even when a dormant extension later starts | **Verified.** Directory listing and V5 logs |
| V10 | Runtime debug logs contain conversation text and file contents | **Verified.** Seen while searching them. Never attach raw logs to an issue |
| V11 | The app's Azure DevOps extension tests its canvases with `@playwright/test`: a preview server started in-process, `setViewportSize` from 320 px up, `emulateMedia` for colour scheme and reduced motion, host variables injected as a style, and clipboard read-back. Its canvas CSP uses `style-src 'self' 'unsafe-inline'` | **Verified** by reading `*.browser.spec.ts`, `pull-request-preview.mjs` and `canvas-loopback.mjs`. Its runner config is not shipped, so the suite was not run |
| V12 | The bundled `browser-use` plugin drives the user's Chrome or Edge through a browser extension. Its `run_javascript` offers locators, snapshots and screenshots, and states that page evaluation is unavailable | **Verified** from the plugin's skill text. Not exercised |
| V13 | The desktop app has a separate native **Browser preview** with commands to read a page, evaluate JavaScript, take a screenshot and set a colour scheme | **Verified** only as command names in the app binary. The agent-facing tool names, and whether the preview receives the canvas theme variables, are **unverified** |
| V14 | A `computer-use` plugin (0.1.102, "in preview") ships with both the app and the CLI runtime | **Verified** from the plugin manifest. Not invoked |
| V15 | The CLI runtime on this machine is 1.0.120; the spike recorded extension runtime 1.0.119-3 inside the app | **Verified.** A CLI pass is therefore not an app pass |

## 2. Test layers

| Layer | Tools | Runs | Catches | Cannot catch |
|---|---|---|---|---|
| **L0 static** | Biome, `tsc -b`, a source scan, a manifest check | Every change, seconds | Catch-all `session.on(handler)`; `child_process`, `fork` or `Worker` spawning a process; a registered write tool; `extension.json` drifting from the registered tools and actions; SDK bundled by mistake | Anything behavioural |
| **L1 unit** | vitest (`node`; `happy-dom` for components) | Every change | Projection parity with `spi-code`, count semantics (`0`, `1+`, `?`), context packing, key comparison, typed errors, renderer state reducers | Real SQLite locking, real layout, the host |
| **L2 extension integration** | vitest driving the **built** `extension.mjs` under the fake SDK; real `node:sqlite` files; child Node processes | Every change | Store schema, commit-before-acknowledge, conditional draft writes, two-process `BEGIN IMMEDIATE` contention, schema skew, import rules, loopback authorization, budgets, event privacy | Host limits, real `sessionId` behaviour, the embedded Node's SQLite build |
| **L3 browser UI** | Playwright with system Edge; `@axe-core/playwright`; screenshot comparison | Every change (functional and axe); screenshots on Windows only | Layout at 360, 520 and 960 px, both themes, keyboard paths, focus, live regions, save states, disconnect banner, clipboard payload, CSP violations | Whether the host really injects those variables in dark mode; the real minimum panel width |
| **L4 real runtime, headless** | `copilot -p` with JSONL output | Nightly and pre-release; at most 3 prompts per run | Bundle loads in the real runtime, SDK import resolves, `node:sqlite` opens the store, manifest accepted, dormant activation, read tools return the committed key, minimum-runtime refusal | Canvases (V6), the app's runtime version (V15), anything visual |
| **L5 in-host agent loop** | The Copilot app's agent: `extensions_reload`, `open_canvas`, `invoke_canvas_action`, `spi_watch_diagnostics` | On demand while developing host-facing code; scripted run before release | Real theme variables in light and dark, real panel width, real `sessionId` across reload, canvas actions end to end, budgets in the host | Pixels, unless Browser preview screenshots prove usable (V13); not CI |
| **L6 in-app protocol** | A human, or a computer-use agent, following §6 | Pre-release, on each runtime upgrade, and the rollout gate | What only eyes or a desktop can do: `/clear`, app restart, theme switch, dragging the panel narrow, marketplace install, visual sanity | Nothing further; it is the last step |

Design rule: a check belongs to the lowest layer that can prove it. A higher layer repeats a lower one only as a small smoke test.

## 3. Mapping stage B to layers

### Stage B exit conditions (architecture §12)

| Exit condition | Proven at | Host confirmation still needed |
|---|---|---|
| Fixture parity | L1: project `fixtures/watch/` inputs through the adapter and compare with the recorded `ViewSnapshot`; reuse the `parity.test.ts` approach | None |
| Strict provenance | L1 count and evidence rules; L3 checks that no state renders a zero, green or "No action needed" from a missing source | None |
| Edited draft survives extension reload | L2: kill the process without warning, start a new one on the same store, read the draft back | L5: `extensions_reload`, reopen, compare `draftId` and `version` in diagnostics |
| Edited draft survives app restart | L2, the same test (a restart is a new process) | L6 step 6 |
| Draft stays with its conversation | L2 with two fake `sessionId` values | L6 step 7 |
| Draft keeps its evidence when a newer reading arrives | L2 import while a draft is open; L3 "A newer reading was loaded" notice and the review flow | None |
| `/clear` and restart `sessionId` continuity recorded; **Drafts from earlier conversations** shown | L2 and L3 prove the fallback for a changed identity | **Open host check.** L6 steps 5 and 6 record whether the ID changes |
| Two conversations write concurrently, no lost or reordered edits | L2: two real OS processes on one database file | **Open host check.** L6 step 7, read from diagnostics |
| Older-schema process refuses writes after an update | L2: process A opens, process B migrates, A's next write returns `store_incompatible`; L3 shows the "updated: reopen" state | None in stage B. Repeat at L5 on the first real plugin update |
| Recording import: validation, older-reading confirmation, cross-conversation notice | L2 route tests (16 MiB limit, schema refusal, digest and `sweptAt` comparison, one transaction); L3 dialogs | L5: import one fixture in the host |
| Budgets in §5 met | L2 timing assertions on open, actions, tools and `pack_context` with the 2.4 MB fixture; in-flight cap of 4 | L5: the same timings read from diagnostics. They run on the embedded Node |
| Dark mode | L3 with injected dark variables and contrast checks | **Open host check.** L5 self-check in dark mode, L6 step 3 |
| 360 px | L3 container matrix | **Open host check.** L6 step 4 records the narrowest width the host allows |
| Keyboard usability | L3 keyboard-only specs and axe; visual design §9 list | L6 step 8, a short pass in the real panel |
| No catch-all event listener | L0 scan; L2 sentinel test (§4) | Code review |
| Rollout gate: private marketplace install (spike P20) | Nothing off-host can prove this | **Open host check.** L6 step 9 on a managed machine |

### Acceptance checks 1 to 16

| # | Check | Layer | Note |
|---|---|---|---|
| 1 | Same facts, same model and snapshot as the ADE | L1 | Parity suite pinned to a `spi-code` commit |
| 2 | Missing source never gives zero, green or "No action needed" | L1, L3 | Use `snapshot-1106-unread.json` and the partial scenarios |
| 3 | Refresh keeps the old snapshot; commit swaps atomically | L2 | Stage B has no refresh; test the import transaction, including a kill mid-import |
| 4 | Draft keeps evidence and question through a newer reading, reload and restart | L2, L3, then L5 and L6 | See the exit-condition table |
| 5 | Reads of different revisions are explicit | L2 | `snapshot_changed` on a stale `expectedKey`; unavailable history is an error |
| 6 | Two conversations write without lost edits | L2, then L6 step 7 | The single-collector half belongs to stage C |
| 7 | Malformed or unauthorized loopback calls fail first | L2 | Extend the spike smoke test: no token, foreign `Host`, foreign `Origin`, oversized body, unknown field, traversal, replayed request ID, cross-profile ID |
| 8 | A failed credential affects only its source | Stage C | Stage B guard: L0 confirms no credential or forge code exists |
| 9 | A send receipt means admitted | Later Send gate | Stage B guard: L0 and L2 confirm `session.send` is never called |
| 10 | Reload preserves store-owned data | L2 | The process holds no durable state: kill at arbitrary points, then compare the store |
| 11 | No domain write tool registered | L0, L2, L4 | Compare the registered tool list with an allowlist, in the manifest and in the real runtime |
| 12 | No claim of credential-free or sandbox-equivalent sessions | Review | Text check of the README, plugin description and canvas strings |
| 13 | Live-collection gate stays closed | L0 | No collector, lease writer or `Exec` adapter in the stage B bundle |
| 14 | Host-fit is not described as security approval | Review | Same text check as 12 |
| 15 | No catch-all listener; no chat content stored or forwarded | L0, L2, review | Sentinel test in §4 |
| 16 | No helper or detached process | L0, L2 | Scan, plus a test that the process has no child processes after a full exercise |

## 4. Development loop

### Repository layout

The product lives at the repository root, beside `docs/` and the frozen `spike/`. It mirrors the `spi-code` toolchain (V3) so nothing new has to be learned.

```text
packages/
  extension/        host adapter: joinSession, tools, canvas, loopback server (TypeScript)
  service/          snapshot service and SQLite store; no host or browser types
  renderer/         React canvas page, built by Vite into static assets
  testkit/          fake SDK, dev host, theme fixtures, store helpers
tests/
  integration/      L2 vitest suites that load dist/spi-watch/extension.mjs
  ui/               L3 Playwright specs and screenshot baselines
  runtime/          L4 copilot -p runner and its expected-result files
  host/             L5 and L6 scripts: the prompt file and the run-sheet template
plugin/             Agent Plugins manifest, skill text, marketplace entry template
scripts/            build.mjs, dev.mjs, install.ps1
dist/               build output (ignored): spi-watch/ and plugin/
```

`@spi-code/core` and `@spi-code/contracts` are read from a sibling `spi-code` checkout through `SPI_CODE_DIR`, as `spike/build.mjs` does. The expected commit is recorded in a tracked file, and the build fails if the checkout differs. Whether to consume packed tarballs instead is an open question (§8).

### Commands

| Command | What it does |
|---|---|
| `pnpm install` | Installs dev dependencies. Playwright uses system Edge, so there is no browser download (V4) |
| `pnpm build` | esbuild bundles `extension.mjs` with the SDK external; Vite builds the renderer; copies `extension.json`; writes a build ID into both; assembles `dist/plugin/` |
| `pnpm dev` | Watch build plus the fake-SDK dev host on fixed port 4517, with the Vite dev server in front for hot reload |
| `pnpm test` | L0 scans, L1 and L2 (vitest) |
| `pnpm test:ui` | L3 Playwright against the built extension. `-- --update-snapshots` refreshes baselines |
| `pnpm test:runtime` | L4. Opt-in, because it spends premium requests |
| `pnpm check` | Lint, typecheck, `test` and `test:ui`. The gate before a commit |
| `pnpm run install:user` | Builds, then copies to `~/.copilot/extensions/spi-watch` (honours `COPILOT_HOME`) |
| `pnpm run install:project` | Builds into `.github/extensions/spi-watch/` in this repository (ignored by git) |
| `pnpm run uninstall` | Removes both copies and keeps the data folder |

### Fake-SDK dev host

`packages/testkit` grows the spike's `fake-sdk.mjs` and `smoke.mjs` into a reusable host:

- It loads the **built** `extension.mjs`, with the SDK import pointed at the fake, so tests exercise the shipped bundle.
- It sets `COPILOT_HOME` to a temporary folder, so the real store is never touched.
- It exposes what a test needs: open a canvas for a chosen `sessionId` and `instanceId`, call tools and actions, emit session events, and kill the process.
- It can start several extension processes on one store, each as a real `node` child of the **test**, not of the extension.
- In dev mode it prints one canvas URL on the fixed port and seeds the store from `fixtures/watch/`, with a scenario switch (partial, calm, first read, stale, incompatible store).

The fake records what the extension registers. It does not emulate host limits, and no result from it is evidence about the host.

### Hot reload of the renderer

`pnpm dev` serves the renderer from Vite, which proxies API and stream routes to the dev host. A toolbar that exists only in dev mode sets the theme attributes and variables, the container width (360, 520, 960 or free) and the scenario. The Vite page has a relaxed CSP, because hot reload needs inline scripts. So the hot-reload page is for iteration only, and L3 always tests the production page with the production CSP.

### Install and reload into the app

| Scope | Use | Trade-off |
|---|---|---|
| **Project** (`.github/extensions/spi-watch/`) | The L5 inner loop: the in-app agent edits, runs `pnpm run install:project`, calls `extensions_reload` and re-tests in one conversation | Loads only when this repository is the trusted working folder. Skipped in `-p` mode unless `GITHUB_COPILOT_PROMPT_MODE_EXTENSIONS=true`. A managed `strictPluginOnlyCustomization` policy would block it (**unverified** on this tenant). It is not the shipped form |
| **User** (`~/.copilot/extensions/spi-watch/`) | L4, and L6 from any conversation or folder | One more copy step |
| **Plugin from the private marketplace** | The rollout gate and the release candidate | Slowest; proves the form that ships |

Tool names must be unique across loaded extensions, and a project and a user copy are both discovered. The install scripts therefore refuse to leave both in place.

### Diagnostics the agent can read

`spi_watch_diagnostics` is a read-only tool in the shipped package. It replaces the spike's `spike_probe_report` and catch-all listener, and returns only:

- build ID, bundle hash, runtime and Node versions, process ID and start time, minimum-runtime result;
- store path, schema version, epoch, and the active profile's snapshot key and recording digest;
- per conversation: `sessionId`, first and last seen, process IDs seen, and draft metadata (`draftId`, `version`, subject, snapshot key, last save time, text length). Never the draft text;
- the last 50 typed errors by code and time, and timing percentiles per operation against the §5 budgets;
- the list of subscribed event types (expected to be empty) and the child-process count (expected to be zero);
- the latest renderer self-check, if one was run.

The **renderer self-check** is a canvas action, `run_self_check`. The page measures itself and posts the result to the extension: theme attributes, which of the 12 observed variables resolve, container width and device pixel ratio, horizontal overflow, CSP violations, focusable-control count, and contrast of the SPI status colours against the resolved background. This gives DOM-level facts from the real, host-themed panel with no screenshot.

Privacy rule (architecture §7): diagnostics never contain chat content, tokens, canvas URLs, environment values or file contents. An L2 test enforces it: the fake SDK emits `user.message` and `assistant.message` events carrying a sentinel string, and the test then searches the store, the data folder, the extension's log output and the diagnostics result for that string.

## 5. The three agents and computer use

### The Copilot app's agent as the in-host loop (L5)

In the spike, this agent opened the canvas, invoked actions, called both tools and wrote the results file. Its limits are equally clear from [spike-results.md](spike-results.md): it never transcribed the rendered header, made no visual check, and could not switch theme, drag the panel, run `/clear` or restart the app.

What it adds over a terminal agent:

- host tools that exist nowhere else: `extensions_reload`, `extensions_manage`, `open_canvas`, `invoke_canvas_action`, `list_canvas_capabilities` (**verified** in the spike; **verified** absent from prompt mode, V6);
- the real runtime, theme and panel, read through `run_self_check` and `spi_watch_diagnostics`.

Can it also see the page? Possibly, in two ways, both **unverified**:

- the app's Browser preview can evaluate JavaScript and take screenshots (V13), and the v0.4 prototype checks ran there. But it is a separate webview. Nothing shows that it receives the canvas theme variables, and loading the canvas URL there needs the bootstrap token, which production builds must not hand to an agent;
- the `browser-use` plugin drives external Chrome or Edge (V12). That is the same engine as L3, with no host theme, so it adds nothing over Playwright.

Until slice 2 settles this, L5 relies on the self-check, not on screenshots.

Guardrails for L5:

- The agent runs with the user's privileges and holds the conversation. Give it a fixed prompt file (`tests/host/inner-loop.md`) that names the allowed tools, and work in a conversation opened on this repository only.
- No operational tools: no `gh` or `glab` writes, no pushes, no SPI program operations. The extension has none to offer in stage B, and the prompt forbids the native ones.
- It reads diagnostics, never raw runtime logs (V10), and never pastes conversation text into results.
- The §7 rule is unchanged: nothing in this loop adds an event subscription or a debug listener.

Cost and determinism: each agent turn spends at least one premium request (one per prompt in V5; the rate depends on the model). The loop is interactive, so it cannot run in CI, and its results are only as repeatable as the prompt file makes them.

### Computer use, evaluated

How it would work: an agent with desktop control brings the Copilot app to the front, opens a conversation on this repository, types "Open the SPI Watch canvas", waits and takes a screenshot. It then switches the app theme, drags the panel divider to target widths, repeats the screenshots, and compares each with the L3 baseline for the same theme and width. It can also type `/clear`, quit and restart the app, and walk the **Customize** install. Two implementations are available: the `anthropic-skills:computer-use` skill on the terminal-agent side, and the `computer-use` plugin bundled with Copilot (V14). Neither was invoked for this plan.

| Question | Assessment |
|---|---|
| What it is good for | The steps nothing else automates: real pixels in the real panel, theme switching, panel dragging, `/clear`, app restart, marketplace install |
| What it is poor at | Exact assertions. Display scale was 1.5x in the spike and panel width is set by dragging, so a pixel diff against a browser baseline will not match. Use a tolerant comparison or a model's judgement of "same layout, readable, nothing clipped", and take exact values from `run_self_check` |
| Cost | Tens of screenshot-and-act turns for the §6 protocol; minutes per run, against seconds for L3. Each in-app prompt it types also spends a premium request |
| Flakiness | High compared with every other layer: focus stealing, animation timing, permission dialogs, window position, app updates moving controls. Expect to re-run |
| Permissions | It controls the whole desktop with the user's privileges, and screenshots can capture unrelated conversations or notifications. Use a clean desktop, a dedicated conversation and illustrative fixtures only, and keep the screenshots out of the repository unless reviewed |
| CI | Not practical: it needs a signed-in desktop session with the app installed |
| Verdict | A **pre-release and runtime-upgrade smoke test**, and an optional stand-in for the human in §6. Not a per-change loop |

### Division of labour

| Actor | Owns | Sees | Does not do |
|---|---|---|---|
| **Terminal coding agent** (Claude Code) | Nearly all implementation; L0 to L3 on every change; L4 on request | Source, test output, DOM and screenshots from Playwright | Anything inside the app |
| **Copilot app agent** | L5: host-adapter changes, canvas registration, in-host verification, filling the run sheet from diagnostics | Tool results, action results, diagnostics, the self-check | Bulk implementation (cost per turn), operational tools, CI |
| **Computer use** | L6 automation before a release and on a runtime upgrade | Pixels of the real app | Per-change checks, exact assertions |
| **Human** | L6 steps that need judgement or a managed machine; the rollout gate; reviewing checks 12 and 14 | Everything | Routine regression |

## 6. In-app verification protocol

Run this on the release candidate, on **every Copilot app or runtime upgrade before rollout** (architecture §7 and §12), and once per slice for the steps that slice touches. It takes about 15 minutes by hand. Steps marked **A** can be done by the in-app agent alone, **C** by computer use or a human.

| # | Step | Who | Recorded from |
|---|---|---|---|
| 1 | Install the candidate, ask "Reload my extensions", then "Open the SPI Watch canvas" | A | Diagnostics: build ID, runtime version, open time |
| 2 | Ask the agent to invoke `run_self_check` and call `spi_watch_diagnostics` | A | Self-check: variables resolved, width, overflow, CSP violations |
| 3 | Switch the app to dark mode; repeat step 2; look at Today and an expanded row | C | Self-check plus a yes or no on readability |
| 4 | Drag the panel as narrow as the host allows; repeat step 2 | C | Minimum width reached; overflow result |
| 5 | Prepare a draft and edit it. Run `/clear`, reopen the canvas | C | Diagnostics: `sessionId` before and after; draft shown, or listed under earlier conversations |
| 6 | Quit and restart the app; reopen the conversation and the canvas | C | Same fields as step 5; the draft text is intact |
| 7 | Open a second conversation with its own canvas; edit a draft in each; import a recording in one | C | Diagnostics: two process IDs if the host runs both, each draft's `version` sequence without gaps, the notice in the other canvas |
| 8 | Keyboard only: reach Today, open a row, open Evidence and return, open the draft, copy; paste into a text editor | C | Yes or no per sub-step; the pasted text matches the review panel |
| 9 | Rollout gate only: on a managed machine, install the plugin from the private marketplace through **Customize**, then run steps 1 and 2 | Human | Install result, any policy message, diagnostics |

Recording rules:

- Results go in `docs/host-runs/<date>-<app version>.md`, created from `tests/host/run-sheet.md`. Each row keeps the convention of the spike results: setup, expected, observed, and whether it is a host capability, a design decision or still unverified.
- The in-app agent fills the sheet from `spi_watch_diagnostics`, not from what it remembers. A human adds what the extension cannot see.
- A run is valid only if the build ID in diagnostics matches the candidate's.
- A failed step blocks rollout until it has a recorded disposition. A changed answer to step 5 or 6 (identity continuity) is a design input, not a test failure.

## 7. CI and delivery

### What runs when

| When | What | Where |
|---|---|---|
| Every change | L0, L1, L2 and L3 functional and axe specs | `ubuntu-latest` and `windows-latest` |
| Every change | L3 screenshot comparison | `windows-latest` only, one baseline set, Edge channel |
| Nightly | L2 soak (two-process contention for a few minutes, kill-at-random recovery); L4 with 2 or 3 prompts, if a CI credential for Copilot is approved | Windows; L4 may have to run on a developer machine (§8) |
| Pre-release | Everything above, then L5 and the L6 protocol on the candidate plugin | Developer machine |
| Runtime or app upgrade | L4, then the L6 protocol | Developer machine |

Windows specifics:

- Windows is the primary target. Process-kill, file-locking and WAL tests must run there; Linux alone is not sufficient.
- Use Node 24 for L2 in CI, to match the embedded Node `v24.22.3`, and run once on the current Node as well. The embedded runtime's SQLite build is exercised only at L4 and L5.
- Set `core.autocrlf false`, as `spi-code` does, so fixture digests are stable.
- Kill test processes with `taskkill /F` semantics (no grace), because that is how the host stops an extension (V8).
- Screenshot baselines are tied to one OS, browser channel and font set. Regenerate them deliberately, never in a failing run.
- The `spi-code` checkout at the pinned commit is a CI input.

### Stage B slices

Each slice ends with a demonstration and its tests green at the named layers.

| Slice | Delivers | Proven at | Demonstration |
|---|---|---|---|
| 0 Skeleton | Layout, build, fake-SDK dev host, one read tool, empty canvas page, `spi_watch_diagnostics`, CI | L0, L2, L3 smoke | `pnpm check` green; canvas URL opens in a browser |
| 1 Store and snapshot | SQLite store, epoch and schema version, fixture import by script, `get_snapshot`, read tools with the revision envelope, budgets | L1, L2, L4 | A tool and the page report the same key; parity suite green |
| 2 Host walking skeleton | Install scripts, minimum-runtime check, `run_self_check`, the L5 prompt file, first host run sheet | L4, L5, L6 steps 1 to 4 | Run sheet records light, dark and minimum width. This slice is early on purpose: it retires the theme and width risks before UI work piles up |
| 3 Today | Today (Yours and Forks), inline rows, footer, all reading states of visual design §7 | L1, L3 full matrix and axe | Screenshot matrix reviewed; keyboard specs green |
| 4 Evidence and one service | Evidence page with the return contract; Service overview; Environment | L1, L3 | The prototype's review path, steps 3 to 9, in a browser |
| 5 Drafts | Prepare, edit, save states, conditional writes, `draft_occupied`, copy, earlier-conversation drafts, clear old drafts | L2 (kill and two-process), L3, L6 steps 5 to 7 | A draft survives a kill; the `/clear` answer is recorded |
| 6 Import and recovery | Import route and dialogs, older-reading confirmation, cross-conversation notice, schema skew, disconnect banner, unreadable store | L2, L3, L5 | Two dev-host processes show the notice and `store_incompatible` |
| 7 Packaging and gate | Plugin layout, skill text from the knowledge source, README claims review, marketplace entry | L0, L4, L6 full protocol including step 9 | Installed from the private marketplace on a managed machine |

### Stage C outline

Stage C is not authorized by the current design. When it is, the same layers extend as follows:

- L2 gains lease tests: two processes yield one collector, lease loss fences publication, a failed refresh keeps the last observation;
- an `Exec` allowlist test proves that no command outside the read-only list can run;
- the credential path (prompted environment variables, spike P14, or allowlisted CLI use) gets its own L6 step, because only the host can show the prompt;
- L4 gains a two-session run to observe a single collector in the real runtime.

## 8. Risks and open questions

| Item | Status | Consequence or next step |
|---|---|---|
| Whether the host injects the same variables in dark mode, and updates them on a live theme switch | **Unverified** (spike was light mode only) | Slice 2. L3 dark results rest on injected values until then |
| The narrowest panel width the host allows | **Unverified** | Slice 2, step 4. If it is above 360 px, keep the 360 px layout but lower its test priority |
| Whether `/clear` or an app restart keeps `sessionId` | **Unverified** | Slice 5. The design works either way |
| Whether the host runs two conversations' extension processes at once | **Unverified** | Slice 5, step 7. L2 proves correctness for both answers |
| Whether canvas tools exist in the interactive CLI | **Unverified** (absent in `-p`, V6) | If they do, a scripted interactive run could extend L4. Not planned |
| Whether the in-app agent can reach the canvas page through Browser preview with the host theme | **Unverified** (V13) | Try once in slice 2. If it works, add screenshots to L5; if not, the self-check stands |
| Whether a project-scoped extension is allowed under this tenant's managed policy | **Unverified** | If blocked, L5 uses the user-scoped install; the loop gains one copy step |
| Whether CI can hold a Copilot credential for L4 | **Unverified** | If not, L4 runs on a developer machine before release and on upgrades |
| Private marketplace install and enterprise policy (spike P20) | **Unverified** | Rollout gate, step 9. Start the administrative request during slice 3; it has the longest lead time |
| L4 and the app use different runtime versions (V15) | **Verified** difference | L4 never substitutes for L5 or L6 |
| L2 uses system Node's SQLite, not the embedded build | Known gap | L4 opens the real store in the real runtime; add a small contention exercise to `run_self_check` if step 7 cannot show two processes |
| Screenshot baselines differ from the real panel (scale, fonts, host chrome) | Expected | Baselines guard regressions in L3 only. Real-panel truth comes from the self-check and step 3 |
| The spike page's axe contrast findings (V2) | Inconclusive | Slice 3 defines the full injected variable set, then treats contrast findings as failures |
| How `@spi-code/*` is consumed: sibling checkout or packed tarballs | Open decision | A sibling checkout at a pinned commit is the default. `@spi-code/contracts` is private and unversioned today |
| How much of `apps/window` can be reused without `Shell` | **Unverified**; architecture §4 flags it | Slice 3 starts with one view to measure the extraction cost before committing to the rest |
| Host limits for session canvases are undocumented | Known | Budgets are self-imposed and tested at L2; L5 reads the timings in the host |
| Runtime debug logs contain conversation content (V10) | **Verified** | Diagnostics are the only sanctioned evidence channel. Do not attach logs |
| Computer use has not been tried on this app | **Unverified** | First attempt at the slice 7 pre-release run, with a human following the same sheet as the fallback |
