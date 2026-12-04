# SPI Watch in GitHub Copilot

## Architecture proposal for discussion

**Status:** Design v0.5.1, 4 December 2026 (v0.5 plus the round 3 council findings; see [design review](design-review.md)). Revised after a host-fit spike in the real Copilot desktop app. This is architecture and interaction design. The only code is the throwaway spike in `spike/`.

**Recommendation:** Reuse SPI Code's domain engine and evidence-aware views in a Copilot canvas. Let Copilot own conversations and coding sessions. Ship the extension as a plugin from a private org marketplace. It runs in-process: the extension holds the snapshot store, tools and canvas server, and persists every change to disk as it happens. Begin read-only.

Companion artifacts: [Visual and interaction design](visual-design.md), [interactive prototype](prototype.html), [host-fit research](host-fit-research.md) and [spike results](spike-results.md).

The prototype uses explicitly illustrative data. It makes no forge calls, launches no agents, and performs no program operations.

### Recommended design baseline

These are reversible design recommendations, not authorization to install software or connect sources.

| Decision | Baseline | Why |
|---|---|---|
| Relationship to the ADE | Complement it; preserve the ADE for privileged operations | Moving the reading experience does not require moving its execution authority. |
| First useful experience | Open a saved reading, inspect a cause, review its evidence, copy a scoped question | Useful without assuming live collection or native message delivery. |
| Handoff | **Copy request** is the baseline; native Send is an optional enhancement of the same review flow | Host messaging uncertainty no longer blocks the core workflow. Copy does not claim delivery or enforce the paste destination. |
| Extension tier and distribution | A session extension (`joinSession` and `createCanvas`), delivered as a plugin from a private org marketplace to a small operator group | It cannot be bundled with the app. Host-managed sign-in and sidebar attention are therefore out of scope. |
| Process model | Run in-process. Store, tools and loopback server live in the extension process, and every committed change is written to an integration-owned SQLite store. No shared background service and no helper process. | The spike observed a fresh extension process on each reload. An off-host diagnosis found the extension runtime (`copilot.exe`) cannot run a helper script. |
| Live Watch | A later, gated stage: one collection owner per profile, elected through a lease in the shared on-disk store rather than a daemon | Kept in the target design. The spike neither tested nor needed it. |
| Missing evidence | Track completeness, freshness, connectivity and action state independently | An offline reading can also be partial; an idle environment is not necessarily ready for a workload. |

### What the host-fit spike established

On 3 and 4 December 2026 a throwaway extension ran in Copilot desktop `1.6.1` on Windows, with extension runtime `1.0.119-3` and embedded Node `v24.22.3`. It rendered the recorded `spi-code` fixture `snapshot-1106`. The full record is in [spike-results.md](spike-results.md). A single run on one machine is evidence of host fit, not a compatibility guarantee.

| Area | Result | Status |
|---|---|---|
| Canvas | Opens from the agent; loopback page with a URL-fragment token; secure context, not framed; authenticated `fetch` streaming for change notifications | Observed |
| Theme | The host sets `data-color-mode` and `data-theme-tone`. With `style-src 'unsafe-inline'`, all 12 probed CSS variables resolved in light mode; without it, none did. That host injection uses an inline style is inferred, not directly observed | Observed (light mode only) |
| Reuse | Bundled `@spi-code/contracts` validated the 2.4 MB fixture with zero issues in 235 to 294 ms. `node:sqlite` works. `<copilot-home>/extension-data/` is writable | Observed |
| One domain truth | `spike_snapshot`, `get_canvas_state` and `spike_probe_report` reported the same snapshot key. The rendered header was not independently transcribed | Observed (structured reads) |
| Draft flow | Agent selects a service and prepares a draft. A copy taken **before** editing carried the subject, snapshot key and six station rows. The operator then edited the question, and a draft for another service was refused (`draft_occupied`) while the edit was kept | Observed |
| Action latency | Canvas actions of up to 60 s returned to the agent | Measured; not a guaranteed limit |
| Reload | Each extension reload started a new process for the same conversation. The old process saw `stdin` end and exited | Observed twice. `/clear`, conversation switch and app restart were not separately tested |
| Helper process | `process.execPath` is `copilot.exe`, which refuses to run a script; `fork` would fail the same way. A helper needs a separately installed Node | Observed by an off-host diagnosis of the host's executable. Survival of a helper across reload was not demonstrated |
| Session events | The extension receives `user.message` and `assistant.message` events | Observed (event names and fields only) |
| CLI sign-in | `gh auth status` and `glab auth status` succeed from the extension process | Observed on one machine |
| Native Send | One plain `session.send` was admitted | Admission only; where and how it appeared is unknown |
| Not tested | Credential prompt (`requestedEnvironmentVariables`), private marketplace install, dark mode, narrow widths, cross-process store contention | Open gates (§12) |

## 1. Product decision

The valuable product is a shared understanding of the SPI program: what needs attention, why, where a fix belongs, and what was actually read. It does not need to own the desktop shell to preserve that value.

The integration has two equal consumers:

- The operator sees an evidence-aware SPI console.
- Copilot reads the same snapshot through domain tools.

Neither consumer independently reconstructs fleet status from generic GitHub queries. A live investigation can read newer evidence, but must label that evidence separately from the saved sweep.

### Outcomes

1. See Today and open a cause without leaving the conversation.
2. Ask about an exact item with its evidence and read time preserved.
3. Move between a program view, one service, Environment, Upstream, and Evidence.
4. Prepare a correctly scoped coding handoff without pretending the canvas owns the worktree.
5. Continue using the ADE while evaluating whether native Copilot sessions are an adequate replacement.

The principal journey is **notice -> inspect -> establish what is known -> prepare a question -> return to native work**. The design is successful when the operator can identify the subject, scope, evidence age, missing evidence and intended destination before leaving the canvas. Reducing the number of clicks is secondary to avoiding an unsupported conclusion or an unintended operation.

### Not in the first release

- Dispatching, rerunning, merging, pushing, pinning, resetting, or changing maintenance.
- Replacing Copilot's sidebar, composer, model picker, approvals, or diff viewer.
- An embedded second Copilot runtime or a copied chat transcript.
- Unattended collection while the app is closed.
- Automatic repository registration or GitLab worktree/session creation.
- A new generic plugin framework, a second domain model, or a full MCP server.
- Migrating ADE transcripts, credentials, or its live SQLite database.

## 2. What is known, proposed, and unproven

| Classification | Evidence and consequence |
|---|---|
| Existing SPI implementation | `buildModel`, `projectWatch`, saved-sweep tools, context packing, program knowledge, and a React renderer already exist. Reuse them with adapters. |
| Observed in the host (spike) | Extensions register canvases and tools through `joinSession`. A canvas returns a loopback URL and declares agent-callable actions. (That the renderer has no privileged app bridge is documented, not probed.) Bundled contracts, `node:sqlite`, theme tokens and the reload model behave as summarized above. |
| Documented, partly observed | `CopilotSession.send(options)` admits a message to the owning session. `MessageOptions` supports `source` provenance, `enqueue` delivery and blob attachments. One admission was observed. Delivery presentation remains unverified. |
| Proposed product behavior | One SQLite database per user, partitioned by profile and opened in-process by each extension process; revision-bound reads; review-before-send context handoffs. |
| Still requires verification | Chat presentation of a sent message and its provenance; the credential prompt; private-marketplace install and enterprise policy; dark mode and narrow widths; two concurrent extension processes writing one store. |
| Not assumed | Directly editing the native composer, adding global sidebar entries, controlling arbitrary sessions from an iframe, exact ADE sandbox equivalence, native GitLab workflow parity, or a long-lived process outside the extension. |

Extensions are documented as experimental, and the installed `canvas.d.ts` marks the canvas protocol experimental. The extension API also changed shape across SDK versions: v2 uses `tools.definitions` and `canvases.definitions`, and the package was renamed from `@github/copilot-sdk` to `@microsoft/copilot-sdk`. Keep the host adapter small, pin a minimum runtime, and keep core free of host types.

## 3. Logical architecture

```mermaid
flowchart TB
    subgraph App["GitHub Copilot app - owns the work surface"]
        Chat["Native conversation and coding sessions"]
        Canvas["SPI Watch canvas - React renderer (webview)"]
        subgraph Ext["SPI Watch extension process - per conversation (assumed), replaced on reload"]
            Adapter["Host adapter: joinSession, tools, canvas actions"]
            Server["Loopback HTTP + SSE server"]
            Domain["Snapshot service: projection, provenance, context packing"]
            Collector["Stage C only: collector + cadence + budgets + lease"]
        end
        Chat <-->|"read tools / canvas actions"| Adapter
        Canvas <-->|"authenticated loopback HTTP + SSE"| Server
        Adapter -.->|"optional reviewed send; owning session only"| Chat
        Adapter --> Domain
        Server --> Domain
    end
    Domain --> Core["@spi-code/core + contracts (bundled)"]
    Domain <-->|"transactional writes; immutable revision identity"| Store["Integration-owned SQLite in extension-data/<br/>snapshots, context records, drafts, leases"]
    Collector -.-> Store
    Collector -.-> Exec["Read-only command/API adapter"]
    Exec -.-> External["GitHub / OSDU GitLab / authorized read sources"]
```

All components run inside the extension process the host launches for a session. If the host runs several conversations' processes at once (assumed, not observed; see §5), they meet only in the on-disk store, which serializes writers. Nothing in memory is authoritative: a reload replaces the process, and the new process rebuilds from the store. The snapshot service is an extraction of selected `spi-code` host responsibilities, not a call to `startHost()`. That function requires an Electron utility process and composes unrelated setup and thread services.

### Ownership

| Component | Owns | Does not own |
|---|---|---|
| Copilot app | Conversation, coding session, model selection, native permissions, worktree UX | SPI status, domain truth, fleet pacing |
| Canvas | Navigation, expanded rows, filters, visible evidence, handoff review | Credentials, forge requests, approval authority |
| Host adapter | Tool schemas, input validation, loopback transport, per-session context, delivery receipts | A second agent runtime, global session management, durable state in memory |
| Snapshot service and store (in-process) | Projection, revision identity, durable cache, drafts and context records; in stage C, collection, rate budget and the collection lease | Model-generated conclusions, native chat history, chat message content |
| Core/contracts | Domain decisions, terminology, typed facts, projection invariants | Copilot SDK or browser APIs |
| Operator | Connecting sources, choosing context, approving sends and later separately authorized work | Implicit consent through an agent-generated action |

### Profile, source mode and operator identity

A profile names a fleet and its source accounts; it is not the foreground repository or the selected service. The active profile and **Recorded reading** or **Live observations** mode remain visible, including in packed context. Changing a service never changes the profile, account, repository or conversation.

| Entry condition | Proposed experience |
|---|---|
| No profile/reading | "Choose a saved reading" with fleet, capture time, schema and origin preview. No zero-count dashboard and no implicit source sign-in. |
| Recorded reading | Validate the versioned snapshot contract and mark the origin as recorded, not authenticated live truth. Offer "Load newer reading", not a network refresh. Import is a separate, bounded copy into integration storage, never attachment to the ADE's active database. |
| Live observations, later | Review source identities, read capabilities and the selected collection owner before connecting. A missing source leaves unrelated observations intact. |
| Operator identity unknown | Do not infer identity from display names or the desktop account. Show "Needs attention" with unassigned/unknown ownership, not a personalized "Yours" claim. |
| Several forge identities | Use explicit per-source account IDs and reviewed mappings. Never silently join identities across GitHub and GitLab by matching names. |

Imported files and saved profiles are untrusted input. Reject unknown schema versions and cross-profile IDs before use; show the rejection without replacing the last valid reading.

There is **one draft slot per conversation**, not one per profile. Switching profile with a draft asks **Keep draft and switch** or **Cancel** (default). Switching closes any comparison and suspends the same draft with its original profile and snapshot label. It still occupies the slot: the operator may review/copy it as historical old-profile context, return to that profile, or explicitly discard it before preparing another subject. New-profile evidence can never replace it. Closing a panel or cancelling a switch does not discard the draft.

The visual study starts in **Recorded reading** mode. A separate **Future live layout** design control shows the other mode without connecting anything. Entry & recovery storyboards depict recording preview, acceptance, schema refusal, suspended old-profile drafts, and absent subjects; they are illustrative frames, not an importer or profile implementation.

## 4. Code reuse and extraction

| Existing seam | Proposed treatment |
|---|---|
| `packages/core` and `packages/contracts` | Reuse as libraries, bundled into the extension. The spike validated `ViewSnapshotSchema` on a real fixture. Keep Node-only collection in the extension and renderer-safe types in the UI bundle. |
| `host/watch/project.ts` and projection helpers | Extract behind `getSnapshot` without changing the domain rules. |
| `host/threads/context/sweep.ts`, `draft.ts`, `chip.ts` | Reuse evidence lookup and packing. Add revision checks around the existing functions. |
| `host/tools/spi-reads.ts` and `spi-guide.ts` | Adapt tool definitions/handlers for the installed extension SDK. Do not copy stub registrations for unimplemented tools. |
| `host/threads/context/knowledge.ts` | Reuse as the canonical knowledge source; render skills/reference files from it or retain `spi_guide`. Do not maintain two hand-edited copies. |
| `host/sweep/service.ts`, `store/leases.ts`, snapshot stores | Reuse selected behavior with an integration-owned store and explicit process ownership. Validate dependency/runtime compatibility. |
| `window/views`, evidence components, visual primitives | Reuse incrementally. Separate navigation and native-thread dependencies rather than mounting the whole `Shell`. |
| `window/store/watch.ts` | Keep its injected `send(message)` seam; replace Electron transport with an HTTP/SSE adapter. |
| `desktop`, `host/copilot`, `threads` engine and publication UI | Do not embed in v1. Native Copilot owns those experiences. Preserve only reusable domain context and ownership classification. |

### Build and packaging

The host loads plain JavaScript only (`extension.mjs`) and injects `@microsoft/copilot-sdk/extension`. The build therefore:

- bundles the TypeScript sources and `@spi-code/*` with esbuild into one `extension.mjs`, keeping the SDK external;
- builds the React renderer into static assets served by the loopback server;
- ships `extension.json` declaring the canvas, its actions and the read tools, so they are listed without starting the process (activation timing is not relied on; see §5);
- checks a minimum runtime version in code at startup and fails with a visible error on an older one. `extension.json` accepts no extra fields, so the minimum lives in the entry module and the plugin README, not the manifest.

The spike's build (855 KiB, including Zod) is the reference.

Distribution: an Agent Plugins 1.0 plugin, containing the extension and SPI guidance as a skill, listed in a private marketplace repository (`.github/plugin/marketplace.json`) readable by the operator group. If the enterprise sets `strictKnownMarketplaces` or `strictPluginOnlyCustomization`, an administrator must allow that marketplace; a standalone `.github/extensions` copy would then be blocked. The private-marketplace install is a rollout gate (§12). MCP remains an optional later transport if clients beyond this app need the same domain service; it is not a prerequisite.

## 5. Process lifetime, storage and coexistence

### Default: in-process, durable on every change

The process model rests on these findings (see [spike-results.md](spike-results.md)). Each is labelled with its source.

- **Observed:** in two extension reloads, a new process replaced the old one for the same conversation, and the old one saw `stdin` end and exited.
- **Host documentation:** on Windows an extension stop has no grace period, so an exit-time flush cannot be relied on.
- **Off-host diagnosis of the host's executable:** the extension runtime (`process.execPath`) is `copilot.exe`, which refuses to run a script. A helper process would need a separately installed Node, and its survival across reload was not demonstrated. In-process `worker_threads` remain available if projection work ever needs to move off the request path.
- **Not established:** whether the process stays dormant until first demand. The first demand recorded was `canvas.open`, but after one reload the provider was ready about 5 s before any open. The design works whether activation is eager or on demand.
- **Assumed, not observed:** one process per conversation. The spike never ran two conversations' processes at once, and the documentation says extensions reload when the foreground session is replaced, so the host may run only the foreground conversation's process. The design is correct either way: all durable state is in the store, and a single process simply never contends.

The design therefore has no separate service:

1. When the extension process starts, it opens the single integration-owned SQLite database `<copilot-home>/extension-data/spi-watch/spi-watch.db`, validates its schema version and epoch, and loads the latest committed snapshot for the conversation's active profile. The active profile is stored per conversation (`sessionId`). A conversation with no stored choice uses the user's last-used profile, which is stored per user. Changing the profile in one conversation never changes another conversation's view.
2. The process binds an ephemeral loopback port for its own canvas instances. Ports, tokens and panel IDs are per process and are never persisted. `canvas.open` returns its URL at once and never waits on snapshot loading or validation; the page shows a loading state until the snapshot is ready.
3. Every state change that must survive commits to the store before it is acknowledged. This covers imported readings, drafts and edits, context records and send attempts. Nothing is written only at exit.
4. On `stdin` end or `SIGTERM` the process stops accepting work and closes the database, but correctness never depends on reaching that point.
5. A reload or app restart is a normal event. The new process rebuilds from the store. The old canvas endpoint is gone, so the operator reopens the canvas, and the new instance fetches a full snapshot (see Recovery). `/clear` is treated separately in §8, because it may start a new conversation identity.

There is no keep-awake, system service, scheduled task or detached helper process in any stage. Bounded, allowlisted read commands such as `gh` or `glab`, which run and exit inside one request, are a stage C credential option (§7), not a helper.

**Self-imposed time budgets.** The host's limits for session canvases are undocumented. The spike observed actions of up to 60 s completing, but that is not a guarantee, and the app documents tighter limits for its own hosted canvases (30 s open, 5 s action). SPI Watch therefore stays well inside the tighter figures:

- `canvas.open` returns in under 1 s;
- canvas actions and read tools return in under 2 s;
- `pack_context` is **synchronous in stage B** and returns in under 2 s. If the budget cannot be met, it fails with `extension_busy` or `store_busy` and changes nothing. A deferred, receipt-based variant is not part of stage B. If one is ever added, its completion must be a conditional write bound to the original slot, `draftId`, `version`, profile and snapshot key, so a late result can never overwrite or resurrect a draft.
- at most 4 **host calls** (canvas actions and read tools) are in flight per process. A fifth is refused at once with `extension_busy`, never queued past its budget. The page's own loopback requests are limited separately: change streams do not count, and at most 4 data requests and 1 import are in flight per canvas instance. The canvas shows `extension_busy` as a transient "SPI Watch is busy: try again" next to the control that failed.

**The event loop must stay responsive.** `node:sqlite` (`DatabaseSync`, the module the spike verified) is synchronous, so any wait inside it blocks every request in that process, including `canvas.open`. Therefore:

- the SQLite busy timeout is **100 ms** per attempt. Contention is retried asynchronously (timer back-off, at most 1.5 s in total), so the event loop is never blocked for longer than one attempt. After the total, the request returns `store_busy` within its budget and nothing is committed later on its behalf;
- reading, parsing and schema validation of an imported recording run in a `worker_thread`. Only the final short write transaction runs on the main thread;
- `canvas.open` touches neither the store nor the snapshot. It allocates a token and returns the URL, and the page fetches the snapshot afterwards.
- **Loading stored snapshots** at startup and on a change detected by polling also happens off the main thread. A worker reads the snapshot row, checks its stored digest, and parses it. Full `ViewSnapshotSchema` validation runs only once, at import, also in the worker. A stored snapshot whose digest no longer matches is refused as `store_incompatible`, not re-validated on the main thread. Startup loading begins after `joinSession` resolves and never delays `canvas.open`.
- The 100 ms busy timeout bounds **lock waiting only**. Synchronous main-thread work also includes short reads, commits and WAL checkpoints. The design keeps those small, with draft-sized rows, snapshot writes from the worker-prepared buffer and automatic checkpoints. Measuring `canvas.open` and action latency under a concurrent import is a stage B check, because the spike measured neither worker start-up nor mixed load.

The spike measured only contract validation of the 2.4 MB fixture (235 to 294 ms), not end-to-end loading. End-to-end budgets are a stage B measurement.

### One store, possibly several processes

There is **one SQLite database per user**. Profiles are a partition key inside it, not separate files. Every extension process that may be running, one per conversation if the host runs several, uses that database:

- **Snapshots, context records and leases** are partitioned by `profileId`. Each profile has its own latest reading and its own revision sequence within the store's epoch.
- **Draft slots** are keyed by conversation (`sessionId` from the host's canvas and tool contexts) and are not partitioned by profile. A slot records the draft's own `profileId` and snapshot key. This lets a single transaction enforce "one draft per conversation" across profile switches.
- **Writes:**
  - WAL mode, a 100 ms busy timeout with asynchronous retry (above), and `BEGIN IMMEDIATE` for every write transaction, so a read-to-write upgrade waits instead of failing.
  - Snapshot import is one transaction that allocates the revision and replaces the whole snapshot. Draft edits are small separate transactions, so an edit never waits behind an import for longer than the busy timeout.
- **Draft concurrency:** each draft row has a `draftId` and a monotonically increasing `version`. Every edit, discard or context replacement is a conditional write on the expected `draftId` and `version`. A mismatch returns `draft_changed` and writes nothing. That way a stale or reordered edit cannot overwrite newer text or touch a draft that was discarded and recreated.
- **Schema skew:** an update can leave an older and a newer process sharing the store. The schema version is stored in `PRAGMA user_version`, and every write transaction re-reads it. A process that finds a version different from the one it opened with refuses the write with `store_incompatible`, and the canvas says "SPI Watch was updated: reopen it". Migrations run only under an exclusive transaction by the newer process, are additive within a major version, and are never destructive.
- **Change detection:** while a canvas is open, the process polls every 5 s for two things: its profile's latest revision key, and its own conversation's draft slot (`draftId`, `version`, and any move record). When the revision key changes, it fetches the full snapshot. When the draft slot changes, it refreshes the draft area. There is no cross-process event bus.
- **Move records.** Adopting a draft into another conversation writes a move record (`draftId`, from-conversation, to-conversation, time) in the same transaction as the move. Discard writes no move record. So a source panel or save that finds its `draftId` missing can tell `draft_moved` (record present) from a discard (`draft_changed`, no record). Move records are kept for 30 days.
- **Not yet observed:** concurrent processes. This is a stage B acceptance check (§12).

### Collection ownership (stage C only)

The recorded baseline has no collector. When live collection is authorized:

- Use one collection owner per fleet and source profile, elected by a lease row in the shared store. It is not one per panel or per conversation.
- Keep the existing lease owner and monotonically increasing fence. Publication verifies owner, fence and expiry in the same transaction as revision allocation and full snapshot replacement.
- The owner is an ordinary extension process that renews its lease while it runs. When it is reloaded or closed, the lease expires and another process that holds an open canvas or receives a read request may take it. With no SPI Watch canvas or tool in use, nothing collects, which matches the "no unattended collection" non-goal.
- A process that loses its lease cannot publish. An expired lease is not authority to acquire credentials.
- Keep cache reuse, source cadence and rate-budget accounting from SPI. Repeated refresh requests coalesce, and failure does not trigger an unlimited retry loop.
- A forced refresh remains a separately explicit, budget-limited request. The live UI uses Read again; the recorded baseline offers Load newer reading instead.

### Coexistence with the ADE

The extension consumes recorded snapshots, not the live ADE database. It uses its own versioned data directory. Do not attach to an ADE store while its host owns it, copy credentials, or silently disable its collector.

Before simultaneous live use, choose either a deliberate export or bridge from the ADE or one explicitly selected live collection owner. Two applications polling the same sources independently share rate limits even if each has its own lease.

### Recovery

| Event | Rule | What the operator sees |
|---|---|---|
| Extension reloaded or app restarted | The new process opens the store, verifies schema and epoch, and serves the latest committed snapshot. It does not rely on the previous PID, port or token. | If the old panel stays mounted, it shows "Connection to SPI Watch lost: reopen SPI Watch". If the host removes the panel, there is nothing to show. Either way, the reopened canvas shows the saved reading with its original observation times and the draft as last **Saved**. Whether the host keeps the old page mounted is a stage B check. |
| `/clear` or a new conversation identity | See §8 for draft continuity. | The draft follows its conversation identity and is never silently attached to another conversation. |
| Two processes write at once | `BEGIN IMMEDIATE` plus the busy timeout serializes transactions. A timeout surfaces as `store_busy`, never as a partial write. | The renderer retries automatically within the 1.5 s bound. If that fails it shows **Not saved: retry**, keeps the unsaved text, and retries only when the operator asks or on the next edit. |
| A stale draft write | The conditional write on `draftId` and `version` fails with `draft_changed`. | "This draft changed elsewhere": both versions are shown and the operator picks one. Nothing is overwritten silently. |
| The schema changes under a running process | Every write re-checks `user_version` and fails with `store_incompatible`. | "SPI Watch was updated: reopen it". Unsaved text stays selectable for copying. |
| A collector loses its lease (stage C) | Publication checks owner, fence and unexpired lease in the same transaction as revision allocation; a failed check rolls back. | The last committed reading remains; no partial replacement or reset to zero. |
| A refresh fails (stage C) | Retain each last valid source observation and attach the new failed-attempt metadata. Do not refresh its observation timestamp. | "Last attempt failed; showing saved evidence" at the affected source, not a fleet-wide empty view. |
| Store has a newer schema | Refuse to open it and never reset it. An older process must not touch a store a newer version uses. | "SPI Watch was updated elsewhere: update this installation and reopen." No reset is offered. |
| Store damaged or unreadable | Refuse to open it. Offer **Start a new store** as an explicit operator choice. That choice renames the damaged file to a timestamped backup (`spi-watch.db.damaged-<time>`), never deletes it, and creates a new store with a new epoch. Before renaming, try to list drafts read-only; if that fails, say so plainly. The rename is tried once: if another process still holds the file (Windows locks), it fails with "Close SPI Watch in other conversations, then try again", and nothing changes. A process that later finds its open store renamed refuses writes with `store_incompatible`. | "SPI Watch cannot read its saved data." Shows either the list of drafts that will be left in the backup, with Copy for each, or "Drafts could not be read; they remain in the backup file." No empty dashboard and no automatic reset. |
| The epoch changes | Happens only through **Start a new store**. Revision numbers from the old epoch are not comparable. | No old-epoch key is ever matched against new data. |

Change notifications to the canvas use SSE framing over authenticated `fetch` streaming. The spike observed that such a stream connects; it did not observe delivery of committed-key notifications or reconnect behavior, which are stage B checks. Notifications are notification-only. Subscribe first, fetch the full snapshot on connection, and fetch again when a newer committed key is announced. Duplicate keys are harmless. Progress carries a read-job ID and is disposable. A key announced during a fetch causes another fetch until the displayed key catches up. Never install an older same-epoch response over a newer one. After a reload the old loopback endpoint is gone. In the spike, a canvas *action* sent to the old panel after a reload returned "no open canvas" until the canvas was opened again, which issued a new URL and token. What the old page itself displayed was not observed. Whether the host reopens a visible panel automatically is unverified. When the stream drops, the renderer retries the endpoint twice over about 3 s. Only if both attempts fail does it show the neutral "Connection to SPI Watch lost: reopen SPI Watch". Two failed attempts do not prove a restart, so the message does not claim one.

If the host keeps the old page mounted (a stage B check), the panel keeps the last rendered reading, visibly marked "disconnected". The draft's question and evidence stay selectable, so Copy still works from what is on screen, but nothing is saved. The operator reopens the canvas from the conversation that owns the draft, through the canvas list or by asking the agent. This needs no persistent event log.

## 6. Data contracts and consistency

These are proposed adapter contracts; they are not current exported SPI APIs.

```ts
type SnapshotKey = {
  profileId: string;       // Opaque local identity, never a token.
  fleetId: string;
  epoch: string;           // Changes if the integration store is recreated.
  revision: number;        // Monotonic within that epoch.
};

type SnapshotEnvelope = {
  protocolVersion: 1;
  key: SnapshotKey;
  mode: "recorded" | "live";
  sweptAt: string;
  receivedAt: string;      // Transport arrival, not a freshness claim.
  recording?: {            // Recorded mode only.
    origin: string;        // Claimed origin, shown as unverified.
    digest: string;        // SHA-256 of the imported bytes.
    importedAt: string;
    importedBy: string;    // Conversation (sessionId) that imported it.
    placement: "declared" | "operator-assigned";
  };
  view: ViewSnapshot;     // Validated at import (worker); later loads verify the stored digest.
};

type ContextRecord = {
  id: string;
  snapshot: SnapshotKey;
  recordingDigest?: string; // Which recording the evidence came from.
  subjectId: string;
  scope: { kind: "program" | "service" | "template" | "environment"; id?: string };
  capturedAt: string;
  payload: string;        // Packed, bounded, redacted evidence.
  evidencePaths: string[];
  truncation: { omitted: number; followupTool?: string };
};
```

**Importing a recording** is an explicit operator action in the canvas:

- The recording is at most 16 MiB, uploaded to a dedicated authenticated route with that body limit; other routes keep the 64 KiB limit.
- **Format.** The preferred file is a versioned recording wrapper: `{format: "spi-watch-recording", formatVersion, origin, fleetId, profileId?, view}`. Its `formatVersion`, fleet and profile are checked against the target profile before acceptance. A raw `ViewSnapshot` file is also accepted, with fewer guarantees. Its origin is recorded as `file:<name>`, and its placement is shown as **assigned by operator** in the preview and in provenance (`recording.placement: "operator-assigned"` instead of `"declared"`). The operator chooses the target profile. Because a raw snapshot declares no fleet or profile, it is refused as cross-profile only when its service set shares no service with the target profile's fleet; otherwise the preview warns that the placement cannot be verified. Either way, `view` is validated against `ViewSnapshotSchema` in a worker thread before any write.
- **Preview binds to a key.** The preview shows origin, fleet, profile, schema and `sweptAt`, and records the profile's current snapshot key at preview time. Accepting commits in one transaction that **re-checks** that key. If another conversation committed a reading in between, the transaction writes nothing and the preview is shown again against the new current reading, including the older-reading warning if it now applies. A confirmation therefore always refers to the reading it will replace.
- **Older or identical readings.** A recording whose `sweptAt` is older than the current one needs explicit confirmation ("This reading is older than the one loaded (swept …). Load it anyway?"). A recording with the same digest is refused as "This reading is already loaded". Neither ever regresses silently.
- **Notice to other conversations.** Committing replaces the profile's reading for every conversation using it. Other open canvases notice through change detection and show "Another reading was loaded (swept …)". The wording is neutral because a newer revision is not necessarily newer evidence. Existing drafts keep their captured keys.

The fixture selector in the mock-up uses a distinct fixture identity for each scenario. Changing illustrative data must not reuse an identical snapshot key. These extra envelopes wrap existing contracts; they are not a second SPI domain model.

### Evidence and count semantics

Each claim declares the evidence paths required to support it. Optional deeper material, such as a failure log that was never requested, is disclosed but does not automatically make every source or every other claim incomplete.

| Axis | Meaning | Example |
|---|---|---|
| Observation completeness | Complete, partial, unavailable, or not requested for the claim's required paths | The search MR list is unavailable; the environment hold can still be known. |
| Freshness | Age of the retained observation under that source's policy; unknown if there is no observation | Receiving an old reading today does not make it current. |
| Latest attempt | Success, failure or not attempted, independently of retained data | Last valid list retained after a timeout. |
| Connectivity | Connected, reconnecting or disconnected | Disconnection does not erase partial-read markers. |
| Action state | The core's operational classification, not a transport status | Maintenance, halted sync, waiting review, idle environment. |

A count is either **exact**, **a lower bound**, or **unknown**, with an explicit unit, scope and supporting paths. Display `0` only for an exact, supported zero; `1+` for a proven lower bound; `?` for no defensible count. Only disjoint items with the same unit/stage may be aggregated. An incomplete aggregate never becomes exact by adding more known items. In the partial sample, the fleet-wide action totals are **2+ blocked decisions / 3+ fork dispatches**. The two displayed blocked rows are exactly two *observed* decisions, not proof that the total is two.

"No action needed" requires zero actionable decisions **and** sufficient, current required evidence with no failed relevant latest attempt. It is not inferred from an empty list. A saved historical result can say "No action was identified in this reading", never offer current reassurance. The page-level gap count covers its dependent sources; the footer covers the whole fleet. An unrequested log is an omission, not another failed source.

### Read operations

| Operation | Behavior |
|---|---|
| `get_snapshot(profile)` | Return the latest committed envelope, or an explicit first-read state. No network refresh implied. |
| `inspect(subjectId, expectedKey)` | Read the exact current revision. On mismatch return `snapshot_changed`; never silently answer from another revision. |
| `get_evidence(path, expectedKey)` | Return existing provenance/read envelopes, including missing and failed records. |
| `pack_context(subjectId, expectedKey)` | Synchronous in stage B (§5). Check the key and capture bounded evidence in one consistent store read and transaction, and persist the immutable record before returning it. It fails with `draft_occupied` if another subject's draft holds the slot, and with `snapshot_changed` if the key moved. Either way, the outcome is returned to the caller and shown next to the control that started it. |
| `request_refresh(profile)` | Live mode only: enqueue/coalesce an authorized read job and return its existing/new receipt, not a completed snapshot. Recorded mode returns `unsupported_mode` and offers loading a newer recording. |
| `subscribe(profile)` | SSE-framed notifications over authenticated `fetch` streaming, for read-job progress and committed keys. Each connection fetches the full snapshot; notifications never patch domain truth in place. |

The existing store retains the latest snapshot. Do not promise arbitrary historical replay. Prepared context records persist the selected evidence themselves; an old inspection request fails explicitly if its full revision is no longer available.

A context draft does not change while the operator types. If the profile's committed reading changes, show "Another reading is available (swept …)" and offer Review context. A higher revision is not necessarily a later observation, so the notice gives the observation time and does not call the reading newer. Do not rewrite the text or evidence automatically.

Refreshing context means preparing a candidate, showing old/new snapshot identities, observation times, changed facts and changed omissions, then asking the operator to **Use newer context**. Cancel leaves the original intact; accepting replaces only the evidence, never the edited question. If the subject disappears, retain the original draft and show "Subject absent from the newer reading" instead of substituting a similar item.

The comparison is bound to the candidate's key, like import. **Use newer context** writes in one transaction that re-checks the profile's current key and the draft's `version`. If a third reading was committed during review, the transaction writes nothing, and the comparison is rebuilt against the current reading. If the subject is absent from it, the result is the "Subject absent" refusal. Each side of the comparison shows both revision and observation time; when the candidate's observation time is earlier, it is labelled **older observation**.

### Agent tools

Reuse `spi_brief`, `spi_line`, `spi_stack`, `spi_radar`, `spi_template`, `spi_security`, `spi_release_notes`, `spi_inspect`, `spi_evidence`, and `spi_guide`.

The adapter adds a revision envelope and optional expected-key checking around the existing handler. A separate `spi_refresh` requests reads only; it is not an alias for an environment refresh workflow. Use a description that makes that distinction explicit.

If existing tool names collide, namespace the whole integration consistently during packaging; do not register both old and new names for the same operation.

Every tool result retains its timestamp, source state, omissions and evidence references. Errors are typed and visible:

- source errors: `source_auth_required`, `source_forbidden`;
- snapshot and profile errors: `snapshot_changed`, `profile_mismatch`, `subject_absent`;
- draft errors: `draft_occupied`, `draft_changed`, `draft_moved`;
- store errors: `store_busy`, `store_incompatible` (unreadable, newer or changed schema);
- other: `unsupported_mode`, `output_withheld`, `extension_busy`.

v0.4's `protocol_mismatch` and `provider_unavailable` are removed, because they described a separate service that no longer exists. Renderer assets are loaded into memory when the process starts and served from there, so a page always comes from the same process, and version, as the API it calls. An update takes effect only in a new process, whose new URL serves new assets. Skew is therefore possible only through the shared store, which `store_incompatible` covers. An unread source is domain data, not a successful empty list.

## 7. Browser transport and authorization

- Serve assets and data on loopback only. No public listener, remote scripts, analytics or CDN fonts.
- Use a cryptographically random, session-scoped capability to bootstrap the renderer; put bootstrap secrets in a URL fragment, remove it from visible history immediately, and exchange it for in-memory authorization. Do not log it or store it in localStorage.
- Authenticate every data and action route. Use same-origin paths, restrictive Host/Origin checks, no permissive CORS, and explicit handling for SSE authentication (for example authenticated fetch streaming).
- Deny unexpected origins, content types, oversized bodies, unknown fields, traversal, replayed mutating request IDs and cross-profile IDs.
- Set CSP to local assets and connections only: `default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'`. Inline **styles** are allowed because the host appears to inject its theme variables as an inline style. This is an observed light-mode result, not a documented host contract. The spike saw 0 of 12 variables without the allowance and 12 of 12 with it (the retest also sampled the body element), and the app's own Azure DevOps canvases use the same allowance. Inline or remote **scripts** stay forbidden. Render tool output, issue text and logs as untrusted text, never raw HTML.
- The UI receives no forge tokens, CLI config paths, raw process environment or unrestricted filesystem endpoint.
- Supply `Exec` with a read-only operation allowlist. Do not expose a generic `gh`, `glab`, shell, SQL or HTTP proxy through the extension.
- Authenticate sources explicitly. Never infer that the desktop app's sign-in authorizes the extension's GitHub, GitLab, Azure or cluster access. Stage C chooses one of two credential paths, each needing its own gate:
  - user-approved `requestedEnvironmentVariables`: the host prompts with the extension's name and the exact variable names, and a denial stops the extension loading;
  - the operator's existing `gh`/`glab` sign-in, which the spike showed is reachable from the extension process. Use it only through the allowlisted `Exec` adapter, and state it as an operator decision because any same-user extension can reach it.

### Session event privacy boundary

The host delivers session events to the extension, including `user.message` and `assistant.message` (observed in the spike). SPI Watch has no need for conversation content. The rules are:

- Subscribe only to event types the design names. In v1 that is none, apart from canvas lifecycle if needed. Never register a catch-all listener in production.
- Never persist, log, forward or include chat content in context records, telemetry or tool results.
- The spike's catch-all listener recorded event names and field names only. It is a probe, not a pattern to carry forward.
- This boundary is **code discipline**, not a host guarantee: the host may still deliver message events to the process. Stage B review verifies it (§12, check 15).

**Important boundary:** these measures protect the local endpoint from ordinary cross-origin access. They do not prove that an agent with broad same-user shell/file access cannot reach the extension, its store or its credentials. A read-only SPI integration does not make the entire Copilot session read-only.

The ADE's stronger "agent has no credentials; only the operator publishes" guarantee is not assumed to survive this migration. If that guarantee is mandatory, keep privileged operations in the ADE or a separately secured service until the host execution boundary is demonstrated.

### Threat model and release gate

| Threat or assumption | V1 treatment | Release gate |
|---|---|---|
| An agent can use tools or shell with the native session's granted access | Assume it can. “Read-only SPI tools” is not a session-wide permission boundary. | Do not put credentials or write capabilities in the extension. Keep privileged operations in the ADE unless a separately reviewed host boundary proves the required isolation. |
| Same-user process or filesystem access reaches the extension's store and loopback endpoint | Do not claim loopback authentication or process separation prevents this. | No live credential-bearing collection until the credential location, process access, and failure behavior are reviewed against the actual host permissions. |
| Repository, issue, log, or tool output contains hostile instructions | Treat all source content as untrusted data; render it as text and keep it visibly attributable. | Verify that context packing labels provenance and omissions; do not present source text as trusted instructions. |
| A canvas or provider reload loses transient state | Treat reload and provider restart as normal lifecycle events (observed: each reload is a new process). Persist before acknowledging. | Reopen the same recorded snapshot by durable identity and show an explicit unavailable/error state rather than a success-shaped empty view. |
| The extension can observe conversation content | Subscribe only to named event types; never store or forward message content. | Code review confirms there is no catch-all event listener and no message fields in storage, logs or tool output. |
| Any same-user extension can reach the operator's `gh`/`glab` sign-in | Do not use ambient CLI sign-in in v1. | Stage C records an explicit operator decision between the prompted environment-variable path and allowlisted CLI use. |
| Extension API is experimental and changes between runtime versions | Pin a minimum runtime and keep host types out of core. | Re-run the spike's probes on each runtime upgrade before rollout. |

Until these gates pass, the usable baseline is recorded readings with no source credentials, live forge calls, operational actions, or claim of ADE-equivalent isolation. The host-fit spike validated host fit only; it is not a security sign-off.

## 8. Ask about this

```mermaid
sequenceDiagram
    participant U as Operator
    participant C as Canvas
    participant A as Extension adapter
    participant S as SPI service
    participant P as Native Copilot session
    U->>C: Ask about this
    C->>A: Prepare subject + expected snapshot
    A->>S: pack_context
    S-->>C: Immutable context record
    C-->>U: Review scope, evidence age, omissions and editable question
    U->>C: Copy request
    C-->>U: Exact visible question + labelled context
    U->>P: Choose destination and paste
    Note over U,P: Copy success is not delivery or permission to act
    opt Later capability-validated native delivery
        U->>C: Send to this conversation
        C->>A: Explicit send with one-time request ID
        A->>P: session.send, enqueue, application provenance
        P-->>A: Admitted message ID
        A-->>C: Queued receipt, not completed answer
    end
```

Rules:

- The canvas has no permanent composer and never sends merely because a row was opened.
- Prepare may be agent-callable and may write a local context record, but performs no external operation. Copy is an explicit user action. Optional Send is a human-facing control, not a registered canvas action; that UI distinction alone is not a security proof of human origin.
- Explicit Send uses the extension's owning conversation only. It does not target whichever chat happens to be foreground.
- Preserve provenance: application-generated evidence is marked as application context (`source: "system"` where supported), not disguised as direct human authority. Show the complete question/context in the review UI; do not hide consequential instructions behind `displayPrompt`.
- Do not set or escalate the session's mode. Use enqueue; do not interrupt a turn.
- A delivery timeout is unknown, not failed. Do not resend automatically. Persist receipt/attempt identity and ask the operator to inspect the chat if admission cannot be reconciled.
- Copy request is the baseline. Clipboard failure leaves the exact selectable text and an explicit error; it never reports delivery. Copying can flatten native provenance, so preserve visible evidence delimiters and disclose that it does not create an SDK provenance guarantee. Native composer insertion is not assumed.
- One active draft per conversation keeps question, scope and captured evidence together. Closing/Escape keeps the draft; Discard is a separate action. While any draft is open, a request to prepare a different subject is refused (`draft_occupied`) until the draft is explicitly discarded. Production drafts belong to the owning conversation, not a panel instance.
- **Durability.** The draft is stored in the conversation's draft slot (keyed by `sessionId`) and saved:
  - 500 ms after typing pauses, and immediately on blur, close, Copy and Send;
  - with each save a conditional write on `draftId` and `version` (§5).

  The editor shows **Saving…**, **Saved** or **Not saved: retry**. Unsaved text is kept in the renderer until a save is confirmed, and stays selectable while the page stays mounted. **Only text shown as Saved is guaranteed to survive** a hard kill, reload or panel removal. Text typed since the last Saved state can be lost, and the indicator always shows whether any is pending. Copy and Send use the text exactly as shown on screen, whether or not it is saved; if it is unsaved, they first trigger a save and say so. Closing the canvas while **Not saved** cannot be intercepted by the page, so the indicator is the safeguard. The draft survives a reload and an app restart; this is a stage B acceptance check, because the spike held drafts in memory.
- **`/clear` and new conversation identities.** Whether `/clear` or an app restart keeps the conversation's `sessionId` is unverified; it is a stage B check. The rule does not depend on the answer:
  - a draft is shown only in the conversation whose `sessionId` owns it;
  - each slot records `lastActiveAt`, updated when its conversation opens the canvas or saves. The host gives no liveness signal, so the store cannot tell a closed conversation from one open elsewhere;
  - when a canvas opens in a conversation whose slot is empty, the draft area offers **Drafts from other conversations** if any exist. They are listed by subject, profile, snapshot and "last active", and never labelled abandoned;
  - from that list the operator can copy a draft, discard it, or **Use in this conversation**. Adoption is one transaction that checks the source `draftId` and `version` and that the destination slot is empty. The same transaction writes a move record (§5). The source conversation learns of the move from its next draft-slot poll or save and shows "This draft was moved to another conversation" (`draft_moved`), not a conflict. Any unsaved text in the source editor stays visible and selectable for Copy beneath that notice until the operator dismisses it;
  - **Clear old drafts** offers drafts not active for at least 7 days. Its confirmation states the count and warns that a draft open in another conversation would also be removed;
  - nothing is attached automatically.
- Spike evidence, in the host:
  - An agent-prepared draft and an operator edit were both read back.
  - A draft for another subject was refused while the edited one was kept. The spike refused only when the draft was edited; the production rule (any open draft blocks a new subject until it is discarded) is stricter, per the visual design.
  - The operator-inspected paste of the copied request (taken before the edit) carried the subject, snapshot key and the six evidence rows.
  - The canvas context's `sessionId` equalled the joined session's ID, so "owning conversation" is well defined.
- Evidence as a native attachment (`attachments: [{type: "blob"}]`) is a candidate for the later Send stage. How the chat presents it is unverified.
- The design prototype previews and copies this request only. Its retained draft is page-memory-only, labelled as such. It never calls `session.send`.

## 9. From diagnosis to code work

Preserve "Lands in" as a domain decision, not a second worktree manager.

| Choice | Handoff |
|---|---|
| Asking | Stay in the current conversation; disclose that this is a task intent, not a restriction on all native tools. |
| Fork / main | Name the configured fork repository, requested base, subject and context record. |
| Fork / fork_integration | Same, with an explicit integration base; never silently use the current branch. |
| Template / main | Route workflow-template changes to the template, not one fork. |
| Environment / main | Route stack configuration work to the stack repository. |
| Upstream | Preserve the GitLab host/project and target branch. Native session support and account/workspace handling need a dedicated spike. |

V1 prepares the request and lets the operator use native chat/session controls. A later agent-mediated handoff can use supported app tools after repository configuration and user authorization; the iframe does not obtain a private session-management bridge.

Ownership tags remain advisory, as in the ADE. Unknown classification stays unknown. No diff is automatically moved between worktrees. Do not inherit the ADE's default "open a draft request" as permission to publish: publication requires the user's actual request in the native workflow.

Store native session URLs only after an authoritative successful handoff. If status cannot be read, show "Status unavailable", not "Done". A "Work" tab lists references, not a competing transcript or invented session lifecycle.

## 10. State, durability and recovery

| State | Visible behavior | Allowed work |
|---|---|---|
| First read | No snapshot, no green tiles or zeros; source progress | Navigate help/setup, wait, cancel an owned read if supported |
| Available | Committed snapshot and source ages | Inspect, ask, request a read in live mode or load a newer recording |
| Refreshing | Last committed snapshot stays visible; progress is separate | Inspect/ask the old revision explicitly |
| Partial | Proven rows remain; gaps and lower bounds are named | Ask with the missing evidence disclosed |
| Stale | Show observation age, not transport age | Ask about historical state; request a read |
| Disconnected | Cached snapshot remains visibly offline; no fabricated new progress | Copy a handoff; sends unavailable until reconnect |
| Authorization required | Name the affected source, leave unrelated sources intact | User reconnects through the supported source flow |
| Snapshot changed | Keep the reviewed draft; offer context refresh | No silent substitution |
| Extension restarted | New process rehydrates from the store by profile and session identity | Reopen the canvas, resubscribe and fetch a full snapshot unconditionally; drafts intact |
| Invalid/incompatible store | Visible refusal with recovery instructions | No automatic destructive migration |

Persist, committed before acknowledgement, in the integration store under `<copilot-home>/extension-data/spi-watch/`: snapshots and cache, collection leases (stage C), profile IDs, context records and editable drafts keyed by conversation, optional send-attempt receipts, and explicit per-user seen baselines. Do not persist capability tokens, ports, panel IDs, chat content, or arbitrary historical snapshots as a side effect of this list. Drafts are removed only by Discard or by the explicit **Clear old drafts** action (§8), because the host gives no session-deleted or liveness signal that the spike observed. Conversation preferences (`activeProfileId`, `lastActiveAt`) are stored in a conversation row that is independent of whether a draft exists, so Discard and **Clear old drafts** never remove them. The per-user last-used profile, the fallback for a conversation with no choice, is stored per user. Move records are kept for 30 days (§5).

Context payloads use the existing bounded/redacted packer, with applied limits and omitted paths disclosed. Raw logs are not automatically copied into a draft. Redaction is not a guarantee against same-user access. The profile keeps its latest reading, not an unlimited archive; the owning conversation keeps its drafts and context until the operator discards or adopts them, or uses **Clear old drafts**. The host gives no session-deleted signal that the spike observed, so nothing expires on its own. Closing a panel does neither. Clearing a profile cache is an explicit action and does not secretly erase an already-captured session draft. The review surface warns before copying potentially sensitive source material to the system clipboard or a conversation.

Session state: selected place/tab, filter, expanded subject IDs and displayed snapshot key. Evidence entry captures the entire return location (service, tab, stage/grouping, expanded rows and focus target), not only the page name. Scope and All/Gaps filtering are separate controls. Reconcile IDs after a snapshot; do not close rows unnecessarily.

Ephemeral: panel instance IDs, ports, scroll position and in-flight progress. A panel ID never owns durable program data.

The host adapter does not treat an agent read as an operator acknowledging Today. Preserve the existing "earlier day" new-item semantics; acknowledgement is tied to a visible human surface or explicit action.

## 11. Visual contract summary

- Native chat on one side; the SPI canvas on the other. No second conversation rail.
- Compact navigation inside the canvas: Today, Service, Environment, Upstream, Evidence.
- Today retains Yours and Forks; details expand inline. Evidence is a page, not another nested right panel.
- A small persistent footer carries observation time, source status and Load newer reading (recorded baseline) or Read again (future live mode). This deliberately replaces the ADE sidebar footer, which does not exist inside the canvas.
- Narrow layouts are container-based, not desktop-window based. The design works at 520 px and remains usable at 360 px. The spike observed panel widths of 791 to 924 CSS px at 1.5x scale; the narrowest width the host allows is unmeasured.
- Typography, surfaces and focus use the host's injected CSS variables (observed: `--font-sans`, `--text-color-default`, `--background-color-default`, `--border-color-default`, `--outline-color-focus-default` and others) with system fallbacks. These variables are not a documented contract.
- Status is text plus shape/color. Green requires a complete good read; unread never becomes zero.
- The prototype's Architecture and Host fit views are design-review aids, not proposed production navigation.

See the companion visual design for exact screens, transitions, breakpoints and acceptance criteria.

## 12. Design acceptance and later implementation gates

### What a design review can assess now

The design is ready for an implementation decision when every primary journey has an entry state, supported claim, explicit action, failure/recovery state and exit destination; ownership and permission boundaries are unambiguous; and the mock-up and specification agree. The council should score these properties separately from evidence that software has been built or deployed.

| Design acceptance question | Artifact evidence |
|---|---|
| Can the operator distinguish missing, stale and disconnected evidence? | Independent axes in §6; partial/offline compound scenario and source-level Evidence view. |
| Can the operator review exactly what leaves the canvas? | Copy-first sequence; fixed captured context, visible omissions and explicit context replacement. |
| Can the operator return without losing work? | Evidence return contract, retained draft, stable question and focus rules. |
| Does the design remain useful without speculative host capabilities? | Recorded-reading and copy-request baseline; native Send and live collection are separable enhancements. |
| Is recovery deterministic on paper? | Commit-before-acknowledge rule, reload as a normal event, store transaction and lease rules, subscribe/fetch race rule, epoch handling and typed refusal states. |
| Are host assumptions grounded? | The host-fit spike results in [spike-results.md](spike-results.md), with each design dependency marked observed, measured or open. |
| Are unresolved assumptions contained rather than disguised? | No claim of same-user isolation, no operational authority, explicit future implementation gates. |

### Delivery sequence -- stage A complete; later stages not authorized by this design revision

| Stage | Deliverable | Exit condition |
|---|---|---|
| A: host-fit spike | **Done, 3-4 December 2026.** Real canvas, recorded snapshot, read tools, agent actions and the copy-request flow | Met: versions recorded, same snapshot key across tool and canvas-state reads (the rendered header comparison moves to B), no hidden send, capability gaps listed in [spike-results.md](spike-results.md). Reload produced a new process, but durable recovery was not built (moved to B). |
| B: read-only slice | Today, one service, Environment, Evidence. In-process snapshot service, integration store, durable drafts. Plugin packaging | Fixture parity; strict provenance; the rendered canvas header matches the tool's snapshot key; an edited draft survives extension reload and app restart, stays with its conversation, and keeps its original evidence when a newer reading arrives; `/clear` and restart `sessionId` continuity recorded, with **Drafts from other conversations** shown when the identity changes; whether the old panel stays mounted after a reload recorded; **off-host**, two processes writing one store under load lose no committed write, and racing writers on the same draft (agent and UI, two panels, adopt-while-editing) get `draft_changed` or `draft_moved`, never a silent overwrite; **in the host**, whether two conversations' processes run at once recorded (not required); import key re-check under a concurrent commit; an older-schema process refuses writes after an update; recording import (validation, older-reading confirmation, same-digest refusal, operator-assigned placement); **off-host when the host runs one process at a time**: cross-conversation "Another reading was loaded" notice, move records and `draft_moved` in the source conversation, and context-comparison and import key re-checks under a concurrent commit; damaged-store backup-rename and newer-store refusal; committed-key notification delivery and stream reconnect; budgets in §5 met, including `canvas.open` and action latency during a concurrent import; dark mode, 360 px and keyboard usability; no catch-all event listener |
| Rollout gate (before B reaches the operator group) | Install from the private marketplace on a managed machine | The plugin installs from **Customize**, opens and passes the B checks. Enterprise marketplace policy is confirmed or an exception is obtained (spike P20). |
| C: live Watch | Authorized collection, single lease-elected owner among extension processes, budgets, source failures | Credential path decided and probed (spike P14 or allowlisted CLI); two sessions produce one collector; reload and lease loss do not corrupt state; no collection without an open canvas or tool use |
| D: workflow context | Upstream, remaining places, guides, native-linked context handoff (stage B already makes captured evidence immutable), native session links | Correct scope/branch/host, no duplicated conversation engine |
| E: optional operations | Separately approved design for domain writes | Human approval boundary, stale-binding refusal and crash reconciliation proven before enabling effects |

Do not estimate the port by React component count alone. The unknowns are host interaction and authority boundaries, not rendering a table.

Native Send has its own gate before it is offered in any stage: verify which conversation receives a send, how `source: "system"` and a blob attachment are presented, and what an uncertain admission looks like (spike P11). Every host check continues to record setup, expected result, observed result, and whether it is a host capability, a design decision, or still unverified. Re-run the spike probes on each Copilot runtime upgrade before rollout.

### Focused acceptance checks

1. Same input facts produce the same SPI model and snapshot in ADE and adapter.
2. A missing source never creates zero, green, or "No action needed".
3. Refresh does not erase the old snapshot; commit swaps the full validated revision atomically.
4. A context draft keeps its original evidence and edited question through a newer reading, an extension reload and an app restart.
5. Tool/UI reads of different revisions are explicit; unavailable history is an error.
6. Off-host, two processes write one store concurrently with no lost or reordered edits, and racing writers on one draft get `draft_changed` or `draft_moved`. In the host, whether two conversations' processes run at once is recorded, not required. In stage C, concurrent processes create one collector, and lease loss fences publication.
7. Malformed or unauthorized loopback calls fail before data access or effects.
8. A failed/missing credential affects the named source, not unrelated source results.
9. A send receipt means admitted; uncertain delivery is not blindly repeated.
10. Reloading the panel or replacing the extension process preserves store-owned data; nothing durable lives only in memory.
11. No domain write tool is registered in the read-only package.
12. No claim is made that the native session is credential-free or sandbox-equivalent.
13. The live-collection gate remains closed until the actual same-user credential/process boundary has a reviewed disposition.
14. A host-fit result is not described as end-to-end security approval or production readiness.
15. The extension registers no catch-all session event listener and never stores or forwards chat message content.
16. The extension starts no helper or detached process.

## 13. Decision register for discussion

| Decision | Recommendation | Tradeoff |
|---|---|---|
| Replace the ADE or complement it? | Complement until host-fit and authority questions are resolved | Some adapter overlap, but no premature rewrite |
| Background while app is closed? | No in v1 | Simpler lifecycle; no always-on watch |
| Native tools or MCP? | Native extension tools first, behind an internal snapshot-service boundary | Least packaging now; MCP remains possible later |
| Which extension tier and distribution? | **Decided:** a session extension (`joinSession`/`createCanvas`) delivered as a plugin from a private org marketplace, for a small operator group. It is not bundled with the app. | No host-managed sign-in, no sidebar attention marker and no app-tier APIs. Stage C credentials come through user-approved `requestedEnvironmentVariables` or allowlisted CLI use (§7). See [host-fit research](host-fit-research.md#g1-extension-tier-decided-session-extension-distributed-as-a-plugin). |
| Read-only or operations first? | Read-only first | Slower operational consolidation; much smaller authority risk |
| Must native message delivery work on day one? | No: Copy request is the supported baseline; preserve the reviewed flow for a later Send enhancement | One manual paste, but no dependency on unverified messaging or provenance behavior |
| Separate service process or in-process? | **Decided by spike evidence:** in-process, with the store on disk and committed on every change. No helper or detached process | Each conversation's process does its own projection work, and cross-process change detection polls the store, but there is no process management and no dependency on a system Node |
| Shared collector or one per conversation? | One lease-elected owner per fleet/profile among extension processes (stage C); recorded mode has no collector | Collection pauses when no SPI Watch surface is in use, but polling is never multiplied and stores never contradict each other |
| Use the operator's existing `gh`/`glab` sign-in? | Not in v1. A stage C decision between it and prompted environment variables | Reachable (spike P13) and convenient, but available to any same-user extension and outside host consent |
| Rich canvas or thin dashboard? | Preserve Today, provenance and inline details | More UI reuse work, but retains the product's value |
| How important is exact ADE isolation? | Until decided and demonstrated, retain ADE for privileged work and assume native agents can use their granted session tools | May keep operational work in the ADE permanently |

## 14. Source map

Paths below are relative to the separate `spi-code` ADE repository, not this
repository. Line references describe the 3 December 2026 design inspection and
may move as the reference implementation evolves.

- `packages\core\src\model\index.ts:66`: `buildModel(facts, now, opts, context)`.
- `packages\host\src\watch\project.ts:61`: `projectWatch(input): ViewSnapshot`.
- `packages\host\src\tools\spi-reads.ts:437`: `spiReadTools(latest, journal, check)`.
- `packages\host\src\threads\context\sweep.ts:104`: `readState(envelopes)`.
- `packages\host\src\threads\context\draft.ts:60`: `snapshotChips(chips)`.
- `packages\host\src\threads\context\knowledge.ts:31,105`: standing rules and guides.
- `packages\host\src\threads\context\instructions.ts:38`: scope and landing guidance.
- `packages\host\src\sweep\service.ts:111`: sweep ownership, pacing and persistence.
- `packages\host\src\store\leases.ts`: existing fenced lease implementation.
- `packages\host\src\process\routes.ts`: latest snapshot/inspection and current single-window subscription assumptions.
- `apps\window\src\store\watch.ts:132`: injected `send` seam.
- `apps\window\src\app\useHostConnection.ts:56`: Electron bridge dependency.
- `packages\host\src\host.ts:73`: Electron utility-process requirement.
- `packages\host\src\watch\actions.ts:35`: current operational action disablement.
- `design\spi-code-today.md`, `spi-code-service-views.md`, `spi-code-environment.md`, `spi-code-upstream.md`, `spi-code-threads.md`: authoritative interaction rules.

Host references:

- [Spike results](spike-results.md): the observed host behavior this revision depends on.

- [About extensions](https://docs.github.com/en/copilot/concepts/customizations/extensions): the extension model, its scopes, its experimental status, and the rule that extensions run with the user's privileges.
- [Host-fit research](host-fit-research.md): the extension tier decision, gaps G1 to G10, and sample repositories.
- [Canvas extensions](https://docs.github.com/en/copilot/how-tos/github-copilot-app/working-with-canvas-extensions)
- [App customization](https://docs.github.com/en/copilot/how-tos/github-copilot-app/customize-github-copilot-app)
- Installed SDK `canvas.d.ts`: canvas declarations, callbacks and experimental status.
- Installed SDK `session.d.ts:162-163`, `types.d.ts:2725`: send admission, options and provenance.
- Installed extension authoring documentation: loopback renderer model, extension lifecycle, discovery and permission rules.
