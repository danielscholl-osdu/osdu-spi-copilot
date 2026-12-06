// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO } from '../layout.mjs';
import { initial, render } from '../ui/canvas-study.mjs';
import { icon } from '../ui/icons.mjs';

export const page = {
  slug: 'canvas-study',
  title: 'Canvas study',
  description: 'Interactive study of the SPI Watch canvas beside a GitHub Copilot conversation: a status rail, an Inbox, Forks and Activity, on a calm day, a partial read and a busy day, docked and full screen.',
  demos: ['canvas-study'],
};

export function body() {
  return `<section class="mw-1120 mx-auto p-20-32-12 d-flex col gap-12">
<div class="d-flex wrap gap-12 ai-center"><span class="d-iflex ai-center gap-6 mono fs-13 ls-06 upper c-azure">${icon('panel', 14)}Product &amp; Design · Canvas Study</span></div>
</section>

<section class="mw-1120 mx-auto p-0-32-40" data-ui="canvas-study">
${render(initial)}
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-20">
<div class="d-flex col gap-8">
<h2 class="m-0 fs-26 ls-n01">A drawing can't answer three questions</h2>
<p class="m-0 c-soft">The design is settled enough to build. These wait for the real app.</p>
</div>
<div class="d-grid cols-fit-260 gap-16">
<div class="b-line r-12 p-20 d-flex col gap-8"><div class="fw-700 fs-18">Does it look right in the real pane?</div><div class="c-soft fs-15">We drew it from screenshots of the app, in light mode. The real pane brings its own fonts, colors and narrowest width.</div><div class="mt-auto bg-amber-tint b-amber-line c-amber-ink r-8 p-10-12 fs-14"><b>Answered:</b> Slice 3, in the app</div></div>
<div class="b-line r-12 p-20 d-flex col gap-8"><div class="fw-700 fs-18">Does Ask Copilot reach the chat?</div><div class="c-soft fs-15">One plain message got through in a probe. A question with its evidence has not been tried.</div><div class="mt-auto bg-amber-tint b-amber-line c-amber-ink r-8 p-10-12 fs-14"><b>Answered:</b> Slice 6</div></div>
<div class="b-line r-12 p-20 d-flex col gap-8"><div class="fw-700 fs-18">Does it hold on a real day?</div><div class="c-soft fs-15">The busy sample has six cards and nine upstream merge requests. The fleet has about ninety.</div><div class="mt-auto bg-amber-tint b-amber-line c-amber-ink r-8 p-10-12 fs-14"><b>Answered:</b> live scenarios on SPI data</div></div>
</div>
<p class="m-0 c-soft">The rules behind the mock are in the <a href="${REPO}/blob/main/docs/visual-design.md">visual design spec</a>. What the Copilot app allows is in <a href="findings.html">Findings</a>. When the real canvas exists, this page shows it in place of the mock.</p>
</div>
</section>`;
}
