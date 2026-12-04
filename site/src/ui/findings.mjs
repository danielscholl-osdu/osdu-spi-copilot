// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { FINDINGS } from '../data/findings.mjs';
import { e } from './html.mjs';

// The four things a finding can mean for someone building on the host.
const STANCES = [
  { name: 'Works', note: 'Seen working.', tone: 'c-teal-deep' },
  { name: 'Limit', note: 'The host says no, or sets a condition. Some are documented and not yet seen.', tone: 'c-ink' },
  { name: 'Measured', note: 'Numbers that shape the design. Neither a yes nor a no.', tone: 'c-soft' },
  { name: 'Unproven', note: 'Not settled until it is tried in the app.', tone: 'c-amber-deep' },
];

const inStance = (name) => FINDINGS.filter((f) => f.stance === name);
const count = (name) => inStance(name).length;

export const initial = { filter: 'All' };

export const actions = {
  filter: (state, name) => ({ ...state, filter: name }),
  show: (state, name) => ({ ...state, filter: name }),
};

export function after(act, root) {
  if (act === 'show') root.querySelector('#every')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function card(f) {
  return `<div class="finding finding-${f.stance.toLowerCase()}">
<div class="d-flex jc-between gap-12 ai-baseline mono fs-12 c-muted"><span>${e(f.area)}</span><span>${e(f.id)}</span></div>
<div class="fw-600 fs-16 lh-1_4">${e(f.fact)}</div>
<div class="c-soft fs-15"><b>For SPI Watch:</b> ${e(f.so)}</div>
<div class="mt-auto mono fs-12 c-muted bt-line-soft pt-8">${e(f.how)}</div>
</div>`;
}

export function render(state) {
  const filters = [['All', FINDINGS.length], ...STANCES.map((s) => [s.name, count(s.name)])];
  const shown = STANCES.filter((s) => state.filter === 'All' || state.filter === s.name);
  return `<section class="mw-1120 mx-auto p-0-32-48 d-grid cols-fit-300 gap-16">
<div class="bg-teal c-white r-14 p-26 d-flex col gap-10"><div class="mono fs-13">It works</div><div class="fs-22 fw-700 lh-1_25">An outsider can ship a real panel beside the chat.</div><div class="fs-15">A canvas with agent tools, a local SQLite database, a secure local connection and your own gh and glab sign-in all ran in the app.</div><div class="mono fs-13">Observed, one Windows machine · F1 · F11 · F13 · F16</div><button type="button" data-act="show" data-arg="Works" class="mt-auto as-start minh-44 p-0-16 r-pill b-white bg-none c-white fw-600">Show the ${count('Works')} findings behind this</button></div>
<div class="bg-ink c-mist-3 r-14 p-26 d-flex col gap-10"><div class="mono fs-13 c-mist">It stops you</div><div class="fs-22 fw-700 lh-1_25">It is a guest of one conversation, not part of the app.</div><div class="fs-15 c-mist-2">No sidebar presence and no background process. The app restarts the extension when it likes, and on Windows is documented to stop it with no grace period.</div><div class="mono fs-13 c-mist">F2 observed on one account · F6 observed · F4 seen twice · F5 documented for the CLI</div><button type="button" data-act="show" data-arg="Limit" class="mt-auto as-start minh-44 p-0-16 r-pill b-mist-3 bg-none c-mist-3 fw-600">Show the ${count('Limit')} limits</button></div>
<div class="bg-amber-tint c-amber-ink b-amber-line r-14 p-26 d-flex col gap-10"><div class="mono fs-13">Not yet known</div><div class="fs-22 fw-700 lh-1_25">Can a panel hand a question and its evidence to the chat?</div><div class="fs-15">One plain send was accepted. How it appears, and whether the model uses the evidence, is unproven.</div><div class="mono fs-13">F17 accepted once · F25 documented</div><button type="button" data-act="show" data-arg="Unproven" class="mt-auto as-start minh-44 p-0-16 r-pill b-amber-ink bg-none c-amber-ink fw-600">Show the ${count('Unproven')} unproven</button></div>
<p class="span-all m-4-0-0 c-soft"><b>What would change this verdict next:</b> slice 0 checks whether a job that runs for minutes survives the app restarting the extension. Four of the <a href="#open">eleven open questions</a> are settled there.</p>
</section>

<section id="every" class="mw-1120 mx-auto p-0-32-56 d-flex col gap-18">
<div class="d-flex wrap gap-8-24 jc-between ai-baseline">
<h2 class="m-0 fs-32 ls-n01">Every finding</h2>
<span class="mono fs-13 c-muted">Host: Copilot desktop 1.6.1 · Windows · runtime 1.0.119-3 · Node v24.22.3</span>
</div>
<div class="d-flex wrap gap-8" role="group" aria-label="Filter findings by what they mean for a builder">
${filters.map(([name, n]) => `<button type="button" class="pill p-0-16" data-act="filter" data-arg="${name}" aria-pressed="${state.filter === name}">${name} · ${n}</button>`).join('')}
</div>
${shown.map((s) => `<div class="d-flex col gap-12 mt-10">
<div class="d-flex wrap gap-4-14 ai-baseline"><span class="fs-20 fw-700 ${s.tone}">${s.name} · ${count(s.name)}</span><span class="c-soft fs-15">${e(s.note)}</span></div>
<div class="d-grid cols-fill-320 gap-14">
${inStance(s.name).map(card).join('\n')}
</div>
</div>`).join('\n')}
</section>`;
}
