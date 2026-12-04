# SPI Watch: findings log

What the GitHub Copilot app lets a canvas extension do, and what it doesn't. Producing this log is one of SPI Watch's two goals (see [architecture](architecture.md)).

**Rules**
- One row per finding.
- Say how it was established: observed in the host, measured, documented, or inferred.
- A failure is a result. Record it; don't work around it silently.
- Never paste conversation text or raw runtime logs (they contain chat content).

**Host:** Copilot desktop 1.6.1, Windows, extension runtime 1.0.119-3, embedded Node v24.22.3, unless a row says otherwise.

## Extension model

| # | Finding | How established | Source | Consequence for SPI Watch |
|---|---|---|---|---|
| F1 | A user-scoped session extension in `~/.copilot/extensions/` loads, registers a canvas and tools, and opens from the agent | Observed | Spike 1, P01 | The tier SPI Watch uses |
| F2 | External **app-tier** packages (`manifest.json`, `owner: "app"`) are never scanned on this account. `external_app_extensions` is in the app's feature-flag table. No local setting or environment variable turns it on | Observed; the flag's role is inferred | Spike 2, step 1 | No single app-wide process, no sidebar attention, no sidebar listing. Re-check on each app update |
| F3 | A `^0.3.0` app manifest that also declares a session activation is rejected; canvas attention needs `^0.3.0` | Documented | App-extensions README, "Admission and lifetime" | If the app tier opens up, attention and session tools need two packages |
| F4 | Each extension reload starts a new process for the same conversation; the old one sees `stdin` end | Observed twice | Spike 1, P07 | Nothing durable may live in memory |
| F5 | Extensions reload on `/clear` and on foreground-session replacement; Windows stops them with no grace period | Documented for the CLI; not yet observed in the app | SDK `docs/extensions.md` | No exit-time flush. Sweeps checkpoint per area. Drafts keyed by subject, not conversation. The slice 0 checkpoint checks the app |
| F6 | `process.execPath` is `copilot.exe`, which refuses to run scripts, so an extension cannot start a helper process with its own runtime | Observed | Spike 1, P08 | No helper or daemon. Bounded `gh`/`glab` calls are fine |
| F7 | First recorded demand was `canvas.open` 548 ms and, later, 5,277 ms after process start | Observed | Spike 1, P15 | Activation may be eager or on demand; don't depend on either |
| F21 | Hooks, background observers and workflows must not depend on request-driven activation | Documented | SDK `docs/extensions.md` | The session-start brief needs eager start: a separate opt-in build |
| F22 | An unknown `extension.json` field produces a diagnostic and forces eager start | Documented | SDK `docs/extensions.md` | A manifest diagnostic fails the `defer` probe (slice 0) |
| F23 | The host strips `GITHUB_TOKEN` from extension processes | Documented | SDK `docs/extensions.md` | Sweeps rely on the CLIs' stored sign-in; SPI Watch requests no environment variables |

## Canvas

| # | Finding | How established | Source | Consequence |
|---|---|---|---|---|
| F8 | Host theme variables reach the page only with `style-src 'unsafe-inline'`: 0 of 12 without it, 12 of 12 with it | Observed, light mode only | Spike 1, P02 | Keep the inline-style allowance. Dark mode is untested |
| F9 | Panel widths of 791–924 CSS px at 1.5× scale were seen; the narrowest allowed width is unknown | Observed | Spike 1, P03 | Design for 520 px, keep 360 px usable |
| F10 | Agent canvas actions returned after 3, 8, 31 and 60 s | Observed | Spike 1, P16 | 60 s is a lower bound, not a deadline. Keep our own 2 s budget |
| F11 | The canvas page gets a secure loopback context, its URL fragment, and `fetch` streaming | Observed | Spike 1, P18/P19 | Token-in-fragment bootstrap works |
| F12 | Clipboard writes work from the canvas; a pasted request kept subject, key and six evidence rows | Observed | Spike 1, P17 | Copy is a reliable fallback |

## Runtime and data

| # | Finding | How established | Source | Consequence |
|---|---|---|---|---|
| F13 | `node:sqlite` works and `<copilot-home>/extension-data/` is writable | Observed | Spike 1, P05/P09 | The store lives there |
| F14 | Contract validation of a 2.4 MB snapshot took 235–294 ms | Observed | Spike 1, P04 | Validate once per sweep, not per read |
| F15 | Reading, hashing and parsing a 2.5 MB snapshot takes 15–25 ms | Measured off-host on Node 26 (the host runs Node 24) | This machine | Load stored snapshots on the main thread; re-measure in the host |
| F24 | The ADE's 13 logged sweeps took 43–718 s (median about 110 s; the cold first sweep was longest) and cost 45–114 GraphQL points over 15–71 calls, nothing deferred | Measured in spi-code, one machine, not in this host | spi-code `sweep-budget.jsonl` | Sweeps are jobs with per-area checkpoints; cadence is 5 min or twice the last duration |
| F16 | `gh auth status` and `glab auth status` exit 0 from the extension process | Observed | Spike 1, P13 | SPI Watch can sweep with the operator's sign-in |

## Agent and conversation

| # | Finding | How established | Source | Consequence |
|---|---|---|---|---|
| F17 | One plain `session.send` was admitted; where and how it appeared is unknown | Observed (admission only) | Spike 1, P11 | Slice 6 tries three Send variants |
| F25 | `ExtensionContextAttachment` needs `extensionId` and `capturedAt`, which the runtime stamps through `session.extensions.sendAttachmentsToMessage`; that call stages attachments for the next user message | Documented in types | SDK `types.d.ts`, `generated/rpc.d.ts`, `generated/session-events.d.ts` | Send variant C; variant B may be rejected |
| F18 | The extension receives `user.message` and `assistant.message` events | Observed (names only) | Spike 1, P12 | Product code subscribes to no events; never store chat content |
| F19 | Canvas context `sessionId` equals the joined session's ID | Observed | Spike 1, P01 | "This conversation" is well defined for Send |
| F20 | `copilot -p` starts a dormant extension when its tool is called, but offers no canvas tools | Observed | Plan v0.1, V5/V6 | Headless runtime checks cover tools only |

## Open

| Question | Planned in |
|---|---|
| How each Send variant appears, and whether the model uses the evidence | Slice 6 checkpoint |
| Whether `/clear` changes `sessionId`, and how many sweep checkpoints survive it | Slice 0 checkpoint |
| What happens to a background conversation's process; whether two conversations run two processes | Slice 0 checkpoint |
| Whether `onSessionStart` context reaches the model in eager and dormant builds | Slice 9 |
| Whether `extension.json` accepts `defer` with no diagnostic | Slice 0 checkpoint |
| Whether slash commands and `defineWorkflow` work from a user-scoped extension | Slice 9 |
| What the tool definitions cost per conversation | Slice 0 checkpoint |
| Sweep duration and GraphQL cost inside the host | Slices 2 and 3 |
| Dark mode and narrowest width | Slice 3 |
