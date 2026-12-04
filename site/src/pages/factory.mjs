// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO } from '../layout.mjs';
import { e } from '../ui/html.mjs';
import { initial, render } from '../ui/land.mjs';

export const page = {
  slug: 'factory',
  title: 'How we build it',
  description: 'SPI Watch is built by a factory of AI models on GitHub Copilot: one model builds a change, a model from another provider reviews it, and a script lands it. Try the landing rules yourself.',
  source: `<span class="mono fs-13">Spec: <a href="${REPO}/blob/main/docs/sdlc.md">the process</a> and <a href="${REPO}/tree/main/.agents">.agents/, the rules the agents follow</a></span>`,
  next: ['index.html', 'Back to the overview'],
  demos: ['land'],
};

// The repository's files call a model's provider its vendor.
const PROVIDER = { openai: 'OpenAI', anthropic: 'Anthropic', microsoft: 'Microsoft', google: 'Google' };

// Plain-language names for the seats in .agents/seats.json, in the order the page lists them.
const SEAT = {
  logic: ['Logic', 'Ordinary risk, proven by tests'],
  rendered: ['Rendered', 'Ordinary risk, proven by a screen capture'],
  high: ['High risk', 'Any high-risk bead'],
  spike: ['Spike', 'Produces an answer only; never lands'],
  council: ['Council', 'Attacks a plan, a design or a rule change'],
};

function view(context) {
  const { models, seats } = context.seats;
  const label = (id) => models[id].label;
  const provider = (id) => PROVIDER[models[id].vendor];
  const rows = Object.entries(SEAT).map(([id, [seat, when]]) => {
    const { builder, reviewers = [] } = seats[id];
    const ids = reviewers.map((r) => r.model);
    return {
      seat,
      when,
      builder: builder ? label(builder.model) : 'None',
      bv: builder ? provider(builder.model) : 'advises only',
      reviewers: ids.length ? ids.map(label).join(' and ') : 'None',
      rv: ids.length ? ids.map(provider).join(' · ') : 'not reviewed',
    };
  });
  // The simulation offers the same models, builder seats first.
  const order = ['mai-code-2', 'claude-opus-5.5', 'claude-sonnet-5.5', 'gpt-6.2-sol', 'gemini-4-neon'];
  const land = { models: order.filter((id) => models[id]).map((id) => ({ id, label: label(id), provider: provider(id) })) };
  return { seats: rows, land };
}

export function body(context) {
  const v = view(context);
  return `<section class="mw-1120 mx-auto p-56-32-40 d-flex col gap-16">
<div class="d-flex wrap gap-12 ai-center"><span class="mono fs-13 ls-06 upper c-teal">The factory · How we build it</span><span class="mono fs-12 r-pill p-3-10 bg-amber-tint c-amber-deep">Rules written · scripts arrive in slice 0</span></div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02 mw-900">Copilot builds it. A model from another provider reviews it. A script lands it.</h1>
<p class="m-0 fs-19 c-soft mw-740">SPI Watch is a read-only panel for the GitHub Copilot app that shows what is blocked across thirteen service forks. It is built by a small factory of AI models on GitHub Copilot, directed from the Copilot app. Copilot offers models from several providers, here Anthropic, OpenAI, Microsoft and Google, and the factory uses that: the model that reviews a change comes from a different provider than the model that wrote it. One person decides what gets built and whether it is done. No model's work reaches the main branch on its own say-so.</p>
</section>

<section class="bg-ink c-mist-3">
<div class="mw-1120 mx-auto p-48-32 d-flex wrap gap-24-56 ai-center">
<div class="fx-1-1-360 minw-0"><div class="mono fs-84 lh-1 fw-600 c-paper">82 of 204</div><div class="mt-14 fs-20 fw-700 lh-1_3">fixes to ordinary-risk changes landed with nobody reviewing the final commit.</div><div class="mt-8 c-mist-2">That was measured in SPI Code, the earlier standalone tool this experiment grew out of, where the same factory idea ran for a month. The rule here: a reviewer passes one exact commit, and nothing else may land.</div></div>
<div class="fx-1-1-320 minw-0 d-flex col gap-16">
<div><span class="mono fs-30 fw-600">92%</span><div class="c-mist-2 fs-15">of changes over 800 lines needed a fix round. So a unit of work here aims for 300 to 600 lines and is capped at 800.</div></div>
<div><span class="mono fs-30 fw-600">2</span><div class="c-mist-2 fs-15">times, both reviewers came from one model provider. The rule forbids it today. From slice 0 a script checks it, so it stops resting on trust.</div></div>
</div>
<div class="fx-1-1-100pct d-grid cols-fit-260 gap-12 fs-15">
<div class="b-night-line r-10 p-14"><div class="mono fs-12 c-mist">Measured</div>The three numbers above, in SPI Code, over one month.</div>
<div class="b-teal-bright r-10 p-14"><div class="mono fs-12 c-teal-bright">In force today</div>Written rules, and one named runner who lands by hand following them.</div>
<div class="b-dash-amber-bright r-10 p-14"><div class="mono fs-12 c-amber-bright">Not built yet</div>The landing script and CI that enforce the rules. They arrive in slice 0. Every agent shares one account, so none of this is a security boundary.</div>
</div>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32-40 d-flex col gap-20">
<h2 class="m-0 fs-32 ls-n01">Who does what</h2>
<div class="d-grid cols-fit-230 gap-16">
<div class="bg-amber-tint b-amber-line r-12 p-20"><div class="mono fs-13 c-amber-deep">The human</div><div class="fw-700 fs-19">Maintainer</div><div class="c-soft fs-15">Decides intent, approves each plan once, accepts the result in the real app.</div></div>
<div class="bg-white b-line r-12 p-20"><div class="mono fs-13 c-muted">A model</div><div class="fw-700 fs-19">Orchestrator</div><div class="c-soft fs-15">Splits work into beads, dispatches the others and lands. Writes no product code and records no verdict.</div></div>
<div class="bg-white b-line r-12 p-20"><div class="mono fs-13 c-muted">A pinned model</div><div class="fw-700 fs-19">Builder</div><div class="c-soft fs-15">Implements one bead in its own checkout, with evidence for every acceptance line.</div></div>
<div class="bg-white b-line r-12 p-20"><div class="mono fs-13 c-muted">A pinned model, other provider</div><div class="fw-700 fs-19">Reviewer</div><div class="c-soft fs-15">Checks the evidence, runs its own probes, and records its own verdict.</div></div>
</div>
<p class="m-0 c-soft mw-760">A <b>bead</b> is one self-contained change that a single reviewer can hold in their head. The shared record of beads is the factory's memory. <b>Pinned</b> means the model is named in advance and never chosen by the runtime: the provider rule cannot be checked if Copilot picks the model silently.</p>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-20">
<h2 class="m-0 fs-32 ls-n01">The life of one bead</h2>
<div class="d-flex wrap gap-10 ai-stretch">
<div class="fx-1-1-180 minw-0 b-line r-12 p-18"><div class="mono fs-13 c-teal">stage:build</div><div class="fw-700 m-6-0">Build</div><div class="c-soft fs-15">A builder implements it and pushes a branch.</div></div>
<div aria-hidden="true" class="d-flex ai-center mono fs-24 c-muted">→</div>
<div class="fx-1-1-180 minw-0 b-line r-12 p-18"><div class="mono fs-13 c-teal">stage:review</div><div class="fw-700 m-6-0">Review</div><div class="c-soft fs-15">A model from another provider passes or blocks one exact commit.</div></div>
<div aria-hidden="true" class="d-flex ai-center mono fs-24 c-muted">→</div>
<div class="fx-1-1-180 minw-0 b-line r-12 p-18"><div class="mono fs-13 c-teal">stage:ready</div><div class="fw-700 m-6-0">Ready</div><div class="c-soft fs-15">The pass names the commit. A different commit is not covered.</div></div>
<div aria-hidden="true" class="d-flex ai-center mono fs-24 c-muted">→</div>
<div class="fx-1-1-180 minw-0 b-2-dash-teal r-12 p-17"><div class="mono fs-13 c-teal">scripts/land · not built yet</div><div class="fw-700 m-6-0">Land</div><div class="c-soft fs-15">Will check the reviewers' providers, wait for green CI on that commit, then move main.</div></div>
</div>
<div class="d-flex wrap gap-8-16 ai-baseline bg-paper b-ink r-10 p-14-18"><span class="mono fw-600">↩ stage:fix</span><span class="fx-1-1-520">If the reviewer blocks: the builder makes one fix, and the same reviewer reads only that fix and passes or blocks the new commit. On high-risk work both reviewers read it. If the fix does not clear the blocker, the next attempt goes to a different builder model, and a second failure of the same kind goes to the maintainer.</span></div>
<div class="b-line r-10 p-14-18 c-soft fs-15"><b>Today, before the landing script and CI exist:</b> one named runner lands by hand, following the written procedure. Until CI exists, only a Markdown-only change the maintainer approved for one exact commit can land, and it never claims a CI pass.</div>
</div>
</section>

<section id="land" class="mw-1120 mx-auto p-56-32-16 d-flex col gap-18">
<div class="d-flex wrap gap-12-20 ai-center"><h2 class="m-0 fs-32 ls-n01">Try to land a change</h2><span class="mono fs-12 r-pill p-3-10 b-dash-muted c-soft">Simulation of the written rules · the script that enforces them is not built yet</span></div>
<p class="m-0 c-soft mw-780">Choose who wrote a change and who reviewed it, then see whether it may reach the main branch. If a second model wrote a fix, select it as well. It opens on the case SPI Code measured 82 times: a fix pushed after the review had passed.</p>
<div class="d-flex wrap gap-20 ai-stretch" data-ui="land" data-props="${e(JSON.stringify(v.land))}">
${render(initial, v.land)}
</div>
</section>

<section class="mw-1120 mx-auto p-56-32-40 d-flex col gap-14">
<h2 class="m-0 fs-32 ls-n01">Seven stages, three maintainer gates</h2>
<div class="d-grid cols-fit-140 gap-8">
<div class="bg-white b-line r-10 p-14"><div class="mono fs-13 c-muted">1</div><b>Define</b><div class="fs-14 c-soft">The problem and the outcome</div></div>
<div class="bg-white b-line r-10 p-14"><div class="mono fs-13 c-muted">2</div><b>Design</b><div class="fs-14 c-soft">Alternatives and throwaway spikes</div></div>
<div class="bg-amber-tint b-amber-line r-10 p-14"><div class="mono fs-13 c-amber-deep">3 · gate</div><b>Validate</b><div class="fs-14 c-soft">Try the prototype on real data</div></div>
<div class="bg-white b-line r-10 p-14"><div class="mono fs-13 c-muted">4</div><b>Plan</b><div class="fs-14 c-soft">Beads, attacked by a council</div></div>
<div class="bg-amber-tint b-amber-line r-10 p-14"><div class="mono fs-13 c-amber-deep">5 · gate</div><b>Approve</b><div class="fs-14 c-soft">Once per slice of work</div></div>
<div class="bg-teal-tint b-teal-line r-10 p-14"><div class="mono fs-13 c-teal-deep">6 · per bead</div><b>Build, review, land</b><div class="fs-14 c-soft">The loop above</div></div>
<div class="bg-amber-tint b-amber-line r-10 p-14"><div class="mono fs-13 c-amber-deep">7 · gate</div><b>Accept</b><div class="fs-14 c-soft">Judge the result in the real app</div></div>
</div>
<p class="m-0 c-soft">The maintainer approves plans and outcomes, not every diff.</p>
</section>

<section class="mw-1120 mx-auto p-16-32-40 d-flex col gap-18">
<div class="d-flex wrap gap-12 ai-center"><h2 class="m-0 fs-32 ls-n01">How the factory will be judged</h2><span class="mono fs-12 r-pill p-3-10 b-dash-muted c-soft">Planned · no numbers yet</span></div>
<p class="m-0 c-soft mw-760">The factory is an experiment too. Every bead leaves a record, and when a group of beads (an epic) closes, the orchestrator posts one summary from it. Seats and rules change only when those numbers support it.</p>
<div class="d-grid cols-fit-190 gap-12 fs-15">
<div class="bg-ink c-mist-3 r-12 p-18"><b>Blockers only one reviewer caught</b><div class="c-mist-2">What each reviewing model found that CI and the other reviewer missed. This decides whether a seat earns its place.</div></div>
<div class="bg-white b-line r-12 p-18"><b>Time per stage</b><div class="c-soft">From claim to landing, for each bead.</div></div>
<div class="bg-white b-line r-12 p-18"><b>Review and fix rounds</b><div class="c-soft">Per bead, by the model that built it.</div></div>
<div class="bg-white b-line r-12 p-18"><b>Model cost</b><div class="c-soft">Per seat. A missing figure is recorded as unknown, never zero.</div></div>
<div class="bg-white b-line r-12 p-18"><b>Size and CI</b><div class="c-soft">Lines changed at landing, CI runs and failures.</div></div>
</div>
</section>

<section class="mw-1120 mx-auto p-16-32-56 d-flex col gap-20">
<div class="d-flex wrap gap-8-32 jc-between ai-baseline">
<h2 class="m-0 fs-32 ls-n01">The default seats</h2>
<a href="${REPO}/blob/main/.agents/seats.json" class="mono fs-13">Rendered from .agents/seats.json</a>
</div>
<div class="ofx-auto bg-white b-line r-12">
<table class="collapse w-full minw-640 fs-15">
<thead><tr class="ta-left mono fs-13 c-muted"><th class="p-14-18 fw-500">Kind of work</th><th class="p-14-18 fw-500">Builder</th><th class="p-14-18 fw-500">Reviewers</th></tr></thead>
<tbody>
${v.seats.map((s) => `<tr class="bt-line"><td class="p-14-18"><b>${e(s.seat)}</b><div class="c-muted fs-14">${e(s.when)}</div></td><td class="p-14-18">${e(s.builder)}<div class="mono fs-12 c-muted">${e(s.bv)}</div></td><td class="p-14-18">${e(s.reviewers)}<div class="mono fs-12 c-muted">${e(s.rv)}</div></td></tr>`).join('')}
</tbody>
</table>
</div>
<div class="d-grid cols-fit-280 gap-16">
<div class="bt-2-ink pt-10"><b>Ordinary code: one reviewer.</b><div class="c-soft fs-15">From a different provider than every model that wrote a commit on the bead.</div></div>
<div class="bt-2-ink pt-10"><b>High-risk code: two reviewers, two providers.</b><div class="c-soft fs-15">Credentials, the store, Send, the local server, and the factory's own scripts.</div></div>
<div class="bt-2-ink pt-10"><b>The rules themselves: a council, then two passes.</b><div class="c-soft fs-15">A change to how the factory reviews or lands is attacked by a council first, then needs two passes on the exact commit from two providers other than the builder's. Other Markdown the maintainer approved may land unreviewed.</div></div>
</div>
<p class="m-0 c-soft mw-760">A model's provider is read from what the runtime reported, never from what a model says about itself. The repository's files call a provider a vendor. This guards against honest mistakes, not a dishonest agent: every agent runs under one account.</p>
<div class="bl-3-teal p-4-0-4-16 c-soft mw-820"><b>Why these models sit in these seats.</b> In SPI Code's month, MAI held up on logic and struggled with layout: a median of 146 minutes to fix a large window change against 64 for Opus. Sol needed fewer fix rounds than MAI on high-risk work, 1.33 against 2.25, though on four changes each, which is weak evidence. Gemini 4 Neon has no review record yet. Slice 0 logs the blockers each reviewer alone catches, and the table changes if Neon adds none.<div class="mono fs-12 c-muted mt-6">Measured in SPI Code · not yet measured here</div></div>
</section>

<section class="bg-white bt-line">
<div class="mw-1120 mx-auto p-48-32 d-flex col gap-16">
<h2 class="m-0 fs-26">Rules that never bend</h2>
<div class="d-grid cols-fit-230 gap-12-24">
<div>Only the landing script moves the main branch. Until it exists, the orchestrator lands by hand, by one written procedure.</div>
<div>A broken main comes first. Nothing else lands until it is green.</div>
<div>Nothing here may write to the programs it watches.</div>
<div>No AI attribution in any commit.</div>
</div>
</div>
</section>`;
}
