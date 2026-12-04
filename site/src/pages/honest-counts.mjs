// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO } from '../layout.mjs';
import { initial, render } from '../ui/honest-counts.mjs';

export const page = {
  slug: 'honest-counts',
  title: 'Honest counts',
  description: 'Fail a source and watch an ordinary dashboard say "all clear" while SPI Watch says "?". A working demo of the rule behind every number.',
  source: `<a class="mono fs-13" href="${REPO}/blob/main/docs/architecture.md#5-identity-and-consistency">Spec: architecture §5, evidence and count rules</a>`,
  next: ['canvas-study.html', 'Next: the canvas study'],
  demos: ['honest-counts'],
};

export function body() {
  return `<section class="mw-1120 mx-auto p-56-32-32 d-flex col gap-16">
<div class="d-flex wrap gap-12 ai-center"><span class="mono fs-13 ls-06 upper c-teal">The extension · Honest counts</span><span class="mono fs-12 r-pill p-3-10 b-dash-muted c-soft">Designed · this demo is a simulation</span></div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02 mw-860">A number is a claim. Show only what was proven.</h1>
<p class="m-0 fs-19 c-soft mw-720">A dashboard that treats an unread source as empty will tell you all is clear. Below, one source has failed. Compare the two answers, then restore it.</p>
</section>

<div data-ui="honest-counts">
${render(initial)}
</div>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-20">
<h2 class="m-0 fs-30 ls-n01">Five questions, never collapsed into one colour</h2>
<p class="m-0 c-soft mw-760">A single green or red light hides which of these it is answering. SPI Watch keeps them apart on every claim.</p>
<div class="d-grid cols-fit-190 gap-12">
<div class="bg-white b-line r-10 p-16"><b>Completeness</b><div class="c-soft fs-15">Was every required source read?</div></div>
<div class="bg-white b-line r-10 p-16"><b>Freshness</b><div class="c-soft fs-15">How old is the observation?</div></div>
<div class="bg-white b-line r-10 p-16"><b>Latest attempt</b><div class="c-soft fs-15">Did the most recent read succeed?</div></div>
<div class="bg-white b-line r-10 p-16"><b>Connectivity</b><div class="c-soft fs-15">Can the source be reached now?</div></div>
<div class="bg-white b-line r-10 p-16"><b>Action state</b><div class="c-soft fs-15">Is anything waiting on a person?</div></div>
</div>
</section>`;
}
