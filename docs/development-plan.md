# SPI Watch: development plan

| Field | Value |
|---|---|
| Status | Current. The canvas spec is [visual design](visual-design.md) and wins on any conflict about the canvas. Work is tracked in a private bead database ([§4](#4-work-tracking)). No product code yet |
| Last verified | 11 December 2026 |
| Process-governing | No |
| Read when | Choosing a test layer, setting up the dev loop, pinning a version, or planning a slice |
| Index | [docs/README.md](README.md). Terms: [glossary](glossary.md) |

## The big picture

**Why this plan is structured the way it is.** The SPI Watch canvas renders inside the Copilot desktop app, where neither a terminal agent nor CI can see it. Because of that, almost all verification runs *outside* the app against a fake Copilot SDK, real `node:sqlite`, recorded `gh`/`glab` fixtures, and Playwright in headless Edge. Only the pieces that genuinely require the real Copilot desktop host run inside the app: small, scripted checks measured through a read-only diagnostics tool (`spi_watch_diagnostics`).

**Build order at a glance ([§5](#5-slices)):**
1. **Test the host first (Slice 0).** Windows probes showed that switching chats left the original job running. A clear killed its process. Another live process resumed the stand-in job ([F26–F30](findings.md)). Build the skeleton, CI and fake SDK, then test the handoff. A real collector and a lone conversation still need separate tests.
2. **Port the core & take a live reading (Slices 1–3):** copy and prune the `spi-code` domain/collectors, wire up SQLite + per-area sweep checkpoints, run the first live sweep, and verify light/dark/narrow layout in the real Copilot app.
3. **Build the operator experience (Slices 4–8):** the rail and Inbox, Forks and Activity, **Ask Copilot** (building the native **Send** variant the slice 0 spike kept), the GitLab collector with the Upstream lists, and the remaining areas.
4. **Push the host boundaries & write up the verdict (Slices 9–10):** probe session-start hooks, `/spi` commands, and Dynamic Workflows, then complete [findings.md](findings.md).

**Weight.** This is an experiment, not a production release: one CI platform (`windows-latest`), no soak runs, no pixel-diff baselines, and no release gates. Architecture [§12](architecture.md#12-checks) guides the tests; [§13](architecture.md#13-goal-1-scenarios-and-stop-rule) (scenarios and stop rule) decides whether to keep going.

## 1. Early host checks behind this plan

These early checks used one Windows machine (Copilot CLI 1.0.120, app runtime 1.0.119-3). See the [host contract](#toolchain-and-versions) for the later process probe. Check IDs are stable references; gaps reflect checks retired or folded into later items:

| ID | Finding | Status |
|---|---|---|
| V1 | A built extension bundle runs under a fake SDK; its canvas renders in headless Edge at 360, 520 and 960 px in both themes | Verified |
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
| **L2 integration** | vitest driving the **built** `extension.mjs` under the fake SDK; real `node:sqlite` files; child processes; **recorded exec** replaying captured `gh`/`glab` output | Every change | Collectors against recorded output, per-area checkpoints, kill mid-sweep and resume, lease fencing, two-process store contention, context records and Send outcomes, loopback authorization, budgets, event privacy |
| **L3 browser** | Playwright on system Edge and WebKit, `@axe-core/playwright` | Every change | Layout at 360 px, 372 px and full screen ([visual design §3](visual-design.md#3-layout-and-responsive-behavior)), both themes, 200% zoom, keyboard paths, live regions, disconnect banner, clipboard payload, CSP violations. Screenshots are saved for a person to look at, not compared to baselines |
| **L4 headless runtime** | `copilot -p` with JSONL output | On runtime upgrades; at most 3 prompts | Bundle loads, tools answer with the published key, `node:sqlite` opens the store, `spi_sweep` returns a receipt |
| **L5 in-host agent** | The Copilot app's agent: `extensions_reload`, `open_canvas`, `invoke_canvas_action`, `spi_watch_diagnostics` | While changing host-facing code | Real theme and width, real `sessionId`, canvas actions, Send, commands, budgets in the host |
| **L6 by hand** | You, or computer use | At checkpoints, per slice where noted, and on app upgrades | `/clear`, conversation switch, app restart, theme switch, narrow panel, how Send appears in chat, the §13 scenarios |

**Rule:** a check belongs to the lowest layer that can prove it.

**Live sweeps** are not a test layer. They run on a developer machine against real hosts when a slice says so, and their timings and budget costs go in the findings log. CI never calls a real forge.

## 3. Development loop

### Layout

```text
packages/
  domain/       copied schemas, model, readings, brief, inspect, evidence
  collect/      copied collectors, sweep, GraphQL budget, exec port and redaction
  store/        SQLite, migrations, leases, sweep checkpoints, snapshots, context records
  extension/    joinSession, tools, canvas, commands, Send, loopback server
  renderer/     canvas and copied watch store; React; Vite
  testkit/      fake SDK, dev host, recorded exec, theme fixtures
fixtures/       copied golden snapshots and recorded exec captures
tests/          integration (L2), ui (L3), runtime (L4), host (L5/L6 sheets)
scripts/        build.mjs, dev.mjs, install.ps1, capture-exec.mjs
docs/           design, findings, provenance, sdlc
.agents/        orchestration rules and skills for bead work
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
| `node scripts/check.mjs --quick` | Lint, typecheck, headers, source scans and the tests the diff reaches. What a builder runs before pushing |
| `node scripts/check.mjs --static` | Lint, typecheck, headers, source scans; no tests. What `scripts/land` runs after its rebase |
| `node scripts/check.mjs` | Everything: `test` and `test:ui`. CI runs it; nobody runs it locally |
| `pnpm sweep:live` | One live sweep from the dev host against your real `gh`/`glab` sign-in; prints duration, GraphQL cost, calls and per-area time |
| `pnpm capture` | Records `gh`/`glab` output from a live sweep to a local, git-ignored scratch folder with credentials redacted. Raw live captures are never committed; checked-in replay fixtures under `fixtures/exec/` preserve the exact JSON response shapes using entirely synthetic values |
| `pnpm run install:user` | Builds and copies to `~/.copilot/extensions/spi-watch` |
| `pnpm run uninstall` | Removes the install and keeps the data folder |

### Toolchain and versions

Development pins recorded 6 December 2026. Process observations updated 11 December. A version change is a bead (`risk:high`: it touches `package.json` and `pnpm-lock.yaml`) that updates this table in the same commit.

**Host contract.** Keep the observed runtime separate from the last inspected bundle and the development pin. A successful process probe does not verify protocol compatibility.

| Host piece | Value | Source |
|---|---|---|
| Copilot app | Windows 1.6.1 initial probes and 1.7.0 process checkpoint. macOS 1.6.2 catalog recheck only | [research](research.md), [F26–F30](findings.md) |
| Embedded Node | `v24.22.3` on Windows 1.6.1. Recheck on the target Windows build | [research](research.md) |
| Extension runtime | Windows `1.0.119-3` on 1.6.1 and `1.0.124-3` on 1.7.0 | Initial probes and F26 |
| SDK protocol | 4 at last bundle inspection. Pending verification on the Windows build used for the workspace | `copilot-sdk/sdkProtocolVersion.d.ts` |
| Canvas webview | WebView2 (Edge) on Windows; WebKit (Tauri) on macOS. Engine versions not yet recorded | research.md §1; slice 3 records them |

Before accepting the workspace pin and on each app update, read `copilot-sdk/cliVersion.d.ts` and `copilot-sdk/sdkProtocolVersion.d.ts` from the target app on the factory machine. Record the app, runtime, protocol and embedded Node together. Re-run L4 and the L6 sheet when the harness is available. A protocol change blocks landing until the development pin matches.

**SDK.**

- Runtime import: `@microsoft/copilot-sdk/extension`. The host resolves it; esbuild marks `@microsoft/copilot-sdk` external. Never bundle it.
- Development pin (types, fake SDK, schema): `@microsoft/copilot-sdk` `2.0.8`, protocol 4, CLI `1.0.121`.
- Do not depend on `@github/copilot-sdk` from npm. Its `1.0.34` is protocol 3, behind the host. Inside the app both names resolve to the same files; on npm they differ.
- The manifest check validates `extension.json` against `extension-manifest.schema.json` from the pinned package, read from `node_modules`, never fetched.
- The pinned package's protocol must equal the host's. L0 asserts it from `dist/sdkProtocolVersion.js` against the host table value.

**Node and package manager.**

| Item | Rule |
|---|---|
| Node | 24. `.nvmrc` holds `24`; `engines.node` is `>=24`; CI runs Node 24 |
| Node APIs | Node 24 only. `@types/node` pinned to `24.19.4` so `tsc` rejects newer APIs, whatever Node runs locally |
| pnpm | `12.26.0` through `packageManager` in the root `package.json` (corepack) |

**Build targets.**

| Output | Tool | Target |
|---|---|---|
| `extension.mjs` | esbuild | `platform: "node"`, `format: "esm"`, `target: "node24"`, SDK external |
| Renderer | Vite | `es2022`. Lower it if the slice 3 engine versions require; never raise it without a recorded engine version that supports the feature |

L3 runs two Playwright projects: system Edge (`channel: "msedge"`, V4) and Playwright WebKit, because macOS renders the canvas in WebKit. The WebKit browser is downloaded once and cached in CI.

**Pinned packages.** Exact versions, no `^` or `~`.

| Package | Version | Note |
|---|---|---|
| `react`, `react-dom` | `19.3.1` | |
| `@types/react` / `@types/react-dom` | `19.3.3` / `19.3.0` | |
| `vite` | `8.4.1` | |
| `@vitejs/plugin-react` | `6.3.1` | |
| `esbuild` | `0.28.2` | 0.x: minor versions may break |
| `vitest` | `5.1.2` | |
| `happy-dom` | `21.0.4` | |
| `typescript` | `7.0.2`, or `6.0.3` | Slice 0 checks `tsc -b` with project references on 7.x. If it fails, pin `6.0.3` and record why here |
| `@biomejs/biome` | `2.6.10` | |
| `@playwright/test` | `1.65.2` | |
| `@axe-core/playwright` | `4.14.1` | Needs Node 22.12 or later |
| `@microsoft/copilot-sdk` | `2.0.8` | Development only; see SDK above |

**Dependency rules.**

- Install with `pnpm install --frozen-lockfile --ignore-scripts`, locally and in CI.
- The repository `.npmrc` pins the public registry. Never install from another registry.
- No CDN, no runtime `node_modules`: everything the canvas loads is bundled by Vite and served from loopback.
- A new dependency needs the bead to say why no existing package or a few lines of code would do.
- Updates arrive by a periodic toolchain bead, not Dependabot version pull requests: only `scripts/land` moves `main`. Dependabot security alerts may stay on; each alert becomes a bead.

### Fake-SDK dev host

`testkit` provides a reusable fake-SDK dev host. It:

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
- Send attempts: request ID and outcome only (never text);
- the last 50 typed errors, timing percentiles against the architecture §8 budgets, subscribed event types (expected: none), child-process count (expected: zero outside a sweep);
- the latest `run_self_check` result: theme attributes, resolved host variables, width, overflow, CSP violations.

Never chat content, tokens, canvas URLs, environment values or file contents. An L2 test plants a sentinel string in fake chat events and searches the store, data folder, logs and diagnostics for it.

### The in-app agent and computer use

- **The Copilot app's agent** owns L5. It can reload extensions, open the canvas, invoke actions and read diagnostics. It sees data, not pixels. Give it a fixed prompt file (`tests/host/inner-loop.md`), a conversation on this repository, and no operational tools.
- **Computer use** is for L6: real pixels, theme switches, dragging the panel, `/clear`, app restart. It's slow and flaky, so it's for checkpoints, the scenarios and app upgrades, not a per-change loop.
- **Builder and reviewer seats** (pinned Copilot models, `.agents/seats.json`) do the implementation through `copilot -p` and run L0–L2 on what they change; the planned CI runs L0–L3 on the refs in §6.

## 4. Work tracking

Work moves through a small, bead-driven workflow scaled to a one-machine experiment. See [How we build it (SDLC)](sdlc.md) for the full roles, review tiers, and landing rules, and `.agents/` for the executable agent instructions and model seats.

- **Beads.** We track work in a private bead database (`bd`), kept completely separate from this public code repository. Nothing from the bead database (or its contents) is ever committed here.
- **One epic per slice.** Each slice below is tracked as a single epic and broken down into implementation beads only when that slice starts.
- **Flow.** Breakdown → attacked by a two-vendor council → maintainer approval once per epic → builders (pinned Copilot models) in isolated worktrees → independent review by another vendor (`risk:high`: two seats from two vendors) → `scripts/land`. Landing happens on the factory machine in use, Windows or macOS (`.agents/orchestration/README.md`).
- **Host questions and checkpoints.** Unverified host questions become probe beads in the slice that needs the answer. Their in-app runs happen at a `decision` checkpoint bead that blocks the next wave and checks the stop rule ([architecture §13](architecture.md#13-goal-1-scenarios-and-stop-rule)). Checkpoints run on the factory machine in use, and every findings row records the OS and app version. A result from one system is not evidence for the other: the process findings F26–F31 are Windows only, so the first checkpoint on macOS measures them again.
- **Spikes.** Probes that only produce an answer are non-landing `spike` beads: they push a branch, record the finding, and never land.

| Host question (architecture §14) | Answered in |
|---|---|
| `/clear`, conversation switch, concurrent processes and interruption of a `gh` read (Q4) | Slice 0 process checkpoint complete on Windows. The job was a stand-in with real allowlisted reads. See [F26–F30](findings.md) |
| Can a reopened conversation resume its own unfinished sweep without another process (Q13)? | Slice 2 in the Copilot app, separately from the off-host collector run |
| How does a populated pane handle theme, width and reload (Q12)? | Empty shell in slice 0, representative fixture in slice 3, actual rail and Inbox in slice 4 |
| `defer` in `extension.json`; tool-definition token cost | Slice 0, spike beads, run at the slice 0 checkpoint |
| How each Send variant appears and whether the model uses the evidence | Slice 0, a handoff spike that sends all three variants with a fixed synthetic payload from the empty canvas, run at the slice 0 checkpoint; slice 6 builds the variant kept and confirms it on a live reading |
| Session-start hook, slash commands, workflows | Slice 9 |

## 5. Slices

Each slice is an epic. It ends with a demonstration, green tests at the named layers, and new rows in the findings log.

| # | Slice | Delivers | Proven at | Demonstration |
|---|---|---|---|---|
| 0 | **Skeleton** | `scripts/seat` and `scripts/land` (the process docs and skills come with this plan); repo layout, build, CI; fake-SDK dev host; empty canvas behind the loopback rules; `spi_watch_diagnostics`; process-model instrumentation; `defer`, token-cost and handoff spikes; `tsc -b` on TypeScript 7 (§3, Toolchain and versions) | L0, L2, L5, L6 | Process checkpoint recorded (F26–F30). Open the empty canvas in the app in light and dark. Record `defer`, token cost and each Send outcome, then choose a variant or Copy alone (Q2) |
| 1 | **Copied domain and store** | `domain` and `store` packages, the ADE replacements (architecture §2), golden fixtures, migrations, snapshot publish and read, read tools answering from a fixture snapshot | L1, L2 | Tool and fixture canvas agree on key and time. Exercise expiry without a publish (C2), stack identity and bounded cleanup (C15). Golden tests green |
| 2 | **First live reading** | Exec adapter and allowlist, consent screen, profile setup, GitHub collectors (`fleet`, `github`, `runs`, `approvals`, `lifecycle`, `details`, `template`, `security`, `auth`), lease, per-area checkpoints and resume, sweep job with progress, recorded-exec tests; areas not built yet publish as `not_built` | L0, L1, L2, live, L5, L6 | `pnpm sweep:live` publishes off-host. Record duration, GraphQL cost and projection time. Test account changes with fixtures (C16). Run the separate lone-conversation checkpoint below |
| 3 | **Host walking skeleton** | `run_self_check` (reports the canvas webview engine and version on each OS, for the host contract table in §3), the L5 prompt file, the slice 3 host run sheet | L4, L5, L6 | Use the populated fixture below for theme, width and reload. Time the GitHub sweep in the host (Q6) and time opens, actions, projection and tools during it (Q7). Run S4 on the fixture reading |
| 4 | **Rail and Inbox** | The rail with the Sync, Integration and Main readouts (the Upstream and Env tiles are neutral and Sources lists their areas as *not in this build* until slices 7 and 8 add them), the tab line with the Sources chip and read time, Inbox groups and cards that open in place, Sources with **Refresh**, all reading states ([visual design §2, §5, §7](visual-design.md)) | L1, L3, axe, L5, L6 | Repeat the slice 3 checks on the actual Inbox. Time live S1 alongside the manual check. S5 runs against a missing-source fixture (and GitHub auth gap) until live GitLab lands in slice 7 |
| 5 | **Forks and Activity** | The fork matrix, partial coverage and alerts across Inbox and Forks, the Activity log and its seen dot, links out to GitHub and GitLab | L1, L3 | Spot a Blocked card, open it, follow its links, on a live reading; the Activity dot clears only on a visible human action |
| 6 | **Ask Copilot** | `spi_pack_context` and immutable group or single-member records (C8), **Ask Copilot** through the Send variant the slice 0 spike kept (Copy alone if none was kept), **Copy** as the fallback, the **Accepted** and **Delivery unknown** outcomes | L2, L3, L5 | Checkpoint: the kept variant works on a live reading (if not, S2 runs with Copy), and whether the host can confirm **In the chat**; S2 and S4 run in the app; stop rule checked |
| 7 | **GitLab and Upstream** | GitLab collector (`upstream`), the Upstream readout and its Open, Queued and Synced lists, stacked cards, the folded Backlog | L1, L2, L3, live | Check list units and Q11 at about 90 MRs. Run S3 and live GitLab S5 in the app. Repeat the morning comparison with a missed source |
| 8 | **The remaining areas** | `radar`, the release notes cache (refreshed as Q8 decides), the Env readout and its 24-hour timeline. Needs slice 7 for a live Upstream tile | L1, L2, L3, live | Every rail tile and Sources show a live reading; the §8 budgets hold during a full sweep (C14) |
| 9 | **Boundary features** | Session-start hook (opt-in eager build), `/spi` commands, investigation workflow: each probed first as a spike bead | L2, L5 | Each feature demonstrated, or its limit recorded |
| 10 | **Findings write-up** | `docs/findings.md` complete, with the paired triage times, accuracy, evidence use and §13 scenario results for what the Copilot app can and can't do for a product like this | Review | Read by you; decision on what's next |

### What the checkpoints exercise

- **Slice 2, lone recovery (Q13).** Use a single conversation and verify from process observations that no other extension process is alive. Open tabs alone do not establish this (F31). In the Copilot app start a consented read, wait for an area checkpoint, clear the conversation during the next area and reopen the canvas before the 15-minute cutoff. Confirm the old process exited and no helper or second conversation resumed the job. Observe the replacement acquire the expired lease, revalidate the account, reuse the same sweep ID and saved areas, and publish exactly once. Record takeover latency and rework. If another process intervenes, Q13 remains open. An off-host kill test alone cannot settle it.
- **Slices 3 and 4, real pane (Q12).** Render a test-only populated fixture through the host shell before building the production Inbox. Include a stack, a long name, one unread source, a source time and a focusable action. Check light, dark, live theme change, keyboard focus, reload and the narrowest measured pane. Record the actual width, engine and any clipping. Repeat with the implemented rail, Sources and live Inbox in slice 4. Keep L3 coverage at 360 px, 372 px, full screen and 200% zoom.
- **Slices 4, 6 and 7, morning check.** Follow the [paired comparison](architecture.md#13-goal-1-scenarios-and-stop-rule). Record time and correctness for S1, evidence use for S2 and the gap for S5. Keep test fixtures separate from live results. Report both paths in slice 10 even if the manual workflow wins.

## 6. CI

| When | What | Where |
|---|---|---|
| Every push to `bead/**`, `land/**` and `main` | L0, L1, L2, L3 functional and axe | `windows-latest` |

**Before requiring `check` on `main`.** The repository is public. Prove that a site-only candidate can earn the same required status before publication. One proposal is to run the existing `land/**` workflow on a dedicated `land/site-<sha>` ref, with the site build included, and verify that the exact candidate can then fast-forward `main`. Test a failing build and a moved base too. Keep Pages deployment on `main` only. This is a rehearsal plan for [the protection prerequisite](sdlc.md#branch-protection-and-ci-load), pending maintainer review. It changes no settings or authority.

Jobs, steps and workflow rules: `docs/engineering.md` §5. Versions and targets: §3, Toolchain and versions. Windows specifics: `core.autocrlf false` for stable fixture digests, kills with `taskkill /F` semantics (V8).

## 7. Risks

| Risk | Consequence or next step |
|---|---|
| Sweeps take minutes (43–718 s in the ADE) and the host kills processes without warning | Per-area checkpoints and resume (architecture §3). The slice 0 checkpoint measures how much survives a `/clear` |
| GraphQL cost grows on a larger fleet | 45–114 points per sweep in the ADE is far under budget. Slice 2 re-measures; per-area deferral stays |
| Copied code drags in more of `core` than expected | Prune in slice 1; record the line count in provenance |
| No Send variant works well | Copy stays the fallback; record the finding; check the stop rule |
| `onSessionStart` needs eager start and costs too much | Keep it in an opt-in build, off by default; record the finding |
| Tool definitions cost too many tokens per conversation | Merge or hide tools before adding more (slice 0 spike) |
| The host runs only the foreground conversation's process | Fine: the store design works with one process or several |
| Projection blocks the event loop on a live fleet | Move it to a `worker_thread` |
| Debug logs hold conversation content (V10) | Diagnostics are the only evidence channel. Never attach logs |
| App updates change the extension API (it is experimental) | Re-run L4 and the L6 sheet on each app update; re-check `external_app_extensions`; update the host contract table and SDK pin (§3, Toolchain and versions) |
| The npm SDK falls behind or ahead of the host's protocol | L0 compares the pinned package's protocol with the host table; landing waits until they match |

---

**Next:** [How we build it (SDLC)](sdlc.md) (roles, bead workflow, cross-vendor review tiers, and landing rules), plus the living [Findings log](findings.md).
