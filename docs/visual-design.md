# SPI Watch: visual and interaction design

**Design v0.5.1 - design study, revised after the host-fit spike - 3 December 2026**

Companions: [Architecture](architecture.md), [clickable prototype](prototype.html) and [spike results](spike-results.md).

> **Partly superseded by architecture v0.7 (3 December 2026).** The visual language, layout, screens, evidence semantics, reading states and accessibility rules still apply. Where this document conflicts with v0.7, v0.7 wins:
> - **Readings come from SPI Watch's own sweeps, not imported recordings.** Recording import, "Load newer reading", origin and placement labels, and the Entry & recovery storyboards for import and schema refusal no longer apply. The footer offers **Sweep now** and shows sweep progress.
> - **Drafts are one per (profile, subject), not one per conversation.** `draft_occupied`, adopting drafts from other conversations, and move notices no longer apply. The draft area lists open drafts.
> - **"Ask about this" offers Send as well as Copy** (§6).
>
> These sections will be revised when slices 4–7 build the screens.

## 1. The visual idea

**A quiet operational console beside the conversation.**

Copilot already supplies a place to ask, reason, review code and work. SPI Watch supplies the thing being discussed: the program's state, the source of each claim, and the next decision.

The canvas should feel native in typography, surfaces, focus and spacing, while preserving SPI's operational vocabulary. It should not look like a dashboard embedded in another dashboard.

### Spatial ownership

```text
GitHub Copilot app
| App navigation | Native conversation | SPI Watch canvas                 |
|                |                     | Place navigation                |
|                | Question            | Today / service / environment   |
|                | Tool activity       | Rows open here, in place        |
|                | Answer              | Evidence and context review     |
|                | Native composer     | Saved reading / Load newer      |
```

The canvas is the only extension-owned surface in that sketch. No claim is made that the extension can replace native navigation or insert arbitrary native controls.

The prototype opens in the real Browser side panel. Its "Host fit" page is a labelled placement diagram, not a simulated working Copilot client.

### Three journeys, one work surface

| Journey | Operator's question | Successful exit |
|---|---|---|
| Daily triage | What needs my attention, and what was not read? | A supported action/cause, not a misleading healthy summary. |
| Diagnosis | What proves this conclusion, and what is only inferred? | Relevant source evidence with its age, gaps and a preserved path back. |
| Prepare native work | What should I ask, with which scope and evidence? | A reviewed, copyable request; no implicit session creation or operational permission. |

The recommended baseline is **recorded readings + Copy request**. Live collection and native Send remain later capabilities; they do not have to work to settle this interaction design. Labels always distinguish a reading from an operational action and a copied request from a delivered message.

## 2. Information architecture

Production navigation:

- **Today**: Yours and Forks.
- **Service**: current service with a service selector.
- **Environment**: state, usage and timeline.
- **Upstream**: Open upstream, Queued and Synced; By fork and By change.
- **Evidence**: all sources or the gaps behind a selected value.

Template, Releases and program-wide Security follow as secondary destinations; they reuse the same page/row grammar. The first prototype uses the service Security tab and a Template row to demonstrate the approach rather than pretending all pages are implemented.

Inside a service: Overview, Upstream, PRs and issues, Runs, Security, Work. "Work" deliberately replaces the ADE's Threads tab: it lists native session references when known, not a second journal.

Navigation never silently changes the active Copilot conversation or its repository. Reading a different service is not permission to move a worktree.

## 3. Layout and responsive behavior

| Canvas width | Layout |
|---|---|
| 960 px and above | Full row grid; fleet rail on one row; contextual facts may share a line |
| 600-959 px | Fleet rail wraps into a labelled vertical sequence; row status remains explicit |
| 420-599 px | Two-line rows, compact navigation, secondary detail below the subject |
| 360-419 px | Single-column flow and facts; no page-level horizontal scroll; dialogs fill the available width |

These are proposed container breakpoints for Copilot, not the ADE's desktop-window thresholds. The original 520 px minimum reading layout must be adapted because a side panel can be narrower. In the host-fit spike the canvas measured 791 to 924 CSS px at 1.5x display scale. The narrowest width the host allows was not measured, so the 360 px floor remains a design requirement to verify in stage B.

The prototype uses its actual container size and also offers a 520 px design-review frame. Focus, touch targets and text remain usable below it.

Page anatomy:

1. Compact SPI Watch identity, profile and Recorded reading / Live observations indicator.
2. Place navigation.
3. Page title, optional source-gap link, context-specific actions.
4. One calm line or concise operational reading.
5. Flow, tabs and one ordered body.
6. Persistent sweep footer.

There is no full-height SPI sidebar inside the canvas, no second permanent inspector, and no permanent canvas composer.

## 4. Visual language

### Typography

Use the host's injected `--font-sans` and `--font-mono` variables, with Segoe UI and system fallbacks. These variables were observed in the spike; they are not a documented contract, so every use keeps a fallback. Body 13-14 px; page titles 22 px; section labels 12 px. Use tabular numerals for statuses and times. Monospace is for revision IDs and branch names, not all data.

### Surfaces

Three levels only: base, raised rows/cards, and selected/expanded content. Thin borders separate structure. Avoid large tinted health cards. A red result is not a reason to wash a whole page red.

The standalone prototype includes light/dark review controls. A production canvas follows host theme tokens rather than keeping a separate preference.

**Observed theme behavior (spike, light mode; not a documented contract).** The host marks the page root with `data-color-mode`, `data-theme-tone`, `data-light-theme` and `data-theme-source`. With a CSP that allows inline styles (`style-src 'self' 'unsafe-inline'`), all 12 probed variables resolved; with `style-src 'self'`, none did. The retest also widened sampling from the root to root-or-body, so the cause, inline host injection blocked by the stricter CSP, is inferred and strongly supported, not directly observed. The production CSP keeps the allowance. The 12 variables are:

- `--font-sans`, `--font-mono`;
- `--text-color-default`, `--text-color-muted`, `--text-color-link`;
- `--background-color-default`, `--background-color-muted`;
- `--border-color-default`, `--border-color-control-rest`;
- `--outline-color-focus-default`, `--color-focus-outline`;
- `--background-color-button-default-rest`.

Map SPI surfaces and control borders to these with fallbacks. Keep SPI's semantic status colors (red, amber, blue, green) as SPI-owned values checked for contrast against both host tones. Dark-mode resolution and live theme switching are a stage B check.

### Semantic color

| Meaning | Treatment |
|---|---|
| Blocked, failed, stopped | Red icon/word and section edge |
| Action needed, partial read, maintenance | Amber mark and explicit label |
| Running | Blue mark and progress text |
| Complete and good | Green check/word, never inferred from missing data |
| Passive or waiting | Neutral text |
| Selected or navigable SPI item | Restrained teal/accent focus |

Color is never the only signal. "Stopped", "Not read", "Running" and "Passing" remain text.

### Flow cells

Upstream, Sync PR, Integration, Main and Environment are the primary rail. Template, Release, Dependabot and Other PRs are secondary doors. Keep their distinction; they are not nine identical KPI cards.

In the narrow prototype the primary rail stacks rather than drawing a compressed, misleading network of arrows. The ordering remains explicit. Main is not a navigation button; a failing Main may filter Today in a later full implementation.

## 5. Screen designs

### Today / Yours

Title: Today. Partial reads add a "2 not read" link to Evidence, not a reassurance banner.

The flow is followed by Yours and Forks. Yours has Blocked, To do, Automation, Backlog and Activity, in that order. Pending native-work references, once supported, sit outside counted groups.

The illustrative scenario has:

- One blocked environment operation.
- One halted entitlements sync.
- Three template dispatches to consider.
- Existing integrations waiting for the environment, not three additional operator actions.

Thus a complete read says **2 blocked / 3 to do**. The partial fixture says **2+ blocked / 3+ to do**: explicit lower bounds on blocked decisions and fork dispatches. The group can separately say "2 observed decisions" for its two displayed blocked rows. Those are status units, not the number of cards or affected services.

Rows open inline and disclose cause, known evidence, missing evidence, next step and Ask about this. The read-only integration does not present a live Rerun button.

### Today / Forks

A compact service matrix, with stopped/actionable forks first. Selecting a service opens its home. The prototype shows five illustrative rows and explicitly groups the other eight; it does not pretend to enumerate the entire fleet.

### Service / entitlements

Header names the repository and current landing context only when there is a known native work link. The service has its own smaller flow and six tabs.

Overview shows the halt with its filter entry, affected branch and suggested destination. Asking about it creates a reviewed context draft. It does not immediately create a code session.

Runs shows observed attempts and decisive results. Security separates shipped SPI, shipped upstream, and tests/tooling. Work shows that no native session is linked until there is an authoritative link.

### Environment

One status line: In maintenance, In use, Usage unknown or Idle. Maintenance outranks usage. Do not use "Ready" as a synonym for "Idle".

The illustrative maintenance state names a failed Refresh and the waiting forks. A labelled timeline distinguishes maintenance, measured borrows and run outcomes. Clicking a run opens inline detail.

The prototype's timeline is schematic and explicitly has no proportional-duration claim. Production bars must use real timestamps, not decorative widths.

The next step is "Inspect the first attempt" or Ask about this, not a one-click operational fix.

### Upstream

Three stages: Open upstream, Queued and Synced. Queued opens for a stopped sync. Stage selection and By fork/By change survive navigation within the session.

An open upstream MR is possible future work, not a promised arrival. Synced does not mean on main. A multi-fork similarity group is not one proven shared change.

An incomplete list says `?` or a proven lower bound such as `12+`. Counts are stage-specific and never sum unrelated sources.

### Evidence

This is a first-class page, not a tooltip graveyard.

Show:

- Snapshot revision and sweep time.
- Source, observed time, current status and affected values.
- Whether a failed refresh retained older evidence.
- Why a count is a lower bound or unknown.
- What was omitted from a packed context record.

An individual value opens **Selected sources**, limited to that claim's dependencies. A separate **Show all sources** control broadens the scope. Sources / Gaps is a filter *within* that scope; toggling it must not silently discard the selected subject. A source may be complete while an unrequested deeper log remains an explicit omission.

Return restores the page, service, tab, upstream stage/grouping, expanded rows, scroll position and originating control. A global Evidence visit has no fabricated back destination. If a newer reading removed that subject, return to its page heading and announce that it is no longer present.

## 6. Ask about this: exact interaction

| Moment | Canvas | Native chat |
|---|---|---|
| Before | Open row with source links and Ask about this | Unchanged |
| Prepare | Review dialog: subject, scope, snapshot, read time, bounded evidence, editable question | Unchanged |
| Another reading is committed | "Another reading is available (swept …)"; original context and question stay fixed. A higher revision is not called newer evidence | Unchanged |
| Review newer evidence | Side-by-side old/new identities, times, facts and omissions; question remains untouched | Unchanged |
| Use newer context | Replace the evidence only after explicit acceptance; cancel keeps the old evidence | Unchanged |
| Close / Escape | Keep one draft and expose Review draft; do not silently discard the edited question | Unchanged |
| Ask about another subject with a draft open | Resume the retained draft and explain that it must be discarded before replacement | Unchanged |
| Discard draft | Clear the draft through a distinct action, not the normal close gesture | Unchanged |
| Copy request | Copy the exact reviewed question plus visibly labelled evidence; report "Copied; nothing sent" | Unchanged until the operator chooses where to paste |
| Clipboard unavailable | Keep the draft; show the same complete, selectable request and the error | Unchanged |

**Copy request** is primary; **Preview request** exposes the exact text without copying. An empty question has an inline error and cannot be copied or previewed. No native clipboard or send action occurs merely because the dialog opens.

```text
Review context                         Keep draft
Shared environment / Environment
Captured: partial:r184 / observed 09:24

Another reading available (swept …)    Review
Your question [edited text stays here]
Evidence [expand the exact request context]

Discard draft           Preview request   Copy request
```

In the context comparison, **Use newer context** and **Keep captured context** are explicit. Each side shows revision and observation time, and a candidate observed earlier than the captured evidence is labelled **older observation**. Accepting re-checks the current reading and the draft version: if a third reading arrived during review, nothing is replaced and the comparison is rebuilt, becoming the "Subject absent" refusal if the subject is gone. New profile/subject mismatches are refusals, not substitutions. The prototype's "Simulate newer snapshot" control is labelled as a design exercise; it increments a sample revision without claiming a live observation.

The dialog is a temporary review surface, not a second chat composer. Close/Escape restores focus to the originating Ask button when present, otherwise Review draft. The evidence disclosure is untrusted context, not hidden instructions. The production draft belongs to the owning conversation and is saved to the integration store 500 ms after typing pauses and on blur, close, Copy and Send (architecture §8), so it survives an extension reload or app restart; a reload shows the same draft and question when the canvas reopens. The design prototype keeps it in page memory only and explicitly loses it on reload. In the host-fit spike:

- the agent prepared a draft;
- a copy taken before editing carried the exact subject, snapshot key and evidence rows;
- the operator then edited the question;
- a draft for another subject was refused while the edit was kept.

While typing, the editor shows **Saving…**, **Saved** or **Not saved: retry**. Only **Saved** text is guaranteed to survive a reload or a closed panel. Unsaved text stays in the editor while the page is mounted, and Copy uses the text as shown.

### Optional native Send, not a baseline dependency

If later validated, **Send to this conversation** can replace Copy as the primary action without changing context review. Pending disables repeated submission. An admission receipt says "Queued", not "Answered"; a timeout says "Delivery unknown" and preserves the attempt identity without automatic retry. An unavailable capability leaves Copy working. Merely making Send a UI button is not proof of human-only authority.

For code work, prepare a separate scoped request with the target repository and base. Do not combine "explain this" with implicit permission to edit, push or open a request.

## 7. Reading states

| State selector in prototype | Design rule |
|---|---|
| Partial read | Keep proven facts; link gaps; no fabricated green |
| Complete | Same operational problems with complete evidence; not a claim that a recording is current |
| Calm | Recorded: "No action identified in this reading". Future live: "No action needed" only on a complete, fresh read with no actionable items |
| First read | Recorded: "Choose a saved reading". Future live: "Reading the fleet." No old counts or placeholder zeros |
| Stale | Saved state labelled as old; age does not reset on rerender |
| Offline | Saved view remains. Recorded: offline at capture, Load newer reading remains available. Future live: Read again is unavailable. Neither implies a connection |
| Offline + partial | Both labels remain; disconnection must not erase unread-source badges or convert lower bounds to exact counts |

Only in **Future live layout**, Read again simulates the sequence **saved snapshot -> reading progress -> committed replacement**. It is labelled as a prototype behavior and makes no network call. The saved view remains visible during the simulated read.

The simulation does not alter source truth until it commits. Partial and complete scenarios are distinct; a disconnected snapshot is not silently made fresh.

### Setup and refusal states

| Condition | Exact reading/action pattern |
|---|---|
| No saved reading | "Choose a saved reading." Preview its fleet, origin, schema and capture time before accepting it. No zeros or “No action needed”. |
| Incompatible recording | "This reading uses an unsupported schema." Keep the last valid view; choose another recording. Never silently migrate/delete it. |
| Profile mismatch | "This evidence belongs to a different profile." Keep the draft with its original profile and offer returning there; never merge evidence across profiles. |
| Source authorization failure | Name the source and retained observation time, link affected claims, offer its supported connection flow. No global disconnect of healthy sources. |
| Operator identity unresolved | Use "Needs attention" with unknown ownership rather than asserting the items are "Yours". |
| Source fails after a good read | "Last attempt failed; showing saved evidence." Keep the observation age; a new arrival time is not a new successful observation. |

Reading mode controls the footer: a recorded reading offers **Load newer reading**; live mode offers **Read again**. The visual study's Read again is explicitly simulated. Environment status remains Maintenance / In use / Usage unknown / Idle, independently of connection status.

### Extension and store states (v0.5)

These come from the in-process architecture (architecture §5 and §8). They are specified here, but the v0.4 prototype has no frames for them.

| Condition | Exact reading/action pattern |
|---|---|
| Connection lost (extension stopped or restarted) | If the host keeps the page mounted, it keeps the last rendered reading, marked **Disconnected**, with the neutral banner "Connection to SPI Watch lost: reopen SPI Watch". The draft's question and evidence stay selectable for Copy, and the banner says nothing can be saved until reopened. Shown only after two failed reconnect attempts over about 3 s. If the host removes the page instead, reopening shows the draft as last **Saved**. |
| Draft save pending or failed | A quiet status next to the question: **Saving…**, then **Saved**, or **Not saved: retry** with a Retry button. Unsaved text stays in the editor. |
| Draft changed elsewhere (`draft_changed`) | "This draft changed elsewhere." Show both versions side by side, with **Keep mine** or **Use the other**. Nothing is overwritten silently. |
| Store busy (`store_busy`) | Treated like a failed save: automatic retry within 1.5 s, then **Not saved: retry**. Never a blank view. |
| SPI Watch updated (`store_incompatible`) | "SPI Watch was updated: reopen it." The reading stays visible; unsaved text stays selectable for copying. |
| Unreadable or newer store at startup | "SPI Watch cannot open its saved data (newer or damaged)." Name the folder and offer instructions. No empty dashboard and no automatic reset. |
| Store has a newer schema | "SPI Watch was updated elsewhere: update this installation and reopen." No reset is offered, and the reading and any unsaved text stay visible for copying. |
| Store damaged or unreadable | "SPI Watch cannot read its saved data." Offer **Start a new store**, which keeps the damaged file as a backup and never deletes it. Show the drafts that will be left in the backup, with Copy for each, or "Drafts could not be read; they remain in the backup file." If another conversation still holds the file: "Close SPI Watch in other conversations, then try again." |
| Empty slot, drafts exist in other conversations | The draft area offers **Drafts from other conversations**, listing subject, profile, snapshot and "last active" (never "abandoned"). Each offers Copy, **Use in this conversation** or Discard. Nothing is attached automatically. |
| Draft moved away (`draft_moved`) | In the source conversation: "This draft was moved to another conversation." Any unsaved text stays visible and selectable for Copy beneath the notice until dismissed; then the slot is empty. No conflict dialog is shown. |
| SPI Watch busy (`extension_busy`) | A transient "SPI Watch is busy: try again" next to the control that failed. No state changes, and nothing is retried silently. |
| Clear old drafts | An explicit action in the drafts list that offers drafts not active for at least 7 days. The confirmation names the count and warns that a draft open in another conversation would also be removed. It never runs automatically. |
| Recording older than the current one | "This reading is older than the one loaded (swept …). Load it anyway?" Cancel is the default. |
| Same recording already loaded | "This reading is already loaded." Nothing changes. |
| Current reading changed during preview | The preview refreshes against the new current reading, with the older-reading warning if it now applies, and asks again. A confirmation always refers to what it replaces. |
| Another reading was loaded elsewhere | Footer notice: "Another reading was loaded (swept …)"; captured drafts keep their keys. The neutral wording is deliberate: a newer revision is not necessarily newer evidence. |

### Entry & recovery storyboard

The default canvas is **Recorded reading**. Its footer opens **Entry & recovery**, also available in the design-review toolbar. A separate **Future live layout** selector exposes the simulated live design; it is never enabled implicitly by a scenario change. A recorded Calm state says "No action identified in this reading", not current reassurance. Recorded offline means disconnected *at capture* and does not prevent choosing another local recording.

| Frame | Before / decision | Outcome shown |
|---|---|---|
| Recording preview | No reading, or an existing valid one. Show candidate origin, fleet/profile, schema and observation time; the origin is a claim, not verified live provenance. | Open only after schema/profile review; cancel leaves the previous reading and draft unchanged. |
| Compatible accepted | Candidate passes the proposed contract checks. | Replace the whole reading atomically; retain captured drafts at their original keys and offer explicit context review. |
| Incompatible refused | Example schema `99`, unsupported by schema `1`. | Explain the mismatch; keep the last valid view. Choose another recording or cancel; no silent migration, deletion or credential request. |
| Profile switch with a draft | Confirm **Keep draft and switch** or **Cancel**. | The one conversation-owned draft is suspended and labelled with its old profile. It occupies the single slot until return or explicit discard; no new-profile evidence can replace it. |
| Subject absent from newer reading | A retained draft's subject is missing in the candidate. | Show "Subject absent from the newer reading"; keep the old draft, permit historical copy, and do not guess a replacement subject. |

These are clickable, annotated **design frames**, not file import, profile-switch or persistence code. Their before/after states make the baseline reviewable without building the integration.

## 8. Intentional departures from the ADE

| ADE behavior | Copilot proposal | Reason |
|---|---|---|
| SPI owns the sidebar and thread tree | Native Copilot owns navigation and work sessions | Avoid two competing desktops |
| Sweep status in SPI sidebar footer | Sweep status in canvas footer | No extension-owned global sidebar |
| Thread opens in the center | Handoff goes to the adjacent native conversation | Keep one conversation engine |
| Thread right panel has Reading/Evidence | Canvas remains the domain reading/evidence surface | No nested third inspector |
| Scope moves Asking into an ADE-owned worktree | Prepare a native coding-session handoff | Worktree ownership belongs to the host |
| Credential-free agent execution | Not assumed equivalent | Native session permissions must be evaluated separately |
| Six service tabs end with Threads | Final tab is Work references | Do not mirror unobservable native lifecycle |

Unchanged: core-computed words/counts, no unread zeros, inline row expansion, context captured at send/review time, upstream ownership rules, and explicit human decisions.

## 9. Accessibility and interaction acceptance

- Use actual buttons, links, headings, tables/lists and labelled form controls.
- Every icon-only control has a name; status does not depend on hover.
- Minimum 32 px controls in dense toolbars, 40 px primary row actions.
- Visible keyboard focus, logical tab order, no nested interactive controls.
- Native dialog focus containment, Escape close, and focus restoration.
- Tabs have associated panels and roving keyboard focus; activating a tab must not strand focus on the document body.
- Announce refresh and handoff outcomes in a polite live region; no stream of every timer tick.
- Respect reduced motion. No required animation.
- Preserve expanded row and keyboard focus across a snapshot update when its subject still exists.
- Check light/dark contrast, 200% zoom, and 360/520/960 px containers.
- Interactive field/button outlines use a distinct control-border token; decorative separators may remain quieter. Check non-text control/focus contrast separately from text contrast.
- A long repository name or missing source must wrap without hiding the state.

## 10. Prototype review path

1. Start on Today with Partial read selected.
2. Observe Recorded reading and Load newer reading. Open Entry & recovery and compare accepted/refused candidates, profile-switch and subject-missing frames.
3. Expand Shared environment; read the distinction between observed failure and likely cause.
4. Use Ask about this; edit the question and preview the exact copyable request.
5. Simulate a newer snapshot inside context review. Compare, cancel, then accept; confirm the edited question is preserved. Keep and reopen the draft.
6. Open entitlements from Forks; examine Overview and Work.
7. Open Environment and inspect the first Refresh attempt.
8. Switch Upstream stages and By change.
9. Enter Evidence from a row, toggle Gaps without losing its scope, then return to the same expanded row/control.
10. Try Calm, First read, Stale, Offline and Offline + partial; then explicitly select Future live layout and compare its labels/actions.
11. Try 520 px and both themes.
12. Read Host fit and Architecture. The Architecture view shows the superseded v0.4 service model (see §11, "Known departures"); compare it with architecture §3 and §5 for the v0.5 model.

## 11. Prototype validation evidence

The v0.4 study was exercised as a standalone HTML file in the existing Browser preview. No extension, importer, profile service, source connection or production integration was built.

| Check | Recorded result | What it establishes |
|---|---|---|
| Baseline, context and recovery storyboard | 37/37 assertions passed | Recorded/live separation, explicit lower bounds, preview/accept/refuse design frames, retained draft and question, explicit context replacement/cancel, stale-candidate refusal, empty-question refusal, exact preview and simulated-read commit behavior. Profile switching and import remain annotated frames, not implemented operations. |
| Evidence/navigation regression | 14/14 assertions passed after a keyboard-focus correction | Scoped sources, scope-preserving gap filters, explicit fleet scope, expanded-row/focus return, associated tabs/panels, and Arrow/Home/End focus. A same-destination flow tile no longer receives the tab's keyboard focus. |
| Page/container matrix | 420/420 cases passed | Five pages x seven scenarios x two reading modes x three measured content widths (360/520/960 px) x two themes; no measured content overflow or unsupported calm/first-read/offline action. |
| Entry & recovery frames | 30/30 width/theme cases passed | Five annotated frames x three content widths x two themes; each selected frame renders without measured content overflow. |
| Placement/architecture sketches | 12/12 width/theme cases passed | No overflow in the two explanatory review views. |
| Sampled text contrast | 32/32 semantic color pairs >= 4.5:1; minimum 4.57:1 | Includes semantic text on status-tinted backgrounds as well as neutral surfaces. This is a sampled token check, not every possible rendered pixel/state. |
| Sampled control/focus contrast | 8/8 pairs >= 3:1; minimum 3.24:1 | Distinct field/control borders and focus colors on the sampled surfaces. |
| Clipboard refusal | Error visible; exact selectable request retained and keyboard-focusable | Failure was injected only in page memory. The system clipboard was not written. |
| Earlier review/action geometry (v0.3) | Sampled row and dialog actions measured 40 px high; footer remained visible | The earlier comparison dialog fit the observed 703 x 1032 px preview viewport. This geometry check was not repeated for v0.4. |
| Visual inspection and syntax | v0.4 recording-preview screenshot inspected; final inline script parses | The new entry design is visually reviewable; no backend behavior is implied. Earlier light/dark comparison screenshots belong to v0.3. |

Artifact fingerprint (SHA-256, recorded 2026-12-04 01:12 UTC):

`56941ae4c61fd447983a3c61556aee5a881718053eacfeacaac990e2995b28cb`

The matrix tests **content containers**, not emulated host viewports. Browser zoom at 200%, screen-reader behavior, user comprehension, and real extension theme integration remain unverified. Current check counts replace, rather than add to, the earlier versions; the explicitly labelled v0.3 geometry observation is retained as historical evidence.

For review, follow §10 and inspect the Entry & recovery frames, newer-context comparison, Evidence return path, and Offline + partial scenario. Setup/import, profile switching and subject disappearance have clickable annotated frames, not real importer/profile/persistence behavior. Optional native Send remains specified but unimplemented. Draft persistence across page reload is intentionally not implemented.

### Known departures of the v0.4 prototype from the v0.5 contract

The prototype is kept byte-identical to the reviewed v0.4 study (fingerprint above), so these differences are documented rather than edited:

- Its **Architecture** view shows the superseded v0.4 model: a shared local service per profile, a versioned local protocol, and a service that owns collectors and send admission. Architecture §3 and §5 replace it with the in-process model. Do not use that view as the v0.5 reference.
- Below 600 px its brand bar hides the **profile** label. The v0.5 rule is that the active profile and reading mode stay visible at every width, so a narrow layout must wrap or abbreviate the label, never hide it.
- It has no frames for the extension and store states listed in §7.
- Its context notice says "Newer snapshot available" and "Review newer". The v0.5.1 wording is "Another reading is available (swept …)", because a higher revision is not necessarily newer evidence.
- Its interactive **Review newer** comparison rebuilds the captured subject from the *current* scenario. After switching to Calm, a captured entitlements halt is therefore replaced by Calm's generic sync state instead of being refused as "Subject absent from the newer reading". The specified refusal is shown only in the Entry & recovery storyboard frame. Treat that frame, not the interactive comparison, as the reference.

## 12. What this prototype does not prove

The prototype demonstrates layout, vocabulary, navigation, evidence disclosure and review states only. It does not prove extension registration, real collection, native send delivery, live session linking, operational authority, SQLite packaging or cross-process recovery. Those belong to the host-fit spike and later acceptance checks.

In particular, no screen-reader or user evaluation is recorded here. The Copilot host-fit run is recorded separately in [spike-results.md](spike-results.md). It exercised a minimal spike canvas, not this prototype's screens. The future implementation gates in the architecture remain unexecuted. They do not prevent reviewing whether the design is coherent, complete and ready for an implementation decision.
