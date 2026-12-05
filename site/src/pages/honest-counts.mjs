// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO } from '../layout.mjs';
import { initial, render } from '../ui/honest-counts.mjs';
import { brandMark, icon } from '../ui/icons.mjs';

export const page = {
  slug: 'honest-counts',
  title: 'Honest counts',
  description: 'Watch an ordinary dashboard report "all clear" when a source cannot be read while SPI Watch reports "?", then try it yourself.',
  source: `<a class="mono fs-13" href="${REPO}/blob/main/docs/architecture.md#5-identity-and-consistency">Spec: architecture §5, evidence and count rules</a>`,
  next: ['canvas-study.html', 'Next: the canvas study'],
  demos: ['honest-counts'],
};

export function body() {
  return `<section class="mw-1120 mx-auto p-56-32-32 d-flex col gap-16">
<div class="d-flex wrap gap-12 ai-center"><span class="d-iflex ai-center gap-6 mono fs-13 ls-06 upper c-azure">${icon('alert', 14)}Product &amp; Design · Honest Counts</span><span class="mono fs-12 r-pill p-3-10 bg-white b-line c-soft">Interactive simulation</span></div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02">Every count only claims what was actually read</h1>
<p class="m-0 fs-19 c-soft">A dashboard that treats a failed API call or expired login as zero items turns a blind spot into a false "all clear."</p>
<p class="hc-try m-0">${icon('arrowUp', 16)}<span><b>Watch the story, then try it yourself.</b> Fail a source or change what is really blocked, and see which count stays honest.</span></p>
<div id="hc-status" class="sr-only" aria-live="polite"></div>
</section>

<div data-ui="honest-counts">
${render(initial)}
</div>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
<div class="d-flex col gap-8">
<span class="mono fs-13 ls-06 upper c-azure">Trap two · Stale looks fresh</span>
<h2 class="m-0 fs-30 ls-n01">A failed retry doesn't make old evidence new</h2>
<p class="m-0 c-soft">GitLab was last read at 09:24. Every try since has failed.</p>
</div>

<figure class="ot m-0" aria-label="Timeline from 09:20 to now, 09:40: a good read at 09:24, then failed tries at 09:31 and 09:38.">
<div class="ot-track">
<span class="ot-age" style="left:20%;right:0"><span>09:24 → now 09:40 · 16 min with no good read</span></span>
<span class="ot-mark is-ok" style="left:20%"><i>✓</i><b>09:24</b><small>read</small></span>
<span class="ot-mark is-fail" style="left:55%"><i>✕</i><b>09:31</b><small>failed</small></span>
<span class="ot-mark is-fail" style="left:90%"><i>✕</i><b>09:38</b><small>failed</small></span>
<span class="ot-now" style="left:100%"></span>
</div>
</figure>

<div class="d-flex wrap gap-20">
<div class="fx-1-1-320 minw-0 hc-card hc-dash">
<div class="hc-bar"><span class="hc-tiles" aria-hidden="true"><i></i><i></i><i></i><i></i></span>Status dashboard</div>
<div class="hc-body">
<div class="d-flex ai-center gap-10 wrap"><span class="hc-light is-ok" aria-hidden="true"></span><span class="fs-20 fw-700 c-soft">GitLab upstream · OK</span><span class="hc-mark bg-red-tint c-red-deep">Wrong</span></div>
<div class="ot-stamp">Updated 09:38</div>
<div class="mono fs-13 c-muted">The time of the last try, not the last read.</div>
</div>
</div>
<div class="fx-1-1-320 minw-0 hc-card hc-panel">
<div class="hc-bar">${brandMark(18)}<b>SPI Watch</b><span class="hc-gap is-gap">Last try failed</span></div>
<div class="hc-body">
<div class="d-flex ai-center gap-10 wrap"><span class="fs-20 fw-700">GitLab upstream · from 09:24</span></div>
<div class="ot-stamp c-amber">16 min old</div>
<div class="mono fs-13 c-muted">The read time stays 09:24 until a read succeeds.</div>
</div>
</div>
</div>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
<div class="d-flex col gap-8">
<span class="mono fs-13 ls-06 upper c-azure">Trap three · One colour, many meanings</span>
<h2 class="m-0 fs-30 ls-n01">One green dot hides five facts</h2>
<p class="m-0 c-soft">Same moment, same GitLab source. SPI Watch keeps each fact on its own line.</p>
</div>

<div class="ff">
<div class="hc-card hc-dash ff-one">
<div class="hc-bar"><span class="hc-tiles" aria-hidden="true"><i></i><i></i><i></i><i></i></span>Status dashboard</div>
<div class="hc-body">
<span class="ff-dot" aria-hidden="true"></span>
<span class="fs-20 fw-700 c-soft">GitLab upstream</span>
<span class="mono fs-13 c-muted">One dot: OK</span>
</div>
</div>
<div class="ff-arrow" aria-hidden="true">→</div>
<div class="hc-card hc-panel ff-five">
<div class="hc-bar">${brandMark(18)}<b>SPI Watch</b><span class="mono fs-12 c-muted">GitLab upstream</span></div>
<div class="hc-rows">
<div class="hc-row"><span class="ff-axis">Completeness</span><span class="c-amber-ink fw-700">Not read · sign-in expired</span></div>
<div class="hc-row"><span class="ff-axis">Freshness</span><span class="c-amber-ink fw-700">Last good read 16 min ago</span></div>
<div class="hc-row"><span class="ff-axis">Latest attempt</span><span class="c-red-deep fw-700">Failed at 09:38</span></div>
<div class="hc-row"><span class="ff-axis">Connectivity</span><span class="fw-600">Host up · sign-in refused</span></div>
<div class="hc-row"><span class="ff-axis">Action state</span><span class="fw-700">At least 2 waiting on you</span></div>
</div>
</div>
</div>

<div class="gate" role="group" aria-label="When SPI Watch may say No action needed">
<span class="gate-lead">“No action needed” only when all four hold:</span>
<span class="gate-chip">✕ Nothing waiting</span>
<span class="gate-chip">✕ Every source read</span>
<span class="gate-chip">✕ Every reading current</span>
<span class="gate-chip">✕ No failed try</span>
<span class="gate-out">Here none hold, so SPI Watch says “at least 2,” never “all clear.”</span>
</div>
</section>`;
}
