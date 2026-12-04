// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO } from '../layout.mjs';
import { e } from '../ui/html.mjs';

export const page = {
  slug: 'design',
  title: 'The design',
  description: 'The architecture SPI Watch expects to work inside the Copilot app: one store, sweeps that survive a restart, two readers of the same reading, and a read-only command allowlist. To be corrected by reality.',
  source: `<a class="mono fs-13" href="${REPO}/blob/main/docs/architecture.md">Spec: architecture</a>`,
  next: ['factory.html', 'Next: how we build it'],
};

const AREAS = ['fleet', 'github', 'runs', 'approvals', 'lifecycle', 'details', 'upstream', 'radar', 'template', 'auth', 'security'];

// How one area of a sweep is drawn in each state: box classes, the word under its name, the word's tone.
const CELL = {
  done: ['bg-teal-tint b-teal-line', 'saved', 'c-teal'],
  fresh: ['bg-teal c-white b-teal', 'read now', ''],
  flight: ['bg-blue-tint b-blue', 'reading', 'c-blue'],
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
  step('09:24:10', 'The sweep is running', 'Six areas saved, one in flight.', (i) => (i < 6 ? 'done' : i === 6 ? 'flight' : 'wait')),
  step('09:24:52', 'The app ends the process', 'Documented for Windows: no grace period.', (i) => (i < 6 ? 'done' : i === 6 ? 'lost' : 'wait')),
  step('09:25:30', 'The next process resumes', 'The old lease expired and the sweep is under 15 minutes old, so the five areas left are read in turn.', (i) => (i < 6 ? 'done' : 'fresh')),
];

function view() {
  return { rows: ROWS };
}

export function body() {
  const v = view();
  return `<section class="mw-1120 mx-auto p-56-32-36 d-flex col gap-16">
<div class="d-flex wrap gap-12 ai-center"><span class="mono fs-13 ls-06 upper c-teal">The platform · The design</span><span class="mono fs-12 r-pill p-3-10 b-dash-muted c-soft">Designed · to be corrected by reality</span></div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02 mw-820">One collector. One store. Two readers.</h1>
<p class="m-0 fs-19 c-soft mw-720">SPI Watch runs inside the process the Copilot app starts for a conversation. The app can end that process at any moment, so the design keeps nothing important in memory. This is how we think it fits together; each part is checked against the real app as it is built.</p>
</section>

<section class="mw-1120 mx-auto p-0-32-40 d-flex wrap gap-10 ai-stretch">
<div class="fx-1-1-190 minw-0 bg-white b-line r-12 p-20"><div class="mono fs-13 c-muted">Sources</div><div class="fs-19 fw-700">GitHub and GitLab</div><div class="c-soft fs-15">Read through the gh and glab sign-in you already have. Never written to.</div></div>
<div aria-hidden="true" class="d-flex ai-center mono fs-24 c-muted">→</div>
<div class="fx-1-1-190 minw-0 bg-white b-line r-12 p-20"><div class="mono fs-13 c-muted">Collector</div><div class="fs-19 fw-700">One sweep at a time</div><div class="c-soft fs-15">Reads eleven areas and saves each one as it finishes.</div></div>
<div aria-hidden="true" class="d-flex ai-center mono fs-24 c-muted">→</div>
<div class="fx-1-1-190 minw-0 bg-ink c-mist-3 r-12 p-20"><div class="mono fs-13 c-mist">Store</div><div class="fs-19 fw-700">One SQLite file</div><div class="c-mist-2 fs-15">Publishes each reading all at once, gaps included, each with a number.</div><div class="mono fs-13 c-teal-bright mt-6">reading rev 42</div></div>
<div aria-hidden="true" class="d-flex ai-center mono fs-24 c-muted">→</div>
<div class="fx-1_2-1-220 minw-0 d-flex col gap-10">
<div class="fx-1 bg-white b-line r-12 p-14-20"><div class="fw-700">The canvas</div><div class="c-soft fs-15">The panel beside the chat shows rev 42.</div></div>
<div class="fx-1 bg-white b-line r-12 p-14-20"><div class="fw-700">Copilot's tools</div><div class="c-soft fs-15">Answers in chat cite rev 42.</div></div>
</div>
</section>

<section class="mw-1120 mx-auto p-0-32-56">
<div class="d-grid cols-fit-230 gap-12 fs-15">
<div class="bt-2-ink pt-10"><b>Reading</b><div class="c-soft">One published record of the fleet, with each source's own read time and its gaps kept. The spec calls it a snapshot and names it with a SnapshotKey.</div></div>
<div class="bt-2-ink pt-10"><b>Sweep</b><div class="c-soft">One pass over every source to build the next reading. It takes minutes.</div></div>
<div class="bt-2-ink pt-10"><b>Checkpoint</b><div class="c-soft">Saving one area's result the moment it finishes, so a crash cannot lose it.</div></div>
<div class="bt-2-ink pt-10"><b>Lease</b><div class="c-soft">A time-limited claim that lets only one process collect. Lose it, and you cannot write.</div></div>
</div>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-22">
<div class="d-flex wrap gap-8-24 jc-between ai-baseline">
<h2 class="m-0 fs-32 ls-n01">A sweep that survives being killed</h2>
<a href="${REPO}/blob/main/docs/architecture.md#3-readings" class="mono fs-13">Spec: architecture §3 and §11</a>
</div>
<p class="m-0 c-soft mw-760">The app can restart the extension at any time, and a sweep takes minutes. So each area is saved as it finishes, and one reading is published at the end. A killed sweep should lose only the area in flight.</p>
${v.rows.map((r) => `<div class="d-flex col gap-8">
<div class="d-flex wrap gap-4-16 ai-baseline"><span class="mono fs-13 c-muted">${e(r.step)}</span><span class="fw-700">${e(r.title)}</span><span class="c-muted fs-15">${e(r.note)}</span></div>
<div class="d-grid cols-fit-86 gap-6 fs-13">
${r.cells.map(cell).join('')}
</div>
</div>`).join('')}
<div class="d-flex wrap gap-12 ai-center">
<div class="mono bg-ink c-teal-bright r-8 p-10-14 fs-14">publish rev 43 · all at once</div>
<div class="c-soft fs-15">Each area keeps its own observation time, so a reading built from resumed areas is still honest about its age.</div>
</div>
<div class="mono fs-13 c-muted">Illustrative timeline of the designed recovery. The eleven boxes are the areas of one sweep, named as the specification names them. Whether the recovery holds in the app is the first thing slice 0 checks.</div>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-22">
<div class="d-flex wrap gap-8-24 jc-between ai-baseline">
<h2 class="m-0 fs-32 ls-n01">Two readers never mix two readings</h2>
<a href="${REPO}/blob/main/docs/architecture.md#5-identity-and-consistency" class="mono fs-13">Spec: architecture §5</a>
</div>
<p class="m-0 c-soft mw-760">A new reading can land between two of Copilot's tool calls. The follow-up call must say which reading it expects, so a mismatch is caught instead of quietly blended.</p>
<div class="ofx-auto">
<div class="d-grid cols-lanes gap-8 minw-820 fs-14">
<div></div>
<div class="mono fs-13 c-muted">1 · Copilot asks</div>
<div class="mono fs-13 c-muted">2 · a sweep publishes</div>
<div class="mono fs-13 c-muted">3 · Copilot follows up</div>
<div class="mono fs-13 c-muted">4 · settled</div>
<div class="fw-700 d-flex ai-center">Copilot</div>
<div class="bg-white b-line r-8 p-10"><span class="mono">spi_brief</span><br>answers from <b>rev 42</b></div>
<div class="bg-white b-line r-8 p-10 c-muted">still holding rev 42</div>
<div class="bg-amber-tint b-amber-line r-8 p-10 c-amber-ink"><span class="mono">spi_inspect</span>, expecting rev 42<br><b>refused: snapshot_changed</b></div>
<div class="bg-teal-tint b-teal-line r-8 p-10">reads again, answers from <b>rev 43</b></div>
<div class="fw-700 d-flex ai-center">The canvas</div>
<div class="bg-white b-line r-8 p-10">shows <b>rev 42</b></div>
<div class="bg-white b-line r-8 p-10">told within 5 seconds, fetches <b>rev 43</b> in full</div>
<div class="bg-white b-line r-8 p-10">shows <b>rev 43</b></div>
<div class="bg-teal-tint b-teal-line r-8 p-10">shows <b>rev 43</b></div>
</div>
</div>
<div class="mono fs-13 c-muted">Illustrative. The refusal is a safety rail, not an error the operator sees.</div>
</section>

<section class="mw-1120 mx-auto p-0-32-56 d-flex wrap gap-32 ai-start">
<div class="fx-1-1-380 minw-0 d-flex col gap-14">
<h2 class="m-0 fs-32 ls-n01">Ask about this</h2>
<p class="m-0 c-soft">A review panel, not a second chat box. It turns one row in the canvas into a question Copilot can answer from evidence.</p>
<ol class="m-0 pl-22 d-flex col gap-8">
<li><b>Prepare.</b> A bounded set of evidence is captured from the current reading and stored unchanged.</li>
<li><b>Review and edit.</b> You see the scope, the age of the evidence and anything left out, and you write the question.</li>
<li><b>Send or Copy.</b> Send hands it to this conversation as your message. Copy claims nothing about delivery.</li>
<li><b>Stale evidence.</b> If a newer reading exists, you choose Send as is or Re-pack. Nothing is swapped silently.</li>
</ol>
<p class="m-0 fw-600">Send is a human button. The agent can prepare a draft; it can never send one.</p>
<div class="bg-amber-tint c-amber-ink r-8 p-10-12 fs-15"><b>Unproven.</b> Three ways of sending into chat exist. Which one works, and how it looks, is decided at slice 6. Copy is the fallback.</div>
</div>
<div class="fx-1-1-380 minw-0 bg-white b-line r-12 p-22 d-flex col gap-12 fs-15 shadow-md">
<div class="d-flex jc-between gap-12"><span class="fw-700 fs-18">Ask about this</span><span class="mono fs-12 c-muted">Design preview · illustrative</span></div>
<div class="mono fs-13 c-muted">entitlements · Service · rev 42 · swept 09:24</div>
<div class="d-flex wrap gap-8-16 jc-between bg-amber-tint c-amber-ink r-8 p-10-12"><span>Newer reading available (swept 09:31)</span><span class="fw-700">Send as is · Re-pack</span></div>
<div class="b-line-strong r-8 p-12 minh-64">Why did the entitlements sync halt, and does the fix belong upstream or in our fork?</div>
<div class="d-flex jc-between c-muted"><span>Evidence · 6 rows · 1 omitted</span><span class="c-teal">Saved</span></div>
<div class="d-flex wrap gap-10 jc-between ai-center">
<span class="c-muted">Delete draft</span>
<span class="d-flex gap-10"><span class="d-iflex ai-center minh-44 p-0-18 b-ink r-8 fw-600">Copy</span><span class="d-iflex ai-center minh-44 p-0-18 bg-teal c-white r-8 fw-600">Send</span></span>
</div>
</div>
</section>

<section class="bg-ink c-mist-3">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-22">
<div class="d-flex wrap gap-8-24 jc-between ai-baseline">
<h2 class="m-0 fs-32 ls-n01">Read-only, by construction</h2>
<a href="${REPO}/blob/main/docs/architecture.md#credentials-and-the-command-allowlist" class="mono fs-13 c-teal-bright">Spec: architecture §3, the full allowlist</a>
</div>
<p class="m-0 c-mist-2 mw-760">SPI Watch never reads or stores a token. Every command SPI Watch runs is matched against an exact list of shapes before it starts, and only against hosts you agreed to. These are all eight; the specification has each constraint. This limits SPI Watch, not the rest of Copilot, and any extension running as you can reach the same sign-in.</p>
<div class="d-grid cols-fit-300 gap-16 mono fs-14">
<div class="b-night-line r-12 p-20 d-flex col gap-8"><div class="sans fw-700 c-teal-bright">Allowed</div><div>gh api --hostname &lt;host&gt; &lt;path&gt; [--jq &lt;expr&gt;]</div><div>gh api --hostname &lt;host&gt; --paginate &lt;path&gt; --jq &lt;expr&gt;</div><div>gh api --hostname &lt;host&gt; --allow-escape-sequences &lt;path&gt;</div><div>gh api --hostname &lt;host&gt; graphql -f query=&lt;q&gt;</div><div>gh auth status --hostname &lt;host&gt;</div><div>glab api --hostname &lt;host&gt; &lt;path&gt;</div><div>glab api graphql --hostname &lt;host&gt; -f query=&lt;q&gt;</div><div>glab auth status --hostname &lt;host&gt;</div></div>
<div class="b-dash-night-muted r-12 p-20 d-flex col gap-8"><div class="sans fw-700 c-amber-bright">Refused before it starts</div><div>gh run …, and every other subcommand</div><div>-X, --method, -F, --input</div><div>-f on a REST path (it turns a read into a write)</div><div>a GraphQL mutation, on either CLI</div></div>
</div>
</div>
</section>`;
}
