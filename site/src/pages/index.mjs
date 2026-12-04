// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

export const page = {
  slug: 'index',
  title: 'SPI Watch: built by GitHub Copilot, for GitHub Copilot',
  description: 'An experiment with the GitHub Copilot app: a read-only panel that shows what is blocked across thirteen OSDU service forks, with the evidence behind every claim. Built by a factory of AI models on GitHub Copilot.',
  source: `The plan, the design and the findings, set out for the person who approves them.`,
  next: ['honest-counts.html', 'Next: honest counts'],
};

export function body() {
  return `<section class="mw-1120 mx-auto p-64-32-48 d-flex wrap gap-48 ai-center">
<div class="fx-1-1-420 minw-0 d-flex col gap-20">
<div class="mono fs-13 ls-06 upper c-teal">An experiment with the GitHub Copilot app</div>
<h1 class="m-0 fs-52 lh-1_06 ls-n02 fw-700">SPI Watch owns the facts. Copilot owns the conversation.</h1>
<p class="m-0 fs-18 c-soft mw-540">OSDU is an open-source data platform for the energy industry. Its SPI program keeps forks of thirteen OSDU services on GitHub in step with their upstream projects on GitLab. SPI Watch is a read-only panel that sits beside a Copilot conversation and shows what is blocked across those forks, with the evidence behind every claim.</p>
<div class="d-flex wrap gap-12">
<a href="canvas-study.html" class="d-iflex ai-center minh-44 p-0-20 r-8 bg-teal c-white fw-600 td-none">Explore the canvas study</a>
<a href="findings.html" class="d-iflex ai-center minh-44 p-0-20 r-8 b-ink c-ink fw-600 td-none">Read what we have learned</a>
</div>
</div>

<div class="fx-1_2-1-480 minw-0 r-14 of-hidden bg-night shadow-lg">
<div class="d-flex jc-between gap-12 p-10-16 mono fs-12 c-mist bb-night-2"><span>GitHub Copilot app</span><span class="c-amber-bright">Design preview · illustrative data</span></div>
<div class="d-flex wrap">
<div class="fx-1-1-200 minw-0 p-18 d-flex col gap-12 c-mist-3 fs-13">
<div class="mono fs-11 c-mist">Copilot chat</div>
<div class="as-end bg-night-2 r-10 p-8-12">What's blocked in SPI today?</div>
<div class="mono fs-12 c-mist">tool · spi_brief → rev 42</div>
<div class="lh-1_5">At least two items are blocked. GitLab was not read, so upstream may hold more.</div>
<div class="mt-auto b-night-2 r-10 p-10-12 c-mist">Ask Copilot</div>
</div>
<div class="fx-1_5-1-260 minw-0 bg-white c-ink p-18 d-flex col gap-12 fs-13">
<div class="mono fs-11 c-muted">SPI Watch canvas · rev 42</div>
<div class="d-flex gap-12 fw-600 c-muted nowrap"><span class="c-ink bb-2-teal">Today</span><span>Service</span><span>Env</span><span>Upstream</span><span>Evidence</span></div>
<div class="d-flex jc-between ai-baseline"><span class="fs-20 fw-700">Today</span><span class="c-amber fw-600">1 not read</span></div>
<div class="mono fs-13"><span class="c-red fw-600">2+ blocked</span> · 3+ to do</div>
<div class="b-line bl-3-red r-6 p-8-10"><strong>entitlements</strong> · Sync halted<div class="c-muted">Stopped · evidence 2 min old</div></div>
<div class="b-line bl-3-red r-6 p-8-10"><strong>storage</strong> · Integration checks failed<div class="c-muted">Stopped · evidence 2 min old</div></div>
<div class="b-dash-line-strong r-6 p-8-10 c-muted">Upstream <span class="mono c-amber fw-600">?</span> · GitLab sign-in expired</div>
<div class="d-flex jc-between c-muted bt-line pt-10"><span>rev 42 · swept 2m ago</span><span class="c-teal fw-600">Sweep now</span></div>
</div>
</div>
</div>
</section>

<section class="bg-ink c-mist-3">
<div class="mw-1120 mx-auto p-48-32 d-flex col gap-24">
<div class="d-flex wrap gap-12-20 ai-center"><h2 class="m-0 fs-34 lh-1_15 ls-n01">Built by GitHub Copilot, for GitHub Copilot.</h2><span class="mono fs-12 r-pill p-3-10 b-dash-amber-bright c-amber-bright">The plan · nothing built yet</span></div>
<div class="d-grid cols-fit-290 gap-16">
<div class="bt-2-teal-bright pt-12 d-flex col gap-6"><div class="mono fs-12 ls-08 upper c-teal-bright">For</div><div class="fw-700 fs-19 lh-1_3">An extension that lives inside the GitHub Copilot app.</div><div class="c-mist-2 fs-15">A panel beside the conversation, and tools the Copilot agent can call.</div><a href="canvas-study.html" class="mt-auto c-teal-bright fs-15">See the panel as designed</a></div>
<div class="bt-2-teal-bright pt-12 d-flex col gap-6"><div class="mono fs-12 ls-08 upper c-teal-bright">By</div><div class="fw-700 fs-19 lh-1_3">Every change built and reviewed by AI models on GitHub Copilot.</div><div class="c-mist-2 fs-15">Copilot offers models from several providers. One builds a change, a model from another provider reviews it, and a script lands it only when the checks hold. The work is directed from the Copilot app. One person approves the plans and accepts the results.</div><a href="factory.html#land" class="mt-auto c-teal-bright fs-15">What keeps an AI-written fix from landing after its last review? Try it</a></div>
<div class="bt-2-amber-bright pt-12 d-flex col gap-6"><div class="mono fs-12 ls-08 upper c-amber-bright">This site</div><div class="fw-700 fs-19 lh-1_3">The human side: what the agents will build, how, and why.</div><div class="c-mist-2 fs-15">It is where a person understands the plan well enough to approve it. The site and its documents are the one part made outside the factory.</div></div>
</div>
</div>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
<h2 class="m-0 fs-34 lh-1_15 ls-n01 mw-820">Asking Copilot is easy. Knowing what was actually read is the hard part.</h2>
<span class="mono fs-12 r-pill p-3-10 b-dash-muted c-soft as-start">Designed · the morning below is illustrative</span>
<p class="m-0 c-soft mw-760">When a sync pull request halts, an integration run goes red or an upstream change blocks a fork, the work is gathering the right facts and checking whether each source was really read. SPI Watch does that part, and says so when it could not.</p>
<div class="d-grid cols-fit-230 gap-16">
<div class="b-line r-12 p-20"><div class="mono fs-28 fw-600 c-teal">1</div><div class="fw-700 fs-18">Notice</div><div class="c-soft fs-15">Today opens from the last saved reading. The entitlements sync is halted, and storage's integration checks have failed.</div></div>
<div class="b-line r-12 p-20"><div class="mono fs-28 fw-600 c-amber">2</div><div class="fw-700 fs-18">See what is missing</div><div class="c-soft fs-15">The GitLab sign-in expired overnight, so upstream was not read. The count says 2+, not 2.</div></div>
<div class="b-line r-12 p-20"><div class="mono fs-28 fw-600 c-teal">3</div><div class="fw-700 fs-18">Check the evidence</div><div class="c-soft fs-15">Evidence lists each source, when it was read and what failed.</div></div>
<div class="b-line r-12 p-20"><div class="mono fs-28 fw-600 c-teal">4</div><div class="fw-700 fs-18">Ask Copilot</div><div class="c-soft fs-15">Ask about this packs the evidence into a question you review and edit before it goes to chat.</div></div>
</div>

</div>
</section>

<section class="bg-ink c-mist-3">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-32">
<div class="d-flex wrap gap-16-48 ai-baseline jc-between">
<div class="d-flex col gap-10 ai-start"><h2 class="m-0 fs-34 ls-n01">Never fake green.</h2><span class="mono fs-12 r-pill p-3-10 b-dash-mist c-mist-2">Designed · not built</span></div>
<p class="m-0 mw-560 c-mist-2">Every count is exact, a lower bound, or unknown. A source that failed or was never read cannot turn into a zero, a green check or an all clear.</p>
</div>
<div class="d-grid cols-fit-210 gap-16">
<div class="b-night-line r-12 p-20"><div class="mono fs-64 lh-1 fw-600 c-teal-bright">0</div><div class="mt-12 fw-600">Exact zero</div><div class="c-mist-2 fs-15">Every required source was read, and nothing was found.</div></div>
<div class="b-night-line r-12 p-20"><div class="mono fs-64 lh-1 fw-600 c-mist-3">2</div><div class="mt-12 fw-600">Exact count</div><div class="c-mist-2 fs-15">Complete read. Two, and only two.</div></div>
<div class="b-night-line r-12 p-20"><div class="mono fs-64 lh-1 fw-600 c-amber-bright">2+</div><div class="mt-12 fw-600">Lower bound</div><div class="c-mist-2 fs-15">Two are proven. An unread source may hold more.</div></div>
<div class="b-night-line r-12 p-20"><div class="mono fs-64 lh-1 fw-600 c-amber-bright">?</div><div class="mt-12 fw-600">Unknown</div><div class="c-mist-2 fs-15">No exact count and no proven minimum. Finding nothing in the sources that were read proves nothing about the one that was not.</div></div>
</div>
<a href="honest-counts.html" class="c-teal-bright fw-600 as-start p-10-0">Fail a source and watch a dashboard say "all clear" while SPI Watch says "?"</a>
</div>
</section>

<section class="mw-1120 mx-auto p-64-32-40 d-flex col gap-28">
<h2 class="m-0 fs-34 ls-n01">Two questions, and the answers so far</h2>
<div class="d-grid cols-fit-300 gap-20">
<div class="bg-white b-line r-12 p-28 d-flex col gap-10"><div class="mono c-teal fs-14">Question 1</div><h3 class="m-0 fs-22 lh-1_25">Can an operator triage a fleet in a panel, and hand grounded questions to Copilot?</h3><p class="m-0 c-soft">Five operator scenarios will run on live readings inside the app, from the morning check to an expired sign-in.</p><div class="mt-auto bg-amber-tint c-amber-ink r-8 p-10-12 fs-15"><b>So far:</b> not tested yet. The scenarios need the Today view, which is slice 4 of the plan below.</div></div>
<div class="bg-white b-line r-12 p-28 d-flex col gap-10"><div class="mono c-teal fs-14">Question 2</div><h3 class="m-0 fs-22 lh-1_25">How far can an outside developer push a canvas inside the Copilot app?</h3><p class="m-0 c-soft">A canvas is a web panel an extension opens beside the chat. Each host feature is probed and the result recorded, including where the host says no.</p><div class="mt-auto bg-teal-tint c-teal-ink r-8 p-10-12 fs-15"><b>So far:</b> a canvas with tools, a local database and your own CLI sign-in works. An app-wide panel was closed on the account we tested. Sending evidence into chat is unproven.</div></div>
</div>
</section>

<section class="mw-1120 mx-auto p-0-32-64 d-flex col gap-20">
<h2 class="m-0 fs-34 ls-n01">Three things to learn here</h2>
<div class="d-grid cols-fit-290 gap-16">
<div class="bg-white b-line r-12 p-24 d-flex col gap-10"><div class="mono fs-12 ls-08 upper c-muted">The extension</div><div class="fs-20 fw-700 lh-1_25">What SPI Watch is, what it will do and how it will look.</div><span class="mono fs-12 r-pill p-3-10 as-start b-dash-muted c-soft">Designed · not built</span><div><a href="honest-counts.html" class="d-block p-10-0 bt-line-soft td-none fw-600">Honest counts<span class="d-block fw-400 c-soft fs-14">A working demo of the rule behind every number.</span></a><a href="canvas-study.html" class="d-block p-10-0 bt-line-soft td-none fw-600">Canvas study<span class="d-block fw-400 c-soft fs-14">The panel as it would sit inside the Copilot app.</span></a></div></div>
<div class="bg-white b-line r-12 p-24 d-flex col gap-10"><div class="mono fs-12 ls-08 upper c-muted">The platform</div><div class="fs-20 fw-700 lh-1_25">What anyone can build in a Copilot extension today, and how this one will be put together.</div><span class="mono fs-12 r-pill p-3-10 as-start bg-teal-tint c-teal-deep">Observed, documented and designed</span><div><a href="platform.html" class="d-block p-10-0 bt-line-soft td-none fw-600">What you can build<span class="d-block fw-400 c-soft fs-14">The two extension tiers and what first-party features really use.</span></a><a href="findings.html" class="d-block p-10-0 bt-line-soft td-none fw-600">Findings<span class="d-block fw-400 c-soft fs-14">What the host allows, where it stops you, what is unknown.</span></a><a href="design.html" class="d-block p-10-0 bt-line-soft td-none fw-600">The design<span class="d-block fw-400 c-soft fs-14">The architecture we think will work, to be corrected by reality.</span></a></div></div>
<div class="bg-white b-line r-12 p-24 d-flex col gap-10"><div class="mono fs-12 ls-08 upper c-muted">The factory</div><div class="fs-20 fw-700 lh-1_25">How AI models build this, who checks their work, and what decides that a change lands.</div><span class="mono fs-12 r-pill p-3-10 as-start bg-amber-tint c-amber-deep">Rules written · scripts not built</span><div><a href="factory.html" class="d-block p-10-0 bt-line-soft td-none fw-600">How we build it<span class="d-block fw-400 c-soft fs-14">Copilot models build this, and a model from another provider reviews every code change.</span></a><a href="factory.html#land" class="d-block p-10-0 bt-line-soft td-none fw-600">Try to land a change<span class="d-block fw-400 c-soft fs-14">A simulation of the checks that decide what reaches the main branch.</span></a></div></div>
</div>
</section>

<section id="roadmap" class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
<div class="d-flex wrap gap-12-20 ai-center"><h2 class="m-0 fs-34 ls-n01">The plan, in four phases</h2><span class="mono fs-12 r-pill p-3-10 b-dash-muted c-soft">Planned</span></div>
<p class="m-0 c-soft mw-760">A <b>slice</b> is one working step of the build, accepted in the real app before the next one starts. There are eleven, numbered 0 to 10.</p>
<div class="d-grid cols-fit-230 gap-16">
<div class="b-2-ink r-12 p-20 d-flex col gap-6"><div class="mono fs-13 c-muted">Slice 0 · next</div><div class="fw-700 fs-19 lh-1_25">Prove the host will not break the design</div><div class="c-soft fs-15">A skeleton and a probe, before anything else is built.</div><div class="mt-auto fs-14 fw-600 c-amber">Decision point: do minutes-long jobs survive the app restarting the extension?</div></div>
<div class="b-line r-12 p-20 d-flex col gap-6"><div class="mono fs-13 c-muted">Slices 1 to 3</div><div class="fw-700 fs-19 lh-1_25">Port the core and take a live reading</div><div class="c-soft fs-15">The evidence model, the store, and the first real sweep inside the app.</div></div>
<div class="b-line r-12 p-20 d-flex col gap-6"><div class="mono fs-13 c-muted">Slices 4 to 8</div><div class="fw-700 fs-19 lh-1_25">Build the operator experience</div><div class="c-soft fs-15">Today, Evidence, Service, Environment, Ask about this, drafts and Upstream.</div><div class="mt-auto fs-14 fw-600 c-amber">Decision point at slice 6: which way of sending to chat works?</div></div>
<div class="b-line r-12 p-20 d-flex col gap-6"><div class="mono fs-13 c-muted">Slices 9 and 10</div><div class="fw-700 fs-19 lh-1_25">Push the boundaries and write the verdict</div><div class="c-soft fs-15">Session-start context, slash commands and workflows, then the findings write-up.</div></div>
</div>
<p class="m-0 c-soft mw-800"><b>A stop is a result, not a failure.</b> Building stops and the findings are written up if the host cannot keep a sweep-length job alive, if neither Send nor Copy can deliver a question with its evidence, or if the core scenarios still fail after slice 6 because of the host.</p>
</div>
</section>`;
}
