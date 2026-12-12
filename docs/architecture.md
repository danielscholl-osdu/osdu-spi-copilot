# SPI Watch: architecture

| Field | Value |
|---|---|
| Status | Current. The canvas spec is [visual design](visual-design.md) and wins on any conflict about the canvas. No product code yet |
| Last verified | 11 December 2026 |
| Process-governing | No |
| Read when | Building or reviewing the extension, collector, store, tools, loopback server or Send |
| Index | [docs/README.md](README.md). Terms: [glossary](glossary.md) |

## What SPI Watch is

SPI Watch is an **experiment** that rebuilds the domain views and evidence model from **SPI Code** as a **GitHub Copilot desktop app canvas extension**. For the day-to-day user experience, start with [product-description.md](product-description.md).

This design answers two questions:

1. Does the SPI model work when Copilot owns the conversation and SPI Watch owns the program's facts? ([§13](#13-goal-1-scenarios-and-stop-rule) lists the five operator scenarios that test this.)
2. How far can a Copilot canvas extension be pushed, and where are the host's real limits?

**Success** means the §13 scenarios run end to end on live readings SPI Watch took itself, and [findings.md](findings.md) documents what the host allows and blocks with concrete evidence. Because this is an experiment (not a production rollout), there are no marketplace release gates or ADE replacement sign-offs; the checks in [§12](#12-checks) guide tests rather than gate releases.

### How it fits together (in one minute)

When you open SPI Watch or ask Copilot an SPI question, the Copilot app launches SPI Watch as a **session extension** (`extension.mjs`) running inside its embedded Node 24 runtime. There is no background daemon and no separate helper process. Instead:

- **One shared SQLite database** in `<copilot-home>/extension-data/spi-watch/` holds profiles, checkpoints and published readings. The last published reading survives process loss. Recovery of unfinished work depends on an eligible process acquiring the lease.
- **One leased collector** runs read-only `gh` and `glab` commands (against a strict allowlist), checkpoints each of the 11 sweep areas as it finishes, and publishes one atomic snapshot at the end.
- **One source of evidence.** The webview canvas and Copilot read tools cite the `SnapshotKey` they used. Compare keys after publication and evaluation times across expiry (§5).

## Decisions

| ID | Decision | Choice | Why |
|---|---|---|---|
| D1 | Relationship to spi-code | **None at runtime or build time.** Code and concepts are copied from spi-code (MIT, same author) and owned here. Assume spi-code is not installed | SPI Watch should be shaped by its own purpose, not constrained by the ADE's layout |
| D2 | Source of readings | **SPI Watch sweeps itself**, read-only, through `gh` and `glab` | No ADE, so no recordings to import |
| D3 | Sweep durability | **Checkpoint each area and publish once at the end** | SPI Code sweeps took 43–718 s. Windows killed processes without warning. All six interrupted test jobs resumed from checkpoints (F29). The live collector and macOS still need tests |
| D4 | Extension tier | **Session extension** (`joinSession`), user-scoped | External app-tier packages are behind the `external_app_extensions` feature flag, which is off for this account ([research](research.md), [findings](findings.md)) |
| D5 | Activation | **On demand** by default. Anything that needs eager start (the session-start brief) is a separate, opt-in build | The SDK docs say hooks must not depend on request-driven activation |
| D6 | Agent surface | **Native extension tools** only. No MCP | Everything stays inside the Copilot app |
| D7 | Renderer | **React, built by Vite, written fresh for the canvas in [visual design](visual-design.md)**. From spi-code's views only `store/watch.ts` is copied | Snapshots arrive while the operator reads, and React redraws from state without losing focus or scroll. Text reaches the DOM as text by default. It is the UI code the factory's builders and reviewers know best. Hand-built DOM (the public Azure DevOps plugin) grows into one large file with module state; an HTML string redrawn on each update (the site's canvas study) resets focus and needs hand escaping. The rail and tabs replaced the views a copy would bring |
| D8 | Hand-off | Test native Send in slice 0. Keep a proven variant with Copy as fallback, or use Copy alone. Never `source: "system"` | The operator pressed the button, so the question is a user message |
| D9 | Question editing | **In the chat.** The canvas has no question editor and keeps no drafts | A clear can kill the process without warning. Switching chats left it running in the Windows probe (F26–F27) |
| D10 | Writes to programs | **None.** Read-only commands from an exact allowlist (§3) | Writes are out of scope for the experiment |
| D11 | Distribution | Install script to `~/.copilot/extensions/`. A plugin package is optional, later | The experiment runs on developer machines |

## What is known

| Source | Finding | Status |
|---|---|---|
| Host probe | Canvas opens from the agent. Loopback page, token in the URL fragment, authenticated `fetch` streaming. Agent drives the canvas through actions | Observed ([research](research.md)) |
| Host probe + bundle | Host theme variables are injected as inline `<style>` tags and reach the page only with `style-src 'unsafe-inline'`. 12 of 12 resolved in light mode; 305 tokens documented in bundled `create-canvas` skill | Observed, light mode only |
| Host probe | `node:sqlite` works. `<copilot-home>/extension-data/` is writable. Contracts validated a 2.4 MB snapshot in 235–294 ms | Observed |
| Host probe | Each reload starts a new process for the same conversation. The old one sees `stdin` end | Observed twice |
| Slice 0 stop-rule checkpoint | Conversation processes shared a store. Clearing or deleting a chat killed its process. Switching chats or closing the canvas left the job running. Another process resumed each interrupted test job 30 to 37 s after the last heartbeat. In-flight `gh` children died with the process | Observed on Windows, app 1.7.0 (F26 to F31) |
| Host probe | `process.execPath` is `copilot.exe`, which refuses to run scripts directly, so no standalone helper daemon is possible | Observed |
| Host probe | `gh auth status` and `glab auth status` succeed from the extension process | Observed, one machine |
| Host probe | One plain `session.send` was admitted | Admission only |
| Host probe + bundle | External app-tier packages are not scanned. `external_app_extensions` is in the app's feature-flag table; no local override exists. First-party Word, Excel, and PowerPoint ship as session extensions inside plugins | Observed |
| SDK docs | Extensions attach to the foreground session and reload on `/clear` or foreground-session replacement. Windows stops them with no grace period | Documented for the CLI; observed in the app 1.7.0 (F27) |
| SDK docs | Hooks, background observers and workflows must not depend on request-driven activation. An unknown `extension.json` field produces a diagnostic and forces eager start | Documented |
| SDK docs | The host strips `GITHUB_TOKEN` from extension processes | Documented |
| SDK types | Tools take `defer` and `exposure`. `session.send` takes `source`, `mode`, and attachments. `ExtensionContextAttachment` needs `extensionId` and `capturedAt`, stamped by `session.rpc.extensions.sendAttachmentsToMessage` (RPC `session.extensions.sendAttachmentsToMessage`), which stages attachments for the next user message. `CommandDefinition` gives slash commands. `onSessionStart` returns additional context. `defineWorkflow` gives Dynamic Workflows | Documented; `sendAttachmentsToMessage` inspected in the first-party Excel bundle (F25), not run |
| spi-code sweep log | 13 sweeps on one machine: 43–718 s (median about 110 s; the first, cold sweep was the longest). GraphQL cost 45–114 points, 15–71 calls, nothing deferred | Measured in the ADE, not in this host |
| Measured | Reading, hashing and parsing a 2.5 MB snapshot takes 15–25 ms | Measured off-host on Node 26; the host runs Node 24 |
| Unknown | How Send variants appear; whether `onSessionStart` context reaches the model; dark mode; narrowest panel width; whether a webview reload calls `open()` again; sweep duration inside the host; why the host stops some background processes | Slice checkpoints (§14, Q1–Q7 and Q12 to Q15) |

## 1. Shape

```mermaid
flowchart TB
    subgraph App["Copilot app"]
        Chat["Conversation"]
        Canvas["SPI Watch canvas (webview)"]
        subgraph Ext["SPI Watch extension process (one per conversation, possibly several)"]
            Adapter["Host adapter: tools, canvas actions, commands, Send"]
            Server["Loopback HTTP + SSE"]
            Service["Snapshot service: model, projection, evidence, context packing"]
            Collector["Collector (runs only while holding the lease)"]
            Exec["Exec adapter: allowlisted read commands"]
        end
        Chat <--> Adapter
        Canvas <--> Server
        Adapter --> Service
        Server --> Service
        Collector --> Exec
    end
    Exec --> CLIs["gh / glab (operator's sign-in)"]
    Service <--> Store["SQLite store in extension-data/spi-watch/"]
    Collector --> Store
```

- Everything runs inside the extension process the host starts for a conversation.
- Several processes may share one store. Nothing in memory is authoritative; a new process rebuilds from the store.
- No helper process, no daemon and no unattended collection. Each conversation may run its own process, sometimes with the canvas never opened in it (F26, F31), so an idle process does nothing: it opens no store and runs no timer until a tool call or a canvas open. With no SPI Watch canvas or tool in use, nothing collects.

### Packages

| Package | Contents | Host types allowed |
|---|---|---|
| `domain` | Copied and pruned from spi-code `contracts` and `core`: schemas, model, readings, brief, inspect, evidence, count rules | No |
| `collect` | Copied collectors, sweep, GraphQL budget, exec redaction. No `act` | No |
| `store` | SQLite access, migrations, leases, sweep checkpoints, snapshots, context records | No |
| `extension` | `joinSession`, tools, canvas, commands, Send, loopback server | Yes |
| `renderer` | The canvas and the copied watch store, React, built by Vite | Browser only |
| `testkit` | Fake SDK, dev host, recorded exec replay, theme fixtures (tests only, never bundled in `extension.mjs`) | Fake only |

## 2. What is copied, and what is not

Copy from spi-code with its MIT header kept. Slice 1 creates `docs/provenance.md` to record the source commit of each copy; that is a record, not a link.

| Take | From spi-code | Notes |
|---|---|---|
| Schemas | `packages/contracts` | `ViewSnapshotSchema` and the types the views need |
| Domain rules | `packages/core`: `model`, `readings`, `brief`, `inspect`, `evidence`, `facts`, `config` | Prune to what the views, tools and packer reach |
| Collection | `packages/core/src/collect`, `sweep`, `forge.ts` (GraphQL budget, query-only check), `exec` (port, redaction, recorded exec for tests) | Read paths only |
| Snapshot commit | `packages/host/src/store/snapshots.ts` | The fenced commit. Adapt it to publish from checkpointed areas (§3) |
| Lease use | `packages/host/src/sweep/service.ts:548-671` | Acquire, renew during the sweep, guard every write, release. Copy the logic, not the service class |
| Store primitives | `packages/host/src/store/open.ts` `connect`, `shm.ts` (Windows SHM retry), `leases.ts` | Not `openStore`: it runs the ADE's migrations. spi-code sets `busy_timeout` to 5,000 ms (`open.ts:27`, `leases.ts:26`); SPI Watch sets 250 ms (§4) |
| Projection | `packages/host/src/watch/project.ts` and helpers | `projectReleases` reads notes from a file; move that to the store |
| Tools and packing | `packages/host/src/tools/spi-reads.ts`, `spi-guide.ts`, `packages/host/src/threads/context/` (sweep, chip, draft, knowledge) | Keep the 6,000-byte chip and 12,000-byte result limits |
| Watch store | `apps/window/src/store/watch.ts` | The snapshot cursor (§5). The views are not copied: the canvas is written fresh (Decisions) |

**Replace, don't copy.** The copied code expects ADE pieces SPI Watch doesn't have:

| ADE dependency | Where | SPI Watch replacement |
|---|---|---|
| `DoctorView` (the ADE's setup check) | `buildBriefing(model, doctor, …)` in `core/brief/index.ts` | SPI Watch's own sign-in and profile check |
| `DEFAULT_PATHS` from `environmentFromEnv()` (app-data paths) | `core/config.ts:113` | Paths under `<copilot-home>/extension-data/spi-watch/` |
| `builtInFleet` reads a services file with `readFileSync`, at module load through `DEFAULT_FLEET` | `core/config.ts:214`; called from `collect/fleet.ts:232` | The profile in the store. No file read at import time |

**Do not take:** `core/act` (merges, workflow runs, reruns), the threads engine, `desktop`, setup and sign-in flows, the Electron bridge, ADE persistence tables.

## 3. Readings

### Profile

A profile names a fleet: the stack repository that lists the services (spi-code uses `Azure/osdu-spi-stack` and its list of Azure SPI Services), the GitHub and GitLab hosts, and the operator's account on each. The first-run canvas asks for the profile and shows what will be read before anything runs.

### Sweeps

- **What runs.** The copied collectors cover spi-code's 11 areas: `fleet`, `github`, `runs`, `approvals`, `lifecycle`, `details`, `upstream`, `radar`, `template`, `auth`, `security`. Release notes are a separate cache with their own cadence, not an area.
- **Areas not built yet.** Until its collector lands, an area records the outcome `not_built`. It counts as an outcome for publishing. The canvas shows it as *not in this build*, neutral, never as a missing source, and it does not block the calm state.
- **When.** On request: **Refresh** in the canvas's Sources ([visual design §5](visual-design.md#sources)) or the `spi_sweep` tool; `/spi sweep` too if slice 9 shows slash commands work. A sweep never starts while one is running. Whether reads also run on a timer while a canvas is open is open (Q8). If they do, start from spi-code's cadence: 5 minutes or twice the last full sweep's duration, whichever is longer; GitLab and security every 30 minutes; release notes every 60 minutes.
- **Names.** The canvas never says *sweep*; it says *read*. Whether code and tool names follow is open (Q10).
- **Who.** One collector per profile, chosen by a lease in the store (copied `leases.ts`: owner, fence, expiry). The lease expires after 30 s and is renewed every 10 s on a timer while the sweep runs, never only when an area finishes. spi-code defaults to 60 s renewed every 20 s; SPI Watch uses the timing the slice 0 probe ran, because a resume waits about one expiry (F29). A process that loses its lease cannot write. Releasing the lease at exit is best effort; expiry is what frees it.
- **Job, not call.** A sweep cannot fit a 2 s tool budget. `spi_sweep` and the button return a receipt at once; progress streams to the canvas.
- **Checkpoint, then publish.**
  1. A sweep gets a `sweepId` and records itself in `sweeps`.
  2. Each area, when it finishes, writes its `area_cache` row in its own short transaction, checked against the lease fence. A failed area keeps its last valid observation and records the failed attempt.
  3. When every area has an outcome for this `sweepId`, one fenced transaction allocates the revision and publishes view, facts and reads. Carry each observation time forward unchanged, including on resume. Checkpoint progress cannot change the published view.
  4. A process killed mid-sweep loses only the area in flight. The next lease holder resumes an unfinished sweep whose last checkpoint is under 15 minutes old and skips its checkpointed areas; an older one is abandoned and a new sweep starts.
- **Resume trigger.** A process looks for an unfinished sweep with an expired lease when its canvas opens, on every tool call, and on each 5 s store poll while a canvas is open (§5), and takes it over. With no canvas or tool in use an interrupted sweep waits, and is abandoned once its last checkpoint is 15 minutes old. If Q8 adds timed reads, the timer looks too.
- **Budgets.** Keep spi-code's GraphQL cost accounting and per-area deferral. Repeated requests coalesce. No unlimited retry. Each sweep records duration, GraphQL cost, calls and per-area time for the findings log.

### Credentials and the command allowlist

- SPI Watch uses the operator's existing `gh` and `glab` sign-in. It never reads, stores or passes on a token, and it does not request environment variables. The host strips `GITHUB_TOKEN`, so an operator who relies on it rather than `gh auth login` sees an auth gap, not a silent failure.
- Commands run through one exec adapter, as argument arrays with no shell. Anything that doesn't match a pattern below is refused before it starts.

| ID | Pattern | Use (spi-code `forge.ts`) | Constraint |
|---|---|---|---|
| A1 | `gh api --hostname <host> <path>` or `gh api --hostname <host> <path> --jq <expr>` | REST reads (`:352`, `:444`) | Host from the consented profile; REST path only; no `-X`, `--method`, `-f`, `-F`, `--input` |
| A2 | `gh api --hostname <host> --paginate <path> --jq <expr>` | Paged REST reads (`:361`) | Same |
| A3 | `gh api --hostname <host> --allow-escape-sequences <path>` | Raw reads (`:368`) | Same |
| A4 | `gh api --hostname <host> graphql -f query=<q>` | GraphQL (`:388`) | Host from the profile; `-f query=` is the only field; `q` must pass the query-only check |
| A5 | `gh auth status --hostname <host>` | Sign-in check (`:435`) | Host from the consented profile; verifies the expected operator account |
| A6 | `glab api --hostname <host> <path>` | REST reads (`:454`) | Host from the profile; same flag limits as `gh api` |
| A7 | `glab api graphql --hostname <host> -f query=<q>` | GraphQL (`:462`) | Same query-only check. spi-code checks only `gh` queries; SPI Watch checks both |
| A8 | `glab auth status --hostname <host>` | Sign-in check (`:480`) | Host from the consented profile; verifies the expected operator account |

- `-f` turns `gh api` into a POST, so "GET only" is not the rule; the patterns above are. `gh run` and every other subcommand are refused.
- Record consent in the canvas for the exact hosts, accounts and fleet before the first sweep. Tools cannot grant consent. Changing that binding requires fresh consent and a new profile identity.
- **Recheck identity on start and takeover.** Before collecting or reusing a checkpoint, verify the active account for each required host against the profile (A5 and A8). Repeat at each host batch boundary and before saving results. Bind the sweep to the profile and consent version. A missing, ambiguous or different account, or changed binding, discards the affected batch and prevents reuse of that host's checkpoints. Mark its areas unavailable, keep earlier observations labelled with their original times and ask the operator to restore the sign-in or consent to a new profile. Never switch accounts or mix evidence across bindings. A CLI account switch and reversal inside a batch may escape detection.
- Caveat: any extension running as the same user can reach the same sign-in. SPI Watch does not claim otherwise.

### Event loop

`node:sqlite` is synchronous. Exec is asynchronous. Projection (`projectWatch` ends in a full schema parse) is synchronous and its cost on a live fleet is unmeasured. Measure it in slice 2. Move it to a `worker_thread` only if it pushes `canvas.open` or a tool past budget.

## 4. Store

One SQLite database per user: `<copilot-home>/extension-data/spi-watch/spi-watch.db`.

- **Connection:** copied `connect` plus the SHM retry. WAL, `synchronous = FULL`, `BEGIN IMMEDIATE` for every write, `busy_timeout` 250 ms on every connection. A host call that meets a busy store returns `store_busy` inside its budget. A collector checkpoint that meets a busy store retries with backoff outside the transaction, under its lease.
- **Migrations:** our own, additive, run at open under an exclusive transaction.
- **A newer or damaged store is refused, never reset.** The canvas says so and names the file. A recovery flow and mid-run schema changes are out of scope: after an update, reopen SPI Watch.

| Table | Key | Holds |
|---|---|---|
| `profiles` | `profileId` | Fleet definition, hosts, expected account identities, consent version and time |
| `snapshots` | `profileId`, revision | `epoch`, `revision`, `sweptAt`, view, facts, reads |
| `sweeps` | `sweepId` | `profileId`, consent version, fence, start, end, outcome, cost, calls |
| `area_cache` | `profileId`, area | Last valid observation, last attempt, `sweepId` that wrote it |
| `leases` | `profileId` | Collector owner, fence, expiry |
| `context_records` | `id` | Immutable packed evidence with its `SnapshotKey` |
| `conversations` | `sessionId` | Active profile, `lastActiveAt` |
| `send_attempts` | request ID | Send receipt or uncertain outcome |
| `activity_seen` | `profileId` | The newest Activity event the operator has seen |
| `release_notes` | `profileId`, repository, tag | Cached release notes and when they were read |

### Retention

A 2.5 MB snapshot every five minutes would add 720 MB per profile per day before indexes and WAL. This is a sizing example. Q8 is still open.

**Proposed starting limits for slice 1 tests.** Keep the current and previous full snapshots per profile, the latest valid observation and attempt per area, the resumable job and the last 100 completed sweep summaries. Retain today and yesterday's Activity events independently of full snapshots, deduplicated by event ID. Keep the seen cursor across cleanup. Synced's 14-day list comes from collected PR history. Evict the least recently used release notes above 100 per profile.

Keep packed evidence self-contained for up to seven days, with a limit of 100 records per profile. Evict the oldest completed records first. An expired reference reports expiry. Never substitute today's reading. Protect pending or uncertain attempts and their evidence until resolved or explicitly retired. At capacity, refuse a new pack with a visible reason. Keep request IDs throughout the replay window and reject expired requests. Prune closed conversation pointers by last activity after seven days.

Prune after publish in short transactions. Recheck the current key and active references inside the write transaction. A crash may leave extra rows. Cleanup is idempotent and resumes at the next open or publish. Measure database and WAL size over repeated publishes and investigate growth after the limits are reached.

## 5. Identity and consistency

```ts
type SnapshotKey = {
  profileId: string;
  epoch: string;     // changes only if the store is recreated
  revision: number;  // monotonic within the epoch, allocated by the store
};
```

- Every tool result, canvas fetch and context record that describes a reading carries its `SnapshotKey`. Before the first publish they report that no reading exists, never an invented key. `spi_watch_diagnostics` describes the host, not a reading, and carries none.
- **Reconciling agent and canvas reads.** Top-level read tools such as `spi_brief` read the latest committed snapshot and return its `SnapshotKey`. Follow-up tools (`spi_inspect`, `spi_evidence`, `spi_pack_context`) take an `expectedKey` and return `snapshot_changed` on a mismatch, never answering silently from another revision. Because the extension process polls the store every 5 s and announces new keys over SSE, the canvas can trail a new publish by up to one 5 s poll; on mismatch (or when the canvas fetches the newer key), both sides reconcile explicitly by key rather than mixing two revisions.
- **Renderer cursor.** The copied `store/watch.ts` installs a snapshot only if its cursor is higher than the last one (`watch.ts:253` in spi-code). The cursor is the store revision, so every process agrees on it. The renderer store resets on a profile or epoch change.
- **No acknowledgement from agent reads.** Do not serve `view.acknowledge` to tools. Only a visible human action clears the Activity dot ([visual design §5](visual-design.md#activity)).
- **Change detection.** While a canvas is open its process polls the store every 5 s for the profile's latest revision. On change it fetches the full snapshot. There is no cross-process event bus.
- **No event subscriptions.** Product code subscribes to no session events. A probe may subscribe to a named event and record its name and timing only.

### Freshness between publications

The `SnapshotKey` identifies the saved evidence. A separate `evaluatedAt` says when the answer was computed. Use the same domain function for the renderer, tools and packing. Given the same evidence and instant, they must agree.

- Store UTC `observedAt` for each successful area observation and the latest attempt's time and outcome separately. Compute `freshUntil` from the observation and area policy. Proposed initial windows are 15 minutes for operational areas, 30 minutes for upstream and security, and 60 minutes for release notes. Test these against live sweep durations. Expiry never starts a read by itself.
- At `evaluatedAt >= freshUntil` the observation is historical. Missing or future times cannot support a current claim. Show the last value with its age, remove dependent green states and recompute counts using current, supported rows. Failed attempts cannot extend the window. A fresh subset may prove a lower bound. Stale rows alone prove no current minimum.
- Re-evaluate on every tool call and pack, on display and resume, and at the next expiry while visible. Use the existing 5 s poll as a backstop. Age local evidence even when disconnected. This changes the projection without a new revision, cursor advance or acknowledgement. Answers from the same key can differ across expiry, so show evaluation and source times.

### Subject identity

A `subjectId` is the subject's kind plus its natural key, never a list position or a revision:

| Kind | Key |
|---|---|
| Service | service name |
| Environment | environment name |
| Pull request | `owner/repo#number` |
| Workflow run | `owner/repo` + run ID |
| Upstream merge request | GitLab host + project path + IID |
| Finding | its stable finding ID from the domain model |

**Stacks.** Scope subjects to their profile. A stack's stable identity combines the decision kind and the canonical shared cause or action target, such as retries waiting on a particular environment hold. Use typed fields independent of titles, ordering and member count. Without evidence of a common decision, show separate cards. A shared retry constraint does not establish a common cause of failure.

At display time retain the key and sorted unique member subject IDs. An individual ask names one member and includes only its question, rows and directly relevant shared evidence. A group ask names the displayed set. Validate the key and membership against the published subject in the transaction that saves the pack. On a changed key return `snapshot_changed`. For an invalid member or changed selection refuse the pack and show current choices. Never expand to the whole group. If a size limit would drop a member, require a smaller selection. If a required source has expired, label its last known evidence and the gap explicitly, even when the key still matches. Preserve focus by stable identity across reorderings. Do not carry an old selection or receipt to a different set.

A context record whose subject is missing from the latest reading keeps its own `SnapshotKey`, so the chat can tell which reading it came from.

### Evidence and count rules (carried over unchanged)

- A count is **exact**, **a lower bound** or **unknown**, with a unit and scope. Show `0` only for an exact, supported zero, `1+` for a proven lower bound, `?` otherwise.
- Completeness, freshness, latest attempt, connectivity and action state are separate axes.
- "No action needed" requires zero actionable items **and** complete, current required evidence with no failed relevant attempt.
- A missing source never becomes zero, green or reassurance.

## 6. Agent surface

### Tools

Native tools, declared in `extension.json` so they are listed before the process starts:

- `spi_brief`, `spi_line`, `spi_radar`, `spi_template`, `spi_stack`, `spi_release_notes`, `spi_security`, `spi_inspect`, `spi_evidence`, `spi_guide`: copied handlers behind one thin adapter that adds the `SnapshotKey` envelope.
- `spi_pack_context`: checks the key, captures bounded evidence for a subject and stores an immutable context record.
- `spi_sweep`: request a sweep; returns a receipt, not a reading.
- `spi_watch_diagnostics`: read-only host diagnostics (development plan §3).
- `defer: "never"` on `spi_brief` and `spi_inspect` only if the slice 0 checkpoint shows `extension.json` accepts it **with no manifest diagnostic**. A diagnostic counts as a failed probe, because an unknown field silently forces eager start.
- Results stay within 12,000 bytes, keep timestamps, source state and omissions, and use typed errors.
- **Token cost.** The slice 0 checkpoint measures what the tool definitions cost per conversation. If the cost is high, merge or hide tools (`exposure`) before adding more.

### Boundary features to push

Each starts as a probe in the slice that needs it. What works becomes a feature; what fails goes in the findings log.

| Feature | SDK surface | SPI Watch use |
|---|---|---|
| Native Send | Three variants, below | **Ask Copilot** puts the card's question and its evidence into the conversation |
| Session-start brief | `onSessionStart` returning additional context. **Needs eager start** | New conversations start knowing today's SPI state. A separate, opt-in build; default off. Measure token cost and process cost |
| Slash commands | `CommandDefinition` | `/spi sweep` (a read), `/spi ask <subject>` (Ask Copilot for a named card, from the composer) |
| Dynamic Workflows | `defineWorkflow` | A multi-step investigation of one service across sources |
| Canvas actions | `createCanvas` actions | The agent selects and opens cards in the canvas (proven in host probe). Never Ask Copilot |

**Send variants** (all with the default user source; never `source: "system"`):

| Variant | Call | What the probe records |
|---|---|---|
| A. Inline | `session.send({prompt, mode: "enqueue"})` with the evidence in the prompt text | How it appears; whether the model uses the evidence |
| B. Attached | `session.send` with an `ExtensionContextAttachment` | Whether it's accepted without the runtime stamping `extensionId` and `capturedAt`, and how it appears |
| C. Staged | `session.rpc.extensions.sendAttachmentsToMessage` (RPC `session.extensions.sendAttachmentsToMessage`) stages the evidence; the operator sends | Whether the question text can be staged too, and what the operator has to do |

The slice 0 handoff spike sends all three from the skeleton canvas with a fixed synthetic payload. Among the variants whose answer uses the evidence, it keeps the one with the least operator effort, or Copy alone if none does; slice 6 builds only that one, and its checkpoint confirms it on a live reading. If the kept variant fails on the live reading, S2 runs with Copy and counts as **works with friction**. Copy stays as the fallback whichever wins.

## 7. Ask Copilot

The canvas side is [visual design §6](visual-design.md#6-ask-copilot). This section is the system side.

1. **Press.** The operator presses **Ask Copilot** on an opened card. `spi_pack_context` checks the key, captures bounded evidence for the subject and stores an immutable context record: the subject ID, selected member IDs, the `SnapshotKey`, `evaluatedAt`, each source's observation time, the evidence rows, what is missing or failed, and the question for that card.
2. **Hand off.** If the slice 0 spike establishes a working variant (§6), target the owning conversation as a user message. Otherwise offer Copy alone. Slice 6 checks the chosen path on live evidence.
3. **Report.** A receipt means admitted: the button shows **Accepted**, which is not proof the message appears in the chat or that the model used it. **In the chat** is shown only if the slice 0 spike or the slice 6 checkpoint finds a host signal that confirms it. A timeout is unknown, not failed: the button shows **Delivery unknown**, and nothing is resent automatically.
4. **Fallback.** If the host cannot accept the message, the card offers **Copy**, which puts the exact text on the clipboard and claims nothing about delivery.
5. **Human only.** Nothing is sent because a card was opened or because the agent asked. Ask Copilot is a human control, never a canvas action.
6. **Older evidence.** The context record names its reading. If a newer reading exists, the evidence still says which one it came from; nothing is re-packed silently.

## 8. Canvas and transport

- Loopback only, ephemeral port per process. A random capability token goes in the URL fragment, is exchanged for in-memory authorization and removed from history.
- Routes come in three classes, because a browser's first navigation and same-origin `GET` requests normally carry neither the fragment nor an `Origin` header:
  1. **Inert shell (`GET` HTML and static assets):** served with no token, holds no operational data, and checks `Host`.
  2. **Token exchange (`POST`):** carries the fragment token, checks `Host`, exact loopback `Origin`, and `Content-Type: application/json`, and returns an in-memory authorization bearer token.
  3. **Authenticated routes:** `GET` data routes and SSE require `Host` and the exchanged `Authorization: Bearer`. Allow an absent `Origin` or the exact loopback origin. Reject every other value, including `null`. State-changing `POST` routes require `Host`, exact loopback `Origin`, `Content-Type: application/json` and the exchanged bearer.
  A reload, or a second webview for the same canvas, gets a fresh token from the host's next `open()` call (rehydration); the old authorization stays valid until its process exits. Whether a plain webview reload calls `open()` again is unverified (Q12); if it doesn't, the canvas asks the operator to reopen SPI Watch. No permissive CORS. Bodies over 64 KiB, unknown fields, traversal and replayed request IDs are refused.
- CSP: `default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; font-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`. Inline styles are allowed only because host theme variables need them.
- Change notifications use SSE framing over authenticated `fetch`. Subscribe, fetch the full snapshot, fetch again when a newer key is announced.
- Budgets (self-imposed ceilings kept well below the host's documented `canvas_failure_isolation` limits of 30 s open, 5 s action/close, 8 calls in flight, and 1 GiB memory; see [research.md §4.4](research.md#44-agent-surface-and-getting-context-into-chat)): `canvas.open` under 1 s and never waiting on the store; actions and tools under 2 s; at most 4 host calls in flight per process, the fifth refused with `extension_busy`.
- Layout is container-based: designed at 372 px docked, 360 px is the floor, full screen centers a column of about 760 px ([visual design §3](visual-design.md#3-layout-and-responsive-behavior)). Theme comes from host variables with system fallbacks.
- Implementation rules (route table, gate before routing, server timeouts, response headers, error codes): `docs/engineering.md` §2.

## 9. Security and privacy

| Risk | Treatment |
|---|---|
| The agent has the session's normal tools and shell | Assumed. SPI Watch adds no write capability of its own |
| Same-user processes can reach the store, loopback port and CLI sign-in | Stated, not prevented |
| Source text (issues, logs, PR bodies) contains hostile instructions | Rendered as text. Labelled as untrusted in tool results and Send content |
| The extension receives conversation events | No event subscriptions in product code (§5). Never store or forward chat content |
| A token leaks | No token is ever read, stored, logged or returned. No environment variables requested. Exec output passes through the copied redactor |
| A write slips in | The allowlist (§3) has no write shape; GraphQL mutations are refused for `gh` and `glab`; a static check fails the build on write verbs |
| The session-start brief leaks program data into every conversation | Separate opt-in build, bounded size, visible in the canvas when on |

## 10. Out of scope

- Program writes: dispatch, rerun, merge, push, pin, reset.
- The app tier, until `external_app_extensions` is available. Re-check on each app update.
- MCP, other clients, unattended collection, a helper process.
- Any runtime, build or data link to spi-code.
- Marketplace rollout and enterprise policy, beyond a note in the findings log.
- Store recovery, schema changes under a running process.

## 11. Recovery

| Event | Behavior |
|---|---|
| Extension reload or app restart | New process opens the store and serves the latest published reading. The canvas reopens and fetches in full |
| Process killed mid-sweep | Checkpointed areas kept. The lease expires after 30 s; the next process to open the canvas, call a tool or poll resumes the sweep if its last checkpoint is under 15 minutes old (§3, Resume trigger) |
| Area fails during a sweep | Last valid observation kept, failed attempt recorded, shown at that source |
| Newer or damaged store | Refused with the file path. No reset |
| Loopback stream drops | Two retries over about 3 s, then "Connection to SPI Watch lost: reopen SPI Watch". Copy still works from what is on screen |

- **No exit-time work.** No killed process ran its exit handler at the slice 0 checkpoint (F27). Nothing depends on one.
- **Kills are recorded where they are found.** The process that finds a dead lease holder records the kill and names the dead process. Setting changes (such as a timer turned on or off) are logged as events, so idle gaps can be explained afterwards (F29).

## 12. Checks

What the tests aim at. A failing check is a bug or a finding, not a release gate. Status: **Planned** (no test exists yet), **Enforced** (names the test), or **Review only**.

| ID | Check | Layer | Status |
|---|---|---|---|
| C1 | Copied domain code reproduces the copied golden fixtures exactly (one-time port check). | L1 | Planned |
| C2 | Missing, failed or expired sources never support zero, green or reassurance. Advance a fake clock just before, at and past expiry without publishing, including a suspended canvas. Check the same projections in tools and canvas. A failed retry cannot renew evidence. | L1, L2, L3 | Planned |
| C3 | A killed sweep loses at most the area in flight, never publishes a partial snapshot, and leaves the last reading intact. | L2 | Planned |
| C4 | Only one process collects per profile; a process that lost its lease cannot write. | L2 | Planned |
| C5 | On a steady reading (and after the canvas refreshes following a new publish), tool results and the canvas show the same `SnapshotKey`; before refresh, follow-up reads against the prior key return `snapshot_changed`. | L2, L5 | Planned |
| C6 | Reads against a different revision return `snapshot_changed`. | L2 | Planned |
| C7 | Opening a card never sends; Ask Copilot is not an agent canvas action. | L2, L3 | Planned |
| C8 | Reorder, add and remove members between display and click. A single ask excludes siblings. A group preserves the selected IDs, key, evaluation time and source times. Reject mismatches before packing or sending. Stored evidence never changes. | L1, L2, L3 | Planned |
| C9 | A Send receipt shows **Accepted**, never **In the chat**, unless the host confirms delivery; an uncertain Send is not repeated. | L2, L5 | Planned |
| C10 | Malformed or unauthorized loopback calls fail before any data access. | L2 | Planned |
| C11 | Every exec call matches an allowlist pattern; GraphQL mutations are refused for both CLIs. | L0, L1 | Planned |
| C12 | No token, chat content or canvas URL appears in the store, logs, diagnostics or tool results. | L2 | Planned |
| C13 | No event subscriptions in product code; no helper or detached process. | L0 | Planned |
| C14 | Budgets in §8 hold during a sweep. | L2, L5 | Planned |
| C15 | Repeated publishes and interrupted cleanup bound retained history while preserving current reads, resume state, Activity and protected evidence. Expired references cannot resolve to a newer pack. | L2 | Planned |
| C16 | Fixture CLIs simulate a missing, changed or ambiguous account before a read, mid-batch and on takeover. No affected batch or checkpoint crosses identities. Restoring the expected account allows a clean read. | L1, L2 | Planned |

## 13. Goal 1: scenarios and stop rule

Each scenario runs on a live reading in the app. Record **works**, **works with friction** or **fails**, the time taken, and whether Copilot used the evidence.

| # | Scenario | Passes when |
|---|---|---|
| S1 | **Morning check.** Open SPI Watch | The rail and Inbox show the stored reading within 1 s; the operator names the top card and its evidence age |
| S2 | **Failing service.** From a Blocked card: open it → read its evidence → Ask Copilot | The question arrives with its evidence; Copilot's answer is grounded in it |
| S3 | **Upstream or ours?** A service waiting on an upstream change | Upstream shows stage and owner; the operator can say where the fix belongs |
| S4 | **Agent first.** In a plain conversation, ask "what's blocked in SPI today?" First run at slice 3 on the fixture reading | The agent calls `spi_brief`; its answer and the canvas cite the same `SnapshotKey` |
| S5 | **Missing source.** GitLab sign-in expired | The rail shows an amber `?` and Sources shows the auth gap, never green or zero |

**Morning comparison.** Time the same operator using the current manual workflow and SPI Watch on comparable mornings. Alternate which goes first. Start at the request to triage and stop when the operator correctly identifies the first decision, its evidence age, any missing source and the next action. Check the answer against the sources. Record both elapsed times, wrong or missed decisions, unsupported reassurance and whether S2 used the intended evidence. Include a partial read. Distinguish time to see saved data from time to collect fresh data. Report paired results and friction without raw program or chat content. A faster wrong answer fails the task. This comparison adds no new host stop rule.

**Stop rule.** Stop building and go straight to the findings write-up when any of these hold. A stop is a result, not a failure.

1. The slice 0 stop-rule checkpoint shows the host kills or restarts extensions so often in normal use that sweep-length jobs rarely complete, even with checkpoints. Checked on 11 December 2026: it did not fire (F29).
2. No Send variant puts a question and its evidence into the conversation, **and** Copy fails too: at the slice 0 checkpoint, the copied payload pasted into a conversation is not usable; at slice 6, S2 fails with Copy. If no Send variant is kept but Copy works, slice 6 builds Copy alone and S2 counts as **works with friction**, which is not a stop.
3. The cause is the host, not SPI Watch, and either the empty canvas cannot open from the agent at the slice 0 checkpoint, or after slice 6, S1, S2 or S4 **fails**.

**On any stop:** close every open build bead and the open slice 1 to 9 epics with the stop as the reason, remove slice 10's dependencies on them, and start slice 10.

## 14. Open questions

| ID | Question | Settled by | Status |
|---|---|---|---|
| Q1 | Does `extension.json` accept `defer` with no diagnostic? | Slice 0 checkpoint | Open (host) |
| Q2 | How does each Send variant appear, and does the model use the evidence? | Slice 0 handoff spike; confirmed at the slice 6 checkpoint | Open (host) |
| Q3 | Does `onSessionStart` context reach the model, in eager and dormant builds, and what does it cost? | Slice 9 | Open (host) |
| Q4 | Does `/clear` change `sessionId`? Do two conversations run two processes at once? What happens to the background conversation's process on a switch? What does a kill do to a `gh` read in progress (exit code, orphaned children)? | Slice 0 stop-rule checkpoint, first | Settled (F26 to F30) |
| Q5 | What do the tool definitions cost per conversation? | Slice 0 checkpoint | Open (host) |
| Q6 | How long does a sweep take inside the host, and how much GraphQL budget does it spend? | Slice 3, live run in the host, GitHub areas only until slice 7 (slice 2 measures off-host) | Open (host) |
| Q7 | Does projection on a live fleet fit the budgets on the main thread? | Slice 2 off-host; slice 3 in the host, timed during the live sweep | Open (host) |
| Q8 | Do reads run on a timer, and at what interval? | Maintainer, before slice 4 | Open (design) |
| Q9 | Where do the active profile and the full `SnapshotKey` show in the canvas? Sources is the likely place | Maintainer, before the slice 1 demonstration | Open (design) |
| Q10 | Do code, tool and command names (`spi_sweep`, `/spi sweep`) keep *sweep* although the canvas says *read*? | Maintainer, before slice 1 (names reach store tables and `extension.json`) | Open (design) |
| Q11 | How does Upstream filter about 90 open merge requests by fork? | Maintainer, before slice 7 | Open (design) |
| Q12 | Does the canvas work in dark mode and at the narrowest panel width? Does a plain webview reload call `open()` again? | Slice 0 checkpoint on the empty canvas; slice 3 on the populated canvas | Open (host) |
| Q13 | With no other conversation's process alive, does a cleared conversation's reopened process resume its own interrupted sweep? Seen once with a rescuer just dead (F29) | Slice 2 checkpoint, run with no other conversation open | Open (host) |
| Q14 | Why does the host stop some background processes with no action in their conversation (F28)? | Watched at every later checkpoint | Open (host) |
| Q15 | Do F26 to F30 hold on macOS, where a kill gives 5 s of `SIGTERM` grace and children may outlive their parent? | Follow-up after the Windows host checks | Open (host) |

**Recommendations for maintainer review.** Start with requested reads only (Q8). Put the active profile and complete key in Sources behind the always-visible read time (Q9). Keep `sweep` in internal names and stable tool and command identifiers, with *read* in operator copy (Q10). Try a fork selector and text search local to the open Upstream list, with visible matched and total counts, against about 90 MRs (Q11). All four questions remain open.

## 15. Source map (spi-code, read-only reference)

- `packages/core/src/facts.ts:515`: `AREAS`.
- `packages/core/src/config.ts`: `KNOWN_SERVICES`, `STACK_REPO`, `SWEEP_MS` (5 min), `GITLAB_EVERY_MS`, `SECURITY_EVERY_MS` (30 min), `RELEASES_EVERY_MS` (60 min); `:113` `DEFAULT_PATHS`; `:214` `builtInFleet`.
- `packages/core/src/forge.ts`: query-only check `:256`; command lines `:352`–`:480`.
- `packages/core/src/collect/`, `sweep/`, `exec/`; `collect/fleet.ts:232`.
- `packages/core/src/brief/index.ts:1526`: `buildBriefing(model, doctor, …)`.
- `packages/host/src/watch/project.ts:61`: `projectWatch`.
- `packages/host/src/threads/context/sweep.ts:31`: `SavedSweep`; `draft.ts:23`: `chipFromSweep`.
- `packages/host/src/tools/spi-reads.ts:437`: `spiReadTools`.
- `packages/host/src/store/open.ts`, `shm.ts`, `leases.ts`, `snapshots.ts`.
- `packages/host/src/sweep/service.ts:548-671`: lease acquire, renew, guard, release.
- `apps/window/src/store/watch.ts`.
- `%APPDATA%/@spi-code/desktop/sweep-budget.jsonl`: the ADE's sweep log (source of the measured durations and costs).

---

**Next:** [Visual and interaction design](visual-design.md) (screens, responsive breakpoints, host theming, **Ask Copilot**, failure states, and accessibility).
