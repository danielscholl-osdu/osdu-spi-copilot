// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO } from '../layout.mjs';
import { e } from '../ui/html.mjs';
import { icon } from '../ui/icons.mjs';

export const page = {
  slug: 'design',
  title: 'Architecture',
  description: 'The SPI Watch architecture inside the GitHub Copilot app: checkpointed sweeps, one local SQLite store, dual readers on a pinned revision, and a read-only CLI allowlist.',
  source: `<a class="mono fs-13" href="${REPO}/blob/main/docs/architecture.md">Spec: architecture</a>`,
  next: ['factory.html', 'Next: how the AI factory builds it'],
};

const AREAS = ['fleet', 'github', 'runs', 'approvals', 'lifecycle', 'details', 'upstream', 'radar', 'template', 'auth', 'security'];

// How one area of a sweep is drawn in each state: box classes, the word under its name, the word's tone.
const CELL = {
  done: ['bg-teal-tint b-teal-line', 'saved', 'c-teal'],
  fresh: ['bg-teal c-white b-teal', 'read now', ''],
  flight: ['bg-azure-tint b-azure', 'reading', 'c-azure'],
  lost: ['bg-red-tint b-dash-red', 'lost', 'c-red'],
  wait: ['bg-paper c-muted', 'waiting', ''],
};

function cell({ name, kind }) {
  const [box, word, tone] = CELL[kind];
  return `<div><div class="${box} r-8 p-8 minh-56 bbox"><b>${name}</b><div${tone ? ` class="${tone}"` : ''}>${word}</div></div></div>`;
}

const step = (time, title, note, kindOf) => ({ step: time, title, note, cells: AREAS.map((name, i) => ({ name, kind: kindOf(i) })) });

// A sweep interrupted after six of eleven areas, then resumed by the next process.
const ROWS = [
  step('09:24:10', 'Sweep in progress', 'Six areas checkpointed to SQLite, one in flight.', (i) => (i < 6 ? 'done' : i === 6 ? 'flight' : 'wait')),
  step('09:24:52', 'Copilot restarts the process', 'Documented on Windows: abrupt exit with no grace period.', (i) => (i < 6 ? 'done' : i === 6 ? 'lost' : 'wait')),
  step('09:25:30', 'Next process resumes', 'Once the old lease expires (and within 15 minutes), only the five remaining areas run.', (i) => (i < 6 ? 'done' : 'fresh')),
];

function view() {
  return { rows: ROWS };
}

export function body() {
  const v = view();
  return `<section class="mw-1120 mx-auto p-56-32-36 d-flex col gap-16">
<div class="d-flex wrap gap-12 ai-center"><span class="d-iflex ai-center gap-6 mono fs-13 ls-06 upper c-teal">${icon('database', 14)}Architecture &amp; Platform · Architecture</span><span class="mono fs-12 r-pill p-3-10 b-dash-muted c-soft">Designed · not built yet</span></div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02 mw-820">One SQLite store feeding both the canvas and Copilot</h1>
<p class="m-0 fs-19 c-soft mw-740">This is the architecture we plan to build and test against the real app. Because the Copilot desktop host can restart a session extension at any moment, SPI Watch is designed to keep nothing important in memory: a read-only collector checkpoints every sweep area into SQLite, and both the panel and Copilot's tools read from the same numbered snapshot.</p>
</section>

<section class="mw-1120 mx-auto p-0-32-40 d-flex wrap gap-10 ai-stretch">
<div class="fx-1-1-190 minw-0 bg-white b-line r-12 p-20 d-flex col gap-6">
<div class="d-iflex ai-center gap-6 mono fs-12 c-muted">${icon('fork', 14, 'c-teal')}Sources</div>
<div class="fs-19 fw-700">GitHub &amp; GitLab</div>
<div class="c-soft fs-15">Read through your existing gh and glab sign-ins. Strictly read-only.</div>
</div>
<div aria-hidden="true" class="d-flex ai-center c-muted">${icon('arrowRight', 20)}</div>
<div class="fx-1-1-190 minw-0 bg-white b-line r-12 p-20 d-flex col gap-6">
<div class="d-iflex ai-center gap-6 mono fs-12 c-muted">${icon('refresh', 14, 'c-azure')}Collector</div>
<div class="fs-19 fw-700">Single-lease sweep</div>
<div class="c-soft fs-15">Fetches 11 fleet areas and checkpoints each one as it finishes.</div>
</div>
<div aria-hidden="true" class="d-flex ai-center c-muted">${icon('arrowRight', 20)}</div>
<div class="fx-1-1-190 minw-0 bg-ink c-mist-3 r-12 p-20 d-flex col gap-6">
<div class="d-iflex ai-center gap-6 mono fs-12 c-mist">${icon('database', 14, 'c-teal-bright')}Store</div>
<div class="fs-19 fw-700">One SQLite file</div>
<div class="c-mist-2 fs-15">Publishes each complete reading atomically with any gaps preserved.</div>
<div class="mono fs-13 c-teal-bright mt-auto pt-6">reading rev 42</div>
</div>
<div aria-hidden="true" class="d-flex ai-center c-muted">${icon('arrowRight', 20)}</div>
<div class="fx-1_2-1-220 minw-0 d-flex col gap-10">
<div class="fx-1 bg-white b-line r-12 p-14-20"><div class="d-iflex ai-center gap-6 fw-700">${icon('panel', 15, 'c-azure')}The canvas</div><div class="c-soft fs-15">The panel beside chat renders rev 42.</div></div>
<div class="fx-1 bg-copilot-tint b-copilot-line r-12 p-14-20"><div class="d-iflex ai-center gap-6 fw-700 c-copilot-deep">${icon('sparkle', 15)}Copilot tools</div><div class="c-soft fs-15">Chat answers cite the same rev 42.</div></div>
</div>
</section>

<section class="mw-1120 mx-auto p-0-32-56">
<div class="d-grid cols-fit-230 gap-12 fs-15">
<div class="bt-2-ink pt-10"><b>Reading</b><div class="c-soft">One published snapshot of every Azure SPI Service, keeping each source's own timestamp and failures intact (named by a SnapshotKey in the spec).</div></div>
<div class="bt-2-ink pt-10"><b>Sweep</b><div class="c-soft">One multi-minute pass across GitHub and GitLab that builds the next reading.</div></div>
<div class="bt-2-ink pt-10"><b>Checkpoint</b><div class="c-soft">Writing an area's result to SQLite immediately so a process kill cannot wipe prior work.</div></div>
<div class="bt-2-ink pt-10"><b>Lease</b><div class="c-soft">A time-bounded lock ensuring only one extension instance writes to the store at a time.</div></div>
</div>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-22">
<div class="d-flex wrap gap-8-24 jc-between ai-baseline">
<h2 class="m-0 fs-32 ls-n01">Checkpointed sweeps that survive host restarts</h2>
<a href="${REPO}/blob/main/docs/architecture.md#3-readings" class="mono fs-13">Spec: architecture §3 and §11</a>
</div>
<p class="m-0 c-soft mw-760">A full sweep takes several minutes, while the Copilot host may restart the extension mid-flight. Writing checkpoints per area means a killed sweep should lose at most the single area currently running, and publishes the finished reading all at once.</p>
${v.rows.map((r) => `<div class="d-flex col gap-8">
<div class="d-flex wrap gap-4-16 ai-baseline"><span class="mono fs-13 c-muted">${e(r.step)}</span><span class="fw-700">${e(r.title)}</span><span class="c-muted fs-15">${e(r.note)}</span></div>
<div class="d-grid cols-fit-86 gap-6 fs-13">
${r.cells.map(cell).join('')}
</div>
</div>`).join('')}
<div class="d-flex wrap gap-12 ai-center">
<div class="mono bg-ink c-teal-bright r-8 p-10-14 fs-14">publish rev 43 · atomic</div>
<div class="c-soft fs-15">Every area retains its original observation timestamp, so a resumed sweep stays honest about data age.</div>
</div>
<div class="mono fs-13 c-muted">Illustrative recovery sequence across the 11 sweep areas. Slice 0 tests whether this recovery holds under real host restarts.</div>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-22">
<div class="d-flex wrap gap-8-24 jc-between ai-baseline">
<h2 class="m-0 fs-32 ls-n01">Keeping chat and the canvas on the same revision</h2>
<a href="${REPO}/blob/main/docs/architecture.md#5-identity-and-consistency" class="mono fs-13">Spec: architecture §5</a>
</div>
<p class="m-0 c-soft mw-760">A fresh sweep can finish between two Copilot tool calls. Every follow-up tool call passes the revision it expects, so a mismatch is caught rather than blending facts from two different snapshots.</p>
<div class="ofx-auto">
<div class="d-grid cols-lanes gap-8 minw-820 fs-14">
<div></div>
<div class="mono fs-13 c-muted">1 · Copilot asks</div>
<div class="mono fs-13 c-muted">2 · Sweep publishes</div>
<div class="mono fs-13 c-muted">3 · Copilot follows up</div>
<div class="mono fs-13 c-muted">4 · Re-synced</div>
<div class="fw-700 d-flex ai-center gap-6 c-copilot-deep">${icon('sparkle', 14)}Copilot</div>
<div class="bg-white b-line r-8 p-10"><span class="mono">spi_brief</span><br>answers from <b>rev 42</b></div>
<div class="bg-white b-line r-8 p-10 c-muted">still holding rev 42</div>
<div class="bg-amber-tint b-amber-line r-8 p-10 c-amber-ink"><span class="mono">spi_inspect</span> (expecting rev 42)<br><b>refused: snapshot_changed</b></div>
<div class="bg-teal-tint b-teal-line r-8 p-10">re-reads from <b>rev 43</b></div>
<div class="fw-700 d-flex ai-center gap-6 c-azure">${icon('panel', 14)}Canvas</div>
<div class="bg-white b-line r-8 p-10">renders <b>rev 42</b></div>
<div class="bg-white b-line r-8 p-10">notified within 5s, loads <b>rev 43</b></div>
<div class="bg-white b-line r-8 p-10">renders <b>rev 43</b></div>
<div class="bg-teal-tint b-teal-line r-8 p-10">renders <b>rev 43</b></div>
</div>
</div>
<div class="mono fs-13 c-muted">Illustrative flow. The snapshot_changed refusal lets the agent retry behind the scenes.</div>
</section>

<section class="mw-1120 mx-auto p-0-32-56 d-flex wrap gap-32 ai-start">
<div class="fx-1-1-380 minw-0 d-flex col gap-14">
<h2 class="m-0 fs-32 ls-n01">Ask about this: human-reviewed handoff</h2>
<p class="m-0 c-soft">Rather than embedding a second chat box inside the panel, Ask about this prepares an editable question with bounded evidence from one row before handing it off to Copilot.</p>
<ol class="m-0 pl-22 d-flex col gap-8">
<li><b>Prepare.</b> Capture a bounded set of evidence rows from the active revision and save the draft locally.</li>
<li><b>Review and edit.</b> Check the service scope, timestamp age, and any omitted sources, then refine the question.</li>
<li><b>Send or Copy.</b> Send hands it to this conversation (directly or staged in the composer, settled at Slice 6). Copy puts it on the clipboard without claiming delivery.</li>
<li><b>Handle stale readings.</b> If a newer sweep lands while you edit, pick Send as is or Re-pack. Evidence is never swapped silently.</li>
</ol>
<p class="m-0 fw-600">Only a human clicks Send. Copilot can prepare a draft, but it can never submit one on your behalf.</p>
<div class="bg-amber-tint b-amber-line c-amber-ink r-8 p-10-12 fs-15"><b>Open until Slice 6:</b> three mechanisms exist for sending into chat. Slice 6 decides which works reliably, with Copy as the proven fallback.</div>
</div>
<div class="fx-1-1-380 minw-0 bg-white b-line r-12 p-22 d-flex col gap-12 fs-15 shadow-md">
<div class="d-flex jc-between gap-12 ai-center"><span class="fw-700 fs-18 d-iflex ai-center gap-8">${icon('sparkle', 16, 'c-copilot')}Ask about this</span><span class="mono fs-12 c-muted">Design preview</span></div>
<div class="mono fs-13 c-muted">entitlements · Service · rev 42 · swept 09:24</div>
<div class="d-flex wrap gap-8-16 jc-between bg-amber-tint b-amber-line c-amber-ink r-8 p-10-12"><span>Newer reading available (swept 09:31)</span><span class="fw-700">Send as is · Re-pack</span></div>
<div class="b-line-strong r-8 p-12 minh-64">Why did the entitlements sync halt, and does the fix belong upstream or in our fork?</div>
<div class="d-flex jc-between c-muted"><span>Evidence · 6 rows · 1 omitted</span><span class="c-teal fw-600">Saved</span></div>
<div class="d-flex wrap gap-10 jc-between ai-center">
<span class="c-red fs-14">Delete draft</span>
<span class="d-flex gap-10"><span class="d-iflex ai-center minh-44 p-0-18 b-line-strong bg-paper r-8 fw-600">Copy</span><span class="d-iflex ai-center minh-44 p-0-18 bg-azure c-white r-8 fw-600">Send</span></span>
</div>
</div>
</section>

<section class="bg-ink c-mist-3">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-22">
<div class="d-flex wrap gap-8-24 jc-between ai-baseline">
<h2 class="m-0 fs-32 ls-n01 d-iflex ai-center gap-10">${icon('lock', 24, 'c-teal-bright')}Read-only by construction</h2>
<a href="${REPO}/blob/main/docs/architecture.md#credentials-and-the-command-allowlist" class="mono fs-13 c-azure-light">Spec: architecture §3, full allowlist</a>
</div>
<p class="m-0 c-mist-2 mw-760">SPI Watch never reads, logs, or stores API tokens. Every CLI call is validated against an exact command allowlist and approved hostnames before spawning. These are all eight permitted shapes. This limits SPI Watch itself, not the rest of Copilot, because any extension running as you can reach the same gh and glab sign-ins.</p>
<div class="d-grid cols-fit-300 gap-16 mono fs-14">
<div class="b-night-line bg-night-2 r-12 p-20 d-flex col gap-8"><div class="sans fw-700 c-teal-bright d-iflex ai-center gap-6">${icon('check', 15)}Allowed shapes</div><div>gh api --hostname &lt;host&gt; &lt;path&gt; [--jq &lt;expr&gt;]</div><div>gh api --hostname &lt;host&gt; --paginate &lt;path&gt; --jq &lt;expr&gt;</div><div>gh api --hostname &lt;host&gt; --allow-escape-sequences &lt;path&gt;</div><div>gh api --hostname &lt;host&gt; graphql -f query=&lt;q&gt;</div><div>gh auth status --hostname &lt;host&gt;</div><div>glab api --hostname &lt;host&gt; &lt;path&gt;</div><div>glab api graphql --hostname &lt;host&gt; -f query=&lt;q&gt;</div><div>glab auth status --hostname &lt;host&gt;</div></div>
<div class="b-dash-night-muted bg-night-2 r-12 p-20 d-flex col gap-8"><div class="sans fw-700 c-amber-bright d-iflex ai-center gap-6">${icon('stop', 15)}Blocked before execution</div><div>gh run …, and every other subcommand</div><div>-X, --method, -F, --input</div><div>-f on a REST path (turns a GET into a POST)</div><div>any GraphQL mutation, on either CLI</div></div>
</div>
</div>
</section>`;
}
