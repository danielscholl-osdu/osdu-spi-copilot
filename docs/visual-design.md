# SPI Watch: visual and interaction design

| Field | Value |
|---|---|
| Status | Current. The canvas spec, and it wins over any other document on the canvas. Drawn from the [canvas study](https://danielscholl-osdu.github.io/osdu-spi-copilot/canvas-study.html). The canvas is a status rail over three tabs; the earlier places, Service view, Evidence page and draft panel are gone. §11 lists the canvas questions still open |
| Last verified | 11 December 2026 |
| Process-governing | No |
| Read when | Building or reviewing anything in `packages/renderer`, or a tool or route whose result the canvas shows |
| Index | [docs/README.md](README.md). Terms: [glossary](glossary.md) |

## 1. The visual idea

**An inbox beside the conversation.**

Copilot already gives you a place to ask, reason, review code and run commands. SPI Watch supplies the thing being discussed: the state of the SPI fleet, the evidence behind each claim, and the next decision.

The screen stays quiet. Only things that need the maintainer appear, and a calm day shows almost nothing. The canvas should feel native to the Copilot app in typography, surfaces, focus rings and spacing. It should never feel like a dashboard crammed inside another dashboard.

### Spatial ownership

```text
GitHub Copilot app
┌────────────────┬───────────────────────────┬──────────────────────────────┐
│ App navigation │ Native conversation       │ Rail: five status tiles      │
│                │                           │ Inbox · Forks · Activity  ⟳  │
│                │ Question + evidence       │ Cards open here, in place    │
│                │ Tool activity             │ Evidence, PR links,          │
│                │ Answer                    │ Ask Copilot                  │
│                │ Native composer           │                              │
└────────────────┴───────────────────────────┴──────────────────────────────┘
```

The canvas is the only UI surface SPI Watch owns. It never tries to replace Copilot's sidebar navigation or embed a second chat box.

### Three journeys, one surface

| Journey | Question you're answering | Successful exit |
|---|---|---|
| **Daily triage** | What needs me right now, and what wasn't read? | A short list of decisions, never a misleading green summary. |
| **Diagnosis** | What proves this card? | The card opens to its cause, its evidence and its pull request links. |
| **Hand off to Copilot** | What should I ask Copilot about this? | Prepare a question with evidence for the adjacent chat. Test native delivery and keep Copy available. |

## 2. Information architecture

The canvas has two fixed parts and one body.

- **Rail.** Five tiles in pipeline order: **Upstream**, **Sync**, **Integration**, **Main**, **Env**. It is always visible and never folds.
- **Tab line.** **Inbox**, **Forks**, **Activity**, and a **Sources** chip with the last read time. It opens the source list. Only the button inside that list starts a refresh.
- **Body.** The chosen tab, or Sources. Only the body scrolls.

| Part | What it answers |
|---|---|
| **Rail** | Where in the pipeline is something wrong? |
| **Inbox** | What needs a decision from me? |
| **Forks** | Which fork is it? |
| **Activity** | What happened since I last looked? |
| **Sources** | What was read, what was missed, and when? |

**The rail is a status display.** A tile does not navigate and does not filter. The tabs below never change when a tile is pressed. The one way further in is Upstream, whose three counts open their lists in the body.

**Navigation never mutates Copilot.** Nothing in the canvas switches your active Copilot conversation or changes its working repository.

## 3. Layout and responsive behavior

The canvas is a narrow pane. Layout rules use **container width**, not viewport width.

| Canvas width | Layout |
|---|---|
| **372 px, docked** | The design target. Five tiles fit on one line; cards are two lines. |
| **Full screen** | The canvas takes the whole window and the chat is hidden. The docked layout sits in a centered column of about 760 px. Tile labels may lengthen (**Env** becomes **Environment**) and the time chip may add the day. A layout that uses the extra width is not designed yet. |
| **360 px** | The hard floor. No page-level horizontal scroll. |

In host probes, observed panel widths ranged from 791 to 924 CSS px at 1.5× display scale. The narrowest width the host permits is measured in slice 3.

### Page anatomy

1. The rail and, when a tile is open, its readout.
2. The tab line with the time chip.
3. One ordered body that scrolls inside the canvas.

There is no identity bar, no page title, no summary sentence, no footer, no internal sidebar and no composer.

## 4. Visual language

### Typography

Use the host's injected `--font-sans` and `--font-mono` variables with Segoe UI and system fallbacks. Body text is 13–14 px and section labels 12 px. Use tabular numerals for counts and timestamps. Reserve monospace for revision IDs and branch names.

### Surfaces and host theming

Use three surface levels only: **base**, **raised cards**, and **opened content**, separated by thin borders. A single failed check never washes the whole screen red.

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

Map neutral surfaces, text and borders to these host tokens. Keep SPI's semantic status colors as SPI-owned tokens checked for contrast against both light and dark host tones. Dark mode is first checked on the empty canvas at the slice 0 checkpoint; the populated canvas and live theme switching are verified in slice 3.

### Semantic color

| Meaning | Treatment |
|---|---|
| Blocked, failed, halted | Red tile, red card edge, red word |
| To do, held | Amber tile or edge |
| Not read | Neutral tile; `?` and ⚠ are amber |
| Not in this build | Neutral tile, no mark |
| Reading in progress | Blue mark and a count such as *4 of 11* |
| Good | Green tile or word, **never** inferred from missing data |
| Can wait, no reading | Grey |
| New since you last looked | Teal dot |
| A link out | Link blue |

Color is never the only signal. A tile has a label and a readout, a card has a status word, and an unread value shows `?`.

### Words

The canvas never says *sweep*. It says **Refresh**, **read** and **Sources**. Statuses are one word: **Halted**, **Failed**, **Review**, **Approve**, **Fix**, **Unknown**. Counts of things that already happened say *today*. Badges carry a number and no unit.

## 5. Screen designs

### Rail

- A tile's color is its station's state. A badge appears only when there is something to count. **Env** shows `!` when held. A station with an unread source turns neutral and shows an amber `?`, never green (C2); its last known state stays in the readout. A station whose areas are not in this build is neutral with no `?`.
- Pressing a tile opens a readout under the tiles, joined to its tile by a notch. Pressing it again closes it. There is no close button.
- Readouts are short:

| Tile | Readout |
|---|---|
| **Upstream** | Open, Queued, Synced. Each count is a button that opens its list |
| **Sync** | Open, Conflicts, Merged |
| **Integration** | Running, Failing, Passed |
| **Main** | One line (*13 of 13 passing*), then the four kinds of pull request that go direct to main: Template, Release, Dependabot, Other PRs |
| **Env** | The version, large, with one state word (**Idle**, **In use**, **Held**, **Unknown**) and one line of cause. A **Last 24 hours** toggle opens the timeline |

- The environment version appears only in the Env readout.
- The timeline has one lane each for holds, refreshes, smoke runs and integration runs. Bar positions come from real timestamps.
- **Open** upstream is possible future work, not a guaranteed arrival. **Synced** does not mean merged to `main`.

### Upstream lists

Upstream is the one station whose items are not decisions, so they do not belong in the Inbox. A count in the Upstream readout opens its list in the body, in place of the current tab. **Close**, the same count, or any tab returns.

| List | Holds | Groups | Links out to |
|---|---|---|---|
| **Open** | GitLab merge requests that have not merged | Near merge, In review, Backlog | The merge request on GitLab |
| **Queued** | Commits merged upstream and not synced yet | In a sync PR, Waiting for the next sync | The sync PR on GitHub and the merge requests the commits came from |
| **Synced** | Sync PRs merged in the last 14 days | Last night, Earlier | The sync PR and the merge requests it carried |

- Every upstream card is grey. Nothing in Open can be acted on until it merges, and an item that needs the maintainer is also an Inbox card. Its row here says *in Inbox*.
- An Open card's word is what the change would do on arrival: **Upgrade**, **Halts** (it needs a filter rule), or **Clean** (it arrives unchanged). A Synced card's word is the integration check that followed: **Passed** or **Failed**. **Clean** and **Passed** are drawn muted so the words that matter stand out.
- Readiness is GitLab's own merge status. No merge date is predicted.
- The same change open in several forks is one stacked card, placed in the group of its readiest member.
- Backlog holds drafts and merge requests with no update in 30 days, one row per fork with a count. It starts folded.
- Opened cards label their links **GitHub PR** and **GitLab MRs**.
- Use the same unit on each readout, list and group header. **Open** counts merge requests, **Queued** counts commits and **Synced** counts merged sync PRs. Sum members or commits even when a stack or group is folded. In the busy study, 12 commits in sync PRs plus 3 awaiting sync equal 15 queued.
- Within a group, **Halts** comes first, then **Upgrade**, then **Clean**.
- A pull request opened by a person has its own icon, so the pull request icon on an upstream card always means a GitLab merge request.
- When GitLab was not read, a list says what is unknown in one amber line and still shows what GitHub proves.

### Inbox

- Three groups, in this order: **Blocked** (red edge), **To do** (amber edge), **Later** (grey edge). They look and fold the same, and all start open. A group with nothing in it is absent.
- There is no headline, no summary count and no "all clear" line. An Inbox with only **Later** under green tiles is the calm state. Green describes the pipeline. Still show open alerts with their severity in Later and Forks. Age alone never lowers the priority of an alert.
- **One card is one decision.** A card shows where, what, one line of detail, a status word and an age.
- **Group by the decision.** A closed stack names the shared cause or action target. For example, one environment hold can block several retries even if the failures have different causes. Open the stack to see each fork and its own ask. Inbox counts decisions, including one per stack. The badge sums Blocked and To do and keeps any lower-bound marker.
- Every card opens in place to show one sentence, its evidence lines, its pull request links and **Ask Copilot**. A stack offers **Ask Copilot about all N**.
- A pull request opened by a person is a card like any other.
- A card leaves only when the program changes. There is no dismiss and no snooze. SPI Watch is read-only, so no card has **Rerun** or **Merge**.
- The shared environment is a rail station, not a card. A fork that waits on a held environment says so in its own card, so the hold is not counted twice.

### Forks

Show stopped forks first, then actionable forks. Each cell needs coverage for its own claim. If GitLab is missing, show `?` and accessible text for unknown Upstream status even on a fork whose Main checks passed. Keep known failures and open alerts visible, including the members of Later stacks. Fold the remaining rows as **coverage incomplete** when relevant evidence is missing or stale. Only use **clear** when every relevant cell is supported. Never infer clearance from the absence of a card.

### Activity

An event log, newest first, grouped **Today** and **Yesterday**. One line per event: time, who and what, and a one-word result in color. A teal dot marks events since you last looked, and the tab carries the same dot while any are unseen.

### Sources

Open **Sources** from its labelled time chip. It lists each source (GitHub, Environment, GitLab) with the areas read from it, one mark per area: read, not read, reading or waiting. Show each area’s observation time. For a failure, show the failed attempt time and reason separately from the last successful observation, or say there has been none. A new publication does not reset an older area’s age. An area whose collector is not in this build is listed as *not in this build*, never as missed. **Refresh** lives here and nowhere else. If Q8 adds timed reads, the heading also shows when the next one is due.

### Links

`#N`, `!N` and `PR #N` are links wherever they appear in an opened card, a member row or Activity. They open in the browser.

## 6. Ask Copilot

**Ask Copilot** prepares a grounded question for the adjacent chat. It carries the Copilot mark and sits at the bottom right of an opened card.

1. **Press.** Use the displayed reading key and [subject IDs](architecture.md#subject-identity). A member question includes that fork and relevant shared evidence only. A group question names the displayed members. If the reading or selection changed, show the change and ask for a fresh choice before packing.
2. **Hand off.** The slice 0 spike tests direct and staged delivery to the owning conversation as a normal user message. If neither path works, use Copy alone. Slice 6 verifies the selected path with live evidence.
3. **Report.** The button shows **Accepted** once the host admits the message. Admission is not proof the message appears in the chat, so the button says **In the chat** only if the slice 0 spike or the slice 6 checkpoint finds a host signal that confirms it. A timeout shows **Delivery unknown** with no automatic retry.

- **Human-only trigger.** Opening a card never sends anything. Ask Copilot is a human button, never an agent canvas action.
- **Editing happens in the chat.** The canvas has no question editor and keeps no drafts.
- **Stale evidence.** The evidence names the read it came from, so the chat can tell an old reading from a new one.
- **Fallback.** If the host cannot accept the message, the card offers **Copy** and the text stays selectable in place.

## 7. Reading and failure states

### Reading states

| ID | State | Rule |
|---|---|---|
| ST1 | **First run (no profile / consent)** | Ask for the fleet profile and show which GitHub/GitLab hosts and accounts will be read (read-only) before the first read. No placeholder zeros. |
| ST2 | **First read** | Sources is shown by default with per-area progress. The tiles are grey with no numbers, the tabs are greyed, and one line says the Inbox opens when the read finishes. |
| ST3 | **Reading (with a prior reading)** | The last reading stays visible and usable. The chip shows progress (*5 of 11*). New observations appear together at commit. Existing evidence still ages during the read. |
| ST4 | **Partly read** | One amber line at the top of the Inbox names what was missed and opens Sources. The chip is amber with ⚠. Every unread value shows `?`. A card that rests on an unread source stays, marked **Unknown**, with the count last seen. Blocked stays exact when its facts come from a source that was read. |
| ST5 | **Calm** | Green tiles, no badges, and only **Later** in the Inbox. Green requires every needed source read and current. Tiles whose areas are not in this build stay neutral and do not block calm. |
| ST6 | **Stale** | Apply [area expiry](architecture.md#freshness-between-publications) even if the key is unchanged. Keep last-known values labelled and withdraw unsupported counts and green states. Recheck on resume. |
| ST7 | **Offline** | Keep the saved reading visible and disable **Refresh**. Disconnection never clears a `?` or turns an unknown into a number. |
| ST8 | **Source auth gap** | Sources names the failing CLI or host (for example an expired `glab` sign-in). Healthy sources are unaffected. |
| ST9 | **Source failed after a good read** | Treated as partly read. A failed retry never makes old data look fresh. |

### Extension and store states

| ID | Condition | UI behavior |
|---|---|---|
| ST10 | **Connection lost** (extension stopped or restarted) | After two failed reconnect retries (~3 s), keep the last rendered reading on screen with a neutral banner: *"Connection to SPI Watch lost: reopen SPI Watch."* |
| ST11 | **Store busy (`store_busy`)** | Retry within 1.5 s, then say so next to the control. Never blank the screen. |
| ST12 | **Extension busy (`extension_busy`)** | Transient *"SPI Watch is busy: try again"* next to the control that failed. No silent retries. |
| ST13 | **Newer or damaged store** | Refuse cleanly and name the exact SQLite file path. Never auto-reset or silently delete saved data. |

## 8. Intentional departures from the SPI Code ADE

| SPI Code ADE | SPI Watch in Copilot | Why |
|---|---|---|
| SPI owns the global sidebar and thread tree | Copilot owns navigation and conversations | Avoid two competing desktops |
| Read status lives in the ADE sidebar footer | Read status is one chip on the tab line | Session extensions have no global sidebar |
| Threads open in the center pane | Ask Copilot hands off to the adjacent native chat | One conversation engine |
| Pages for Today, Service, Environment and Upstream | One rail and three tabs | The pane is 372 px wide |
| Thread right panel holds Reading/Evidence | Evidence opens inside the card | No nested third inspector |
| Asking creates an ADE-owned worktree | A question goes to native chat | Worktree ownership stays with the host |
| ADE can run operational actions (`core/act`) | Strictly read-only | Program writes are out of scope for the experiment |

**Unchanged from SPI Code:** core-computed status words and counts, no unread zeros, opening in place, upstream ownership rules, and explicit human decisions.

## 9. Accessibility and interaction acceptance

- Use semantic HTML: real buttons, links, headings, tables/lists, and labelled form controls.
- Every icon-only control has an accessible name; status never depends on hover or color alone.
- Minimum 32 px hit targets in dense toolbars, 40 px on primary row actions including each stack member’s ask. Wrap member detail onto a second line before shrinking targets.
- Visible keyboard focus, logical tab order, and no nested interactive controls.
- Tabs expose associated panels with roving keyboard focus (`Arrow` / `Home` / `End`); activating a tab never strands focus on `document.body`.
- Announce the end of a read and Ask Copilot outcomes in a polite live region; never spam announcements on every progress tick.
- Respect `prefers-reduced-motion`; no required animation.
- Preserve opened cards, scroll position and keyboard focus across a new reading when the subject still exists.
- Verify light and dark contrast (≥ 4.5:1 text, ≥ 3:1 control/focus outlines), 200% zoom, and 360 px, 372 px and full screen.
- Long repository names and missing-source labels wrap cleanly. Check the five station names, Sources, counts and status words for clipping at each width, with the OS scrollbar visible.

## 10. Clickable early design study

Start with the [current canvas study](https://danielscholl-osdu.github.io/osdu-spi-copilot/canvas-study.html). Busy, Partly read and Calm use synthetic evidence. Refresh and the handoff are simulations. The study cannot verify real pane dimensions, native delivery or model use of evidence.

[prototype.html](prototype.html) is a standalone, clickable visual study preserved from an early design study (LF checkout SHA-256 `6b5cd756` prefix; original CRLF digest `56941ae4c61fd447983a3c61556aee5a881718053eacfeacaac990e2995b28cb`). Open it directly in any browser (no build or server required) to see the layout, typography, row expansion, Evidence return flow, and responsive 520 px frame as they were then.

It predates this design in almost every respect: it has places, a Service view, an Evidence page and a draft panel, and none of them remain.

## 11. Open against the other documents

[Architecture](architecture.md) and the [development plan](development-plan.md) follow this design. The renderer is settled: React, written fresh for this design, with only the watch store copied from spi-code ([architecture, Decisions](architecture.md#decisions)). The following choices are proposals for maintainer review. The decisions remain open in [architecture §14](architecture.md#14-open-questions).

- **Q8.** Start on demand. Show no next read time. Revisit after measuring sweep cost and duration.
- **Q9.** Show the active profile and full `SnapshotKey` in Sources. The study illustrates this placement. No extra identity bar.
- **Q10.** Keep internal `sweep` names and existing command and tool identifiers. Use *read* in operator copy.
- **Q11.** Trial a fork selector and text search inside the Upstream list against about 90 open MRs. Show matched and total counts with units. Keep rail totals independent. A narrowed stack must make the selected members explicit before asking. The study has nine open MRs and does not establish usability at fleet scale.

---

**Next:** [Development plan](development-plan.md) (test layers, local dev loop, and the high-level slice 0–10 progression).
