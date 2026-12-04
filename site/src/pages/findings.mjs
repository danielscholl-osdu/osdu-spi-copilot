// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { OPEN_QUESTIONS } from '../data/findings.mjs';
import { REPO } from '../layout.mjs';
import { initial, render } from '../ui/findings.mjs';
import { e } from '../ui/html.mjs';

export const page = {
  slug: 'findings',
  title: 'Findings',
  description: 'What the GitHub Copilot app lets a canvas extension do, and where it stops you: twenty-five findings, each with how it was established, and the eleven questions still open.',
  source: `<a class="mono fs-13" href="${REPO}/blob/main/docs/findings.md">Rendered from the findings log in the repository</a>`,
  next: ['design.html', 'Next: the design these findings shaped'],
  demos: ['findings'],
};

export function body() {
  return `<section class="mw-1120 mx-auto p-56-32-36 d-flex col gap-16">
<div class="d-flex wrap gap-12 ai-center"><span class="mono fs-13 ls-06 upper c-teal">The platform · Findings</span><span class="mono fs-12 r-pill p-3-10 bg-paper c-soft b-line-strong">Observed, documented, measured and unproven · each card says which</span></div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02 mw-880">What the Copilot app lets a canvas extension do, and where it stops you.</h1>
<p class="m-0 fs-19 c-soft mw-720">The verdict so far, then every finding behind it. A failure or a host limit is a result, recorded as it was found.</p>
<p class="m-0 fs-14 c-muted mw-820"><b>Four words used below.</b> A <b>sweep</b> is one pass in which SPI Watch reads every source. A <b>reading</b> is the saved result. <b>SPI Code</b> is the earlier standalone tool this experiment grew out of. A <b>slice</b> is one step of the build plan, numbered 0 to 10.</p>
</section>

<div data-ui="findings">
${render(initial)}
</div>

<section id="open" class="bg-ink c-mist-3">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-20">
<div class="d-flex wrap gap-8-32 ai-baseline jc-between">
<h2 class="m-0 fs-32 ls-n01">Still open</h2>
<span class="mono fs-40 fw-600 c-amber-bright">?</span>
</div>
<p class="m-0 c-mist-2 mw-720">Questions the host has not answered yet, in the order the build plan will ask them.</p>
<div class="d-grid cols-fit-320 gap-10">
${OPEN_QUESTIONS.map((q) => `<div class="b-dash-night-muted r-10 p-14 d-flex col gap-4"><span class="mono fs-13 c-amber-bright">${e(q.when)}</span><span>${e(q.text)}</span></div>`).join('\n')}
</div>
</div>
</section>`;
}
