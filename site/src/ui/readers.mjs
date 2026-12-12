// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { icon } from './icons.mjs';

export const initial = { step: 0 };
const steps = [
  ['Ask for a briefing', 'What’s blocked today?', 'The canvas has loaded the last published reading. Ask Copilot the same question.'],
  ['Publish revision 43', 'Both readers cite revision 42', 'Copilot calls spi_brief. The halted sync appears in both places. Now imagine the team resolves the conflict and a fresh read finishes.'],
  ['Inspect PR #58', 'The store has moved ahead', 'The canvas still shows the old reading until its next poll and fetch. Try asking about the conflict with revision 42 as the expected key.'],
  ['Read again', 'The follow-up is refused', 'The canvas has refreshed. Copilot must read again before continuing the investigation.'],
  ['Replay', 'Both readers cite revision 43', 'The new briefing shows the conflict is gone. The earlier answer still belongs to revision 42.'],
];
export const actions = { next: ({ step }) => ({ step: (step + 1) % steps.length }), reset: () => initial };

function reader(iconName, label, revision, content, style) {
  return `<div class="rd-box rd-${style}"><div>${icon(iconName, 16)} ${label}</div>
<b>${revision ? 'rev ' + revision : 'Waiting'}</b><span>${content}</span></div>`;
}

export function render({ step }) {
  const [action, title, detail] = steps[step];
  const old = 'PR #58 · Sync halted';
  const fresh = 'PR #58 · Conflict resolved';
  const tool = ['No tool call yet', old, old, 'spi_inspect · Refused', fresh];
  const requested = step === 0 ? null : step === 4 ? 43 : 42;
  const current = step < 2 ? 42 : 43;
  const mismatch = step === 3 ? `<div class="rd-mismatch">
<code>snapshot_changed</code>
<span>Requested revision <b>${requested}</b></span>
<span>Current revision <b>${current}</b></span>
</div>` : '';
  return `<div class="rd-top"><span class="mono fs-13 c-muted">Simulation · ${step + 1} of ${steps.length}</span>
<div class="d-flex wrap gap-8 ai-center"><button type="button" class="rd-reset" data-act="reset">Reset</button>
<button type="button" class="rc-next" data-act="next">${action} ${icon(step === 4 ? 'refresh' : 'arrowRight', 15)}</button></div></div>
<div class="rd-lanes">
${reader('sparkle', 'Copilot', requested, tool[step], step === 3 ? 'refused' : 'chat')}
${reader('database', 'Published reading', current, step < 2 ? old : fresh, 'store')}
${reader('panel', 'Canvas', step < 3 ? 42 : 43, step < 3 ? old : fresh, 'canvas')}
</div>
<div class="rd-story">${mismatch}<h3 class="m-0 fs-20">${title}</h3><p class="m-0 c-soft">${detail}</p></div>`;
}

export function after(act, root, arg, { step }) {
  const mismatch = root.querySelector('.rd-mismatch')?.innerText;
  document.getElementById('rd-status').textContent = [mismatch, ...steps[step].slice(1)].filter(Boolean).join('. ');
}
