// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { brandMark, icon } from '../ui/icons.mjs';

export const page = {
  slug: 'index',
  title: 'SPI Watch: Azure OSDU SPI inside GitHub Copilot',
  description: 'A read-only GitHub Copilot canvas extension for the 13 Azure OSDU SPI service forks: live fork health, honest evidence behind every count, and an AI software factory that builds it.',
  source: 'Plan, architecture, and platform findings for the Azure OSDU SPI Copilot extension.',
  next: ['honest-counts.html', 'Next: honest counts'],
};

export function body() {
  return `<div class="hero-band">
<section class="mw-1120 mx-auto p-64-32-48 d-flex wrap gap-48 ai-center">
<div class="fx-1-1-420 minw-0 d-flex col gap-18">
<div class="d-flex wrap gap-8 ai-center">
<span class="eco-pill eco-pill-copilot">${icon('sparkle', 13)}GitHub Copilot Canvas Extension</span>
<span class="eco-pill">${icon('fork', 13, 'c-teal')}Azure OSDU SPI · 13 Service Forks</span>
</div>
<h1 class="m-0 fs-52 lh-1_06 ls-n02 fw-700">Fork health, right next to Copilot</h1>
<p class="m-0 fs-18 c-soft mw-540">OSDU is an open-source data platform for the energy industry. Keeping 13 Azure OSDU service forks in step with upstream GitLab is noisy work. SPI Watch is designed as a read-only panel beside your GitHub Copilot conversation that shows what is blocked, tracks which sources were actually checked, and packs grounded context into chat.</p>
<div class="d-flex wrap gap-12 ai-center">
<a href="canvas-study.html" class="btn-primary">Explore the canvas study ${icon('arrowRight', 15)}</a>
<a href="factory.html" class="btn-secondary">${icon('shield', 15, 'c-copilot-deep')}How the AI factory works</a>
</div>
</div>

<div class="fx-1_2-1-480 minw-0 cp-window" role="region" aria-label="Illustrative mockup of GitHub Copilot chat beside the SPI Watch panel using sample data">
<div class="cp-titlebar">
<div class="cp-dots" aria-hidden="true"><i></i><i></i><i></i></div>
<div class="d-iflex ai-center gap-6 c-mist-3 fw-600">${icon('sparkle', 13, 'c-copilot-bright')}GitHub Copilot</div>
<span class="cp-tag-preview">Design preview · sample data</span>
</div>
<div class="d-flex wrap">
<div class="fx-1-1-200 minw-0 p-18 d-flex col gap-12 c-mist-3 fs-13 bg-night">
<div class="d-iflex ai-center gap-6 fs-12 fw-600 c-copilot-bright">${icon('sparkle', 12)}Copilot Chat</div>
<div class="as-end bg-night-2 b-night-line r-10 p-8-12">What's blocked across our OSDU SPI forks today?</div>
<div class="cp-tool">${icon('code', 12)}spi_brief → rev 42</div>
<div class="lh-1_5 c-mist-2">At least <strong class="c-white">2 forks</strong> are blocked (<strong class="c-white">entitlements</strong> sync halted; <strong class="c-white">storage</strong> integration checks failed). GitLab sign-in expired overnight, so upstream is unread (<strong class="c-white">?</strong>) and the fleet blocked count is a lower bound (<strong class="c-white">2+</strong>).</div>
<div class="mt-auto bg-night-2 b-night-line r-8 p-8-12 c-mist fs-12 d-flex jc-between ai-center"><span>Ask Copilot about rev 42…</span>${icon('arrowRight', 13)}</div>
</div>
<div class="fx-1_5-1-260 minw-0 bg-white c-ink p-18 d-flex col gap-12 fs-13">
<div class="d-flex jc-between ai-center gap-8">
<span class="d-iflex ai-center gap-8 fw-700">${brandMark(20)}SPI Watch</span>
<span class="mono fs-11 c-muted bg-paper b-line r-pill p-2-9">rev 42 · swept 2m ago</span>
</div>
<div class="d-flex wrap gap-0-8 fw-600 c-muted bb-line fs-12"><span class="c-ink bb-2-azure p-6-0">Today</span><span class="p-6-0">Service</span><span class="p-6-0">Env</span><span class="p-6-0">Upstream</span><span class="p-6-0">Evidence</span></div>
<div class="d-flex jc-between ai-center gap-8">
<div class="mono fs-12 d-flex ai-center gap-8"><span class="bg-red-tint c-red fw-700 r-6 p-2-9">2+ blocked</span><span class="c-muted">3+ to do</span></div>
<span class="mono fs-11 bg-amber-tint c-amber-deep b-dash-amber-line r-6 p-2-9 fw-600">1 source unread</span>
</div>
<div class="b-line bl-3-red r-8 p-8-10 d-flex jc-between ai-center gap-8"><div><strong>entitlements</strong> · Sync halted<div class="c-muted fs-12">Stopped · GitHub read 2m ago</div></div><span class="cp-ask-chip">Ask Copilot</span></div>
<div class="b-line bl-3-red r-8 p-8-10 d-flex jc-between ai-center gap-8"><div><strong>storage</strong> · Integration checks failed<div class="c-muted fs-12">Stopped · GitHub read 2m ago</div></div><span class="cp-ask-chip">Ask Copilot</span></div>
<div class="b-dash-amber-line bg-amber-wash r-8 p-8-10 c-amber-ink d-flex jc-between ai-center gap-8"><span><strong>Upstream (GitLab)</strong> · sign-in expired</span><span class="mono c-amber fw-700">? unread</span></div>
<div class="d-flex jc-between ai-center c-muted bt-line pt-10 fs-12"><span>13 Azure SPI services · read-only</span><span class="d-iflex ai-center gap-4 c-teal fw-600">${icon('refresh', 12)}Sweep now</span></div>
</div>
</div>
</div>
</section>
</div>

<section class="bg-ink c-mist-3">
<div class="mw-1120 mx-auto p-48-32 d-flex col gap-24">
<div class="d-flex wrap gap-12-20 ai-center">
<h2 class="m-0 fs-34 lh-1_15 ls-n01">Designed for GitHub Copilot, built by an AI software factory</h2>
<span class="mono fs-12 r-pill p-3-10 b-dash-amber-bright c-amber-bright">Designed · not built yet</span>
</div>
<div class="d-grid cols-fit-290 gap-16">
<div class="bt-2-azure-light pt-12 d-flex col gap-8">
<div class="d-iflex ai-center gap-6 mono fs-12 ls-08 upper c-azure-light">${icon('panel', 14)}The Extension</div>
<div class="fw-700 fs-19 lh-1_3">A read-only canvas panel beside your Copilot chat</div>
<div class="c-mist-2 fs-15">Instead of switching to a separate web dashboard, SPI Watch is designed to run inside the GitHub Copilot app with agent tools backed by the same local SQLite snapshot.</div>
<a href="canvas-study.html" class="mt-auto c-azure-light fs-15 d-iflex ai-center gap-6 td-none fw-600">Inspect the panel design ${icon('arrowRight', 14)}</a>
</div>
<div class="bt-2-copilot-bright pt-12 d-flex col gap-8">
<div class="d-iflex ai-center gap-6 mono fs-12 ls-08 upper c-copilot-bright">${icon('sparkle', 14)}The Factory</div>
<div class="fw-700 fs-19 lh-1_3">Multi-model development with cross-provider review</div>
<div class="c-mist-2 fs-15">Copilot exposes models from Anthropic, OpenAI, Microsoft, and Google. One model builds a scoped task, a model from a different provider reviews that exact commit, and a landing script will enforce CI before moving main.</div>
<a href="factory.html#land" class="mt-auto c-copilot-bright fs-15 d-iflex ai-center gap-6 td-none fw-600">Try the landing gate simulator ${icon('arrowRight', 14)}</a>
</div>
<div class="bt-2-teal-bright pt-12 d-flex col gap-8">
<div class="d-iflex ai-center gap-6 mono fs-12 ls-08 upper c-teal-bright">${icon('user', 14)}Why This Site</div>
<div class="fw-700 fs-19 lh-1_3">The product design, host findings, and build process</div>
<div class="c-mist-2 fs-15">Markdown specs and bead logs are written for coding agents. This site gives engineers and stakeholders a readable overview of the plan before code ships.</div>
<a href="design.html" class="mt-auto c-teal-bright fs-15 d-iflex ai-center gap-6 td-none fw-600">Review the architecture ${icon('arrowRight', 14)}</a>
</div>
</div>
</div>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
<div class="d-flex col gap-10">
<div class="d-flex wrap gap-12-20 ai-center"><h2 class="m-0 fs-34 lh-1_15 ls-n01 mw-820">A morning triage loop grounded in verified data</h2><span class="mono fs-12 r-pill p-3-10 b-dash-muted c-soft">Designed · sample morning</span></div>
<p class="m-0 c-soft mw-760">A chat answer is only as trustworthy as the sources behind it. SPI Watch separates evidence collection from conversation and explicitly flags any upstream or downstream source it could not read.</p>
</div>
<div class="d-grid cols-fit-230 gap-16">
<div class="b-line r-12 p-20 d-flex col gap-6"><div class="d-flex jc-between ai-center"><span class="mono fs-24 fw-600 c-azure">01</span>${icon('fork', 18, 'c-azure')}</div><div class="fw-700 fs-18">Open the last reading</div><div class="c-soft fs-15">Today opens straight from the last saved sweep. You immediately see the halted entitlements sync and storage's failing integration run.</div></div>
<div class="b-line r-12 p-20 d-flex col gap-6"><div class="d-flex jc-between ai-center"><span class="mono fs-24 fw-600 c-amber">02</span>${icon('alert', 18, 'c-amber')}</div><div class="fw-700 fs-18">Spot what was skipped</div><div class="c-soft fs-15">GitLab auth expired overnight, so upstream could not be read. The header shows 2+ blocked instead of claiming an exact total of 2.</div></div>
<div class="b-line r-12 p-20 d-flex col gap-6"><div class="d-flex jc-between ai-center"><span class="mono fs-24 fw-600 c-teal">03</span>${icon('database', 18, 'c-teal')}</div><div class="fw-700 fs-18">Inspect the evidence</div><div class="c-soft fs-15">The Evidence view lists every source, its exact read timestamp, and any failed attempt without resetting older timestamps.</div></div>
<div class="b-line r-12 p-20 d-flex col gap-6"><div class="d-flex jc-between ai-center"><span class="mono fs-24 fw-600 c-copilot">04</span>${icon('sparkle', 18, 'c-copilot')}</div><div class="fw-700 fs-18">Hand off to Copilot</div><div class="c-soft fs-15">Ask about this bundles the relevant rows and omissions into an editable prompt you review before sending into chat.</div></div>
</div>
</div>
</section>

<section class="bg-ink c-mist-3">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-32">
<div class="d-flex wrap gap-16-48 ai-baseline jc-between">
<div class="d-flex col gap-8 ai-start">
<div class="mono fs-12 ls-08 upper c-teal-bright">Core evidence rule</div>
<h2 class="m-0 fs-34 ls-n01">Never turn an unread source into a green check</h2>
</div>
<p class="m-0 mw-560 c-mist-2">Every number in SPI Watch is either exact, a proven lower bound, or unknown. A timed-out API or expired login can never quietly collapse into a zero or an "all clear" badge.</p>
</div>
<div class="d-grid cols-fit-210 gap-16">
<div class="b-night-line bg-night-2 r-12 p-20"><div class="mono fs-64 lh-1 fw-600 c-teal-bright">0</div><div class="mt-12 fw-600">Exact zero</div><div class="c-mist-2 fs-15">Every required source succeeded and nothing actionable was found.</div></div>
<div class="b-night-line bg-night-2 r-12 p-20"><div class="mono fs-64 lh-1 fw-600 c-mist-3">2</div><div class="mt-12 fw-600">Exact count</div><div class="c-mist-2 fs-15">Every required source was read, and together they hold two items.</div></div>
<div class="b-night-line bg-night-2 r-12 p-20"><div class="mono fs-64 lh-1 fw-600 c-amber-bright">2+</div><div class="mt-12 fw-600">Lower bound</div><div class="c-mist-2 fs-15">Two blockers are confirmed, but at least one unread source may hold more.</div></div>
<div class="b-night-line bg-night-2 r-12 p-20"><div class="mono fs-64 lh-1 fw-600 c-amber-bright">?</div><div class="mt-12 fw-600">Unknown</div><div class="c-mist-2 fs-15">Zero items in the sources that succeeded proves nothing about the one that failed.</div></div>
</div>
<a href="honest-counts.html" class="c-azure-light fw-600 as-start p-10-0 d-iflex ai-center gap-6 td-none">Try the interactive demo: fail a source and compare a naive dashboard against SPI Watch ${icon('arrowRight', 15)}</a>
</div>
</section>

<section class="mw-1120 mx-auto p-64-32-40 d-flex col gap-28">
<h2 class="m-0 fs-34 ls-n01">Two questions driving this experiment</h2>
<div class="d-grid cols-fit-300 gap-20">
<div class="bg-white b-line r-12 p-28 d-flex col gap-12">
<div class="d-iflex ai-center gap-8 mono c-azure fs-13 fw-600">${icon('layers', 15)}Question 1 · Operator workflow</div>
<h3 class="m-0 fs-22 lh-1_25">Can you triage a 13-service fleet inside a chat panel and hand grounded questions to Copilot?</h3>
<p class="m-0 c-soft">We will test five real operator scenarios against live Azure OSDU SPI data, from morning triage to recovering from an expired GitLab token.</p>
<div class="mt-auto bg-amber-tint b-amber-line c-amber-ink r-8 p-10-12 fs-14"><b>Status:</b> Waiting on the Today view, planned for Slice 4.</div>
</div>
<div class="bg-white b-line r-12 p-28 d-flex col gap-12">
<div class="d-iflex ai-center gap-8 mono c-teal fs-13 fw-600">${icon('terminal', 15)}Question 2 · Platform boundaries</div>
<h3 class="m-0 fs-22 lh-1_25">How far can an external developer push a canvas extension inside the GitHub Copilot app?</h3>
<p class="m-0 c-soft">We probed the running desktop app and inspected bundled first-party extensions to map what works today, where the host blocks you, and what remains open.</p>
<div class="mt-auto bg-teal-tint b-teal-line c-teal-ink r-8 p-10-12 fs-14"><b>Status:</b> Session canvases, agent tools, local SQLite, and local CLI auth work. App-wide sidebar panels were closed on our account, and sending evidence into chat needs live testing at Slice 6.</div>
</div>
</div>
</section>

<section class="mw-1120 mx-auto p-0-32-64 d-flex col gap-20">
<h2 class="m-0 fs-34 ls-n01">Explore the site</h2>
<div class="d-grid cols-fit-290 gap-16">
<div class="bg-white b-line r-12 p-24 d-flex col gap-10">
<div class="d-iflex ai-center gap-6 mono fs-12 ls-08 upper c-azure">${icon('panel', 14)}The Extension</div>
<div class="fs-20 fw-700 lh-1_25">How the panel behaves and how evidence counts work</div>
<div>
<a href="honest-counts.html" class="d-block p-10-0 bt-line-soft td-none fw-600">Honest counts<span class="d-block fw-400 c-soft fs-14">Interactive demo comparing naive counts against lower bounds.</span></a>
<a href="canvas-study.html" class="d-block p-10-0 bt-line-soft td-none fw-600">Canvas study<span class="d-block fw-400 c-soft fs-14">Clickable v0.7 layout study at 520 px and 360 px widths.</span></a>
</div>
</div>
<div class="bg-white b-line r-12 p-24 d-flex col gap-10">
<div class="d-iflex ai-center gap-6 mono fs-12 ls-08 upper c-teal">${icon('database', 14)}The Platform</div>
<div class="fs-20 fw-700 lh-1_25">What Copilot allows today and the architecture built around it</div>
<div>
<a href="platform.html" class="d-block p-10-0 bt-line-soft td-none fw-600">What you can build<span class="d-block fw-400 c-soft fs-14">Session vs. App extensions and patterns from first-party plugins.</span></a>
<a href="findings.html" class="d-block p-10-0 bt-line-soft td-none fw-600">Findings<span class="d-block fw-400 c-soft fs-14">25 host findings and the 11 open questions left to test.</span></a>
<a href="design.html" class="d-block p-10-0 bt-line-soft td-none fw-600">Architecture<span class="d-block fw-400 c-soft fs-14">Checkpoint sweeps, one SQLite store, and the read-only CLI allowlist.</span></a>
</div>
</div>
<div class="bg-white b-line r-12 p-24 d-flex col gap-10">
<div class="d-iflex ai-center gap-6 mono fs-12 ls-08 upper c-copilot-deep">${icon('shield', 14)}The Factory</div>
<div class="fs-20 fw-700 lh-1_25">How AI models build and cross-review every change</div>
<div>
<a href="factory.html" class="d-block p-10-0 bt-line-soft td-none fw-600">How we build it<span class="d-block fw-400 c-soft fs-14">Human approval gates, model seat assignments, and factory metrics.</span></a>
<a href="factory.html#land" class="d-block p-10-0 bt-line-soft td-none fw-600">Try the landing gate<span class="d-block fw-400 c-soft fs-14">Interactive simulation of the exact-commit and provider checks.</span></a>
</div>
</div>
</div>
</section>

<section id="roadmap" class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
<div class="d-flex col gap-8">
<h2 class="m-0 fs-34 ls-n01">The build plan, in four phases</h2>
<p class="m-0 c-soft mw-760">Work is broken into eleven vertical <b>slices</b> (0 through 10). Each slice ships a working step that the maintainer accepts in the real Copilot app before the next phase starts.</p>
</div>
<div class="d-grid cols-fit-230 gap-16">
<div class="b-2-azure bg-azure-tint r-12 p-20 d-flex col gap-6"><div class="mono fs-13 c-azure fw-600">Slice 0 · Up next</div><div class="fw-700 fs-19 lh-1_25">Validate the host lifecycle</div><div class="c-soft fs-15">Build the factory scripts, repo skeleton, and host probe before any product UI.</div><div class="mt-auto fs-13 fw-600 c-amber-deep pt-8">Gate: do multi-minute sweeps survive host restarts?</div></div>
<div class="b-line r-12 p-20 d-flex col gap-6"><div class="mono fs-13 c-muted">Slices 1 to 3</div><div class="fw-700 fs-19 lh-1_25">Port the core &amp; take a live reading</div><div class="c-soft fs-15">Bring over the evidence model, SQLite store, and first live GitHub sweep inside the app.</div></div>
<div class="b-line r-12 p-20 d-flex col gap-6"><div class="mono fs-13 c-muted">Slices 4 to 8</div><div class="fw-700 fs-19 lh-1_25">Ship the operator views</div><div class="c-soft fs-15">Today, Evidence, Service, Environment, Ask about this, saved drafts, and the GitLab upstream collector.</div><div class="mt-auto fs-13 fw-600 c-amber-deep pt-8">Gate at Slice 6: which chat handoff mechanism works reliably?</div></div>
<div class="b-line r-12 p-20 d-flex col gap-6"><div class="mono fs-13 c-muted">Slices 9 &amp; 10</div><div class="fw-700 fs-19 lh-1_25">Push host features &amp; publish results</div><div class="c-soft fs-15">Test session-start hooks, slash commands, and workflows, then document the final verdict.</div></div>
</div>
<div class="bl-3-azure bg-paper r-8 p-14-18 c-soft mw-820 fs-15"><b>Stopping early is a valid outcome.</b> If the Copilot host cannot sustain sweep-length work across restarts, if neither Send nor Copy can pass evidence into chat, or if core operator scenarios remain blocked by host limits at Slice 6, we stop and publish the findings.</div>
</div>
</section>`;
}
