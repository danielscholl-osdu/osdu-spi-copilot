// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { OPEN_QUESTIONS } from '../data/findings.mjs';
import { REPO } from '../layout.mjs';
import { initial, render } from '../ui/findings.mjs';
import { e } from '../ui/html.mjs';
import { icon } from '../ui/icons.mjs';

export const page = {
  slug: 'findings',
  title: 'Findings',
  description: 'Twenty-five findings on what the GitHub Copilot app allows a canvas extension to do, where it stops you, and the eleven open questions left to test.',
  source: `<a class="mono fs-13" href="${REPO}/blob/main/docs/findings.md">Rendered from the findings log in the repository</a>`,
  next: ['design.html', 'Next: the architecture these findings shaped'],
  demos: ['findings'],
};

export function body() {
  return `<section class="mw-1120 mx-auto p-56-32-36 d-flex col gap-16">
<div class="d-flex wrap gap-12 ai-center"><span class="d-iflex ai-center gap-6 mono fs-13 ls-06 upper c-teal">${icon('terminal', 14)}Architecture &amp; Platform · Findings</span></div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02 mw-880">What the Copilot host allows, and where it stops you</h1>
<p class="m-0 fs-19 c-soft mw-740">Here is the platform verdict so far, followed by all 25 findings behind it. Every host limit or dead end is recorded as it was found.</p>
<p class="m-0 fs-14 c-muted mw-820"><b>Quick glossary:</b> a <b>sweep</b> is one pass reading every GitHub and GitLab source; a <b>reading</b> is the saved SQLite snapshot; <b>SPI Code</b> is the earlier standalone desktop tool this project grew out of; a <b>slice</b> is one build milestone (0 through 10).</p>
</section>

<div data-ui="findings">
${render(initial)}
</div>

<section id="open" class="bg-ink c-mist-3">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-20">
<div class="d-flex wrap gap-8-32 ai-baseline jc-between">
<h2 class="m-0 fs-32 ls-n01">Eleven open questions still to verify</h2>
<span class="mono fs-40 fw-600 c-amber-bright">?</span>
</div>
<p class="m-0 c-mist-2 mw-720">Host behaviors we have not settled yet, ordered by the slice that will test each one.</p>
<div class="d-grid cols-fit-320 gap-10">
${OPEN_QUESTIONS.map((q) => `<div class="b-dash-night-muted bg-night-2 r-10 p-14 d-flex col gap-4"><span class="mono fs-13 c-amber-bright">${e(q.when)}</span><span>${e(q.text)}</span></div>`).join('\n')}
</div>
</div>
</section>`;
}
