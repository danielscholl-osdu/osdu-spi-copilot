// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { e } from './html.mjs';

const AREAS = ['Fleet', 'GitHub', 'Runs', 'Approvals', 'Lifecycle', 'Details', 'Upstream', 'Radar', 'Template', 'Auth', 'Security'];

// How one area is drawn in each state: its class and the word under its name.
const CELL = {
  saved: ['rc-saved', 'Saved'],
  reading: ['rc-reading', 'Reading'],
  lost: ['rc-lost', 'Lost'],
  wait: ['rc-wait', 'Waiting'],
  fresh: ['rc-fresh', 'Read now'],
  failed: ['rc-failed', 'Failed, last good kept'],
};

const SECURITY = AREAS.length - 1;

// One collection, interrupted after six of eleven areas and finished by the next process.
const STEPS = [
  { id: 'collect', label: 'Collect', time: '09:24:10', title: 'Collecting the next reading',
    text: 'Each area is saved to the store the moment it finishes.',
    kind: (i) => (i < 6 ? 'saved' : i === 6 ? 'reading' : 'wait'), saved: '6 / 11', rev: 42,
    sees: 'Rev 42 stays on screen while the next reading is assembled.' },
  { id: 'interrupt', label: 'Interrupt', time: '09:24:52', title: 'The host stops the process',
    text: 'The area in flight is lost. The six saved areas stay in the store. The CLI docs say Windows gives no grace period; the desktop app is untested.',
    kind: (i) => (i < 6 ? 'saved' : i === 6 ? 'lost' : 'wait'), saved: '6 / 11', rev: 42,
    sees: 'Rev 42 remains the latest published reading. A restarted extension can serve it without waiting for collection to finish.' },
  { id: 'resume', label: 'Resume', time: '09:25:30 to 09:26:04', title: 'A new process resumes',
    text: 'Once the old lease expires, the next process resumes the collection if it is under 15 minutes old. Only the five unsaved areas run. Security fails, so its last good result is kept and marked.',
    kind: (i) => (i < 6 ? 'saved' : i === SECURITY ? 'failed' : 'fresh'), saved: '11 / 11', rev: 42,
    sees: 'Still rev 42, served from the store. The new reading is not published yet.' },
  { id: 'publish', label: 'Publish', time: '09:26:04', title: 'One reading, published in one step',
    text: 'Rev 43 replaces rev 42 in one step. It shows Security as failed, with the age of the result it kept. Published means every area has an outcome, not that every source was read.',
    kind: (i) => (i === SECURITY ? 'failed' : 'saved'), saved: '11 / 11', rev: 43,
    sees: 'The canvas loads rev 43 after the next 5-second poll and a fetch.' },
];
const LAST = STEPS.length - 1;

export const initial = { step: 0 };

export const actions = {
  go: (state, i) => (Number(i) === state.step ? null : { step: Number(i) }),
  next: (state) => ({ step: state.step === LAST ? 0 : state.step + 1 }),
};

export const status = (state) => {
  const s = STEPS[state.step];
  return `Step ${state.step + 1} of ${STEPS.length}, ${s.label}: ${s.title}. ${s.text}`;
};

const cell = (name, kind) => {
  const [cls, word] = CELL[kind];
  return `<li class="rc-cell ${cls}"><b>${e(name)}</b><span>${e(word)}</span></li>`;
};

export function render(state) {
  const s = STEPS[state.step];
  return `<div class="rc-steps" role="group" aria-label="Recovery steps">
${STEPS.map((x, i) => `<button type="button" class="rc-step${i === state.step ? ' is-on' : ''}" data-act="go" data-arg="${i}" aria-pressed="${i === state.step}"><span class="rc-n">${i + 1}</span> ${e(x.label)}</button>`).join('')}
<button type="button" class="rc-next" data-act="next">${state.step === LAST ? 'Replay' : 'Next step'}</button>
</div>
<div class="rc-body">
<div class="rc-main">
<div class="rc-head"><span class="mono fs-13 c-muted">${e(s.time)}</span><h3 class="m-0 fs-20">${e(s.title)}</h3></div>
<p class="m-0 c-soft fs-15">${e(s.text)}</p>
<ul class="rc-grid m-0 p-0" role="list" aria-label="The eleven collection areas">
${AREAS.map((name, i) => cell(name, s.kind(i))).join('')}
</ul>
</div>
<div class="rc-side">
<div class="rc-stat"><small>Area outcomes recorded</small><b>${e(s.saved)}</b></div>
<div class="rc-stat rc-pub${s.rev === 43 ? ' is-new' : ''}"><small>Published reading</small><b>rev ${s.rev}</b></div>
<div class="rc-sees"><small>What the engineer sees</small><span>${e(s.sees)}</span></div>
</div>
</div>`;
}

// The server renders the controls disabled, so they never look usable before this module runs.
export function start({ root }) {
  for (const b of root.querySelectorAll('button[disabled]')) b.disabled = false;
}

export function after(act, root, arg, state) {
  const live = document.getElementById('rc-status');
  if (live) live.textContent = status(state);
}
