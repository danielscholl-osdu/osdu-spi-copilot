// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO } from '../layout.mjs';
import { initial, render } from '../ui/canvas-study.mjs';
import { icon } from '../ui/icons.mjs';

export const page = {
  slug: 'canvas-study',
  title: 'Canvas study',
  description: 'Interactive v0.8 study of the SPI Watch panel beside a GitHub Copilot conversation: Today, Service, Environment and Upstream, each busy, partly read, calm and mid-sweep, at two panel widths.',
  demos: ['canvas-study'],
};

export function body() {
  return `<section class="mw-1120 mx-auto p-56-32-32 d-flex col gap-16">
<div class="d-flex wrap gap-12 ai-center"><span class="d-iflex ai-center gap-6 mono fs-13 ls-06 upper c-azure">${icon('panel', 14)}Product &amp; Design · Canvas Study</span><span class="mono fs-12 r-pill p-3-10 bg-white b-line c-soft">Interactive v0.8 mockup</span></div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02">The SPI Watch panel beside Copilot chat</h1>
<p class="m-0 fs-19 c-soft">One saved reading drives every place in the panel. Switch the reading to see each place busy and calm, then click any fork name to open its Service view.</p>
</section>

<section class="mw-1120 mx-auto p-0-32-40" data-ui="canvas-study">
${render(initial)}
</section>

<section class="mw-1120 mx-auto p-0-32-40">
<div class="b-amber-line bg-amber-wash r-10 p-14 d-flex col gap-6">
<div class="d-flex wrap gap-12 ai-center"><b>Spec changes from this study</b><span class="mono fs-12 r-pill p-3-10 bg-amber-tint c-amber-deep">In visual design, 5 Dec</span></div>
<span class="c-soft"><b>Service leaves the place bar.</b> Any fork name opens it, and Today › Forks is the switcher. A Service tab with no fork chosen would have nothing to show.</span>
<span class="c-soft"><b>Blocked stays exact when GitLab is not read.</b> The spec's example shows 2+ blocked. A halt is a GitHub fact, so only To do takes the +.</span>
<span class="c-soft"><b>The environment is a rail stage, not a Blocked row.</b> The product description lists maintenance as a blocked decision. Here storage's Blocked row names the hold, and the rail opens Environment, so the hold is not counted twice.</span>
</div>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex wrap gap-32">
<div class="fx-1-1-380 minw-0 d-flex col gap-12">
<div class="d-flex wrap gap-12 ai-center"><h2 class="m-0 fs-26 ls-n01">What this mockup still cannot prove</h2><span class="mono fs-12 r-pill p-3-10 bg-amber-tint c-amber-deep">Unproven</span></div>
<ul class="m-0 pl-20 d-flex col gap-8 c-soft">
<li><b>Dark mode.</b> We have only inspected the Copilot app's host tokens in light mode so far. Dark mode gets verified in Slice 3.</li>
<li><b>Minimum panel width.</b> We design for 520 px down to a 360 px floor, but the app's true minimum resize width is measured in Slice 3.</li>
<li><b>Live host typography and colors.</b> The real extension inherits CSS tokens from Copilot. This page uses close stand-ins.</li>
<li><b>Chat handoff appearance.</b> One plain message send succeeded in probing; exact rendering for packed evidence is settled at Slice 6.</li>
<li><b>Evidence.</b> Specified, not drawn. Every gap link and Ask panel here is where it would open from.</li>
<li><b>Busy at fleet scale.</b> The busy reading has five forks needing work. A day with ten is untested.</li>
</ul>
</div>
<div class="fx-1-1-380 minw-0 d-flex col gap-12">
<div class="d-flex wrap gap-12 ai-center"><h2 class="m-0 fs-26 ls-n01">Keeping this page synced with code</h2><span class="mono fs-12 r-pill p-3-10 bg-paper b-line c-soft">Planned</span></div>
<p class="m-0 c-soft">Once the real renderer package exists, this frame will mount the production component directly against the test fixtures. Any UI change updates this study in the same commit so the preview never drifts from the shipped panel.</p>
<p class="m-0 c-soft">Until then, layout adjustments are tested here first and rolled back into the visual design spec once settled.</p>
<div class="b-line bg-paper r-10 p-14 fs-15 c-soft"><b>Archive:</b> An earlier clickable prototype (v0.4) is kept in the repo for history, though it predates the current layout rules. <a href="${REPO}/blob/main/docs/prototype.html">Open the v0.4 archive</a></div>
</div>
</div>
</section>`;
}
