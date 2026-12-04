// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO } from '../layout.mjs';
import { initial, render } from '../ui/canvas-study.mjs';

export const page = {
  slug: 'canvas-study',
  title: 'Canvas study',
  description: 'The SPI Watch panel as designed today, beside an illustrative Copilot conversation: four reading states, two widths, and controls that say what the real ones would do.',
  source: `<a class="mono fs-13" href="${REPO}/blob/main/docs/visual-design.md">Spec: visual and interaction design</a>`,
  next: ['platform.html', 'Next: what the Copilot app lets you build'],
  demos: ['canvas-study'],
};

export function body() {
  return `<section class="mw-1120 mx-auto p-56-32-32 d-flex col gap-16">
<div class="d-flex wrap gap-12 ai-center"><span class="mono fs-13 ls-06 upper c-teal">The extension · Canvas study</span><span class="mono fs-12 r-pill p-3-10 b-dash-muted c-soft">Designed · this is a drawing, not the extension</span></div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02 mw-880">The panel beside the chat, as designed today.</h1>
<p class="m-0 fs-19 c-soft mw-740">This is where the look of the canvas gets worked out before any of it is built. Change the reading and the width, open a row, and see what the design says the panel must show.</p>
</section>

<section class="mw-1120 mx-auto p-0-32-40" data-ui="canvas-study">
${render(initial)}
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex wrap gap-32">
<div class="fx-1-1-380 minw-0 d-flex col gap-12">
<div class="d-flex wrap gap-12 ai-center"><h2 class="m-0 fs-26 ls-n01">What this drawing cannot tell you</h2><span class="mono fs-12 r-pill p-3-10 bg-amber-tint c-amber-deep">Unproven</span></div>
<ul class="m-0 pl-20 d-flex col gap-8 c-soft">
<li><b>Dark mode.</b> The app's theme was seen in light mode only. Dark is checked in slice 3.</li>
<li><b>The narrowest panel.</b> 520 px is the target and 360 px the floor, but the narrowest width the app allows has not been measured.</li>
<li><b>The app's own type and colour.</b> The real panel borrows them from the host. This page uses stand-ins.</li>
<li><b>What Send looks like in the chat.</b> One plain send was accepted. Its appearance is settled at slice 6.</li>
<li><b>The other views.</b> Forks, Service, Environment, Upstream and Evidence are specified but not drawn here yet.</li>
</ul>
</div>
<div class="fx-1-1-380 minw-0 d-flex col gap-12">
<div class="d-flex wrap gap-12 ai-center"><h2 class="m-0 fs-26 ls-n01">How this page stops being a drawing</h2><span class="mono fs-12 r-pill p-3-10 b-dash-muted c-soft">Planned</span></div>
<p class="m-0 c-soft">Once the canvas code exists, this frame runs that code against the same sample readings its tests use. A change to the panel then changes this page in the same commit, and the page can no longer drift from the product.</p>
<p class="m-0 c-soft">Until then, design changes are tried here first and written into the visual design specification when they settle.</p>
<div class="b-line r-10 p-14 fs-15 c-soft"><b>Archive.</b> An earlier clickable study, v0.4, is kept for reference. It is superseded, and differs from this design in several ways. <a href="${REPO}/blob/main/docs/prototype.html">Open the v0.4 archive</a></div>
</div>
</div>
</section>`;
}
