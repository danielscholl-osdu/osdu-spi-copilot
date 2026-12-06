# SPI Watch: visual and interaction design

*Part 4 of the [SPI Watch documentation](README.md). Builds on [Architecture](architecture.md).*

**Status:** Design v0.7, aligned with [architecture.md](architecture.md). Revised 5 December 2026 from the [canvas study](https://danielscholl-osdu.github.io/osdu-spi-copilot/canvas-study.html): Service leaves the place bar, Blocked stays exact on a partial read, and the environment is a rail stage.

**Companions:** [Product description](product-description.md), [Copilot app research](research.md), [Architecture](architecture.md), and [clickable v0.4 study](prototype.html).

## 1. The visual idea

**A quiet operational console beside the conversation.**

Copilot already gives you a place to ask, reason, review code, and run commands. SPI Watch supplies the thing being discussed: the state of the SPI fleet, the evidence behind each claim, and the next decision.

The canvas should feel native to the Copilot app in typography, surfaces, focus rings, and spacing while keeping SPI's operational vocabulary. It should never feel like a dashboard crammed inside another dashboard.

### Spatial ownership

```text
GitHub Copilot app
┌────────────────┬───────────────────────────┬──────────────────────────────────┐
│ App navigation │ Native conversation       │ SPI Watch · swept 09:41  ⟳       │
│                │                           │ Place navigation                 │
│                │ Question + evidence       │ Today / Service / Environment    │
│                │ Tool activity             │ Rows expand here, in place       │
│                │ Answer                    │ Evidence & Ask about this        │
│                │ Native composer           │                                  │
└────────────────┴───────────────────────────┴──────────────────────────────────┘
```

The canvas is the only UI surface SPI Watch owns. It never tries to replace Copilot's sidebar navigation or embed a second permanent chat box.

### Three journeys, one surface

| Journey | Question you're answering | Successful exit |
|---|---|---|
| **Daily triage** | What needs my attention right now, and what wasn't read? | A supported cause and next step, never a misleading green summary. |
| **Diagnosis** | What proves this conclusion, and what's only inferred or missing? | Source evidence with timestamps, gaps, and a clean way back to where you were. |
| **Hand off to Copilot** | What should I ask Copilot, with which scope and evidence? | A reviewed question and bounded evidence sent straight into chat (**Send**) or copied (**Copy**), with no implicit operational write permissions. |

## 2. Information architecture

Primary navigation inside the canvas:

- **Today:** **Yours** (actionable items grouped by urgency) and **Forks** (compact fleet matrix).
- **Service:** single-service drill-in, opened from any fork name. It is not in the place bar: with no fork chosen it would have nothing to show, and **Today › Forks** is the switcher.
- **Environment:** shared environment state, active borrows, and run timeline.
- **Upstream:** **Open upstream**, **Queued**, and **Synced**, viewable **By fork** or **By change**.
- **Evidence:** all sources or the specific dependencies and gaps behind one selected claim.

Secondary destinations (**Template**, **Releases**, and program-wide **Security**) reuse the same page and row grammar.

Inside a **Service**, six tabs keep scope steady: **Overview**, **Upstream**, **PRs and issues**, **Runs**, **Security**, and **Work**. **Work** replaces the SPI Code ADE's *Threads* tab: it lists native Copilot session references when known, rather than trying to maintain a second thread journal.

**Navigation never mutates Copilot.** Clicking another service in the canvas never silently switches your active Copilot conversation or changes its working repository.

## 3. Layout and responsive behavior

Canvas panels in the Copilot desktop app can be resized much narrower than a standalone desktop window. Layout rules use **container breakpoints**, not viewport width:

| Canvas width | Layout |
|---|---|
| **960 px and above** | Full row grid; fleet flow rail on one line; contextual facts share a line. |
| **600–959 px** | Fleet flow rail wraps into a labelled vertical sequence; row statuses stay explicit. |
| **420–599 px** | Two-line rows, compact navigation, secondary detail stacked below the subject. |
| **360–419 px** | Single-column flow and facts; no page-level horizontal scroll; dialogs fill available width. |

In host probes, observed panel widths ranged from 791 to 924 CSS px at 1.5× display scale; the narrowest width the host permits is measured in slice 3, so **520 px** is the primary design target and **360 px** is the hard floor.

### Page anatomy

Every page follows the same vertical rhythm:

1. Compact identity bar: **SPI Watch**, active **profile** (wrapped or abbreviated below 600 px, never hidden), and current reading status: the last sweep time, or sweep progress while one runs, beside a small refresh button (**Sweep now**) at the right.
2. Place navigation (`Today`, `Environment`, `Upstream`, `Evidence`). A Service page adds crumbs back to the place it was opened from and to **All forks**.
3. Page title, optional source-gap link (e.g., *"2 not read"*), and context-specific actions.
4. One calm summary line or concise operational reading.
5. Flow rail, tabs, and one ordered body. No footer: the body scrolls inside the canvas.

There is no full-height internal sidebar, no permanent second inspector pane, and no permanent composer inside the canvas.

## 4. Visual language

### Typography

Use the host's injected `--font-sans` and `--font-mono` variables with Segoe UI and system fallbacks. Body text is 13–14 px, page titles 22 px, section labels 12 px. Use tabular numerals for counts and timestamps. Reserve monospace for revision IDs, snapshot keys, and branch names, not general UI labels.

### Surfaces and host theming

Use three surface levels only: **base**, **raised rows/cards**, and **selected/expanded content**, separated by thin borders. Avoid giant red or green banner cards; a single failed check shouldn't wash the whole screen red.

SPI Watch follows the Copilot app's active light/dark theme rather than keeping its own theme toggle.

**Host theme tokens** (injected as inline `<style>` defaults by the host and documented in the bundled `create-canvas` skill; see [research.md §4.3](research.md#43-theming-and-csp); define fallbacks under `:where(:root)` plus `prefers-color-scheme` so host values override cleanly):

- Root attributes: `data-color-mode`, `data-dark-theme`, `data-light-theme`, `data-theme-source`, `data-theme-tone`, `data-visual-mode`.
- CSS variables (available only when CSP includes `style-src 'self' 'unsafe-inline'`):
  - `--font-sans`, `--font-mono`
  - `--text-color-default`, `--text-color-muted`, `--text-color-link`
  - `--background-color-default`, `--background-color-muted`
  - `--border-color-default`, `--border-color-control-rest`
  - `--outline-color-focus-default`, `--color-focus-outline`
  - `--background-color-button-default-rest`

Map neutral surfaces, text, and borders to these host tokens. Keep SPI's semantic status colors (red, amber, blue, green) as SPI-owned tokens checked for contrast against both light and dark host tones. Dark mode and live theme switching are verified in slice 3.

### Semantic color

| Meaning | Treatment |
|---|---|
| Blocked, failed, stopped | Red icon/word and section edge |
| Action needed, partial read, maintenance | Amber mark and explicit label |
| Running / sweeping | Blue mark and progress text |
| Complete and good | Green check/word, **never** inferred from missing data |
| Passive or waiting | Neutral text |
| Selected or navigable SPI item | Restrained teal/accent focus |

Color is never the sole indicator. Labels like *"Stopped"*, *"Not read"*, *"Running"*, and *"Passing"* always appear in text.

### Flow rail

**Upstream**, **Sync PR**, **Integration**, **Main**, and **Environment** form the primary flow rail. **Template**, **Release**, **Dependabot**, and **Other PRs** are secondary doors. Keep that hierarchy clear; they are not nine identical KPI tiles. On narrow widths, stack the primary rail in explicit order instead of drawing cramped arrows.

## 5. Screen designs

### Today / Yours

- Title **Today**, with a direct source-gap link (e.g., *"2 not read"*) to **Evidence** whenever any source is missing, never a fake reassurance banner.
- Primary flow rail, followed by **Yours** and **Forks**.
- **Yours** orders groups strictly as: **Blocked**, **To do**, **Automation**, **Backlog**, and **Activity**.
- Counts obey the honesty rules: a complete read might say **2 blocked / 3 to do**. A lower bound goes only on a count whose facts rest on the unread source: with GitLab unread, a partial read says **2 blocked / 3+ to do**, because a halt is a GitHub fact. Lower bounds count decisions, not displayed cards.
- The shared environment is a flow rail stage, not a **Blocked** row. A fork that waits on a maintenance hold names it in its own row, so the hold is not counted twice.
- Rows expand inline to show cause, known evidence, missing evidence, next step, and **Ask about this**. Because SPI Watch is read-only, rows never display live **Rerun** or **Merge** buttons.

### Today / Forks

A compact service matrix sorted with stopped and actionable forks first. Selecting a service opens its **Service** view; this matrix is the service switcher.

### Service

- Header names the repository. Crumbs return to the place it was opened from and to **All forks**; there is no separate header switcher.
- Smaller service-level flow rail plus six tabs: **Overview**, **Upstream**, **PRs and issues**, **Runs**, **Security**, **Work**.
- **Overview** surfaces active halts (e.g., a halted `entitlements` sync), affected branches, and where the fix belongs.
- **Runs** shows observed attempts and decisive outcomes.
- **Security** separates shipped SPI, shipped upstream, and tests/tooling.
- **Work** shows linked native Copilot sessions only when an authoritative link exists.

### Environment

- One clear top status: **In maintenance**, **In use**, **Usage unknown**, or **Idle**. Maintenance always outranks usage; never use *"Ready"* as a synonym for *"Idle"*.
- Shows why maintenance is active (e.g., a failed Refresh and which forks are waiting) alongside a timestamped timeline distinguishing maintenance windows, measured borrows, and run outcomes. Timeline bar widths must come from real timestamps, not decorative proportions.
- Clicking a run opens inline details. Next steps are observational (*"Inspect the first attempt"* or **Ask about this**), never one-click operational resets.

### Upstream

- Three stages: **Open upstream**, **Queued**, and **Synced**, switchable between **By fork** and **By change**. Stage and grouping selections persist while navigating within a session.
- **Open upstream** represents possible future work, not a guaranteed arrival. **Synced** does not imply merged to `main`. Multi-fork similarity groups are labelled as heuristic groupings, not proven identical changes.
- Incomplete lists display `?` or a proven lower bound (e.g., `12+`). Never sum counts across unrelated sources.

### Evidence

Evidence is a first-class page, not a pile of hover tooltips. It shows:

- Full `SnapshotKey` (`profileId`, `epoch`, `revision`) and sweep time (showing `epoch` prevents identical revision numbers after a recreated store from looking like the same reading).
- Each source's observation timestamp, current status, and which UI values depend on it.
- Whether a failed refresh kept an older valid observation (and how old it is).
- Why any count is a lower bound (`+`) or unknown (`?`).
- What was omitted when packing a context record.

Jumping to Evidence from a specific claim opens **Selected sources** scoped to that claim's dependencies, with a separate **Show all sources** button to widen scope. Toggling **Sources / Gaps** filters *within* the current scope and never discards the selected subject.

**Return contract:** Navigating back from Evidence restores the exact page, service, tab, upstream stage/grouping, expanded rows, scroll position, and focus target. If a newer reading removed that subject, return to the page heading and announce that the subject is no longer present.

## 6. Ask about this

**Ask about this** is a temporary review panel (not a second chat composer) for turning a canvas item into a grounded Copilot question.

### Exact flow

1. **Prepare.** Clicking **Ask about this** on any item (or having Copilot prepare it via a canvas action) calls `spi_pack_context` against the current `SnapshotKey` and saves an immutable context record.
2. **Review & edit.** The panel shows the subject, scope, snapshot revision, observation time, any omissions, and an editable question field. You can inspect the exact packed evidence before sending.
3. **Send or Copy.**
   - **Send** hands the reviewed question and its evidence to the Copilot conversation owning this canvas, using the variant settled at the slice 6 checkpoint (always as a normal user message, never `source: "system"`):
     - *Direct send (variants A/B):* submits into the conversation; the button disables while pending, an admission receipt shows **"Queued"** (never "Answered"), and a timeout shows **"Delivery unknown"** with no automatic retry.
     - *Staged in composer (variant C):* stages the evidence in the chat composer for the operator to send manually (reporting **"Staged in composer"**; whether question text can also be staged is checked at slice 6).
   - **Copy** copies the exact visible question and visibly labelled evidence to the clipboard and reports **"Copied; nothing sent"**. Copy always remains available as a fallback, and if clipboard access fails, the full text stays selectable in place.
4. **Human-only trigger.** Opening a row or letting the agent prepare a draft never sends or copies anything automatically. **Send** is strictly a human button, never an agent canvas action.

```text
Ask about this                                    Keep draft
entitlements · Service
Captured: rev 42 · swept 09:24

Newer reading available (swept 09:31)             Re-pack
Your question [edited text stays untouched]       Saved
Evidence [expand exact packed context & omissions]

Delete draft                        Copy          Send
```

### Stale context and durable drafts

- **One draft per `(profile, subject)`.** Drafts are keyed by `(profileId, subjectId)`, not tied to a single conversation, because extension processes reload on `/clear` and session switches (documented for the CLI; verified in the desktop app at the slice 0 checkpoint). The canvas lists open drafts so you can return to them across conversations or restarts.
- **No silent overwrites.** Preparing a subject never overwrites text you edited. Closing the panel keeps the draft; deleting requires an explicit **Delete draft** action.
- **Save feedback.** Drafts auto-save 500 ms after typing pauses and on blur, Copy, or Send, showing **Saving…**, **Saved**, or **Not saved: retry**. Only **Saved** text is guaranteed to survive a reload or restart.
- **Stale evidence check.** If a newer sweep publishes while you're reviewing a draft, **Send** does not silently swap the evidence. It warns *"Evidence from {swept time}; a newer reading is available"* and lets you choose **Send as is** or **Re-pack**. **Re-pack** refreshes the evidence against the latest reading while leaving your edited question untouched.
- **Subject removed.** If a newer reading no longer contains a draft's subject, the draft stays visible, marked **"Not in the latest reading"**, so you can still copy or delete it.

## 7. Reading, sweep, and failure states

### Reading states

| State | Rule |
|---|---|
| **First run (no profile / consent)** | Ask for the fleet profile and show which GitHub/GitLab hosts and accounts will be read (read-only) before running the first sweep. No placeholder zeros. |
| **First sweep in progress** | Show *"Reading the fleet…"* with per-area progress. Never show `0` or *"No action needed"*. |
| **Sweeping (with prior reading)** | Keep the last published reading visible and interactive while progress streams in the footer. Nothing updates until the full sweep commits atomically. |
| **Partial read** | Display proven facts, show `?` or lower bounds (`2+`), link directly to gaps in **Evidence**, and never fabricate green. |
| **Complete** | Full evidence present; still show observation age honestly. |
| **Calm** | *"No action needed"* appears **only** when actionable items equal an exact `0` **and** all required sources are complete and current with no failed relevant attempt. |
| **Stale** | Label saved data clearly with its observation age; age never resets on rerender. |
| **Offline / offline + partial** | Keep the saved reading visible and disable **Sweep now**. Disconnection never erases unread-source badges or turns lower bounds into exact counts. |
| **Source auth gap** | Name the failing CLI/host (e.g., expired `glab` sign-in), keep any older valid observation with its original timestamp, and link affected claims. Never disconnect healthy sources. |
| **Source failed after a good read** | *"Last attempt failed; showing saved evidence."* Keep the original observation timestamp; a failed retry never makes old data look fresh. |
| **Operator identity unresolved** | Label the primary list *"Needs attention"* instead of asserting items are *"Yours"*. |

### Extension and store states

| Condition | UI behavior |
|---|---|
| **Connection lost** (extension stopped or restarted) | After two failed reconnect retries (~3 s), keep the last rendered reading on screen with a neutral banner: *"Connection to SPI Watch lost: reopen SPI Watch."* Any open draft text remains selectable for **Copy**. |
| **Draft conflict (`draft_changed`)** | Two windows edited the same draft concurrently: show both versions side by side with **Keep mine** or **Use the other**. Never overwrite silently. |
| **Store busy (`store_busy`)** | Retry save automatically within 1.5 s, then show **Not saved: retry**. Never blank the screen. |
| **Extension busy (`extension_busy`)** | Transient *"SPI Watch is busy: try again"* next to the control that failed. No silent retries. |
| **Newer or damaged store** | Refuse cleanly and name the exact SQLite file path. Never auto-reset or silently delete saved data. |

## 8. Intentional departures from the SPI Code ADE

| SPI Code ADE | SPI Watch in Copilot | Why |
|---|---|---|
| SPI owns the global sidebar and thread tree | Copilot owns navigation and conversations | Avoid two competing desktops |
| Sweep status lives in the ADE sidebar footer | Sweep status lives in the canvas footer | Session extensions have no global sidebar |
| Threads open in the center pane | Questions hand off to the adjacent native chat | One conversation engine |
| Thread right panel holds Reading/Evidence | Canvas is the Reading/Evidence surface | No nested third inspector |
| Asking creates an ADE-owned worktree | Prepare a scoped handoff for native chat | Worktree ownership stays with the host |
| Six service tabs end with *Threads* | Final tab is *Work* (session references) | Don't mirror unobservable native lifecycle |
| ADE can run operational actions (`core/act`) | Strictly read-only | Program writes are out of scope for the experiment |

**Unchanged from SPI Code:** core-computed status words and counts, no unread zeros, inline row expansion, bounded context captured at review time, upstream ownership rules, and explicit human decisions.

## 9. Accessibility and interaction acceptance

- Use semantic HTML: real buttons, links, headings, tables/lists, and labelled form controls.
- Every icon-only control has an accessible name; status never depends on hover or color alone.
- Minimum 32 px hit targets in dense toolbars, 40 px on primary row actions.
- Visible keyboard focus, logical tab order, and no nested interactive controls.
- Dialogs trap focus natively, close on `Escape`, and restore focus to the originating trigger.
- Tabs expose associated panels with roving keyboard focus (`Arrow` / `Home` / `End`); activating a tab never strands focus on `document.body`.
- Announce sweep completion and Send/Copy outcomes in a polite live region; never spam announcements on every progress tick.
- Respect `prefers-reduced-motion`; no required animation.
- Preserve expanded rows and keyboard focus across snapshot refreshes when the subject still exists.
- Verify light and dark contrast (≥ 4.5:1 text, ≥ 3:1 control/focus outlines), 200% zoom, and 360 / 520 / 960 px container widths.
- Long repository names and missing-source labels wrap cleanly without clipping status.

## 10. Clickable v0.4 design study

[prototype.html](prototype.html) is a standalone, clickable visual study preserved from the v0.4 design study (LF checkout SHA-256 `6b5cd756` prefix; original CRLF digest `56941ae4c61fd447983a3c61556aee5a881718053eacfeacaac990e2995b28cb`). Open it directly in any browser (no build or server required) to see the layout, typography, row expansion, Evidence return flow, and responsive 520 px frame in action.

Because it predates v0.7, keep four differences in mind when viewing it:

1. It models **imported recordings** (*Load newer reading*, *Entry & recovery* frames) rather than SPI Watch's own live sweeps (**Sweep now**).
2. **Ask about this** only demonstrates **Copy**, not native **Send**, and models one draft slot per conversation rather than one draft per `(profile, subject)`.
3. Its **Architecture** tab shows the retired v0.4 shared-daemon design instead of the current in-process SQLite architecture ([architecture.md](architecture.md)).
4. Below 600 px its brand bar hides the profile label; the current rule requires wrapping or abbreviating it instead of hiding it.

---

**Next:** [Development plan](development-plan.md) (test layers, local dev loop, and the high-level slice 0–10 progression).
