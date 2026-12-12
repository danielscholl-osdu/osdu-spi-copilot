// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { cite } from './evidence.mjs';

const cases = [
  {
    action: 'Clear the chat', label: 'Process stopped', outcome: 'Another process takes over',
    detail: 'Clearing the chat ended its process immediately. The last save stayed on disk. Only one process can collect at a time. Once its 30-second claim (the lease) expired, another process could resume the job.',
    ids: ['F27', 'F29'],
  },
  {
    action: 'Switch chats', label: 'Chat switched', outcome: 'The original process keeps working',
    detail: 'Switching away left the first process running. In every switch trial it finished its own job. Closing the canvas also left the process alive.',
    ids: ['F26'],
  },
  {
    action: 'Leave it running', label: 'Unexpected stop', outcome: 'Some processes stopped on their own',
    detail: 'Four background processes stopped after about 5 to 59 minutes. We saw no action in those chats that explained why. We’ll watch for this at every checkpoint.',
    ids: ['F28'],
  },
];

export const initial = { index: 0 };
export const actions = { trial: (_, arg) => ({ index: Number(arg) }) };

export function render({ index }) {
  const c = cases[index];
  const switched = index === 1;
  const interrupted = index === 0;
  const saved = switched ? 'Job completed' : 'Saved progress remains';
  return `<div class="d-flex wrap gap-8" role="group" aria-label="Compare the host experiments">
${cases.map((x,i)=>`<button class="pill" type="button" data-act="trial" data-arg="${i}" aria-pressed="${index === i}">${x.action}</button>`).join('')}
</div>
<div class="life-chart">
<div class="life-plot" aria-hidden="true">
<div class="life-mark">${c.label}</div>
<b>Process A</b><span class="life-run">Working</span>${switched ? '<span class="life-run life-end">Still working</span>' : '<span class="life-stop">Stopped</span>'}
<b>Store</b><span class="life-save">Saved</span><span class="life-save life-end">${saved}</span>
${interrupted ? `<b>Process B</b><span class="life-wait">Wait</span><span class="life-run">Resume</span>` : ''}
</div>
<div class="life-caption"><strong>${c.outcome}</strong><p>${c.detail}</p><span class="ev-row">${cite(...c.ids).replaceAll('findings.html#', '#')} <small>Diagram · not to scale</small></span></div>
</div>`;
}

export function after(act, root, arg, { index }) {
  const c = cases[index];
  document.getElementById('life-status').textContent = c.outcome + '. ' + c.detail;
}
