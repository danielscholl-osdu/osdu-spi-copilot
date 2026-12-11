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

const SYSTEM = `<figure class="sa m-0" aria-labelledby="sa-cap">
<div class="sa-zone sa-host">
<div class="sa-zh"><span>GitHub Copilot app</span><span class="sa-own">Owned by the host</span></div>
<div class="sa-pair">
${box('sparkle', 'Copilot conversation', 'The agent reasons, investigates and calls SPI Watch tools', 'sa-chat')}
${box('panel', 'SPI Watch canvas', 'Our React page, in a host webview', 'sa-ours')}
</div>
</div>
<div class="sa-pair sa-links" aria-hidden="true"><span>tool calls · canvas actions · Ask Copilot</span><span>loopback HTTP and SSE · per-open token</span></div>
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
<div class="sa-pair sa-links" aria-hidden="true"><span>saved areas · published readings</span><span>read-only commands</span></div>
<div class="sa-pair">
<div class="sa-zone sa-disk"><span class="sa-h">${icon('database', 15)}SQLite store</span><span class="sa-sub">One file per user: profiles, saved areas, readings, leases. Survives every restart</span></div>
<div class="sa-zone sa-out"><span class="sa-h">${icon('fork', 15)}GitHub and GitLab</span><span class="sa-sub">Read through gh and glab, with the engineer’s own sign-ins</span></div>
</div>
<figcaption id="sa-cap" class="sa-cap">
<ul class="sa-key m-0 p-0" role="list"><li class="k-host">Owned by the host</li><li class="k-ours">SPI Watch code</li><li class="k-disk">Durable state</li><li class="k-out">Outside systems</li></ul>
<p class="m-0">The planned logical view. Each conversation may run its own process against the one store; whether two run at once is tested in slice 0. With no SPI Watch canvas or tool in use, nothing runs: no daemon, no background collection.</p>
</figcaption>
</figure>`;

const TERMS = [
  ['Reading', 'One published picture of every Azure SPI Service. Each source keeps its own time and failures.'],
  ['Sweep', 'One multi-minute pass across GitHub and GitLab that builds the next reading.'],
  ['Checkpoint', 'An area’s result saved the moment it finishes, so a stopped process loses little.'],
  ['Lease', 'A time-limited claim: one collector per profile. A process that loses it cannot write.'],
];

// [decision id, the road not taken, the choice, why, what drove it, findings]
const DECISIONS = [
  ['D4', 'An app extension with a sidebar entry', 'A session extension', 'The app tier is closed to outside packages on our account. The session tier is open, and the Office canvases use it.', 'Platform constraint', ['F2']],
  ['D3', 'One long collection held in memory', 'Saved, resumable collection', 'A sweep took 43 seconds to 12 minutes in SPI Code, and the host can replace the process at any time.', 'Platform constraint', ['F4', 'F24']],
  ['D7', 'The desktop app’s existing views', 'A React canvas, written fresh', 'Readings arrive while the engineer reads. React redraws from state and keeps focus, scroll and open cards.', 'Product need', []],
  ['D6', 'A separate MCP server', 'Native extension tools', 'Everything stays inside the Copilot app, and the agent can drive the canvas it shares.', 'Engineering principle', ['F1']],
  ['D1', 'A dependency on SPI Code', 'An independent application', 'Proven code is copied and owned, with its source recorded. SPI Code need not be installed.', 'Engineering principle', []],
  ['D10', 'Write actions on programs', 'Strictly read-only', 'Reruns, merges and dispatches stay out of scope. The allowlist has no write shape.', 'Engineering principle', []],
];

// [technology, role, why it fits, finding]
const TECH = [
  ['TypeScript on Node 24', 'Extension and domain code', 'The host runs extensions on its own Node 24. The domain code copied from SPI Code is already TypeScript.', ''],
  ['Copilot SDK', 'Tools, canvas and handoff', 'Native tools in the conversation, so there is no MCP server to run.', 'F1'],
  ['React, built by Vite', 'The canvas', 'Redraws from state without losing focus or scroll, renders text as text, and is the UI code the factory’s agents know best.', ''],
  ['node:sqlite', 'Durable state', 'Built into the runtime, so there is no native module to ship. Holds everything that must outlive a process.', 'F13'],
  ['Loopback HTTP and SSE', 'Canvas transport', 'The canvas is a local page. Server-sent events announce each new reading.', 'F11'],
  ['gh and glab', 'Collection and sign-in', 'Reuse the engineer’s existing sign-ins. SPI Watch never handles a token.', 'F16'],
];

const REUSE = [
  ['rk-carry', 'Carried forward from SPI Code', ['Schemas and the domain model', 'Evidence and count rules', 'Read-only collectors and the GraphQL budget', 'Leases and the fenced snapshot commit', 'Projection and tool handlers']],
  ['rk-build', 'Built for SPI Watch', ['The host adapter and Ask Copilot handoff', 'The React canvas', 'Authenticated loopback transport', 'Publishing from saved areas', 'Profiles and paths kept in the store']],
  ['rk-drop', 'Left behind', ['Write actions: merges, reruns, dispatches', 'Its own conversation engine; Copilot’s chat replaces it', 'The Electron desktop shell and setup flows']],
];

const PACK = ['The subject, by kind and natural key', 'The SnapshotKey of the reading', 'Each source’s observation time', 'The evidence rows, within a size limit', 'What is missing or failed', 'The question for that card'];

const VARIANTS = [['Inline', 'Evidence in the message text'], ['Attached', 'Evidence as an attachment'], ['Staged', 'Placed in the composer for you to send']];

const CONTROLS = [
  ['terminal', 'Constrained execution', 'Eight allowlisted gh and glab command shapes, consented hosts, query-only GraphQL. Argument arrays, never a shell.'],
  ['lock', 'Authenticated local transport', 'Loopback only. A fresh token for each canvas open, Host and Origin checks, strict request limits and a tight content policy.'],
  ['user', 'No token handling', 'The existing gh and glab sign-ins do the work. No token is read, stored, logged or returned, and command output is redacted.'],
  ['shield', 'Conversation privacy', 'No subscriptions to chat events. No chat text stored or forwarded.'],
  ['alert', 'Untrusted source content', 'Issue, pull request and log text is shown as text and labelled untrusted in tool results and handoffs.'],
  ['check', 'Human-controlled handoff', 'Only a person presses Ask Copilot. It is never an agent canvas action.'],
];

const ALLOWED = ['gh api --hostname &lt;host&gt; &lt;path&gt; [--jq &lt;expr&gt;]', 'gh api --hostname &lt;host&gt; --paginate &lt;path&gt; --jq &lt;expr&gt;', 'gh api --hostname &lt;host&gt; --allow-escape-sequences &lt;path&gt;', 'gh api --hostname &lt;host&gt; graphql -f query=&lt;q&gt;', 'gh auth status --hostname &lt;host&gt;', 'glab api --hostname &lt;host&gt; &lt;path&gt;', 'glab api graphql --hostname &lt;host&gt; -f query=&lt;q&gt;', 'glab auth status --hostname &lt;host&gt;'];
const BLOCKED = ['gh run …, and every other subcommand', '-X, --method, -F, --input', '-f on a REST path (turns a GET into a POST)', 'any GraphQL mutation, on either CLI'];

const TARGETS = [
  ['Under 1 s', 'Canvas opens', 'Shows the stored reading. Never waits on the store or a sweep.'],
  ['Under 2 s', 'Tools and actions', 'A sweep runs as a job and returns a receipt at once.'],
  ['5 s', 'Store poll', 'How fast an open canvas learns of a new reading.'],
];

// [quality, what the design promises, the checks that test it]
const QUALITIES = [
  ['Reliability', 'A stopped sweep loses at most the area in flight and never publishes half a reading.', ['C3']],
  ['Honesty', 'A missing or failed source never shows as 0, green or “No action needed”.', ['C2']],
  ['Consistency', 'Tools and the canvas name the same reading. A stale follow-up is refused.', ['C5', 'C6']],
  ['Concurrency', 'One collector per profile. A process that lost its lease cannot write.', ['C4']],
  ['Security', 'Every command matches the allowlist. No token or chat text is kept, and no chat event is subscribed.', ['C11', 'C12', 'C13']],
  ['Maintainability', 'Domain, collection and store code never import host types. Only the extension package talks to the SDK.', []],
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
<p class="m-0 c-soft">The host owns the window and the conversation. SPI Watch owns one process, one store and every fact it shows. <a href="platform.html">Capabilities</a> shows the generic extension model; this is how SPI Watch fills it in.</p>
${SYSTEM}
<dl class="tm m-0">
${TERMS.map(([t, d]) => `<div><dt>${e(t)}</dt><dd>${e(d)}</dd></div>`).join('')}
</dl>
</div>
</section>

<section class="bg-ink c-mist-3 dc">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-28">
${head('Architectural decisions', 'c-teal-bright', 'The choices that shape SPI Watch', specLink('decisions', 'Spec: all eleven decisions', 'c-azure-light'))}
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
<p class="m-0 c-soft"><b>Independent by design.</b> SPI Watch has no runtime, build or data link to SPI Code. Copied files keep their license header, and a provenance record names each source commit.</p>
<div class="d-flex col gap-10">
<h3 class="m-0 fs-22">What it is built with, and why</h3>
<table class="tc">
<caption class="sr-only">Technology choices, their role and why each fits</caption>
<thead><tr><th scope="col">Technology</th><th scope="col">Role</th><th scope="col">Why it fits</th></tr></thead>
<tbody>
${TECH.map(([t, role, why, fid]) => `<tr><th scope="row" class="mono">${e(t)}</th><td class="tc-role">${e(role)}</td><td>${e(why)}${fid ? ` <span class="ev-row">${tag('obs')}${f(fid)}</span>` : ''}</td></tr>`).join('\n')}
</tbody>
</table>
</div>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-22">
${head('Resilient collection', 'c-azure', 'What happens when the host restarts SPI Watch?', specLink('sweeps', 'Spec: architecture §3 and §11'), `<span class="ev-row">${tag('unv')}</span>`)}
<p class="m-0 c-soft">A sweep takes minutes; the host can replace the process at any time. Saving each area as it finishes means a stopped process loses only the area in flight, and the engineer keeps a usable reading throughout.</p>
<div class="rc" data-ui="recovery">${render(initial)}</div>
<p id="rc-status" class="sr-only" aria-live="polite">${e(status(initial))}</p>
<p class="m-0 mono fs-13 c-muted">Illustrative. The intended recovery, not yet a host experiment; slice 0 tests it. The 15-minute resume window is our design choice, not a host guarantee.</p>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-22">
${head('Evidence consistency', 'c-teal', 'Two readers. One version of the facts.', specLink('5-identity-and-consistency', 'Spec: architecture §5'))}
<p class="m-0 c-soft">Every tool result, canvas fetch and handoff carries the key of the reading it came from.</p>
<div class="sk" role="group" aria-label="SnapshotKey, the identity of a reading">
<span class="sk-name mono">SnapshotKey</span>
<div><b>Profile</b><span>Which fleet</span></div>
<div><b>Epoch</b><span>Which store; changes only if it is recreated</span></div>
<div><b>Revision</b><span>Which published reading; only rises</span></div>
</div>
<p class="m-0 c-soft">A new reading can land between two tool calls. A follow-up passes the key it expects, so a mismatch is refused and re-read, never blended.</p>
<div class="ofx-auto">
<div class="d-grid cols-lanes gap-8 minw-820 fs-14">
<div></div>
<div class="mono fs-13 c-muted">1 · Copilot asks</div>
<div class="mono fs-13 c-muted">2 · A new reading publishes</div>
<div class="mono fs-13 c-muted">3 · Copilot follows up</div>
<div class="mono fs-13 c-muted">4 · Reconciled</div>
<div class="fw-700 d-flex ai-center gap-6 c-copilot-deep">${icon('sparkle', 14)}Copilot</div>
<div class="bg-white b-line r-8 p-10"><span class="mono">spi_brief</span><br>answers from <b>rev 42</b></div>
<div class="bg-white b-line r-8 p-10 c-muted">still holding rev 42</div>
<div class="bg-amber-tint b-amber-line r-8 p-10 c-amber-ink"><span class="mono">spi_inspect</span> (expecting rev 42)<br><b>refused: snapshot_changed</b></div>
<div class="bg-teal-tint b-teal-line r-8 p-10">re-reads from <b>rev 43</b></div>
<div class="fw-700 d-flex ai-center gap-6 c-azure">${icon('panel', 14)}Canvas</div>
<div class="bg-white b-line r-8 p-10">renders <b>rev 42</b></div>
<div class="bg-white b-line r-8 p-10">may still show <b>rev 42</b> for up to one 5 s poll</div>
<div class="bg-white b-line r-8 p-10">loads <b>rev 43</b></div>
<div class="bg-teal-tint b-teal-line r-8 p-10">renders <b>rev 43</b></div>
</div>
</div>
<p class="m-0 mono fs-13 c-muted">Illustrative flow. The two readers are not in lockstep; a difference is caught by key and reconciled.</p>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
${head('Conversation integration', 'c-copilot-deep', 'A question with its evidence attached', specLink('6-agent-surface', 'Spec: architecture §6 and §7'))}
<p class="m-0 c-soft">The engineer starts the investigation. SPI Watch packs the evidence and hands it to the conversation that owns the canvas. <a href="canvas-study.html">Canvas study</a> shows what the engineer sees; this is what the system does.</p>
<ol class="ak m-0 p-0" role="list">
<li class="ak-press"><span class="ak-n">1 · Press</span><h3 class="m-0 fs-18">Ask Copilot</h3><p class="m-0 fs-15 c-soft">A person presses it on an open card. Opening a card sends nothing.</p></li>
<li class="ak-pack"><span class="ak-n">2 · Pack</span><h3 class="m-0 fs-18">Capture the evidence</h3><ul class="m-0" role="list">${PACK.map((x) => `<li>${e(x)}</li>`).join('')}</ul></li>
<li class="ak-hand"><span class="ak-n">3 · Hand off</span><h3 class="m-0 fs-18">Into the conversation</h3><p class="m-0 fs-15 c-soft">Always as the engineer’s own message. Slice 6 picks one of three ways:</p><ul class="ak-var m-0 p-0" role="list">${VARIANTS.map(([n, d]) => `<li><b>${e(n)}</b><span>${e(d)}</span></li>`).join('')}</ul><span class="ev-row">${tag('unv')}${cite('F17', 'F25')}</span></li>
<li class="ak-out"><span class="ak-n">4 · Report</span><h3 class="m-0 fs-18">Say only what is known</h3><dl class="m-0"><dt>In the chat</dt><dd>The host admitted the message.</dd><dt>Delivery unknown</dt><dd>A timeout. Never resent automatically.</dd><dt>Copy</dt><dd>The fallback, always offered. <span class="ev-row">${tag('obs')}${f('F12')}</span></dd></dl></li>
</ol>
<p class="m-0 fs-15 c-soft">Admitted is not proof that the question appeared in the chat or that Copilot used its evidence. Slice 6 tests both.</p>
</div>
</section>

<section class="bg-ink c-mist-3 sc">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
${head('Security and privacy', 'c-teal-bright', `${icon('lock', 26, 'c-teal-bright')} Read-only by construction`, specLink('9-security-and-privacy', 'Spec: architecture §9', 'c-azure-light'), '<span class="sc-plan">Planned controls</span>')}
<p class="m-0 c-mist-2">SPI Watch supplies evidence for investigation without adding any way to change a program, and without collecting more than it needs.</p>
<ul class="sc-grid m-0 p-0" role="list">
${CONTROLS.map(([ic, title, text]) => `<li><span class="sc-h">${icon(ic, 16)}${e(title)}</span><span>${e(text)}</span></li>`).join('\n')}
</ul>
<div class="sc-edge"><b>The boundary.</b> These controls limit SPI Watch itself. They do not sandbox Copilot, which keeps its normal tools and shell, or any other process running as you, which can reach the same sign-ins, store and port.</div>
<details class="sc-cmds">
<summary>The eight permitted command shapes</summary>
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
${TARGETS.map(([n, what, why]) => `<li><b>${e(n)}</b><span class="qt-what">${e(what)}</span><span>${e(why)}</span></li>`).join('\n')}
</ul>
<table class="tc qt-tab">
<caption class="sr-only">Quality attributes, what the design promises, and the checks that test each</caption>
<thead><tr><th scope="col">Quality</th><th scope="col">What the design promises</th><th scope="col">Checked by</th></tr></thead>
<tbody>
${QUALITIES.map(([q, what, cs]) => `<tr><th scope="row">${e(q)}</th><td>${e(what)}</td><td class="mono">${cs.length ? cs.join(', ') : 'Package rules'}</td></tr>`).join('\n')}
</tbody>
</table>
<p class="m-0 mono fs-13 c-muted">Design targets, not measured performance, set well below the host’s own limits of 30 s to open and 5 s per action. Every check is planned; the factory turns them into tests.</p>
</section>

<section class="bg-white bt-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-22">
${head('From architecture to delivery', 'c-amber', 'What is still open', specLink('14-open-questions', 'Spec: architecture §14'))}
<p class="m-0 c-soft">The architecture is defined enough to start building. Two kinds of question remain.</p>
<div class="od">
<div class="od-design"><h3 class="m-0 fs-18">Design decisions, for the maintainer</h3>
<ul class="m-0 p-0" role="list">${OPEN.map(([id, q, why]) => `<li><span class="mono fs-12 c-muted">${id}</span><span>${e(q)}</span><small>${e(why)}</small></li>`).join('')}</ul></div>
<div class="od-host"><h3 class="m-0 fs-18">Behaviors only the host can answer</h3>
<p class="m-0 fs-15 c-soft">Restarts, sending into the chat, tool cost, sweep time inside the host. Each is tested in a build slice, and two are stop-rule checkpoints.</p>
<a href="findings.html#open" class="fs-15 fw-600 d-iflex ai-center gap-6 td-none">The research roadmap ${icon('arrowRight', 14)}</a></div>
</div>
<a href="planning.html" class="as-start fs-15 fw-600 d-iflex ai-center gap-6 td-none">How we turn the design into a plan ${icon('arrowRight', 14)}</a>
</div>
</section>`;
}
