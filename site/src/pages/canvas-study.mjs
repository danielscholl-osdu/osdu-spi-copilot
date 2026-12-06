// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO } from '../layout.mjs';
import { initial, render } from '../ui/canvas-study.mjs';
import { icon } from '../ui/icons.mjs';

export const page = {
  slug: 'canvas-study',
  title: 'Canvas study',
  description: 'Interactive v0.9 study of the SPI Watch canvas beside a GitHub Copilot conversation: a status rail, an Inbox, Forks and Activity, on a first read, a partial read, a calm day and a busy day, docked and full screen.',
  demos: ['canvas-study'],
};

export function body() {
  return `<section class="mw-1120 mx-auto p-56-32-32 d-flex col gap-16">
<div class="d-flex wrap gap-12 ai-center"><span class="d-iflex ai-center gap-6 mono fs-13 ls-06 upper c-azure">${icon('panel', 14)}Product &amp; Design · Canvas Study</span><span class="mono fs-12 r-pill p-3-10 bg-white b-line c-soft">Interactive v0.9 mockup</span></div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02">The SPI Watch canvas beside Copilot chat</h1>
<p class="m-0 fs-19 c-soft">A status rail on top, an inbox below. Switch the reading, tap a tile, open a card. The window buttons work too.</p>
</section>

<section class="mw-1120 mx-auto p-0-32-40" data-ui="canvas-study">
${render(initial)}
</section>

<section class="mw-1120 mx-auto p-0-32-40">
<div class="b-amber-line bg-amber-wash r-10 p-14 d-flex col gap-6">
<div class="d-flex wrap gap-12 ai-center"><b>Spec changes from this study</b><span class="mono fs-12 r-pill p-3-10 bg-amber-tint c-amber-deep">In visual design, 6 Dec</span></div>
<span class="c-soft"><b>The rail shows status. It does not navigate.</b> A tile opens a short readout and the tabs below stay put.</span>
<span class="c-soft"><b>Three tabs replace the places.</b> Inbox, Forks and Activity. The identity bar, the Today, Environment and Upstream places and the Service view are gone.</span>
<span class="c-soft"><b>Evidence opens inside the card.</b> A card opens to its evidence lines, its pull request links and Ask Copilot. There is no Evidence page and no draft panel.</span>
<span class="c-soft"><b>Upstream opens three lists.</b> Open, Queued and Synced show what is coming from GitLab, with links to the merge requests and to the sync pull requests.</span>
<span class="c-soft"><b>The pane never says sweep.</b> It says Refresh, read and Sources.</span>
<span class="c-soft"><b>The docked width is 372 px.</b> It replaces 520 px as the design target. The floor stays at 360 px.</span>
</div>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex wrap gap-32">
<div class="fx-1-1-380 minw-0 d-flex col gap-12">
<div class="d-flex wrap gap-12 ai-center"><h2 class="m-0 fs-26 ls-n01">What this mockup still cannot prove</h2><span class="mono fs-12 r-pill p-3-10 bg-amber-tint c-amber-deep">Unproven</span></div>
<ul class="m-0 pl-20 d-flex col gap-8 c-soft">
<li><b>Dark mode.</b> We have only inspected the Copilot app's host tokens in light mode so far. Dark mode gets verified in Slice 3.</li>
<li><b>Pane widths.</b> We draw the pane docked at 372 px and full screen; the window's own buttons switch between them. The app's true minimum width is measured in Slice 3, and full screen keeps the docked layout in a centered column.</li>
<li><b>Live host typography and colors.</b> The real extension inherits CSS tokens from Copilot. This page uses close stand-ins.</li>
<li><b>Chat handoff appearance.</b> One plain message send succeeded in probing; how Ask Copilot packs evidence into the chat is settled at Slice 6.</li>
<li><b>Busy at fleet scale.</b> The busy reading has six cards and nine open merge requests. A day with twenty cards, or the fleet's ninety merge requests, is untested.</li>
<li><b>The Forks tab.</b> It carries over from the earlier study and has not been redesigned.</li>
</ul>
</div>
<div class="fx-1-1-380 minw-0 d-flex col gap-12">
<div class="d-flex wrap gap-12 ai-center"><h2 class="m-0 fs-26 ls-n01">Keeping this page synced with code</h2><span class="mono fs-12 r-pill p-3-10 bg-paper b-line c-soft">Planned</span></div>
<p class="m-0 c-soft">Once the real renderer package exists, this frame will mount the production component directly against the test fixtures. Any UI change updates this study in the same commit so the preview never drifts from the shipped canvas.</p>
<p class="m-0 c-soft">Until then, layout changes are tried here first and written into the visual design spec once settled.</p>
<div class="b-line bg-paper r-10 p-14 fs-15 c-soft"><b>Archive:</b> An earlier clickable prototype (v0.4) is kept in the repo for history, though it predates the current layout rules. <a href="${REPO}/blob/main/docs/prototype.html">Open the v0.4 archive</a></div>
</div>
</div>
</section>`;
}
