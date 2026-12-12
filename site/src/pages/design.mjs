// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import * as readers from '../ui/readers.mjs';
import { recoveryResult } from '../data/findings.mjs';
import { REPO } from '../layout.mjs';
import { cite, f, tag } from '../ui/evidence.mjs';
import { e } from '../ui/html.mjs';
import { icon } from '../ui/icons.mjs';
import { initial, render, status } from '../ui/recovery.mjs';

export const page = {
  slug: 'design',
  title: 'Architecture',
  description: 'How SPI Watch is designed inside the GitHub Copilot app: the system and its boundaries, the decisions that shape it, what it reuses from SPI Code, recovery from host restarts, one reading shared by the canvas and Copilot, the Ask Copilot handoff, security, and quality targets.',
  demos: ['readers', 'recovery'],
};

const SPEC = `${REPO}/blob/main/docs/architecture.md`;
const eyebrow = (text, color) => `<div class="mono fs-12 ls-08 upper ${color}">${text}</div>`;
const specLink = (anchor, label, cls = '') => `<a href="${SPEC}#${anchor}" class="mono fs-13 ${cls}">${label}</a>`;
const head = (eb, color, title, link, extra = '') => `<div class="d-flex col gap-10">
<div class="d-flex wrap gap-8-24 jc-between ai-baseline"><div class="d-flex wrap gap-8-16 ai-center">${eyebrow(eb, color)}${extra}</div>${link}</div>
<h2 class="m-0 fs-34 lh-1_15 ls-n01">${title}</h2>
</div>`;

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
<p class="m-0">Each conversation can run its own extension process. They share one store. When you request a read, the collector can keep working if you switch chats. SPI Watch starts no separate background service.</p>
</figcaption>
</figure>`;

const TERMS = [
  ['Reading', 'One published picture of every Azure SPI Service. Each source keeps its own time and failures.'],
  ['Sweep', 'The work behind a read. One pass across GitHub and GitLab builds the next reading.'],
  ['Checkpoint', 'An area’s result saved the moment it finishes, so a stopped process loses little.'],
  ['Lease', 'A time-limited claim: one collector per profile. A process that loses it cannot write.'],
];

// [decision id, the road not taken, the choice, why, what drove it, findings]
const DECISIONS = [
  ['D4', 'An app extension with a sidebar entry', 'A session extension', 'The app tier is closed to outside packages on our account. The session tier is open.', 'Platform constraint', ['F1', 'F2']],
  ['D3', 'One long collection held in memory', 'Saved, resumable collection', 'A sweep took 43 seconds to 12 minutes in SPI Code. Clearing or deleting a chat kills the process at once. In the Windows probe, every interrupted stand-in job resumed.', 'Platform constraint', ['F24', 'F27', 'F29']],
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
  ['Handoff', 'Only a person sends. The evidence keeps its key and a timeout never triggers a resend.', ['C7', 'C8', 'C9']],
  ['Concurrency', 'One collector per profile. A process that lost its lease cannot write.', ['C4']],
  ['Responsiveness', 'The response budgets above hold while a sweep runs.', ['C14']],
  ['Security', 'Every command matches the allowlist and every local request is checked. No token or chat text is kept, and no chat event is subscribed.', ['C10', 'C11', 'C12', 'C13']],
  ['Maintainability', 'Domain, collection and store code never import host types. Only the extension package talks to the SDK.', ['Boundary check']],
];

const OPEN = [
  ['Q10', 'Do the code and tools keep “sweep” while the canvas says “read”?', 'Before slice 1 · Names reach the database and tool definitions.'],
  ['Q9', 'Where do the active profile and the reading’s key appear?', 'Before the slice 1 demo · Sources is a candidate.'],
  ['Q8', 'Should an open canvas request reads on a timer?', 'Before slice 4 · Weigh freshness against API use and runtime cost.'],
  ['Q11', 'How should Upstream filter about 90 open merge requests by fork?', 'Before slice 7 · Try the list at fleet scale.'],
];

export function body() {
  return `<section class="mw-1120 mx-auto p-56-32-40 d-flex col gap-16">
<div class="d-flex wrap gap-12 ai-center"><span class="d-iflex ai-center gap-6 mono fs-13 ls-06 upper c-teal">${icon('database', 14)}Architecture &amp; Platform · Architecture</span><span class="mono fs-12 r-pill p-3-10 b-dash-muted c-soft">Designed · not built yet</span></div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02">One source of evidence. Two ways to work with it.</h1>
<p class="m-0 fs-19 c-soft">SPI Watch is a session extension inside the GitHub Copilot app. It reads GitHub and GitLab through the engineer’s own sign-ins, keeps what it learns in a local store, and gives the canvas and Copilot the same reading. SPI Watch builds the facts by fixed rules. Copilot investigates them.</p>
<div class="d-flex wrap gap-8-24 fw-600 fs-15"><a href="#consistency">${icon('database')} Compare readings</a><a href="#recovery">${icon('refresh')} Interrupt a read</a><a href="#handoff">${icon('sparkle')} Follow a question</a></div>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
${head('System architecture', 'c-teal', 'How SPI Watch fits together', specLink('1-shape', 'Spec: architecture §1'))}
<p class="m-0 c-soft">Start at the top with a chat and a canvas. Follow either path down to the same snapshot service. It turns saved observations into the counts, status and evidence both readers see.</p>
${SYSTEM}
<dl class="tm m-0">
${TERMS.map(([t, d]) => `<div><dt>${e(t)}</dt><dd>${e(d)}</dd></div>`).join('')}
</dl>
</div>
</section>

<section id="consistency" class="mw-1120 mx-auto p-56-32 d-flex col gap-22">
${head('01 · Evidence consistency', 'c-teal', 'What if the facts change between questions?', specLink('5-identity-and-consistency', 'Spec: architecture §5'))}
<p class="m-0 c-soft">The entitlements sync has stopped on a conflict. Ask Copilot about it, then publish a new reading before you follow up. Watch which revision each reader holds.</p>
<div class="rd" data-ui="readers">${readers.render(readers.initial)}</div>
<p id="rd-status" class="sr-only" aria-live="polite"></p>
<noscript>After revision 43 publishes, a follow-up expecting revision 42 returns snapshot_changed. Copilot must read again.</noscript>
<p class="m-0 c-soft">Every tool result, canvas fetch and question carries a <b>SnapshotKey</b>. The canvas checks for a change every five seconds. A follow-up supplies the key it expects, so the tool can catch a mismatch even before the canvas refreshes.</p>
<div class="sk" role="group" aria-label="SnapshotKey, the identity of a reading">
<span class="sk-name mono">SnapshotKey</span>
<div><b>Profile</b><span>Which fleet</span></div>
<div><b>Epoch</b><span>Which generation of the store</span></div>
<div><b>Revision</b><span>Which published reading; increases within a store generation</span></div>
</div>
</section>

<section id="recovery" class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-22">
${head('02 · Resilient collection', 'c-azure', 'What survives when Copilot stops the process?', `<span class="d-flex wrap gap-4-16">${specLink('sweeps', 'Spec: architecture §3')}<a href="${SPEC}#11-recovery" class="mono fs-13" aria-label="Spec: architecture §11">§11</a></span>`, `<span class="ev-row"><span class="ev-lbl">Simulation · sample data</span></span>`)}
<p class="m-0 c-soft">Six of eleven areas are saved. Switch chats, interrupt the sweep or return 15 minutes after the last checkpoint. Watch which areas the collector has to read again and which reading stays visible.</p>
<div class="rc" data-ui="recovery">${render(initial).replaceAll('<button type="button"', '<button type="button" disabled')}</div>
<noscript><p class="m-0 c-soft">If the host stops the process, the area in flight is lost. A new process runs the five unsaved areas and publishes rev 43 with Security marked failed.</p></noscript>
<p id="rc-status" class="sr-only" aria-live="polite">${e(status(initial))}</p>
<p class="m-0 fs-15 c-soft"><b>When work resumes.</b> After the lease expires, opening the canvas, calling a tool or polling from an open canvas can trigger recovery. SPI Watch measures the 15-minute window from the last saved checkpoint. At 15 minutes or later, the next read starts from scratch.</p>
<p class="m-0 fs-15 c-soft"><span class="ev-row">${tag('measure')} ${f('F29')}</span> ${recoveryResult} See the <a href="findings.html#lifecycle">Windows experiment</a>. Slice 2 will test the live collector.</p>
</div>
</section>

<section id="handoff">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
${head('03 · Conversation integration', 'c-copilot-deep', 'How does the evidence reach Copilot?', `<a href="${REPO}/blob/main/docs/visual-design.md#6-ask-copilot" class="mono fs-13">Spec: visual design §6</a>`)}
<p class="m-0 c-soft">In the <a href="canvas-study.html">Canvas study</a>, an engineer asks how to resolve the conflict on entitlements PR #58. The question keeps the evidence from the reading they saw, even if another reading arrives while they work.</p>
<ol class="ak m-0 p-0" role="list">
<li class="ak-press"><span class="ak-n">1 · Press</span><h3 class="m-0 fs-18">Ask Copilot</h3><p class="m-0 fs-15 c-soft">A person presses it on an open card. Opening a card sends nothing.</p></li>
<li class="ak-pack"><span class="ak-n">2 · Pack</span><h3 class="m-0 fs-18">Capture the evidence</h3><ul class="m-0" role="list">${PACK.map((x) => `<li>${e(x)}</li>`).join('')}</ul></li>
<li class="ak-hand"><span class="ak-n">3 · Hand off</span><h3 class="m-0 fs-18">Into the conversation</h3><p class="m-0 fs-15 c-soft">The question belongs to the engineer. Slice 0 tests three ways to send it.</p><ul class="ak-var m-0 p-0" role="list">${VARIANTS.map(([n, d]) => `<li><b>${e(n)}</b><span>${e(d)}</span></li>`).join('')}</ul><span class="ev-row">${tag('unv')}${cite('F17', 'F25')}</span></li>
<li class="ak-out"><span class="ak-n">4 · Report</span><h3 class="m-0 fs-18">Say only what is known</h3><dl class="m-0"><dt>Accepted</dt><dd>The host took the request. Not proof it shows in the chat.</dd><dt>Delivery unknown</dt><dd>A timeout. Never resent automatically.</dd><dt>Copy</dt><dd>Offered when the host cannot take the message. Copying from the canvas works. <span class="ev-row">${tag('obs')}${f('F12')}</span></dd></dl></li>
</ol>
<p class="m-0 fs-15 c-soft">The rule behind <a href="honest-counts.html">Honest counts</a> applies here too. The button can say <b>In the chat</b> only if the host confirms delivery. If no native option works, slice 6 uses Copy alone.</p>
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
<details class="lab-more"><summary>Which checks support each promise?</summary>
<table class="tc qt-tab" role="table">
<caption class="sr-only">Quality attributes, what the design promises, and the checks that test each</caption>
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Quality</th><th scope="col" role="columnheader">What the design promises</th><th scope="col" role="columnheader">Checked by</th></tr></thead>
<tbody role="rowgroup">
${QUALITIES.map(([q, what, cs]) => `<tr role="row"><th scope="row" role="rowheader">${e(q)}</th><td role="cell">${e(what)}</td><td role="cell" class="mono" data-label="Checked by">${cs.length ? cs.join(', ') : 'Review only'}</td></tr>`).join('\n')}
</tbody>
</table>
</details>
<p class="m-0 fs-14 c-muted">These are design targets. When the host isolates canvas failures, the SDK documents limits of 30 s to open and 5 s per action <span class="ev-row">${tag('doc')}${f('F10')}</span>. SPI Watch sets its budgets well inside them. Every check is planned; the factory turns them into tests.</p>
</section>

<section class="mw-1120 mx-auto p-0-32-48">
<div class="d-flex col gap-16">
${head('Technical reference', 'c-azure', 'The choices behind the design', specLink('decisions', 'Spec: decisions'))}
<div>
<details class="lab-more"><summary>Six decisions and the alternatives we considered</summary>
<ul class="dc nb-list d-grid cols-fit-300 gap-16 m-0 p-0" role="list">
${DECISIONS.map(([id, not, chose, why, drv, fs]) => `<li class="nb b-night-line bg-night-2 r-12 p-20"><span class="dc-id">${id}</span><p class="nb-not"><span class="sr-only">Instead of: </span><s>${e(not)}</s></p><p class="nb-yes">${e(chose)}</p><p class="nb-why">${e(why)}</p><p class="dc-drv"><span>${e(drv)}</span>${fs.length ? cite(...fs) : ''}</p></li>`).join('\n')}
</ul>
</details>
<details class="lab-more"><summary>What carries over from SPI Code</summary>
<ul class="rk m-0 p-0" role="list">
${REUSE.map(([cls, title, items]) => `<li class="${cls}"><h3 class="m-0 fs-18">${e(title)}</h3><ul class="m-0" role="list">${items.map((x) => `<li>${e(x)}</li>`).join('')}</ul></li>`).join('\n')}
</ul>
</details>
<details class="lab-more"><summary>What it is built with, and why</summary>
<table class="tc" role="table">
<caption class="sr-only">Technology choices, their role and why each fits</caption>
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Technology</th><th scope="col" role="columnheader">Role</th><th scope="col" role="columnheader">Why it fits</th></tr></thead>
<tbody role="rowgroup">
${TECH.map(([t, role, seen, rest, fid]) => `<tr role="row"><th scope="row" role="rowheader" class="mono">${e(t)}</th><td role="cell" class="tc-role" data-label="Role">${e(role)}</td><td role="cell" data-label="Why it fits">${seen ? `${e(seen)} <span class="ev-row">${tag('obs')}${f(fid)}</span> ` : ''}${e(rest)}</td></tr>`).join('\n')}
</tbody>
</table>
</details>
</div>
</div>
</section>

<section class="bg-white bt-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-22">
${head('From architecture to delivery', 'c-amber', 'What is still open', specLink('14-open-questions', 'Spec: architecture §14'))}
<p class="m-0 c-soft">Some questions need a decision from the maintainer. Others need an experiment in the desktop app.</p>
<div class="od">
<div class="od-design"><h3 class="m-0 fs-18">Design decisions, for the maintainer</h3>
<ul class="m-0 p-0" role="list">${OPEN.map(([id, q, why]) => `<li><span class="mono fs-12 c-muted">${id}</span><span>${e(q)}</span><small>${e(why)}</small></li>`).join('')}</ul></div>
<div class="od-host"><h3 class="m-0 fs-18">Behaviors only the host can answer</h3>
<p class="m-0 fs-15 c-soft">The interruption test cleared the first stop rule. Can a reopened chat recover on its own? Will Copilot use the evidence we send? How long does a live read take? Follow the <a href="findings.html#open">research roadmap</a>.</p></div>
</div>
<a href="planning.html" class="as-start fs-15 fw-600 d-iflex ai-center gap-6 td-none">How do we turn the design into work we can verify? ${icon('arrowRight', 14)}</a>
</div>
</section>`;
}
