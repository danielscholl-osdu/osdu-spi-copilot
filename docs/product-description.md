# SPI Watch: product description

| Field | Value |
|---|---|
| Status | Current. Screens are specified in [visual design](visual-design.md), which wins on the canvas. No product code yet |
| Last verified | 11 December 2026 |
| Process-governing | No |
| Read when | You need why SPI Watch exists or its promises. Never for screens |
| Index | [docs/README.md](README.md). Terms: [glossary](glossary.md) |

## What it is

**SPI Watch** is an experiment that brings the operational views and evidence model from **SPI Code** (our standalone Agentic Development Environment, or **ADE**) into the **GitHub Copilot desktop app** as a side-by-side canvas extension.

The idea is simple: **SPI Watch owns the program's facts; Copilot owns the conversation.**

Instead of running a separate desktop app with its own chat threads, SPI Watch puts a quiet operational panel right next to your normal Copilot chat, and exposes the same fleet data to Copilot through native tools. You see what's blocked, check the evidence, and hand a scoped question to Copilot without leaving the app.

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
│                │                           │ Upstream Sync Integ Main Env     │
│                │ Your question + evidence  │ Inbox · Forks · Activity  2m ago │
│                │ Copilot tool calls        │                                  │
│                │ Answer                    │ Cards that open in place,        │
│                │                           │ each with Ask Copilot            │
│                │ Native composer           │                                  │
└────────────────┴───────────────────────────┴──────────────────────────────────┘
```

### A typical morning flow

**Notice → open the card → check what's known → Ask Copilot → return to work.**

1. **Open SPI Watch** next to your chat. The target is to show the last saved reading within a second. The rail shows where in the pipeline something is wrong; the Inbox lists what needs a decision: **Blocked** first, then **To do**, then **Later**.
2. **Spot gaps immediately.** If your GitLab sign-in expired overnight, SPI Watch never pretends upstream is clear. The station shows an amber `?`, counts show `?` or a lower bound like `2+`, and **Sources** (from the read-time chip) says what was read, when, and what failed.
3. **Open the card.** It opens in place: one sentence, its evidence lines and its pull request links. Upstream's lists show whether the fix belongs in our fork or waits on an upstream merge request.
4. **Ask Copilot.** Choose a single fork or the displayed group. SPI Watch prepares a question with the selected evidence, reading key, source times and gaps. Slice 0 will test whether a native handoff reaches the adjacent conversation and the model uses it. **Accepted** means the host admitted the request. **Copy** is the fallback. Slice 6 will test the chosen path on a live reading.
5. **Or start in chat.** In a plain Copilot conversation, ask *"what's blocked in SPI today?"* Copilot calls SPI Watch's read tools (`spi_brief`, `spi_inspect`, `spi_evidence`) against the same stored reading, tagged with its `SnapshotKey`.

### What the canvas answers

| Part | What it helps you answer |
|---|---|
| **Rail** | *Where in the pipeline is something wrong?* Five stations: Upstream, Sync, Integration, Main, Env. |
| **Inbox** | *What needs a decision from me?* One card per decision, with the same cause across forks stacked into one card. |
| **Forks** | *Which fork is it?* A compact matrix, stopped and actionable forks first. |
| **Activity** | *What happened since I last looked?* An event log with a dot for what you haven't seen. |
| **Sources** | *What was read, what was missed, and when?* Each source and area, and the one **Refresh** control. |

## How it gathers facts

SPI Watch collects its own fleet readings, with no recordings to export or import from another tool.

- **Read-only via your existing CLIs.** It uses your existing `gh` and `glab` sign-in through a strict read-only command allowlist. It never reads or stores tokens, and it never writes to GitHub or GitLab.
- **On demand.** It reads on request (**Refresh** in Sources, or the agent's `spi_sweep` tool). Whether it also reads on a timer while the canvas is open is undecided (architecture Q8). A requested read can continue after a chat switch or canvas close while its process runs. There is no separate background service.
- **Checkpointed across restarts.** Save each area as it finishes and publish one reading when all have an outcome. Check the expected sign-in before collecting or resuming. In a Windows probe a second process resumed interrupted test jobs. Whether one reopened conversation can recover alone is still open ([Q13](architecture.md#14-open-questions)).

## Core promises

These rules carry straight over from SPI Code and shape every screen and tool:

- **One shared truth.** The canvas and Copilot's tools read from the same SQLite snapshot store and tag every reading with its `SnapshotKey` (`profileId`, `epoch`, `revision`). The canvas learns of a new reading at its next 5-second store poll, then fetches it; follow-up tools require an `expectedKey` (returning `snapshot_changed` on a mismatch), so you and Copilot never silently mix two different readings.
- **Never fake green.** Completeness, freshness, latest attempt, connectivity, and action state are kept strictly separate. An area can go stale without a new reading. Failed, unread and expired evidence cannot justify `0`, green or reassurance. A green pipeline can still have open security alerts.
- **Honest counts.** Counts are explicitly **exact** (`0`, `2`), a **lower bound** (`2+`), or **unknown** (`?`), never a zero that wasn't proven.
- **Your question, your evidence.** Only you press **Ask Copilot**; opening a card sends nothing, and the agent can never press it. The evidence names the reading it came from and is never swapped silently. An admitted message shows as **Accepted**, never as delivered, until the host can confirm it.
- **Read-only by design.** SPI Watch never mutates program state. Note that SPI Watch's read-only tools don't make the rest of your Copilot session read-only; Copilot still has whatever shell and repo tools you grant it.
- **Push the host, record the result.** We deliberately test the edges of the Copilot extension SDK (native **Send** behind **Ask Copilot**, session-start context, slash commands, and Dynamic Workflows) and document what works and what breaks in [findings.md](findings.md).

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
2. An engineer can see what's affected, how old the evidence is, what's missing, and what to do next before handing work to Copilot. Compare time and accuracy against the same manual morning check, including a day with missing evidence.
3. The canvas and Copilot tools name the reading they describe, a difference is caught and reconciled by key, and a missing source never turns into a zero or an all-clear.
4. [findings.md](findings.md) gives an evidence-backed verdict on what the Copilot app can and can't support for an operational tool like this.

## Next

Continue to **[Architecture](architecture.md)** for the technical design behind this experience (process model, SQLite store, checkpointed sweeps, read-only CLI allowlist, tools, and stop rules), or see the full [documentation map](README.md).
