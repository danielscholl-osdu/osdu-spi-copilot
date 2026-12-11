// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO } from '../layout.mjs';
import { cite, f, tag } from '../ui/evidence.mjs';
import { e } from '../ui/html.mjs';
import { icon } from '../ui/icons.mjs';
import { initial, render, status } from '../ui/recovery.mjs';

export const page = {
  slug: 'design',
  title: 'Architecture',
  description: 'How SPI Watch is designed inside the GitHub Copilot app: the system and its boundaries, the decisions that shape it, what it reuses from SPI Code, recovery from host restarts, one reading shared by the canvas and Copilot, the Ask Copilot handoff, security, and quality targets.',
  demos: ['recovery'],
};

const SPEC = `${REPO}/blob/main/docs/architecture.md`;
const eyebrow = (text, color) => `<div class="mono fs-12 ls-08 upper ${color}">${text}</div>`;
const specLink = (anchor, label, cls = '') => `<a href="${SPEC}#${anchor}" class="mono fs-13 ${cls}">${label}</a>`;
const head = (eb, color, title, link, extra = '') => `<div class="d-flex col gap-10">
<div class="d-flex wrap gap-8-24 jc-between ai-baseline"><div class="d-flex wrap gap-8-16 ai-center">${eyebrow(eb, color)}${extra}</div>${link}</div>
<h2 class="m-0 fs-34 lh-1_15 ls-n01">${title}</h2>
</div>`;

const PRIORITIES = [
  ['database', 'Consistent evidence', 'One published reading, named by its key, for the canvas and Copilot.'],
  ['refresh', 'Resilient by design', 'Saved progress and durable state outlive any process.'],
  ['lock', 'Read-only operation', 'Explicit limits on what SPI Watch can run and reach.'],
];

const box = (ic, title, sub, cls = '') => `<div class="sa-box ${cls}"><span class="sa-h">${icon(ic, 15)}${title}</span><span class="sa-sub">${sub}</span></div>`;

const SYSTEM = `<figure class="sa m-0">
<div class="sa-zone sa-host">
<div class="sa-zh"><span>GitHub Copilot app</span><span class="sa-own">Owned by the host</span></div>
<div class="sa-pair">
${box('sparkle', 'Copilot conversation', 'The agent reasons, investigates and calls SPI Watch tools', 'sa-chat')}
${box('panel', 'SPI Watch canvas', 'Our React page, in a host webview', 'sa-ours')}
</div>
</div>
<div class="sa-pair sa-links"><span><b class="sa-ends">Conversation to host adapter: </b>tool calls · canvas actions · Ask Copilot</span><span><b class="sa-ends">Canvas to canvas server: </b>loopback HTTP and SSE · per-open token</span></div>
<div class="sa-zone sa-ext">
<div class="sa-zh"><span>SPI Watch extension process</span><span class="sa-own">Node 24 · started and restarted by the host</span></div>
<div class="sa-pair">
${box('code', 'Host adapter', 'Tools, canvas actions and the Ask Copilot handoff')}
${box('panel', 'Canvas server', 'Authenticated local routes and change notices')}
</div>
<div class="sa-box sa-core"><span class="sa-h">${icon('layers', 15)}Snapshot service</span><span class="sa-sub">Domain rules, projection, counts, evidence and context packing</span><span class="sa-tag">Deterministic · no model calls</span></div>
<div class="sa-pair">
${box('refresh', 'Collector', 'Eleven areas, each saved as it finishes. Runs only while it holds the lease')}
${box('terminal', 'Exec adapter', 'An exact command allowlist and consented hosts. No shell')}
</div>
</div>
<div class="sa-pair sa-links"><span><b class="sa-ends">Process to store: </b>saved areas · published readings</span><span><b class="sa-ends">Exec adapter to GitHub and GitLab: </b>read-only commands</span></div>
<div class="sa-pair">
<div class="sa-zone sa-disk"><span class="sa-h">${icon('database', 15)}SQLite store</span><span class="sa-sub">One file per user: profiles, saved areas, readings, leases. Outlives every process</span></div>
<div class="sa-zone sa-out"><span class="sa-h">${icon('fork', 15)}GitHub and GitLab</span><span class="sa-sub">Read through gh and glab, with the engineer’s own sign-ins</span></div>
</div>
<figcaption class="sa-cap">
<ul class="sa-key m-0 p-0" role="list"><li class="sa-k-host">Owned by the host</li><li class="sa-k-ours">SPI Watch code</li><li class="sa-k-disk">Durable state</li><li class="sa-k-out">Outside systems</li></ul>
<p class="m-0"><b class="c-ink">The snapshot service gives one interpretation of the evidence.</b> The host adapter and the canvas server both read through it, so the canvas and Copilot never rebuild the facts on their own.</p>
<p class="m-0">The planned logical view. Each conversation runs its own process against the one store, and several run at once. With no SPI Watch canvas or tool in use, nothing collects: no daemon, no background collection.</p>
</figcaption>
</figure>`;

const TERMS = [
  ['Reading', 'One published picture of every Azure SPI Service. Each source keeps its own time and failures.'],
  ['Sweep', 'One collection pass across GitHub and GitLab, minutes long, that builds the next reading.'],
  ['Checkpoint', 'An area’s result saved the moment it finishes, so a stopped process loses little.'],
  ['Lease', 'A time-limited claim: one collector per profile. A process that loses it cannot write.'],
];

// [decision id, the road not taken, the choice, why, what drove it, findings]
const DECISIONS = [
  ['D4', 'An app extension with a sidebar entry', 'A session extension', 'The app tier is closed to outside packages on our account. The session tier is open.', 'Platform constraint', ['F1', 'F2']],
  ['D3', 'One long collection held in memory', 'Saved, resumable collection', 'A sweep took 43 seconds to 12 minutes in SPI Code. Clearing or deleting a chat kills the process at once. In the slice 0 test, saved jobs resumed every time.', 'Platform constraint', ['F24', 'F27', 'F29']],
  ['D7', 'SPI Code’s existing views', 'A React canvas, written fresh', 'Readings arrive while the engineer works. React’s state-driven rendering makes it easier to update in place while keeping focus, scroll and open cards.', 'Product need', []],
  ['D6', 'A separate MCP server', 'Native extension tools', 'Everything stays inside the Copilot app, and the agent can drive the canvas it shares.', 'Engineering principle', ['F1', 'F10']],
  ['D1', 'A dependency on SPI Code', 'An independent application', 'Proven code is copied and owned, with its source recorded. SPI Code need not be installed.', 'Engineering principle', []],
  ['D10', 'Write actions on programs', 'Strictly read-only', 'Reruns, merges and dispatches stay out of scope. The allowlist has no write shape.', 'Engineering principle', []],
];

// [technology, role, the part a finding shows, the rest, that finding]
const TECH = [
  ['TypeScript on Node 24', 'Extension and domain code', '', 'The runtime the host provides. The domain code copied from SPI Code is already TypeScript.', ''],
  ['Copilot SDK', 'Agent tools and the canvas', 'One process registers both.', 'The handoff into the chat is still to prove.', 'F1'],
  ['React, built by Vite', 'The canvas', '', 'Escapes text by default, and is the UI code the factory’s agents know best.', ''],
  ['node:sqlite', 'Durable state', 'Built into the runtime, so there is no native module to ship.', '', 'F13'],
  ['Loopback HTTP and SSE', 'Canvas transport', 'The canvas loads as a local page.', 'Server-sent events will announce each new reading.', 'F11'],
  ['gh and glab', 'Collection and sign-in', 'Sign-in checks for the engineer’s existing accounts passed from the extension, on one machine.', 'SPI Watch never handles their tokens.', 'F16'],
];

const REUSE = [
  ['rk-carry', 'Carried forward from SPI Code', ['Schemas and the domain model', 'Evidence and count rules', 'Read-only collectors and the GraphQL budget', 'Leases and the fenced snapshot commit', 'Projection and tool handlers']],
  ['rk-build', 'Built for SPI Watch', ['The host adapter and Ask Copilot handoff', 'The React canvas', 'Authenticated loopback transport', 'Publishing from saved areas', 'Profiles kept in the store, not a config file']],
  ['rk-drop', 'Left behind', ['Write actions: merges, reruns, dispatches', 'Its own conversation engine; Copilot’s chat replaces it', 'The Electron desktop shell and setup flows']],
];

const PACK = ['The subject, by kind and natural key', 'The SnapshotKey of the reading', 'Each source’s observation time', 'The evidence rows, within a size limit', 'What is missing or failed', 'The question for that card'];

const VARIANTS = [['Inline', 'Evidence in the message text'], ['Attached', 'Evidence as an attachment'], ['Staged', 'Evidence staged in the composer; you send']];

const CONTROLS = [
  ['terminal', 'Constrained execution', 'Eight allowlisted gh and glab command shapes, query-only GraphQL, and only the hosts and accounts the engineer approved before the first sweep. Argument arrays, never a shell.'],
  ['lock', 'Authenticated local transport', 'Loopback only. A fresh token for each canvas open, Host and Origin checks, strict request limits and a tight content policy.'],
  ['user', 'Credential separation', 'The existing gh and glab sign-ins do the work. No GitHub or GitLab token is read, stored, logged or returned, and command output is redacted.'],
  ['shield', 'Conversation privacy', 'SPI Watch does not subscribe to conversation events, collect chat history or store chat content.'],
  ['alert', 'Untrusted source content', 'Issue, pull request and log text is shown as text and labelled untrusted in tool results and handoffs.'],
  ['check', 'Human-controlled handoff', 'Only a person presses Ask Copilot. It is never an agent canvas action.'],
];

const ALLOWED = ['gh api --hostname &lt;host&gt; &lt;path&gt; [--jq &lt;expr&gt;]', 'gh api --hostname &lt;host&gt; --paginate &lt;path&gt; --jq &lt;expr&gt;', 'gh api --hostname &lt;host&gt; --allow-escape-sequences &lt;path&gt;', 'gh api --hostname &lt;host&gt; graphql -f query=&lt;q&gt;', 'gh auth status --hostname &lt;host&gt;', 'glab api --hostname &lt;host&gt; &lt;path&gt;', 'glab api graphql --hostname &lt;host&gt; -f query=&lt;q&gt;', 'glab auth status --hostname &lt;host&gt;'];
const BLOCKED = ['Every other gh and glab subcommand, such as gh run', '-X, --method, -F, --input', '-f on a REST path (turns a GET into a POST)', 'any GraphQL mutation, on either CLI'];

// [figure, kind of target, what, why]
const TARGETS = [
  ['Under 1 s', 'Response budget', 'Canvas opens', 'The open call returns without waiting on the store. Rendering the reading is measured separately.'],
  ['Under 2 s', 'Response budget', 'Tools and actions', 'A sweep runs as a job and returns a receipt at once.'],
  ['5 s', 'Polling interval', 'Store poll', 'How often an open canvas’s process checks for a new reading. Not an end-to-end latency: a notice and a fetch follow.'],
];

// [quality, what the design promises, the checks that test it]
const QUALITIES = [
  ['Reliability', 'A stopped sweep loses at most the area in flight and never publishes half a reading.', ['C3']],
  ['Honesty', 'A missing or failed source never shows as 0, green or “No action needed”.', ['C2']],
  ['Consistency', 'Once the canvas refreshes, tools and the canvas name the same reading. Until then, a stale follow-up is refused.', ['C5', 'C6']],
  ['Concurrency', 'One collector per profile. A process that lost its lease cannot write.', ['C4']],
  ['Responsiveness', 'The response budgets above hold while a sweep runs.', ['C14']],
  ['Security', 'Every command matches the allowlist and every local request is checked. No token or chat text is kept, and no chat event is subscribed.', ['C10', 'C11', 'C12', 'C13']],
  ['Maintainability', 'Domain, collection and store code never import host types. Only the extension package talks to the SDK.', ['Boundary check']],
];

const OPEN = [
  ['Q8', 'Does collection run on a timer, and how often?', 'API use, freshness and runtime cost'],
  ['Q9', 'Where do the active profile and the reading’s key show in the canvas?', 'How visible the evidence trail is'],
  ['Q10', 'Do code and tool names keep “sweep” while the canvas says “read”?', 'One vocabulary for code and product'],
  ['Q11', 'How does Upstream filter about 90 open merge requests by fork?', 'Usability at fleet scale'],
];

export function body() {
  return `<section class="mw-1120 mx-auto p-56-32-40 d-flex col gap-16">
<div class="d-flex wrap gap-12 ai-center"><span class="d-iflex ai-center gap-6 mono fs-13 ls-06 upper c-teal">${icon('database', 14)}Architecture &amp; Platform · Architecture</span><span class="mono fs-12 r-pill p-3-10 b-dash-muted c-soft">Designed · not built yet</span></div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02">One source of evidence. Two ways to work with it.</h1>
<p class="m-0 fs-19 c-soft">SPI Watch is a session extension inside the GitHub Copilot app. It reads GitHub and GitLab through the engineer’s own sign-ins, keeps what it learns in a local store, and gives the canvas and Copilot the same reading. Deterministic software owns the facts; Copilot investigates them.</p>
<ul class="ap m-0 p-0" role="list">
${PRIORITIES.map(([ic, title, text]) => `<li><span class="ap-h">${icon(ic, 16)}${e(title)}</span><span>${e(text)}</span></li>`).join('\n')}
</ul>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
${head('System architecture', 'c-teal', 'How SPI Watch fits together', specLink('1-shape', 'Spec: architecture §1'))}
<p class="m-0 c-soft">The host owns the workspace, the conversation and the extension lifecycle. SPI Watch owns the application logic, the operational evidence and how that evidence is presented. <a href="platform.html">Capabilities</a> shows the generic extension model; this is how SPI Watch fills it in.</p>
${SYSTEM}
<dl class="tm m-0">
${TERMS.map(([t, d]) => `<div><dt>${e(t)}</dt><dd>${e(d)}</dd></div>`).join('')}
</dl>
</div>
</section>

<section class="bg-ink c-mist-3 dc">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-28">
${head('Architectural decisions', 'c-teal-bright', 'The choices that shape SPI Watch', specLink('decisions', 'Spec: the decisions table', 'c-azure-light'))}
<ul class="nb-list d-grid cols-fit-300 gap-16 m-0 p-0" role="list">
${DECISIONS.map(([id, not, chose, why, drv, fs]) => `<li class="nb b-night-line bg-night-2 r-12 p-20"><span class="dc-id">${id}</span><p class="nb-not"><span class="sr-only">Instead of: </span><s>${e(not)}</s></p><p class="nb-yes">${e(chose)}</p><p class="nb-why">${e(why)}</p><p class="dc-drv"><span>${e(drv)}</span>${fs.length ? cite(...fs) : ''}</p></li>`).join('\n')}
</ul>
<p class="m-0 fs-18 c-mist-2">Each decision traces to a product need, a platform constraint or an engineering principle.</p>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-28">
${head('Technology and reuse', 'c-azure', 'Carry forward what works. Rebuild what changes.', specLink('2-what-is-copied-and-what-is-not', 'Spec: architecture §2'))}
<ul class="rk m-0 p-0" role="list">
${REUSE.map(([cls, title, items]) => `<li class="${cls}"><h3 class="m-0 fs-18">${e(title)}</h3><ul class="m-0" role="list">${items.map((x) => `<li>${e(x)}</li>`).join('')}</ul></li>`).join('\n')}
</ul>
<div class="d-flex col gap-10">
<h3 class="m-0 fs-22">What it is built with, and why</h3>
<table class="tc" role="table">
<caption class="sr-only">Technology choices, their role and why each fits</caption>
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Technology</th><th scope="col" role="columnheader">Role</th><th scope="col" role="columnheader">Why it fits</th></tr></thead>
<tbody role="rowgroup">
${TECH.map(([t, role, seen, rest, fid]) => `<tr role="row"><th scope="row" role="rowheader" class="mono">${e(t)}</th><td role="cell" class="tc-role" data-label="Role">${e(role)}</td><td role="cell" data-label="Why it fits">${seen ? `${e(seen)} <span class="ev-row">${tag('obs')}${f(fid)}</span> ` : ''}${e(rest)}</td></tr>`).join('\n')}
</tbody>
</table>
</div>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-22">
${head('Resilient collection', 'c-azure', 'What happens when the host restarts SPI Watch?', `<span class="d-flex wrap gap-4-16">${specLink('sweeps', 'Spec: architecture §3')}<a href="${SPEC}#11-recovery" class="mono fs-13" aria-label="Spec: architecture §11">§11</a></span>`, `<span class="ev-row"><span class="ev-lbl">Shown with the slice 0 probe</span>${tag('obs')}</span>`)}
<p class="m-0 c-soft">A sweep takes minutes, and the process can be replaced partway. Clearing or deleting a chat kills it at once <span class="ev-row">${tag('obs')}${f('F27')}</span>, and some background processes stop for no visible reason <span class="ev-row">${tag('obs')}${f('F28')}</span>. In the slice 0 test, every interrupted job resumed from its last save in another process 30 to 37 s later <span class="ev-row">${tag('obs')}${f('F29')}</span>. Saving each area as it finishes means a stopped process loses only the area in flight, and the last published reading stays in the store for the next process to serve.</p>
<div class="rc" data-ui="recovery">${render(initial).replaceAll('<button type="button"', '<button type="button" disabled')}</div>
<noscript><p class="m-0 c-soft">The next steps: the host stops the process and the area in flight is lost; a new process runs only the five unsaved areas; rev 43 is published in one step, with Security marked failed.</p></noscript>
<p id="rc-status" class="sr-only" aria-live="polite">${e(status(initial))}</p>
<p class="m-0 mono fs-13 c-muted">Illustrative. The slice 0 test showed the mechanism with a stand-in job; slice 2 shows it with a real sweep. The 15-minute resume window is our design choice, not a host guarantee; an older unfinished sweep starts over.</p>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-22">
${head('Evidence consistency', 'c-teal', 'Two readers. One version of the facts.', specLink('5-identity-and-consistency', 'Spec: architecture §5'))}
<p class="m-0 c-soft">Every tool result, canvas fetch and handoff carries the key of the reading it came from.</p>
<div class="sk" role="group" aria-label="SnapshotKey, the identity of a reading">
<span class="sk-name mono">SnapshotKey</span>
<div><b>Profile</b><span>Which fleet</span></div>
<div><b>Epoch</b><span>Which generation of the store</span></div>
<div><b>Revision</b><span>Which published reading; increases within a store generation</span></div>
</div>
<p class="m-0 c-soft">A new reading can land between two tool calls. A follow-up passes the key it expects, so a mismatch is refused and re-read, never blended.</p>
<div class="ofx-auto" role="region" tabindex="0" aria-label="Two readers across four steps, scrolls sideways">
<div class="d-grid cols-lanes gap-8 minw-820 fs-14" role="table" aria-label="What each reader holds at each step">
<div class="d-contents" role="row">
<div role="columnheader"><span class="sr-only">Reader</span></div>
<div role="columnheader" class="mono fs-13 c-muted">1 · Copilot asks</div>
<div role="columnheader" class="mono fs-13 c-muted">2 · A new reading publishes</div>
<div role="columnheader" class="mono fs-13 c-muted">3 · Copilot follows up</div>
<div role="columnheader" class="mono fs-13 c-muted">4 · Reconciled</div>
</div>
<div class="d-contents" role="row">
<div role="rowheader" class="fw-700 d-flex ai-center gap-6 c-copilot-deep">${icon('sparkle', 14)}Copilot</div>
<div role="cell" class="bg-white b-line r-8 p-10"><span class="mono">spi_brief</span><br>answers from <b>rev 42</b></div>
<div role="cell" class="bg-white b-line r-8 p-10 c-muted">still holding rev 42</div>
<div role="cell" class="bg-amber-tint b-dash-amber-line r-8 p-10 c-amber-ink"><span class="mono">spi_inspect</span> (expecting rev 42)<br><b>refused: snapshot_changed</b></div>
<div role="cell" class="bg-teal-tint b-teal-line r-8 p-10">re-reads from <b>rev 43</b></div>
</div>
<div class="d-contents" role="row">
<div role="rowheader" class="fw-700 d-flex ai-center gap-6 c-azure">${icon('panel', 14)}Canvas</div>
<div role="cell" class="bg-white b-line r-8 p-10">renders <b>rev 42</b></div>
<div role="cell" class="bg-white b-line r-8 p-10">still shows <b>rev 42</b> until the next 5 s poll and a fetch</div>
<div role="cell" class="bg-white b-line r-8 p-10">loads <b>rev 43</b></div>
<div role="cell" class="bg-teal-tint b-teal-line r-8 p-10">renders <b>rev 43</b></div>
</div>
</div>
</div>
<p class="m-0 mono fs-13 c-muted">Illustrative flow. The two readers are not in lockstep; a difference is caught by key and reconciled.</p>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
${head('Conversation integration', 'c-copilot-deep', 'A question with its evidence attached', `<a href="${REPO}/blob/main/docs/visual-design.md#6-ask-copilot" class="mono fs-13">Spec: visual design §6</a>`)}
<p class="m-0 c-soft">The engineer starts the investigation. SPI Watch packs the evidence and hands it to the conversation that owns the canvas. <a href="canvas-study.html">Canvas study</a> shows what the engineer sees; this is what the system does.</p>
<ol class="ak m-0 p-0" role="list">
<li class="ak-press"><span class="ak-n">1 · Press</span><h3 class="m-0 fs-18">Ask Copilot</h3><p class="m-0 fs-15 c-soft">A person presses it on an open card. Opening a card sends nothing.</p></li>
<li class="ak-pack"><span class="ak-n">2 · Pack</span><h3 class="m-0 fs-18">Capture the evidence</h3><ul class="m-0" role="list">${PACK.map((x) => `<li>${e(x)}</li>`).join('')}</ul></li>
<li class="ak-hand"><span class="ak-n">3 · Hand off</span><h3 class="m-0 fs-18">Into the conversation</h3><p class="m-0 fs-15 c-soft">Always as the engineer’s own message. Slice 0 tests three ways and keeps one only if it works; slice 6 builds it:</p><ul class="ak-var m-0 p-0" role="list">${VARIANTS.map(([n, d]) => `<li><b>${e(n)}</b><span>${e(d)}</span></li>`).join('')}</ul><span class="ev-row">${tag('unv')}${cite('F17', 'F25')}</span></li>
<li class="ak-out"><span class="ak-n">4 · Report</span><h3 class="m-0 fs-18">Say only what is known</h3><dl class="m-0"><dt>Accepted</dt><dd>The host took the request. Not proof it shows in the chat.</dd><dt>Delivery unknown</dt><dd>A timeout. Never resent automatically.</dd><dt>Copy</dt><dd>Offered when the host cannot take the message. Copying from the canvas works. <span class="ev-row">${tag('obs')}${f('F12')}</span></dd></dl></li>
</ol>
<p class="m-0 fs-15 c-soft">An accepted request never silently becomes a confirmed delivery. Slices 0 and 6 settle which states the host can honestly support, such as a staged message or a confirmed In the chat.</p>
</div>
</section>

<section class="bg-ink c-mist-3">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
${head('Security and privacy', 'c-teal-bright', `${icon('lock', 26, 'c-teal-bright')} Read-only by construction`, specLink('9-security-and-privacy', 'Spec: architecture §9', 'c-azure-light'), '<span class="sc-plan">Planned controls</span>')}
<p class="m-0 c-mist-2">SPI Watch supplies evidence for investigation without adding any way to change a program, and without collecting more than it needs.</p>
<ul class="sc-grid m-0 p-0" role="list">
${CONTROLS.map(([ic, title, text]) => `<li><span class="sc-h">${icon(ic, 16)}${e(title)}</span><span>${e(text)}</span></li>`).join('\n')}
</ul>
<div class="sc-edge"><b>The boundary.</b> These controls limit SPI Watch itself. They do not sandbox Copilot, which keeps its normal tools and shell, or any other process running as you, which can reach the same sign-ins, store and port.</div>
<details class="sc-cmds">
<summary>The command shapes, allowed and refused</summary>
<div class="d-grid cols-fit-300 gap-16 mono fs-14">
<div class="b-night-line bg-night-2 r-12 p-20 d-flex col gap-8"><div class="sans fw-700 c-teal-bright d-iflex ai-center gap-6">${icon('check', 15)}Allowed</div>${ALLOWED.map((x) => `<div>${x}</div>`).join('')}</div>
<div class="b-dash-night-muted bg-night-2 r-12 p-20 d-flex col gap-8"><div class="sans fw-700 c-amber-bright d-iflex ai-center gap-6">${icon('stop', 15)}Refused before it runs</div>${BLOCKED.map((x) => `<div>${e(x)}</div>`).join('')}</div>
</div>
</details>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
${head('Quality targets', 'c-teal', 'How we expect the system to behave', specLink('12-checks', 'Spec: checks C1 to C14'))}
<ul class="qt m-0 p-0" role="list">
${TARGETS.map(([n, kind, what, why]) => `<li><span class="qt-kind">${e(kind)}</span><b>${e(n)}</b><span class="qt-what">${e(what)}</span><span>${e(why)}</span></li>`).join('\n')}
</ul>
<table class="tc qt-tab" role="table">
<caption class="sr-only">Quality attributes, what the design promises, and the checks that test each</caption>
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Quality</th><th scope="col" role="columnheader">What the design promises</th><th scope="col" role="columnheader">Checked by</th></tr></thead>
<tbody role="rowgroup">
${QUALITIES.map(([q, what, cs]) => `<tr role="row"><th scope="row" role="rowheader">${e(q)}</th><td role="cell">${e(what)}</td><td role="cell" class="mono" data-label="Checked by">${cs.length ? cs.join(', ') : 'Review only'}</td></tr>`).join('\n')}
</tbody>
</table>
<p class="m-0 fs-14 c-muted">Design targets, not measured performance. When the host isolates canvas failures, the SDK documents limits of 30 s to open and 5 s per action <span class="ev-row">${tag('doc')}${f('F10')}</span>. SPI Watch sets its budgets well inside them. Every check is planned; the factory turns them into tests.</p>
</section>

<section class="bg-white bt-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-22">
${head('From architecture to delivery', 'c-amber', 'What is still open', specLink('14-open-questions', 'Spec: architecture §14'))}
<p class="m-0 c-soft">The architecture is defined enough to begin platform validation and implementation planning. Two kinds of question remain: decisions for people, and behaviors for experiments. An agent can run the experiments; it does not make the decisions.</p>
<div class="od">
<div class="od-design"><h3 class="m-0 fs-18">Design decisions, for the maintainer</h3>
<ul class="m-0 p-0" role="list">${OPEN.map(([id, q, why]) => `<li><span class="mono fs-12 c-muted">${id}</span><span>${e(q)}</span><small>${e(why)}</small></li>`).join('')}</ul></div>
<div class="od-host"><h3 class="m-0 fs-18">Behaviors only the host can answer</h3>
<p class="m-0 fs-15 c-soft">Restarts, sending into the chat, tool cost, sweep time inside the host. Each is tested in a build slice, and two are stop-rule checkpoints. See the <a href="findings.html#open">research roadmap</a>.</p></div>
</div>
<a href="planning.html" class="as-start fs-15 fw-600 d-iflex ai-center gap-6 td-none">How we turn the design into a plan ${icon('arrowRight', 14)}</a>
</div>
</section>`;
}
