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

// A read can continue in its original process, resume elsewhere or start over.
const scenarios = [
  ['clear', 'Clear chat', 'Clearing the chat stops the process immediately. Its six completed areas are safe on disk.'],
  ['switch', 'Switch chats', 'The original process keeps collecting. Switching chats leaves the job and its lease intact.'],
  ['stop', 'Unexpected stop', 'The process disappears without warning. It never gets a chance to save the area in flight.'],
  ['expire', 'Checkpoint expires', 'The process stops. By the time you reopen the canvas, 15 minutes have passed since the last saved checkpoint.'],
];

export const initial = { step: 0, scenario: 'clear', fail: true };
export const actions = {
  go: (state, i) => ({ ...state, step: Number(i) }),
  next: state => ({ ...state, step: (state.step + 1) % 4 }),
  scenario: (state, scenario) => ({ ...state, scenario, step: 1 }),
  fail: state => ({ ...state, fail: !state.fail }),
};

function stages({ scenario, fail }) {
  const switching = scenario === 'switch';
  const expired = scenario === 'expire';
  const progress = i => i < 6 ? 'saved' : i === 6 ? 'reading' : 'wait';
  const failure = fail ? 'Security fails. We keep its last good result and record the failed attempt.' : 'Every source answers.';
  return [
    { label: 'Collect', title: 'Six areas saved, one in progress',
      text: 'The collector saves each area as it finishes. Choose what happens while it reads Upstream.',
      kind: progress, saved: '6 / 11', rev: 42, sees: 'The previous reading stays visible while a new one takes shape.' },
    { label: switching ? 'Switch' : 'Interrupt', title: switching ? 'Same process, different foreground chat' : 'The host stops the process',
      text: scenarios.find(([key]) => key === scenario)[2],
      kind: switching ? progress : i => i < 6 ? 'saved' : i === 6 ? 'lost' : 'wait', saved: '6 / 11', rev: 42,
      sees: 'Revision 42 remains the latest reading. The six saved areas have yet to publish.' },
    { label: switching ? 'Continue' : expired ? 'Restart' : 'Resume',
      title: switching ? 'The original collector finishes' : expired ? 'A new collector starts from scratch' : 'Another process takes over',
      text: (switching ? 'The same collector finishes the five remaining areas. ' : expired ? 'The last saved checkpoint is now 15 minutes old. A fresh request runs all eleven areas. ' : 'After the 30-second lease expires, another active process claims the job and runs the five unsaved areas. ') + failure,
      kind: i => fail && i === SECURITY ? 'failed' : i < 6 && !expired ? 'saved' : 'fresh',
      saved: '11 / 11', rev: 42, sees: 'All areas have outcomes. Until they publish together, the canvas and tools still read revision 42.' },
    { label: 'Publish', title: 'One reading, published in one step',
      text: fail ? 'Revision 43 records the Security failure and preserves the time of the last good read. A published reading can still have gaps.' : 'Revision 43 includes all eleven outcomes. Each source keeps the time it was actually read.',
      kind: i => fail && i === SECURITY ? 'failed' : 'saved', saved: '11 / 11', rev: 43,
      sees: fail ? 'The canvas fetches revision 43 after its next poll. Security shows a failed attempt and the age of the saved result.' : 'The canvas loads revision 43 after its next poll and fetch.' },
  ];
}

export const status = state => {
  const s = stages(state)[state.step];
  return `Step ${state.step + 1} of 4, ${s.label}. ${s.title}. ${s.text} Published revision ${s.rev}.`;
};

const cell = (name, kind) => {
  const [cls, word] = CELL[kind];
  return `<li class="rc-cell ${cls}"><b>${e(name)}</b><span>${e(word)}</span></li>`;
};

export function render(state) {
  const steps = stages(state);
  const s = steps[state.step];
  return `<div class="rc-events" role="group" aria-label="Choose a scenario">
${scenarios.map(([key,label]) => `<button type="button" class="pill" data-act="scenario" data-arg="${key}" aria-pressed="${key === state.scenario}">${label}</button>`).join('')}
<button type="button" data-act="fail" aria-pressed="${state.fail}">Security read · ${state.fail ? 'Fails' : 'Succeeds'}</button>
</div>
<div class="rc-steps" role="group" aria-label="Recovery steps">
${steps.map((x, i) => `<button type="button" class="rc-step${i === state.step ? ' is-on' : ''}" data-act="go" data-arg="${i}" aria-pressed="${i === state.step}"><span class="rc-n">${i + 1}</span> ${e(x.label)}</button>`).join('')}
<button type="button" class="rc-next" data-act="next">${state.step === steps.length - 1 ? 'Replay' : 'Next · ' + steps[state.step + 1].label}</button>
</div>
<div class="rc-body">
<div class="rc-main">
<div class="rc-head"><h3 class="m-0 fs-20">${e(s.title)}</h3></div>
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
