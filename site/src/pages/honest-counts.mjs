// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO } from '../layout.mjs';
import { initial, render } from '../ui/honest-counts.mjs';
import { brandMark, icon } from '../ui/icons.mjs';

export const page = {
  slug: 'honest-counts',
  title: 'Honest counts',
  description: 'Watch an ordinary dashboard report "all clear" when a source cannot be read while SPI Watch reports "?", then try it yourself.',
  source: `<a class="mono fs-13" href="${REPO}/blob/main/docs/architecture.md#evidence-and-count-rules-carried-over-unchanged">Spec: architecture §5, evidence and count rules</a>`,
  next: ['canvas-study.html', 'Next: the canvas study'],
  demos: ['honest-counts'],
};

export function body() {
  return `<section class="mw-1120 mx-auto p-56-32-32 d-flex col gap-16">
<div class="d-flex wrap gap-12 ai-center"><span class="d-iflex ai-center gap-6 mono fs-13 ls-06 upper c-azure">${icon('alert', 14)}Product &amp; Design · Honest Counts</span></div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02">Every count only claims what was actually read</h1>
<p class="m-0 fs-19 c-soft">A source that wasn't read is not a zero.</p>
<p class="hc-try m-0">${icon('arrowUp', 16)}<span><b>Watch the story, then try it yourself.</b></span></p>
<div id="hc-status" class="sr-only" aria-live="polite"></div>
</section>

<div data-ui="honest-counts">
${render(initial)}
</div>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
<div class="d-flex col gap-8">
<h2 class="m-0 fs-30 ls-n01">A failed retry doesn't make old evidence new</h2>
<p class="m-0 c-soft">Now say GitLab was read once, at 09:24, and then its sign-in expired.</p>
</div>

<figure class="ot m-0" role="img" aria-label="Timeline: GitLab read at 09:24 and found 0. Tries at 09:31 and 09:38 failed. Now 09:40, 16 minutes with no good read.">
<div class="ot-track" aria-hidden="true">
<span class="ot-age" style="left:20%;right:0"><span>16 min, no good read</span></span>
<span class="ot-mark is-ok" style="left:20%"><i>✓</i><b>09:24</b><small>read · 0 found</small></span>
<span class="ot-mark is-fail" style="left:55%"><i>✕</i><b>09:31</b><small>failed</small></span>
<span class="ot-mark is-fail" style="left:90%"><i>✕</i><b>09:38</b><small>failed</small></span>
<span class="ot-now" style="left:100%"></span><span class="ot-now-label">now 09:40</span>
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
<div class="d-flex ai-center gap-10 wrap"><span class="fs-20 fw-700">GitLab upstream · as of 09:24</span></div>
<div class="ot-stamp c-amber">16 min old</div>
</div>
</div>
</div>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
<div class="d-flex col gap-8">
<h2 class="m-0 fs-30 ls-n01">One green dot hides five facts</h2>
<p class="m-0 c-soft">The same GitLab moment, at 09:40. Here, evidence older than 15 minutes is stale.</p>
</div>

<div class="ff">
<div class="hc-card hc-dash ff-one">
<div class="hc-bar"><span class="hc-tiles" aria-hidden="true"><i></i><i></i><i></i><i></i></span>Status dashboard</div>
<div class="hc-body">
<span class="ff-dot" aria-hidden="true"></span>
<span class="fs-20 fw-700 c-soft">GitLab upstream</span>
<span class="mono fs-13 c-muted">Green: the host answered</span>
</div>
</div>
<div class="ff-arrow" aria-hidden="true">→</div>
<div class="hc-card hc-panel ff-five">
<div class="hc-bar">${brandMark(18)}<b>SPI Watch</b><span class="mono fs-12 c-muted">GitLab upstream</span></div>
<div class="hc-rows">
<div class="hc-row"><span class="ff-k"><span class="ff-axis">Completeness</span><span class="ff-ask">Did we get everything?</span></span><span class="fw-700">Complete as of 09:24</span></div>
<div class="hc-row"><span class="ff-k"><span class="ff-axis">Freshness</span><span class="ff-ask">How current is it?</span></span><span class="c-amber-ink fw-700">16 min old · stale</span></div>
<div class="hc-row"><span class="ff-k"><span class="ff-axis">Latest attempt</span><span class="ff-ask">Did the last check work?</span></span><span class="c-red-deep fw-700">Failed 09:38 · sign-in expired</span></div>
<div class="hc-row"><span class="ff-k"><span class="ff-axis">Connectivity</span><span class="ff-ask">Can we reach the source?</span></span><span class="c-teal-deep fw-700">Host reachable</span></div>
<div class="hc-row"><span class="ff-k"><span class="ff-axis">Action state</span><span class="ff-ask">Do I need to act?</span></span><span class="c-amber-ink fw-700">? · none found at 09:24</span></div>
</div>
</div>
</div>

<div class="gate">
<span class="gate-lead">“No action needed” needs all four:</span>
<span class="gate-chip is-ok"><span aria-hidden="true">✓ </span>Nothing actionable found at 09:24<span class="sr-only">: holds</span></span>
<span class="gate-chip is-ok"><span aria-hidden="true">✓ </span>Required evidence complete<span class="sr-only">: holds</span></span>
<span class="gate-chip"><span aria-hidden="true">✕ </span>Required evidence current<span class="sr-only">: fails</span></span>
<span class="gate-chip"><span aria-hidden="true">✕ </span>No failed relevant attempt<span class="sr-only">: fails</span></span>
<span class="gate-out">Stale, and the last try failed: <b>?</b>, not “No action needed.”</span>
</div>
<div class="recap">
<span><b>Unread</b> ≠ 0</span><span><b>A failed retry</b> ≠ fresh</span><span><b>“No action needed”</b> is earned</span>
</div>
</section>`;
}
