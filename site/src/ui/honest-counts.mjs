// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { e } from './html.mjs';
import { brandMark } from './icons.mjs';

const SOURCES = [
  { id: 'gh', label: 'GitHub pull requests' },
  { id: 'gl', label: 'GitLab upstream' },
  { id: 'sec', label: 'Security alerts' },
];

// What is really blocked in each source, per scenario. The demo never shows this directly.
const FOUND = {
  none: { gh: 0, gl: 0, sec: 0 },
  hidden: { gh: 0, gl: 1, sec: 0 },
  busy: { gh: 2, gl: 1, sec: 0 },
};

const SCENARIOS = [
  ['none', 'Nothing'],
  ['hidden', 'One, upstream'],
  ['busy', 'Three'],
];

export const initial = { scenario: 'hidden', read: { gh: true, gl: false, sec: true } };

export const actions = {
  scenario: (state, id) => ({ ...state, scenario: id }),
  toggle: (state, id) => ({ ...state, read: { ...state.read, [id]: !state.read[id] } }),
};

function view(state) {
  const found = FOUND[state.scenario];
  const sources = SOURCES.map((s) => ({ ...s, read: state.read[s.id], n: found[s.id] }));
  const truth = sources.reduce((sum, s) => sum + s.n, 0);
  const known = sources.reduce((sum, s) => sum + (s.read ? s.n : 0), 0);
  const unread = sources.filter((s) => !s.read).length;
  const allRead = unread === 0;
  const calm = allRead && known === 0;

  let honestWhy = 'Every source was read. This number is exact.';
  if (unread === sources.length) honestWhy = 'No source was read, so nothing is claimed.';
  else if (!allRead && known === 0) honestWhy = `Finding 0 in the sources that were read is not a count of 0. With ${unread} unread, nothing is claimed.`;
  else if (!allRead) honestWhy = `${unread} not read, so this is a floor, not a total.`;

  return {
    sources,
    truth,
    known,
    allRead,
    calm,
    naiveLabel: known === 0 ? 'All clear' : `${known} blocked`,
    naiveNote: known < truth
      ? `Wrong. It counted the unread source as zero and missed ${truth - known}.`
      : 'Right this time, by luck. It never read every source.',
    honest: allRead ? String(known) : known > 0 ? `${known}+` : '?',
    honestTone: calm ? 'c-teal-bright' : allRead ? 'c-mist-3' : 'c-amber-bright',
    honestLabel: calm ? 'No action needed' : allRead ? `${known} blocked` : known > 0 ? `At least ${known} blocked` : 'Unknown',
    honestWhy,
    conditions: [
      { text: 'Nothing actionable was found in the sources that were read.', met: known === 0 },
      { text: 'Every required source was read, is current, and had no failed attempt.', met: allRead },
    ],
    verdict: calm ? 'Both hold, so SPI Watch may say "No action needed".' : 'Not both, so SPI Watch may not say it.',
  };
}

export function render(state) {
  const v = view(state);
  return `<section class="mw-1120 mx-auto p-0-32-56 d-flex wrap gap-20 ai-stretch">

<div class="fx-1_15-1-320 minw-0 bg-white b-line r-14 p-24 d-flex col gap-12">
<div class="fw-700 fs-18">What is really blocked</div>
<div class="d-flex wrap gap-8" role="group" aria-label="Choose what is really blocked">
${SCENARIOS.map(([id, label]) => `<button type="button" class="pill" data-act="scenario" data-arg="${id}" aria-pressed="${state.scenario === id}">${e(label)}</button>`).join('')}
</div>
<div class="fw-700 fs-18 mt-6">Sources in this sweep</div>
${v.sources.map((s) => `<button type="button" class="source" data-act="toggle" data-arg="${s.id}" aria-pressed="${s.read}">
<span class="d-flex col gap-2 ta-left"><span class="fw-600">${e(s.label)}</span><span class="mono fs-13">${s.read ? `Read · ${s.n} blocked` : 'Not read · sign-in expired'}</span></span>
<span class="fs-13 fw-700 b-current r-pill p-4-12 nowrap">${s.read ? 'Fail it' : 'Restore'}</span>
</button>`).join('\n')}
<div class="mt-auto bt-line pt-12 d-flex jc-between gap-12 ai-baseline"><span class="mono fs-13 c-muted">Answer key · the truth</span><span class="fw-700">${v.truth} blocked</span></div>
</div>

<div class="fx-1-1-250 minw-0 bg-white b-dash-line-strong r-14 p-24 d-flex col gap-10">
<div class="mono fs-13 c-muted">A dashboard that counts only what it read</div>
<div class="mono fs-112 lh-1 fw-600 c-muted">${v.known}</div>
<div class="fs-20 fw-700 c-soft">${e(v.naiveLabel)}</div>
<div class="d-flex col gap-4 fs-14 c-soft bt-line-soft pt-10 mt-6">
<div class="mono fs-12 c-muted">How it added up</div>
${v.sources.map((s) => `<div class="d-flex jc-between gap-10"><span>${e(s.label)}</span><span class="figure${s.read ? '' : ' c-red-deep'}">${s.read ? s.n : '0, assumed'}</span></div>`).join('\n')}
</div>
${v.allRead ? '' : `<div class="mt-auto bg-red-tint c-red-deep r-8 p-10-12 fs-15">${e(v.naiveNote)}</div>`}
</div>

<div class="fx-1-1-250 minw-0 bg-ink c-mist-3 r-14 p-24 d-flex col gap-10" aria-live="polite">
<div class="d-iflex ai-center gap-8 mono fs-13 c-mist">${brandMark(18)}SPI Watch</div>
<div class="mono fs-112 lh-1 fw-600 ${v.honestTone}">${e(v.honest)}</div>
<div class="fs-20 fw-700">${e(v.honestLabel)}</div>
<div class="d-flex col gap-4 fs-14 c-mist-2 bt-night-line pt-10 mt-6">
<div class="mono fs-12 c-mist">How it added up</div>
${v.sources.map((s) => `<div class="d-flex jc-between gap-10"><span>${e(s.label)}</span><span class="figure${s.read ? '' : ' c-amber-bright'}">${s.read ? s.n : 'not read'}</span></div>`).join('\n')}
</div>
<div class="mt-auto c-mist-2 fs-15">${e(v.honestWhy)}</div>
</div>

</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex wrap gap-40">
<div class="fx-1-1-380 minw-0 d-flex col gap-14">
<h2 class="m-0 fs-30 ls-n01">When "No action needed" may appear</h2>
<p class="m-0 c-soft">Both must hold. They follow the demo above.</p>
${v.conditions.map((c) => `<div class="d-flex gap-12 ai-start b-line r-10 p-14">
<span class="mono fw-600 minw-72 ${c.met ? 'c-teal' : 'c-amber'}">${c.met ? 'Holds' : 'Not yet'}</span>
<span>${e(c.text)}</span>
</div>`).join('\n')}
<div class="fw-700">${e(v.verdict)}</div>
</div>
<div class="fx-1-1-380 minw-0 d-flex col gap-14">
<h2 class="m-0 fs-30 ls-n01">A failed retry does not make old evidence new</h2>
<p class="m-0 c-soft">"Read" is not the whole story. A source can have a good older reading and a failed latest attempt. SPI Watch keeps both facts.</p>
<div class="b-line r-10 p-16 d-flex col gap-6">
<div class="d-flex jc-between gap-12"><b>GitLab upstream</b><span class="mono fs-12 c-muted">Illustrative</span></div>
<div class="mono fs-14">Observed 09:24 · last attempt 09:31 failed</div>
<div class="bg-amber-tint c-amber-ink r-8 p-10-12">Last attempt failed; showing saved evidence from 09:24.</div>
<div class="c-soft fs-15">The read time stays 09:24, so the evidence keeps getting older. It never resets because the screen redrew.</div>
</div>
</div>
</div>
</section>`;
}
