# SPI Watch host-fit spike: run sheet and results

**Purpose:** find out what the Copilot app actually lets a session extension do, before the architecture is finalized. Each probe answers one question from [host-fit research](host-fit-research.md). A failure is a useful result: record it and do not work around it.

**Not in scope:** live collection, forge calls (apart from the `gh`/`glab auth status` check), operational writes, and production UI. The canvas renders one recorded `spi-code` fixture.

## Setup

```powershell
cd spike
./install.ps1                  # builds and installs to ~/.copilot/extensions/spi-watch-spike
./install.ps1 -WithEnvProbe    # optional: also install the P14 credential-prompt probe
```

1. In the Copilot app, run `/experimental on` if extensions are not already enabled. Then ask: **"Reload my extensions"**.
2. Ask: **"Open the SPI Watch spike canvas"**. Approve the extension when prompted.
3. Open the **Probes** tab. Every probe also appears in the agent tool `spike_probe_report` and in `~/.copilot/extension-data/spi-watch-spike/probes.jsonl`.

To capture results, ask the agent: *"Call spike_probe_report and fill in the Observed column of docs/spike-results.md"*. Then fill in, by hand, what you saw that the extension cannot see.

## Rebuilt extension: December 4 UTC, from 02:12 (December 3 local)

**Decision update:** The updated style policy restored all 12 probed theme tokens on this light-mode host. The operator pasted a scoped question with the correct recorded evidence. After the operator edited the question, an attempt to prepare one for another service did not overwrite it. Agent action replies succeeded through the spike's maximum of 60 seconds. Extension reload replaced the provider process; there is still no positive evidence that a detached collector survived one. Do not equate these results with a production time budget or a background-service guarantee.

`spike\install.ps1` rebuilt and installed the main user extension, without the optional credential probe. All six installed files matched the built tree by relative path and SHA-256. Provider bundle SHA-256: `d1605b56c2d1dd784149bfc8ae391601c83e7a39a9600f39563b0445376c6af1`. Host: Copilot desktop `1.6.1`, Windows, embedded Node `v24.22.3`. Main retest provider PID `35148`; instance `retest-panel`. The fixture remains `snapshot-1106`, `sha256` field `718ded071270f3cb`, cursor `1`.

| Probe | Direct host result | Boundary / decision |
|---|---|---|
| P02: theme | Previously 0/12 in four light-mode samples. Rebuild: **12/12** at load (`02:12:23.794Z`), on an HTML attribute change, and after 2 seconds (`02:12:25.788Z`). Two stylesheets, one style element, zero reported CSP violations. | Strong evidence for allowing host-injected inline **styles**, not inline scripts. It worked without waiting 2 s. The old build did not record CSP violations; no direct old-build violation or dark-mode result was captured. |
| P04: contracts | Same 2,447,063-byte fixture, **235 ms**, zero issues (first run: 294 ms). | Two individual validations, not a benchmark. |
| P06/P06b: select, prepare, edit, protect | From an empty panel, `highlight_service` selected `entitlements`; `prepare_question` created the question with `edited: false`. After the operator appended a line `Edited`, `get_canvas_state` returned the changed question and `edited: true`. Preparing `legal` at `02:20:53.389Z` returned `ok: false`, `error: draft_occupied`, `existing: entitlements`. Readback still contained the edited text and `entitlements` selection. | Expected refusal, not a probe failure. The different-service overwrite guard worked. No switch to a newer reading or Send was tested. |
| P17: copy payload | At `02:18:29.450Z` the webview reported a clipboard write. The operator pasted the original question followed by the evidence delimiters, subject `service entitlements`, `snapshot-1106`, hash `718ded071270f3cb`, cursor `1`, recorded sweep time and six station rows. They included `cascade: stopped - conflict` and `release: waiting - PR #89`. | Verifies the contents, not just clipboard availability. This paste preceded the edit and overwrite-refusal test. |
| P07: extension reload | Provider `15312` ended with `stdin-end` and was no longer alive when `36604` started at `02:10:42.339Z`. The old panel action then reported no open canvas. On the next reload, `36604` likewise ended with `stdin-end` and was no longer alive when `35148` started at `02:12:17.830Z`. Explicit open succeeded on the rebuilt provider. | Two clean process replacements, not two app restarts. Store anything that must survive reload outside provider memory. |
| P08: old detached child | Initial probe recorded child PID `35352` from parent `15312` at `02:05:48.560Z`. At `02:16:03Z`, before its intended 15-minute expiry, that PID was absent and `child-beat.json` did not exist. No positive post-reload P08 observation. | The probe did not demonstrate survival. It also never established a healthy **pre**-reload heartbeat. Cannot tell whether the helper failed to initialize or a later transition stopped it. |
| P08: pre-transition control on rebuild | The log attributed four spawn results between `02:22:18Z` and `02:22:48Z` to main provider `35148`. At `02:23:47Z` it was still alive with a current heartbeat, but all four reported child PIDs (`10080`, `36648`, `26920`, `8520`) were absent and `child-beat.json` did not exist. No parent reload, clear or restart intervened. | **Child startup/liveness check failed before the transition.** A spawn PID is not a ready signal. These observations cannot decide whether a healthy shared service would survive. |
| P08: root cause (off-host diagnosis) | The extension's `process.execPath` is the Copilot CLI single executable (`copilot-sdk\cli\1.0.119-3\copilot.exe`), not Node. The probe spawned `copilot.exe child.mjs …`. Run directly, even with `ELECTRON_RUN_AS_NODE=1`, it prints `error: Invalid command format` and never runs the script. System `node` runs the same script. | **Spike bug and architecture finding.** An extension cannot reuse its own runtime to start a helper process (`fork` uses the same `execPath`). A separate service would need a separately installed Node; in-process worker threads are the alternative. The probe now uses system `node`, logs child output, and records a pre-reload `P08a-child-running` check. |
| P15: activation nuance | Reload already reported the rebuilt provider as ready; its first recorded demand was `canvas.open` **5,277 ms** after process start. | First demand being an open is not proof that the provider was dormant until the open. |
| P16: action deadline | Requested 3, 8, 31 and 60 s. Handlers recorded **3,004 / 8,010 / 31,000 / 60,012 ms** respectively. All four callers received `ok: true` and the matching `waitedSeconds`; no caller timeout. | On this host/path an action can complete at 60 s. That is a lower bound, not the deadline. The published action schema caps the delay at 60 s. Do not budget interactive evidence collection at the maximum. |
| P18/P19: webview and streaming | New panel received its fragment, reported a secure loopback context, and connected via `fetch-stream`. | Confirms the rebuild still bootstraps and connects; not a visual or reconnect test. |

**Reproduction records:** Filter `%USERPROFILE%\.copilot\extension-data\spi-watch-spike\probes.jsonl` by the PIDs and UTC times above. For P16, use the actual agent action replies as well as the handler measurements. The original host run below is preserved as the before case.

**Lifecycle handoff:** The separate chat was paused while waiting for permission; the recorded spawn events belonged to the main provider, not a second provider. Conversation switch, `/clear`, and full app restart remain unverified. No more operator clicks are needed for this run. The next engineering step is to diagnose helper startup: the spike launches `process.execPath` (the embedded `copilot.exe` here), discards child output, and reports a PID before the first heartbeat. Capture a bounded startup/exit diagnostic and require a heartbeat from the expected parent/child pair before testing transitions. *(Superseded: the off-host diagnosis in the P08 root-cause row confirmed the executable choice as the cause of the missing heartbeat. It did not establish whether a helper survives.)* P14 credential prompting and P20 marketplace distribution were not exercised. P11 was exercised once by the operator in the first run; see the reconciliation note below.

## Recorded host run: December 3, 2026 (December 4 UTC)

**Verdict:** The agent opened the user-installed canvas, read its state, and retrieved the same recorded reading through a separate tool. The webview reported a successful clipboard write. These are useful parts of the proposed read-to-copy flow; this run did **not** establish that a user could inspect a service, edit a scoped question and paste it with the correct evidence. The one observed probe failure was theme-token availability.

| Item | Value |
|---|---|
| Copilot desktop app | `1.6.1`, stamped build (`get_app_info`) |
| Extension runtime | `1.0.119-3` from the running executable's directory; embedded Node `v24.22.3`. Not a separate `copilot --version` measurement. |
| OS / surface | Windows (`win32`); local Copilot desktop chat; provider `user:spi-watch-spike`; instance `spi-watch-1` |
| Evidence window | Provider PID `15312` started `2026-12-04T02:02:22.397Z`; report sampled through `2026-12-04T02:06:03.024Z`. Times are UTC; this was the evening of December 3 locally. |
| Evidence sources | `get_canvas_state`, `spike_snapshot`, `spike_probe_report`; per-run history in `%USERPROFILE%\.copilot\extension-data\spi-watch-spike\probes.jsonl` (filter on PID **and** time window). The operator reported that the canvas worked; no screenshot or visual inspection is claimed here. |

**What the canvas was reading.** All five snapshot-key fields matched between `get_canvas_state`, `spike_snapshot` and `spike_probe_report`: fixture `snapshot-1106`, `sha256` field `718ded071270f3cb`, cursor `1`, swept at `2026-11-06T14:02:00.133Z`, mode `recorded`. The tool returned **“Stopped: entitlements (cascade, release).”** and **“Resolve the entitlements conflict. Unblock entitlements. 11 more causes below.”** Tiles: **Line** `At least 1 of 13`, **Lanes** `0`, **Read** `13 of 13`. This is a November fixture, not a December live outage or a spike failure.

**Probe accounting.** The report contained 15 distinct probe IDs: **9 pass, 1 fail, 3 info, 2 pending**. Repeated samples are not extra checks. The table below also covers run-sheet items without a probe record and direct evidence the automatic status cannot capture (notably P06 and P10). No reload, restart, send or extension change was performed to prepare this report.

### Reconciliation note (4 December, added when the design moved to v0.5)

These records are in `probes.jsonl` but were missing from the reports above:

- **P11, one Send admitted.** `P11-send-default` at `2026-12-04T02:06:38.330Z`, provider PID `15312`. `session.send` returned a message ID. The joined session ID equalled the canvas session ID (`e687fd18…`). Only the default-source variant ran. Where the message appeared, how it was labelled, and the `system` and attachment variants were not observed. This is **admission only**, not delivery.
- **Build size.** The spike build reported `extension.mjs` at 855 KiB, including Zod and the bundled contracts (esbuild output, 3 December).
- **P10 scope.** The snapshot-key match compared `spike_snapshot`, `get_canvas_state` and `spike_probe_report`. The rendered canvas header was not independently transcribed.
- **P02 scope.** The 0/12 result was sampled on the root element; the 12/12 retest sampled the root, then the body. The old build captured no CSP violation, so the CSP diagnosis is strongly supported but was not directly observed. Both results are light-mode only.

## Run order

1. **Open** the canvas. Covers P01, P02, P04, P05, P15 and P18. Read the Today tab: does the recorded reading render?
2. **Theme and width.** Switch the app between light and dark, then drag the panel narrow and wide. Covers P02 and P03.
3. **Agent to canvas.** Ask: *"Highlight entitlements in the SPI Watch spike canvas"*. Then *"What do I have selected in the canvas?"* Then *"Prepare a question about legal in the canvas"*. Covers P06 and P06b.
4. **Tool parity.** Ask: *"Call spike_snapshot"*. Compare its `sha256` and `cursor` with the canvas header. Covers P10.
5. **Draft flow.** On a row, click **Ask about this** and edit the question.
   - **Copy request**: paste it somewhere to check (P17).
   - **Send (default source)**, **Send (source: system)** and **Send with attachment**: for each, note where the message appears, how it is labelled, and whether the attachment can be opened (P11).
6. **Deadline.** Ask the agent to invoke `slow_action` with 3 seconds, then 8, then 31. Note which calls the agent sees complete. Covers P16.
7. **CLI sign-in.** Probes tab, then **Check gh / glab sign-in**. Covers P13.
8. **Lifecycle.**
   - Probes tab, then **Spawn detached child** (P08).
   - Run `/clear` and reopen the canvas. Read P07 and P08.
   - Switch to another conversation and open the canvas there. Read P07 (concurrent processes) and P01 (session IDs).
   - Fully quit and restart the app, then reopen the canvas. Read P07 and P08 again.
9. **Credential prompt** (if installed). Ask: *"Call spike_env_presence"*. Note whether a prompt appeared and when. Covers P14.
10. **Events.** After some chat, read P12: which session event types and fields are visible to the extension.
11. **Distribution.** Copy `dist/spi-watch-spike` into an Agent Plugins 1.0 plugin, publish it in a private marketplace repo, and install it from **Customize**. Covers P20.

## Results

> **Scope of this table:** the statuses are from the **first run** (provider `15312`), except P11, which is updated from the reconciliation note. The rebuilt-extension run supersedes P02 (12/12), P06, P06b (draft flow verified), P07 (two clean replacements), P16 (actions up to 60 s returned) and P17 (paste contents verified). See "Rebuilt extension" above for those results.

**Works** means the stated behavior was observed in this run. **Works with limits** means only part of the question was answered. **Failed in this run** is not a claim that the behavior is impossible. **Pending** means the probe started but the deciding observation is missing; **Not tested** means there is no host evidence for that check in this capture.

| ID | Question | Observed | Status | Design impact |
|---|---|---|---|---|
| P01 | Open, session identity and panel reuse | Agent open succeeded. The callback and joined session IDs matched; one open, one instance. Standalone UI launch and same-instance reopen were not exercised. | Works with limits | Session identity available for draft ownership (G10) |
| P02 | Theme tokens and live updates | Four light-mode samples, including initial load and HTML attribute changes: **0/12** checked root CSS variables had values in every sample. Theme attributes were present. No dark-mode sample. See failure detail below. | Failed in this run | Do not depend on these variables without fallbacks (G5) |
| P03 | Usable panel widths | Reported current widths included 791, 865 and 924 CSS px; latest 924, tracked min 0, max 924, device pixel ratio 1.5. Zero is not evidence of a usable minimum. | Works with limits | Insufficient to set a narrow breakpoint |
| P04 | Bundled contract validation | `@spi-code/contracts` validated the 2,447,063-byte recorded snapshot in 294 ms with zero issues. One fixture and one timing, not a performance budget. | Works | Evidence for contract reuse (G3) |
| P05 | Extension data writes | The default Copilot home path was used; the extension wrote in `extension-data\spi-watch-spike`. Its probe log was subsequently readable. | Works | Candidate local persistence location (G2); retention not tested |
| P06 | Agent action and UI state readback | Live `get_canvas_state` returned `selectedService: null`, `draft: null` and the snapshot key. This directly verifies readback; no `highlight_service` result or visual selection check was recorded. | Works with limits | Agent can inspect, not yet proven to steer selection |
| P06b | Draft preparation and occupied-slot rule | No prepare, edit, occupied-slot or evidence-retention result. An empty draft slot is not a passing draft test. | Not tested | Draft protection remains open |
| P07 | Extension process lifetime | At startup the probe found no previous process records. No paired observations across a clear, chat switch or app restart. | Pending | No basis for assuming one persistent or shared process (G2) |
| P08 | Detached child survival | Spawn recorded at `02:05:48.560Z`; no later observation after parent exit or reload in this run. | Pending | Do not assume a detached service survives (G2) |
| P09 | SQLite in the extension runtime | `node:sqlite` worked under embedded Node `v24.22.3`; one start recorded. Cross-process concurrency and recovery were not measured. | Works | SQLite is available on this host (G3) |
| P10 | Tool/canvas snapshot identity | All five structured key fields matched (values above). The probe itself is `info`; the comparison was made separately. No independent transcription of the rendered header. | Works | Panel state and tool referred to the same reading |
| P11 | Native Send and attachments | One default-source `session.send` was admitted (reconciliation note). There was no system-source or attachment result. Delivery, attribution and destination are unknown. | Works with limits (admission only) | Keep native Send outside the baseline (G9) |
| P12 | Session event visibility | Event names included `session.canvas.opened`, `user.message` and `assistant.message`. Probe recorded counts and field names, not message bodies. | Works | Treat message-bearing events as a privacy boundary |
| P13 | Existing CLI sign-in | Both `gh` and `glab` were found, exited 0 on auth status and indicated signed-in state. The probe captured booleans/exit codes, not credentials. This does not verify scopes or authorize forge operations. | Works | Sign-in reachable on this machine only (G8) |
| P14 | Environment-variable prompt | No optional environment-probe result. P13 is not evidence of a prompt or its timing. | Not tested | Permission UX unresolved (G8) |
| P15 | Request-driven activation | First demand was `canvas.open`, 548 ms after process start. Consistent with on-demand activation; no independent pre-open observation of dormancy. | Works with limits | Supports, but does not prove, the activation model |
| P16 | Action deadline | No timed action was invoked. Neither the cutoff nor the agent-visible timeout behavior is known. | Not tested | Do not infer a latency budget (G7) |
| P17 | Clipboard write | Webview reported a successful `navigator.clipboard` write at `02:05:51.616Z`. No pasted text or scoped draft contents were inspected. | Works | Copy primitive available; end-to-end question fidelity still open |
| P18 | Webview and fragment bootstrap | Fragment received; secure loopback context; not framed; no referrer reported; clipboard API present. No URL containing the fragment is included here. | Works | Loopback bootstrap viable here; not a security audit |
| P19 | Change-notification transport | Webview established `fetch-stream`; cookie/EventSource fallback was not needed for this connection. No disconnect/reconnect or visual update checked. | Works | Authenticated streaming connection available |
| P20 | Marketplace distribution | User-installed provider only; no private marketplace install or enterprise-policy result. | Not tested | Distribution remains open (G4) |

### Failure detail and handoff

**Theme (P02).** At `2026-12-04T02:03:21.222Z`, the last sample reported `data-color-mode=light`, `data-theme-tone=light`, `data-light-theme=light`, `data-theme-source=github`, `prefersDark=false` and one stylesheet. The probe reads computed properties on `document.documentElement` (see `reportTheme` in `spike/src/public/app.js`). None of the 12 tested variables was readable there, including `--font-sans`, `--text-color-default` and `--background-color-default`. This distinguishes a missing token value from missing theme signaling. It does **not** identify whether the cause was host injection, element scope, token names or timing, or show that the panel was unreadable.

**Likely cause (hypothesis, to confirm on re-run):** the spike's CSP was `style-src 'self'`. The app's own Azure DevOps canvases use `style-src 'self' 'unsafe-inline'` (`canvas-loopback.mjs`, `pull-request-canvas.mjs`). The host evidently modified the page, because it set the `data-*` theme attributes. If it delivers token values as an inline `<style>`, our CSP would have blocked that style while still allowing the attributes. The spike now allows inline styles (scripts remain `'self'` only). The P02 probe now also records CSP violations, `<style>` and adopted-stylesheet counts, body-scope values, and a sample taken 2 s after load. This was intended to settle the cause directly; see the reconciliation note: the retest supports it strongly, but no violation was captured from the old build.

**Other chat, reported separately.** The handoff from the original chat reported successful discovery, one explicitly denied launch, and a later reload/open that did not reach ready. The denial is a permission outcome; the subsequent readiness problem has no verified cause. Neither is counted as a failure of this successful instance. The installed extension and project build were not compared, so do not ascribe the difference to a source change.

**Next checks, in order** (item 1 of the original list, the draft flow, was completed in the rebuilt-extension run above):

1. With the operator, sample computed values on both root and body after stable light and dark renders. Record the attributes, stylesheet count and a visual contrast check alongside the token values. Keep readable CSS fallbacks regardless.
2. Persistence is now a design dependency (architecture v0.5, stage B). The reload, `/clear` and restart checks move to the stage B acceptance list. *(Superseded for SPI Watch: stage C uses an in-process lease owner, not a detached collector, so the P07/P08 detached-child sequence is no longer a design input.)* For reference only, the P07/P08 sequence runs in a disposable session. Compare before/after process identity and timestamps for each transition separately. Do not reload the working canvas just to complete the matrix.

The run supports proceeding with the **recorded, read-only** slice. It is not approval for live collection, credential use, native Send, operational writes or production release.

## Off-host check already run

`node dev/smoke.mjs` runs the built extension against a fake SDK. It passes:

- registration of the canvas and its tools;
- the loopback URL and fragment token;
- reopen reuse;
- CSP and a scoped cookie;
- rejection of missing auth, a foreign `Host` and a foreign `Origin`;
- the snapshot-key match between tool and canvas;
- the draft and send variants, and the canvas actions;
- `@spi-code/contracts` validation of `snapshot-1106`;
- `node:sqlite` under Node 26.

This proves only that the spike's own code works. It is **not** evidence of host behavior.
