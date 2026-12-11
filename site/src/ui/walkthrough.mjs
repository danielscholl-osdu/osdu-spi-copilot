// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { e } from './html.mjs';
import { icon } from './icons.mjs';

// An illustrative task. The reviewer tries a different input with the same expected result.
function steps({ builder, reviewer }) {
  return [
    ['Approve', 'Maintainer', 'Agree on what the count means',
      'The maintainer approves the plan. If a source is unread, the count can only be a lower bound or unknown. The task covers the rule and its tests. Drawing the tile comes later.',
      'Four expected results · 0, 3, 2+, ?'],
    ['Assign', 'Orchestrator and runner', 'Give the task to one builder',
      'The orchestrator chooses the logic team. The runner creates a separate copy of the code, called a Git worktree, and starts the builder there. The task records the starting commit.',
      'Assigned to ' + builder],
    ['Build', builder, 'Implement the count rule',
      'The builder tests all four examples. For the unknown case, the test makes every source unread. All four tests pass on the first commit.',
      'Commit A · four examples pass'],
    ['Review', reviewer, 'Find a false zero',
      'The reviewer tries a different mix. GitHub reports no blocked changes and GitLab cannot be read. The code returns 0. Someone could take that as an all clear, so the reviewer asks for a fix.',
      'Revise A · expected ?, got 0'],
    ['Fix', builder, 'Correct the rule at its source',
      'The builder adds the mixed case to the existing test table, reproduces the failure and fixes the count. The orchestrator leaves an unrelated naming suggestion out of the fix.',
      'Commit B · mixed case now returns ?'],
    ['Verify', reviewer, 'Try the failing case again',
      'The reviewer reads the fix and repeats the probe. The result is now unknown. The reviewer records a pass on B, and the automated checks also pass on B.',
      'Pass on B · CI green on B'],
    ['Land', 'Landing script', 'Move the verified change to main',
      'The script confirms that the reviewer is independent, the checks hold and main is healthy. In this example main has stayed put. The script integrates B and closes the task.',
      'B on main · task closed'],
    ['Accept', 'Maintainer', 'Check what a person actually sees',
      'At a later checkpoint, the maintainer tries the missing-source scenario in the Copilot app. The tile shows an amber question mark and Sources explains why GitLab is missing.',
      'Checkpoint · outcome accepted'],
  ];
}

export const initial = { index: 0 };
export const actions = {
  select: (_, index) => ({ index: Number(index) }),
  next: ({ index }, _, props) => ({ index: (index + 1) % steps(props).length }),
  back: ({ index }) => ({ index: Math.max(index - 1, 0) }),
};

export function render({ index }, props) {
  const all = steps(props);
  const [name, actor, title, description] = all[index];
  return `<div class="fw-steps" role="group" aria-label="Choose a step">
${all.map(([label], i) => `<button type="button" data-act="select" data-arg="${i}" aria-pressed="${i === index}"><span class="mono">${i + 1}</span> ${label}</button>`).join('')}
</div>
<div class="fw-scene">
<div class="fw-task">
<div class="mono fs-13 c-copilot-deep">${index + 1} / ${all.length} · ${name} · ${e(actor)}</div>
<h3 class="m-0 fs-24 lh-1_3">${title}</h3>
<p class="m-0 c-soft">${description}</p>
<div class="d-flex wrap gap-8">
<button type="button" data-act="back" class="btn-secondary" ${index === 0 ? 'disabled' : ''}>Back</button>
<button type="button" data-act="next" class="btn-primary">${index === all.length - 1 ? 'Start over' : 'Next · ' + all[index + 1][0]} ${icon(index === all.length - 1 ? 'refresh' : 'arrowRight', 15)}</button>
</div>
</div>
<div class="fw-record bg-ink c-mist-3">
<b class="d-iflex ai-center gap-8">${icon('database', 16)} On the bead</b>
<ol class="m-0 p-0">${all.slice(0, index + 1).map((step, i) => `<li${i === index ? ' aria-current="step"' : ''}>${e(step[4])}</li>`).join('')}</ol>
</div>
</div>`;
}

export function after(action, root, _, { index }) {
  if (action === 'back' && index === 0) root.querySelector('[data-act=next]').focus({ preventScroll: true });
  const live = root.parentElement.querySelector('[data-live="walkthrough"]');
  live.textContent = [...root.querySelectorAll('.fw-task > :is(.mono,h3,p), [aria-current="step"]')].map((el) => el.textContent).join('. ');
}

export function transcript(props) {
  return `<ol>${steps(props).map(([name, actor, , description]) => `<li><b>${name} · ${e(actor)}</b> ${description}</li>`).join('')}</ol>`;
}
