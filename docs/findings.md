# SPI Watch: findings log

| Field | Value |
|---|---|
| Status | Current. Living log; IDs F1 onward are stable |
| Last verified | 11 December 2026 |
| Process-governing | No |
| Read when | You need evidence for a host behavior, or you have a new one to record |
| Index | [docs/README.md](README.md). Terms: [glossary](glossary.md) |

A living, evidence-backed record of what the GitHub Copilot desktop app actually lets a canvas extension do, and where it stops you. Building this log is one of SPI Watch's two goals ([product-description.md](product-description.md), [architecture.md](architecture.md)).

Start with the tables below for what is already known (distilled from our pre-implementation Windows host probes, the app bundle inspection in [research.md](research.md), and the Copilot SDK), and check **Open** at the bottom for the host questions still scheduled to be settled in slices 0, 2, 3, 6, and 9. Exact raw probe timings and measurements (such as F7, F9, F10, F12, and F14) were captured in those Windows host probes before the throwaway probe scripts were removed.

**Rules**
- One row per finding (IDs `F1`–`F31` are stable references; new findings append new numbers).
- State how it was established: observed in the host, measured, documented, or inferred.
- A failure or host limit is a result. Record it honestly; don't work around it silently.
- Never paste conversation text or raw runtime logs (they contain chat content).

**Host:** Copilot desktop 1.6.1, Windows, extension runtime 1.0.119-3, embedded Node v24.22.3, unless a row says otherwise.

## Extension model

| # | Finding | How established | Source | Consequence for SPI Watch |
|---|---|---|---|---|
| F1 | A user-scoped session extension in `~/.copilot/extensions/` loads, registers a canvas and tools, and opens from the agent | Observed | Host probe ([research.md](research.md)) | The tier SPI Watch uses |
| F2 | External **app-tier** packages (`manifest.json`, `owner: "app"`) are never scanned on this account. `external_app_extensions` is in the app's feature-flag table. No local setting or environment variable turns it on | Observed; the flag's role is inferred | Host probe + bundle ([research.md](research.md)) | No single app-wide process, no sidebar attention, no sidebar listing. Re-check on each app update |
| F3 | A `^0.3.0` app manifest that also declares a session activation is rejected; canvas attention needs `^0.3.0` | Inspected (the app's internal README); not yet observed | App-extensions README, "Admission and lifetime" | If the app tier opens up, attention and session tools need two packages |
| F4 | Each extension reload starts a new process for the same conversation; the old one sees `stdin` end | Observed twice | Host probe ([research.md](research.md)) | Nothing durable may live in memory |
| F5 | Extensions reload on `/clear` and on foreground-session replacement; Windows stops them with no grace period | Documented for the CLI; observed in the app 1.7.0 (F27) | SDK `docs/extensions.md` | No exit-time flush. Sweeps checkpoint per area |
| F6 | `process.execPath` is `copilot.exe`, which refuses to run scripts directly, so an extension cannot start a standalone helper daemon with its own runtime | Observed | Host probe ([research.md](research.md)) | No helper or daemon. Bounded `gh`/`glab` calls are fine |
| F7 | First recorded demand was `canvas.open` 548 ms and, later, 5,277 ms after process start | Observed | Host probe | Activation may be eager or on demand; don't depend on either |
| F26 | Each conversation runs its own extension process. Several run at once and share one store. Switching away does not stop a conversation's process, and neither does closing its canvas: in every switch trial the job finished in the process that started it | Observed (app 1.7.0, runtime 1.0.124-3) | Slice 0 stop-rule checkpoint | Any live process may hold the profile's lease. A sweep keeps running in the background |
| F27 | `/clear` kills the conversation's process at once and gives the conversation a new `sessionId`; its canvas shows Loading until it is reopened, which starts a new process. Deleting a conversation kills its process. No killed process ran its exit handler (13 of 13). Project conversations offer no `/clear` | Observed (app 1.7.0) | Slice 0 stop-rule checkpoint | No exit-time work. Reopening the canvas in the same conversation brings a process back. Whether that process resumes the job itself is open |
| F28 | The host also stopped 4 background processes with no action in their conversation, idle or running a job, after 280 s to 59 min. A 5-minute idle control and a newly opened canvas killed nothing; the cause is unknown. Lead: one stop came 5 s after a file was written into another extension's folder under ~/.copilot/extensions, and a new process started in the same conversation 13 s later (the F5 reload pattern). Two other writes there caused no stop, and the other stops are unexplained | Observed (app 1.7.0); cause unknown | Slice 0 stop-rule checkpoint | Any process may die at any time. Correctness rests on the lease and checkpoints, never on a process living |
| F29 | A checkpointed job survives its process dying. All 6 interrupted jobs completed within 2x their length; another live process resumed each 30 to 37 s after the last heartbeat (30 s lease). Work lost was at most one checkpoint interval: up to 9.1 s at 15 s, 46 s at 60 s. A 720 s job checkpointing every 60 s, cut at 300 s, finished at 800 s. Most resumes were by another conversation's live process. One was by the cleared conversation's own reopened process, after the rescuer had died (S2 trial 3); in S6 that process started 5 s before the lease expired and lost the claim. Lost is measured from the last checkpoint, so it is a lower bound | Measured (app 1.7.0) | Slice 0 stop-rule checkpoint | Stop rule item 1 does not fire. The slice 2 job store logs setting changes as events, names the dead process in kill events, and never relies on exit handlers |
| F30 | On Windows a `gh` child dies with the extension's process: every read in flight at a kill was gone afterwards, 0 orphans. Over 2,000 `gh api rate_limit` reads, none failed | Observed (app 1.7.0) | Slice 0 stop-rule checkpoint | No orphan cleanup on Windows. macOS is unchecked |
| F31 | A process starts when the canvas opens in a conversation that has none. Once, a new conversation opened the canvas and no new process started. The reverse also happened: a conversation started a process with the canvas never opened in it, twice (consistent with eager start, no defer) | Observed; cause unknown | Slice 0 stop-rule checkpoint | Don't infer a live process from an open canvas |
| F21 | Hooks, background observers and workflows must not depend on request-driven activation | Documented | SDK `docs/extensions.md` | The session-start brief needs eager start: a separate opt-in build |
| F22 | An unknown `extension.json` field produces a diagnostic and forces eager start | Documented | SDK `docs/extensions.md` | A manifest diagnostic fails the `defer` probe (slice 0) |
| F23 | The host strips `GITHUB_TOKEN` from extension processes | Documented | SDK `docs/extensions.md` | Sweeps rely on the CLIs' stored sign-in; SPI Watch requests no environment variables |

## Canvas

| # | Finding | How established | Source | Consequence |
|---|---|---|---|---|
| F8 | Host theme variables are injected as inline `<style>` tags and reach the page only with `style-src 'unsafe-inline'`: 0 of 12 without it, 12 of 12 with it. The 305-token contract is documented in the bundled `create-canvas` skill | Observed (light mode) + bundle inspection | Host probe + bundle ([research.md](research.md)) | Keep the inline-style allowance. Dark mode is first checked at the slice 0 checkpoint |
| F9 | Panel widths of 791–924 CSS px at 1.5× scale were seen; the narrowest allowed width is unknown | Observed | Host probe | Design for 372 px docked; 360 px is the floor ([visual design §3](visual-design.md#3-layout-and-responsive-behavior)) |
| F10 | Agent canvas actions returned after 3, 8, 31 and 60 s; the SDK also documents tighter limits under `canvas_failure_isolation` (30 s open, 5 s action/close, 8 calls in flight, 1 GiB memory) | Observed + documented | Host probe; SDK limits in [research.md](research.md) | 60 s is a lower bound on one build, not a budget. Keep our own 1 s open / 2 s action / 4 in-flight ceilings |
| F11 | The canvas page gets a secure loopback context, its URL fragment, and `fetch` streaming | Observed | Host probe ([research.md](research.md)) | Token-in-fragment bootstrap works |
| F12 | Clipboard writes work from the canvas; a pasted request kept subject, key and six evidence rows | Observed | Host probe | Copy is a reliable fallback |

## Runtime and data

| # | Finding | How established | Source | Consequence |
|---|---|---|---|---|
| F13 | `node:sqlite` works and `<copilot-home>/extension-data/` is writable | Observed | Host probe ([research.md](research.md)) | The store lives there |
| F14 | Contract validation of a 2.4 MB snapshot took 235–294 ms | Observed | Host probe | Validate once per sweep, not per read |
| F15 | Reading, hashing and parsing a 2.5 MB snapshot takes 15–25 ms | Measured off-host on Node 26 (the host runs Node 24) | Local benchmark | Load stored snapshots on the main thread; re-measure in the host |
| F24 | The ADE's 13 logged sweeps took 43–718 s (median about 110 s; the cold first sweep was longest) and cost 45–114 GraphQL points over 15–71 calls, nothing deferred | Measured in spi-code, one machine, not in this host | spi-code `sweep-budget.jsonl` | Sweeps are jobs with per-area checkpoints. If Q8 adds timed reads, the interval is at least twice the last duration |
| F16 | `gh auth status` and `glab auth status` exit 0 from the extension process | Observed | Host probe ([research.md](research.md)) | SPI Watch can sweep with the operator's sign-in |

## Agent and conversation

| # | Finding | How established | Source | Consequence |
|---|---|---|---|---|
| F17 | One plain `session.send` was admitted; where and how it appeared is unknown | Observed (admission only) | Host probe ([research.md](research.md)) | The slice 0 handoff spike tries three Send variants |
| F25 | `ExtensionContextAttachment` needs `extensionId` and `capturedAt`, which the runtime stamps through `session.rpc.extensions.sendAttachmentsToMessage` (RPC `session.extensions.sendAttachmentsToMessage`); that call stages attachments for the next user message (used by first-party Excel) | Inspected in SDK types and the app bundle; not yet observed | SDK types + bundle ([research.md](research.md)) | Send variant C; variant B may be rejected |
| F18 | The extension receives `user.message` and `assistant.message` events | Observed (names only) | Host probe ([research.md](research.md)) | Product code subscribes to no events; never store chat content |
| F19 | Canvas context `sessionId` equals the joined session's ID | Observed | Host probe ([research.md](research.md)) | "This conversation" is well defined for Send |
| F20 | `copilot -p` starts a dormant extension when its tool is called, but offers no canvas tools | Observed | Early host checks, V5/V6 | Headless runtime checks cover tools only |

## Open

| Question | Planned in |
|---|---|
| How each Send variant appears, and whether the model uses the evidence | Slice 0 handoff spike; confirmed at slice 6 |
| Why the host stops some background processes with no action in their conversation (F28) | Watched at every later checkpoint |
| Whether a lone conversation's reopened process resumes an interrupted job when no other conversation's process is alive | Slice 2 checkpoint, run with no other conversation open |
| Whether `onSessionStart` context reaches the model in eager and dormant builds | Slice 9 |
| Whether `extension.json` accepts `defer` with no diagnostic | Slice 0 checkpoint |
| Whether slash commands and `defineWorkflow` work from a user-scoped extension | Slice 9 |
| What the tool definitions cost per conversation | Slice 0 checkpoint |
| Sweep duration and GraphQL cost inside the host | Slices 2 and 3 (GitHub areas only until slice 7) |
| Dark mode on the empty canvas; whether a webview reload calls `open()` again | Slice 0 checkpoint |
| Dark mode and narrowest width on the populated canvas | Slice 3 |
| macOS host parity for Windows-observed behaviors | Follow-up after Windows host checks |
| Private-marketplace plugin install and `strictPluginOnlyCustomization` | Optional distribution follow-up |
