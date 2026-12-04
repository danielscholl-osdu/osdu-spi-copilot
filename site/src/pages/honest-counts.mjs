// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO } from '../layout.mjs';
import { initial, render } from '../ui/honest-counts.mjs';
import { icon } from '../ui/icons.mjs';

export const page = {
  slug: 'honest-counts',
  title: 'Honest counts',
  description: 'Fail a source and compare an ordinary dashboard that reports "all clear" against SPI Watch reporting "?". Interactive simulation of the evidence counting rule.',
  source: `<a class="mono fs-13" href="${REPO}/blob/main/docs/architecture.md#5-identity-and-consistency">Spec: architecture §5, evidence and count rules</a>`,
  next: ['canvas-study.html', 'Next: the canvas study'],
  demos: ['honest-counts'],
};

export function body() {
  return `<section class="mw-1120 mx-auto p-56-32-32 d-flex col gap-16">
<div class="d-flex wrap gap-12 ai-center"><span class="d-iflex ai-center gap-6 mono fs-13 ls-06 upper c-azure">${icon('alert', 14)}Product &amp; Design · Honest Counts</span><span class="mono fs-12 r-pill p-3-10 bg-white b-line c-soft">Interactive simulation</span></div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02 mw-860">Every count only claims what was actually read</h1>
<p class="m-0 fs-19 c-soft mw-740">A dashboard that treats a failed API call or expired login as zero items turns a blind spot into a false "all clear." Below, GitLab upstream has failed. Toggle the sources and scenarios to compare a standard total against SPI Watch.</p>
</section>

<div data-ui="honest-counts">
${render(initial)}
</div>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-20">
<h2 class="m-0 fs-30 ls-n01">Five separate facts, never collapsed into one status color</h2>
<p class="m-0 c-soft mw-760">A single red or green dot hides whether data is stale, incomplete, or genuinely healthy. SPI Watch tracks these five dimensions independently on every claim.</p>
<div class="d-grid cols-fit-190 gap-12">
<div class="bg-white b-line r-10 p-16"><b>Completeness</b><div class="c-soft fs-15">Did every required source return data?</div></div>
<div class="bg-white b-line r-10 p-16"><b>Freshness</b><div class="c-soft fs-15">How old is the last successful reading?</div></div>
<div class="bg-white b-line r-10 p-16"><b>Latest attempt</b><div class="c-soft fs-15">Did the most recent read succeed or fail?</div></div>
<div class="bg-white b-line r-10 p-16"><b>Connectivity</b><div class="c-soft fs-15">Is the upstream or GitHub host reachable right now?</div></div>
<div class="bg-white b-line r-10 p-16"><b>Action state</b><div class="c-soft fs-15">Is anything waiting on an engineer to act?</div></div>
</div>
</section>`;
}
