# SPI Watch: product description

| Field | Value |
|---|---|
| Status | Stale for the canvas. It describes the earlier five-view design (Today, Evidence, Service, Environment, Upstream) with drafts and a review panel. The current canvas spec is [visual design](visual-design.md). The goals, promises and out-of-scope list still hold. No product code yet |
| Last verified | 7 December 2026 |
| Process-governing | No |
| Read when | You need why SPI Watch exists or its promises. Never for screens |
| Index | [docs/README.md](README.md). Terms: [glossary](glossary.md) |

## What it is

**SPI Watch** is an experiment that brings the operational views and evidence model from **SPI Code** (our standalone Agentic Development Environment, or **ADE**) into the **GitHub Copilot desktop app** as a side-by-side canvas extension.

The idea is simple: **SPI Watch owns the program's facts; Copilot owns the conversation.**

Instead of running a separate desktop app with its own chat threads, SPI Watch puts a quiet operational panel right next to your normal Copilot chat, and exposes the same fleet data to Copilot through native tools. You inspect what's blocked, verify the evidence, and hand a scoped question directly to Copilot without leaving the app.

SPI Watch stands completely on its own. It reuses domain logic from `spi-code` by copying and owning it here, never by linking to or requiring a local `spi-code` install.

## Why build this

When something breaks across the SPI fleet (a halted sync PR, a red integration run, an upstream GitLab MR blocking a fork, or a shared environment stuck in maintenance), the hard part isn't asking Copilot a question. It's gathering the right facts, checking whether a source was actually read, and giving Copilot accurate, bounded context without pasting five tabs into chat.

SPI Code proved that a structured fleet model with strict evidence rules makes triage much calmer. SPI Watch tests two questions on top of that:

1. **Does the SPI model work when Copilot owns the conversation?** Can an operator triage the fleet in a canvas panel and hand grounded questions straight into native Copilot chat?
2. **How far can a Copilot canvas extension be pushed?** What does the Copilot desktop host handle well, where does it get in the way, and what are its real limits for an operational tool?

## What it looks like to use

SPI Watch lives in a panel beside your Copilot conversation:

```text
GitHub Copilot app
┌────────────────┬───────────────────────────┬──────────────────────────────────┐
│ App navigation │ Native Copilot chat       │ SPI Watch canvas                 │
│                │                           │ Today · Service · Env · Upstream │
│                │ Your question + evidence  │                                  │
│                │ Copilot tool calls        │ Fleet status & expandable rows   │
│                │ Answer                    │ Evidence & Ask about this        │
│                │                           │                                  │
│                │ Native composer           │ Swept 2m ago · Sweep now         │
└────────────────┴───────────────────────────┴──────────────────────────────────┘
```

### A typical morning flow

**Notice → inspect → verify what's known → ask Copilot → return to work.**

1. **Open SPI Watch** next to your chat. **Today** opens from the last saved reading in under a second (no staring at a blank spinner) and groups what needs attention: blocked decisions first (say, `entitlements` sync halted and the shared environment in maintenance), followed by work to do, automation, and backlog.
2. **Spot gaps immediately.** If your GitLab login expired overnight, SPI Watch never pretends upstream is clear. It flags the gap (`?` or a lower bound like `2+ blocked`) and links straight to **Evidence** so you know what was read, when it was read, and what failed.
3. **Drill into the problem.** Expand a row inline or jump to **Service**, **Environment**, or **Upstream** to see whether a fix belongs in our fork, in an upstream MR, or in the shared environment.
4. **Hand it to Copilot.** Click **Ask about this** on any item. SPI Watch packs the subject and its bounded evidence (including timestamps and anything omitted) into an editable draft. Tweak the question, then **Send** it into the adjacent Copilot conversation (sent directly or staged into the chat composer, settled at the slice 6 checkpoint), or **Copy** it if you want to paste it elsewhere.
5. **Or start in chat.** In a plain Copilot conversation, ask *"what's blocked in SPI today?"* Copilot calls SPI Watch's read tools (`spi_brief`, `spi_inspect`, `spi_evidence`) against the same stored snapshot, tagged with its `SnapshotKey`.

### The five views

| View | What it helps you answer |
|---|---|
| **Today** | *What needs my attention right now?* Separates **Blocked**, **To do**, **Automation**, **Backlog**, and **Activity** (plus a **Forks** matrix across services). |
| **Service** | *What's going on with this service, and where does the fix belong?* Keeps your selected service in focus across Overview, Upstream, PRs/issues, Runs, Security, and Work references. |
| **Environment** | *Can we use the shared environment?* Shows maintenance, active borrows, run timeline, and what's uncertain. |
| **Upstream** | *Is this waiting on upstream or on us?* Tracks Open upstream, Queued, and Synced changes by fork or by change, with explicit ownership and missing-evidence markers. |
| **Evidence** | *Can I trust this claim?* First-class view showing every source, observation timestamp, failed attempts, why a count is `?` or `2+`, and a clean return path back to where you came from. |

## How it gathers facts

SPI Watch collects its own fleet readings, with no recordings to export or import from another tool.

- **Read-only via your existing CLIs.** It uses your existing `gh` and `glab` sign-in through a strict read-only command allowlist. It never reads or stores tokens, and it never writes to GitHub or GitLab.
- **Automatic while open, or on demand.** It sweeps on request (**Sweep now**, `/spi sweep`, or `spi_sweep`) and periodically while the canvas is open. When SPI Watch isn't open or in use, nothing runs in the background.
- **Checkpointed across restarts.** A full fleet sweep takes a few minutes, and the Copilot host can restart an extension process without warning. SPI Watch checkpoints each area as it finishes, resumes unfinished sweeps after a restart, and publishes one atomic reading at the end.

## Core promises

These rules carry straight over from SPI Code and shape every screen and tool:

- **One shared truth.** The canvas and Copilot's tools read from the same SQLite snapshot store and tag every reading with its `SnapshotKey` (`profileId`, `epoch`, `revision`). The canvas can trail a new publish by up to one 5-second store poll, and follow-up tools require an `expectedKey` (returning `snapshot_changed` on a mismatch), so you and Copilot never silently mix two different snapshots.
- **Never fake green.** Completeness, freshness, latest attempt, connectivity, and action state are kept strictly separate. A failed or unread source never collapses into `0`, green, or "No action needed."
- **Honest counts.** Counts are explicitly **exact** (`0`, `2`), a **lower bound** (`2+`), or **unknown** (`?`), never a zero that wasn't proven.
- **Your draft stays yours.** A newer background sweep never overwrites a question you edited or silently swaps the evidence under it. If a newer reading arrives, SPI Watch tells you and lets you choose **Send as is** or **Re-pack**.
- **Read-only by design.** SPI Watch never mutates program state. Note that SPI Watch's read-only tools don't make the rest of your Copilot session read-only; Copilot still has whatever shell and repo tools you grant it.
- **Push the host, record the result.** We deliberately test the edges of the Copilot extension SDK (native **Send**, session-start context, slash commands, and Dynamic Workflows) and document what works and what breaks in [findings.md](findings.md).

## Out of scope

To keep the experiment focused, SPI Watch intentionally does **not** include:

- **Program writes:** no dispatching workflows, rerunning jobs, merging PRs, pushing branches, pinning, or resetting environments.
- **Background daemons:** no unattended sweeps while the Copilot app or canvas is closed.
- **Other clients or protocols:** no MCP server or non-Copilot hosts.
- **App-scoped extensions:** the Copilot app's app-tier extension model (sidebar badges, app-wide runtime) is currently behind an unconfigurable host feature flag, so SPI Watch runs as a user-scoped session extension.
- **Any link to `spi-code`:** no shared runtime, build dependency, or cross-repo imports.

## How we'll know it worked

SPI Watch is an experiment, not a production rollout. It succeeds when:

1. The five end-to-end operator scenarios in [architecture.md §13](architecture.md#13-goal-1-scenarios-and-stop-rule) run on live readings inside the Copilot desktop app (or a stop rule clearly records why the host prevents it).
2. An engineer can see what's affected, how old the evidence is, what's missing, and what to do next before handing work to Copilot.
3. The canvas and Copilot tools always agree on which snapshot they describe, and a missing source never turns into a zero or an all-clear.
4. [findings.md](findings.md) gives an evidence-backed verdict on what the Copilot app can and can't support for an operational tool like this.

## Next

Continue to **[Architecture](architecture.md)** for the technical design behind this experience (process model, SQLite store, checkpointed sweeps, read-only CLI allowlist, tools, and stop rules), or see the full [documentation map](README.md).
