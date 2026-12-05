// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { brandMark, icon } from '../ui/icons.mjs';

export const page = {
  slug: 'index',
  title: 'SPI Watch: operational intelligence for the Azure SPI Services, inside GitHub Copilot',
  description: 'The design for SPI Watch, a planned read-only GitHub Copilot extension that brings operational intelligence to the Azure SPI Services. No product code yet.',
  source: 'Product design, architecture, and delivery plan for the Azure OSDU SPI Copilot extension.',
  next: ['honest-counts.html', 'Next: honest counts'],
};

const eyebrow = (text, color) => `<div class="mono fs-12 ls-08 upper ${color}">${text}</div>`;

export function body() {
  return `<div class="hero-band">
<section class="mw-1120 mx-auto p-64-32-48 d-flex wrap gap-48 ai-center">
<div class="fx-1-1-420 minw-0 d-flex col gap-18">
<div class="d-flex wrap gap-8 ai-center">
<span class="eco-pill eco-pill-copilot">${icon('sparkle', 13)}GitHub Copilot Canvas Extension</span>
<span class="eco-pill">${icon('fork', 13, 'c-teal')}Azure SPI Services</span>
</div>
<h1 class="m-0 fs-52 lh-1_06 ls-n02 fw-700">Know what needs attention across your SPI Services</h1>
<p class="m-0 fs-18 c-soft">SPI Watch is a planned read-only panel that brings operational intelligence into the GitHub Copilot desktop app. It is designed to show what needs attention across the Azure SPI Services: the Azure forks of OSDU, the energy industry's open-source data platform.</p>
<p class="m-0 fs-18 c-soft">Keeping those forks in step with upstream means tracking changes, failures, environments, and security alerts across GitHub and GitLab. SPI Watch would bring that together, mark which sources were actually read, and give Copilot the evidence.</p>
<div class="d-flex wrap gap-12 ai-center">
<a href="canvas-study.html" class="btn-primary">Explore the product design ${icon('arrowRight', 15)}</a>
<a href="factory.html" class="btn-secondary">${icon('shield', 15, 'c-copilot-deep')}How we're building it</a>
</div>
</div>

<div class="fx-1_2-1-480 minw-0 d-flex col gap-8">
<div class="cp-window cp-anim" role="region" aria-label="Illustrative mockup of a GitHub Copilot app session beside the SPI Watch canvas, using sample data">
<div class="d-flex wrap">
<div class="cp-chat">
<div class="cp-head" aria-hidden="true"><span class="cp-dots"><i></i><i></i><i></i></span>${icon('panel', 14)}<span class="d-iflex ai-center gap-6 c-mist-3 fw-600">${icon('fork', 13, 'cp-branch')}SPI triage</span></div>
<div class="cp-thread">
<div class="cp-msg-user cp-a-user">What's blocked today?</div>
<div class="cp-stack">
<div class="cp-working cp-a-work" aria-hidden="true">Working<i></i><i></i><i></i></div>
<div class="cp-tool cp-a-tool">${icon('code', 12)}spi_brief → rev 42</div>
</div>
<div class="cp-answer">
<p class="cp-a-ans1">At least <strong>2 forks</strong> are blocked:</p>
<ul>
<li class="cp-a-ans2"><strong>entitlements</strong>: upstream sync halted</li>
<li class="cp-a-ans3"><strong>storage</strong>: integration checks failed</li>
</ul>
<p class="cp-a-ans4">GitLab sign-in expired overnight, so upstream is unread and the count is a lower bound (<strong>2+</strong>).</p>
</div>
</div>
<div class="cp-composer" aria-hidden="true">
<div class="cp-input">
<div class="cp-stack"><span class="cp-placeholder cp-a-ph">Delegate a task. Use / …</span><span class="cp-typed cp-a-type">What's blocked today?</span></div>
<div class="d-flex ai-center gap-8">${icon('plus', 14)}<span class="fx-1-1-auto"></span>${icon('mic', 14)}<span class="cp-send cp-a-send">${icon('arrowUp', 13)}</span></div>
</div>
<div class="cp-modes">${icon('github', 11)}Copilot Fusion<span>Autopilot</span></div>
</div>
</div>
<div class="cp-canvas">
<div class="cp-tabs" aria-hidden="true">
<span class="cp-tab">${icon('list', 13)}<span>Overview</span></span>
<span class="cp-tab">${icon('book', 13)}<span>Library</span></span>
<span class="cp-tab">${icon('clock', 13)}<span>Automations</span></span>
<span class="cp-tab cp-tab-on">${brandMark(14)}<span>SPI Watch</span></span>
<span class="cp-tab-add">${icon('plus', 13)}</span>
</div>
<div class="fx-1-1-auto bg-white c-ink p-18 d-flex col gap-12 fs-13">
<div class="d-flex jc-between ai-center gap-8">
<span class="d-iflex ai-center gap-8 fw-700">${brandMark(20)}SPI Watch</span>
<span class="mono fs-11 c-muted bg-paper b-line r-pill p-2-9 cp-a-rev">rev 42 · swept 2m ago</span>
</div>
<div class="d-flex wrap gap-0-8 fw-600 c-muted bb-line fs-12"><span class="c-ink bb-2-azure p-6-0">Today</span><span class="p-6-0">Service</span><span class="p-6-0">Env</span><span class="p-6-0">Upstream</span><span class="p-6-0">Evidence</span></div>
<div class="d-flex jc-between ai-center gap-8">
<div class="mono fs-12 d-flex ai-center gap-8"><span class="bg-red-tint c-red fw-700 r-6 p-2-9">2+ blocked</span><span class="c-muted">3+ to do</span></div>
<span class="mono fs-11 bg-amber-tint c-amber-deep b-dash-amber-line r-6 p-2-9 fw-600">1 source unread</span>
</div>
<div class="b-line bl-3-red r-8 p-8-10 d-flex jc-between ai-center gap-8"><div><strong>entitlements</strong> · Sync halted<div class="c-muted fs-12">Stopped · GitHub read 2m ago</div></div><span class="cp-ask-chip">Ask Copilot</span></div>
<div class="b-line bl-3-red r-8 p-8-10 d-flex jc-between ai-center gap-8"><div><strong>storage</strong> · Integration checks failed<div class="c-muted fs-12">Stopped · GitHub read 2m ago</div></div><span class="cp-ask-chip">Ask Copilot</span></div>
<div class="b-dash-amber-line bg-amber-wash r-8 p-8-10 c-amber-ink d-flex jc-between ai-center gap-8"><span><strong>Upstream (GitLab)</strong> · sign-in expired</span><span class="mono c-amber fw-700">? unread</span></div>
<div class="d-flex jc-between ai-center c-muted bt-line pt-10 fs-12"><span>Azure SPI Services · read-only</span><span class="d-iflex ai-center gap-4 c-teal fw-600">${icon('refresh', 12)}Sweep now</span></div>
</div>
</div>
</div>
</div>
<p class="m-0 mono fs-11 c-muted">Design preview with sample data, shown in the GitHub Copilot app layout.</p>
</div>
</section>
</div>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
<div class="d-flex col gap-10">
${eyebrow('The problem', 'c-muted')}
<h2 class="m-0 fs-34 lh-1_15 ls-n01">Knowing the state of SPI shouldn't take an investigation</h2>
<p class="m-0 c-soft">Across more than twenty repositories on GitHub and GitLab, even a routine morning check takes real effort.</p>
<p class="m-0 c-soft"><b class="c-ink">Knowing what happened.</b> New issues, pull requests, failed GitHub Actions runs, and changes across the services.</p>
<p class="m-0 c-soft"><b class="c-ink">Understanding why.</b> Is a fork blocked by its own change or by one upstream? Is the shared test environment available, in use, or under maintenance? Which security alerts affect more than one service?</p>
</div>
<div class="d-grid cols-fit-260 gap-16">
<div class="b-line r-12 p-20 d-flex col gap-6">${icon('layers', 18, 'c-azure')}<div class="fw-700 fs-18">Scattered sources</div><div class="c-soft fs-15">Forks, upstream GitLab, CI runs, and shared environments each hold part of the answer.</div></div>
<div class="b-line r-12 p-20 d-flex col gap-6">${icon('terminal', 18, 'c-azure')}<div class="fw-700 fs-18">Manual gathering</div><div class="c-soft fs-15">Engineers rebuild the picture tab by tab, then paste it into chat by hand.</div></div>
<div class="b-line r-12 p-20 d-flex col gap-6">${icon('alert', 18, 'c-amber')}<div class="fw-700 fs-18">Quiet gaps</div><div class="c-soft fs-15">An expired login or a timed-out API can make a page look clear when it simply wasn't read.</div></div>
</div>
<p class="m-0 c-soft"><b class="c-ink">Acting on what we know.</b> The evidence an engineer needs to understand a problem is the same evidence Copilot needs to help solve it: investigate the failure, find where the fix belongs, and work toward a resolution.</p>
<div class="bg-azure-tint b-azure-line bl-3-azure r-12 p-22 d-flex col gap-14">
<p class="m-0 fs-20 lh-1_4 fw-600">SPI Watch aims to shorten the distance between spotting a problem, understanding it, and acting on it with Copilot.</p>
<ol class="m-0 p-0 d-flex wrap ai-center gap-8 fs-14 fw-600" role="list" aria-label="From problem to action">
<li class="d-iflex ai-center gap-8"><span class="d-iflex ai-center gap-6 bg-white b-line r-pill p-4-12 c-azure">${icon('alert', 14)}Spot it</span></li>
<li class="d-iflex ai-center gap-8">${icon('arrowRight', 14, 'c-muted')}<span class="d-iflex ai-center gap-6 bg-white b-line r-pill p-4-12 c-teal-deep">${icon('database', 14)}Understand it</span></li>
<li class="d-iflex ai-center gap-8">${icon('arrowRight', 14, 'c-muted')}<span class="d-iflex ai-center gap-6 bg-white b-line r-pill p-4-12 c-copilot-deep">${icon('sparkle', 14)}Act on it</span></li>
</ol>
</div>
</div>
</section>

<section id="principle" class="bg-ink c-mist-3">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-28">
<div class="d-flex col gap-10">
<div class="mono fs-12 ls-08 upper c-teal-bright">Core product principle</div>
<h2 class="m-0 fs-34 lh-1_15 ls-n01">Code builds the picture. Copilot investigates it.</h2>
<p class="m-0 fs-18 c-mist-3">No model writes what the SPI Watch canvas reports.</p>
<p class="m-0 c-mist-2">SPI Watch sweeps in the background, every few minutes while it's open and whenever you ask. Each sweep is read-only code with no model in the loop: it reads the services you approved by the same rules every time and writes nothing back to GitHub or GitLab. It saves the result locally as a reading: what it found, when each source was read, and what it couldn't read.</p>
<p class="m-0 c-mist-2">The canvas and Copilot both start from that saved reading, so neither has to query GitHub and GitLab to learn where things stand. You inspect it in the canvas, and Copilot works from the same reading, never a model's retelling of it. Copilot can ask for a fresh sweep, but it never chooses what SPI Watch reads or how a gap is counted.</p>
</div>
<div class="d-grid cols-fit-300 gap-16">
<div class="b-night-line bg-night-2 r-12 p-22 d-flex col gap-10">
<div class="d-iflex ai-center gap-8 mono fs-13 fw-600 c-teal-bright">${icon('database', 15)}SPI Watch · deterministic</div>
<div class="bt-night-line pt-10 c-mist-2 fs-15">Reads the services you approved by fixed rules and writes nothing back</div>
<div class="bt-night-line pt-10 c-mist-2 fs-15">Computes status, counts, and who owns the fix, ours or upstream</div>
<div class="bt-night-line pt-10 c-mist-2 fs-15">Saves each reading, with unread sources and failed reads marked</div>
</div>
<div class="b-night-line bg-night-2 r-12 p-22 d-flex col gap-10">
<div class="d-iflex ai-center gap-8 mono fs-13 fw-600 c-copilot-bright">${icon('sparkle', 15)}Copilot · reasoning</div>
<div class="bt-night-line pt-10 c-mist-2 fs-15">Explains why something is blocked</div>
<div class="bt-night-line pt-10 c-mist-2 fs-15">Investigates the failure across sources</div>
<div class="bt-night-line pt-10 c-mist-2 fs-15">Works toward the fix with your tools</div>
</div>
</div>
<p class="m-0 c-mist-2"><b class="c-mist-3">Why it matters.</b> If a model gathered the facts, you would get an answer that sounds sure and may be wrong, and Copilot may have to spend tokens re-checking claims before it could help. The bet is that a reading you can inspect lets Copilot start with the work itself.</p>
<div class="d-flex col gap-12">
<div class="fw-600">What it looks like: counts that never overclaim</div>
<div class="d-grid cols-fit-210 gap-12">
<div class="b-night-line bg-night-2 r-12 p-16 d-flex col gap-6"><div class="d-flex ai-baseline gap-10"><span class="mono fs-32 lh-1 fw-600 c-teal-bright">0</span><span class="fw-600">Exact zero</span></div><div class="c-mist-2 fs-14">Every required source was read and held none.</div></div>
<div class="b-night-line bg-night-2 r-12 p-16 d-flex col gap-6"><div class="d-flex ai-baseline gap-10"><span class="mono fs-32 lh-1 fw-600 c-mist-3">2</span><span class="fw-600">Exact count</span></div><div class="c-mist-2 fs-14">Every required source was read; together they hold two.</div></div>
<div class="b-night-line bg-night-2 r-12 p-16 d-flex col gap-6"><div class="d-flex ai-baseline gap-10"><span class="mono fs-32 lh-1 fw-600 c-amber-bright">2+</span><span class="fw-600">Lower bound</span></div><div class="c-mist-2 fs-14">Two blockers are confirmed; an unread source may hold more.</div></div>
<div class="b-night-line bg-night-2 r-12 p-16 d-flex col gap-6"><div class="d-flex ai-baseline gap-10"><span class="mono fs-32 lh-1 fw-600 c-amber-bright">?</span><span class="fw-600">Unknown</span></div><div class="c-mist-2 fs-14">None confirmed, and at least one required source failed or wasn't read.</div></div>
</div>
</div>
<a href="honest-counts.html" class="c-azure-light fw-600 as-start p-10-0 d-iflex ai-center gap-6 td-none">Try it: fail a source and compare a naive dashboard with SPI Watch ${icon('arrowRight', 15)}</a>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
<div class="d-flex wrap gap-24-56 ai-center">
<div class="fx-1_4-1-440 minw-0 d-flex col gap-10">
${eyebrow('The experience', 'c-azure')}
<h2 class="m-0 fs-34 lh-1_15 ls-n01">A morning in the life of an SPI engineer</h2>
<p class="m-0 c-soft">This is the morning SPI Watch is designed for: what happened overnight, what is blocked, and where to focus. Here is that split between code and Copilot on a typical morning.</p>
</div>
<figure class="film">
<video controls playsinline preload="none" poster="assets/film/the-line-poster.jpg" width="1280" height="720" aria-label="The Line: a one-minute film of a morning on the SPI line, with narration">
<source src="assets/film/the-line.mp4" type="video/mp4">
</video>
<figcaption class="mono fs-12 c-muted">The Line · 1:00 · with narration</figcaption>
</figure>
</div>
<div class="d-grid cols-fit-230 gap-16">
<div class="bg-white b-line r-12 p-20 d-flex col gap-6"><div class="d-flex jc-between ai-center"><span class="mono fs-24 fw-600 c-azure">01</span>${icon('fork', 18, 'c-azure')}</div><div class="fw-700 fs-18">See what needs attention</div><div class="c-soft fs-15"><b>Today</b> opens from the last saved reading, with the halted entitlements sync and storage's failing run at the top.</div></div>
<div class="bg-white b-line r-12 p-20 d-flex col gap-6"><div class="d-flex jc-between ai-center"><span class="mono fs-24 fw-600 c-amber">02</span>${icon('alert', 18, 'c-amber')}</div><div class="fw-700 fs-18">See what couldn't be read</div><div class="c-soft fs-15">Your GitLab sign-in expired overnight, so upstream is marked unread and the blocked count shows 2+, not 2.</div></div>
<div class="bg-white b-line r-12 p-20 d-flex col gap-6"><div class="d-flex jc-between ai-center"><span class="mono fs-24 fw-600 c-teal">03</span>${icon('database', 18, 'c-teal')}</div><div class="fw-700 fs-18">Inspect the evidence</div><div class="c-soft fs-15">See why something is flagged, where it came from, and when that source was read.</div></div>
<div class="bg-white b-line r-12 p-20 d-flex col gap-6"><div class="d-flex jc-between ai-center"><span class="mono fs-24 fw-600 c-copilot">04</span>${icon('sparkle', 18, 'c-copilot')}</div><div class="fw-700 fs-18">Investigate with Copilot</div><div class="c-soft fs-15"><b>Ask about this</b> drafts a question with the relevant rows and what's missing. You review the draft, then hand it to Copilot.</div></div>
</div>
</section>

<section class="mw-1120 mx-auto p-64-32-40 d-flex col gap-24">
<div class="d-flex col gap-10">
${eyebrow('Project objectives', 'c-teal')}
<h2 class="m-0 fs-34 ls-n01">What we're setting out to prove</h2>
<p class="m-0 c-soft">SPI Watch grows out of <b>SPI Code</b>, an earlier desktop tool for the same services. Two questions drive the experiment; a third tests how it is built.</p>
</div>
<div class="d-grid cols-fit-300 gap-20">
<div class="bg-white b-line r-12 p-28 d-flex col gap-12">
<div class="d-iflex ai-center gap-8 mono c-azure fs-13 fw-600">${icon('panel', 15)}01 · Product</div>
<h3 class="m-0 fs-22 lh-1_25">Can engineers triage from a panel and hand questions to Copilot?</h3>
<p class="m-0 c-soft">We will run real scenarios on live SPI data, from the morning check to a source that could not be read, and check that Copilot's answers rest on <a href="#principle">the same saved reading</a>.</p>
<div class="mt-auto bg-amber-tint b-amber-line c-amber-ink r-8 p-10-12 fs-14"><b>Where we are:</b> Experience designed. Live scenarios planned.</div>
<a href="canvas-study.html" class="fs-15 fw-600 d-iflex ai-center gap-6 td-none">See the design ${icon('arrowRight', 14)}</a>
</div>
<div class="bg-white b-line r-12 p-28 d-flex col gap-12">
<div class="d-iflex ai-center gap-8 mono c-teal fs-13 fw-600">${icon('layers', 15)}02 · Platform</div>
<h3 class="m-0 fs-22 lh-1_25">Can the GitHub Copilot app host this kind of tool?</h3>
<p class="m-0 c-soft">We will test the experience in the real app, including long sweeps and handing evidence to chat.</p>
<div class="mt-auto bg-amber-tint b-amber-line c-amber-ink r-8 p-10-12 fs-14"><b>Where we are:</b> Observed on one Windows machine, panels, agent tools, and local storage work, and app-wide sidebar panels are closed to us. Still open: whether long sweeps survive clearing or switching the conversation, and sending evidence straight into chat.</div>
<a href="findings.html" class="fs-15 fw-600 d-iflex ai-center gap-6 td-none">See the findings ${icon('arrowRight', 14)}</a>
</div>
<div class="bg-white b-line r-12 p-28 d-flex col gap-12">
<div class="d-iflex ai-center gap-8 mono c-copilot-deep fs-13 fw-600">${icon('shield', 15)}03 · Engineering</div>
<h3 class="m-0 fs-22 lh-1_25">Can an AI software factory deliver it reliably?</h3>
<p class="m-0 c-soft">We will track fix rounds, time to land, model cost, and defects caught in review as each part is built.</p>
<div class="mt-auto bg-amber-tint b-amber-line c-amber-ink r-8 p-10-12 fs-14"><b>Where we are:</b> Process defined and followed by hand. Automated enforcement planned.</div>
<a href="factory.html" class="fs-15 fw-600 d-iflex ai-center gap-6 td-none">See the factory ${icon('arrowRight', 14)}</a>
</div>
</div>
</section>

<section class="bg-ink c-mist-3">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
<div class="d-flex col gap-10">
${eyebrow('How we build', 'c-copilot-bright')}
<h2 class="m-0 fs-34 lh-1_15 ls-n01">Human-directed. Agent-executed. Evidence-validated.</h2>
<p class="m-0 c-mist-2">A person decides what to build and whether it is done. AI agents do the building in between, and every change must prove itself before it lands.</p>
</div>
<div class="d-grid cols-fit-230 gap-16">
<div class="bt-2-amber-bright pt-12 d-flex col gap-6"><div class="d-iflex ai-center gap-6 mono fs-12 c-amber-bright">${icon('user', 14)}Human direction</div><div class="fw-700 fs-18">Are we building the right thing?</div><div class="c-mist-2 fs-15">Decide what should be built and what success looks like.</div></div>
<div class="bt-2-copilot-bright pt-12 d-flex col gap-6"><div class="d-iflex ai-center gap-6 mono fs-12 c-copilot-bright">${icon('sparkle', 14)}Agent execution</div><div class="fw-700 fs-18">How do we build it?</div><div class="c-mist-2 fs-15">Turn the approved plan into working software, one scoped task at a time.</div></div>
<div class="bt-2-dash-teal-bright pt-12 d-flex col gap-6"><div class="d-iflex ai-center gap-6 mono fs-12 c-teal-bright">${icon('check', 14)}Engineering verification · automation planned</div><div class="fw-700 fs-18">Did we build it correctly?</div><div class="c-mist-2 fs-15">A model from another provider reviews each code change against its acceptance criteria. An agent runs the landing checklist by hand until CI and a landing script take it over.</div></div>
<div class="bt-2-amber-bright pt-12 d-flex col gap-6"><div class="d-iflex ai-center gap-6 mono fs-12 c-amber-bright">${icon('user', 14)}Human acceptance</div><div class="fw-700 fs-18">Did we get what we meant?</div><div class="c-mist-2 fs-15">Judge the working software in the GitHub Copilot app against the original intent.</div></div>
</div>
<p class="m-0 c-mist-2 fs-15">A change can pass every test and every review and still miss what was intended. That is why the last check belongs to a person.</p>
<a href="factory.html" class="c-copilot-bright fw-600 as-start p-10-0 d-iflex ai-center gap-6 td-none">Explore the factory ${icon('arrowRight', 15)}</a>
</div>
</section>

<section id="roadmap" class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
<div class="d-flex col gap-10">
${eyebrow('The roadmap', 'c-azure')}
<h2 class="m-0 fs-34 ls-n01">From design to working software</h2>
<p class="m-0 c-soft">Four phases, each ending with a check in the real app, except the last, which publishes the findings.</p>
</div>
<div class="d-grid cols-fit-230 gap-16">
<div class="b-line r-12 p-20 d-flex col gap-6"><div class="mono fs-13 c-muted">Phase 1</div><div class="fw-700 fs-19 lh-1_25">Test the platform</div><div class="c-soft fs-15">Test whether long sweeps survive clearing or switching the conversation, then stand up the factory.</div></div>
<div class="b-line r-12 p-20 d-flex col gap-6"><div class="mono fs-13 c-muted">Phase 2</div><div class="fw-700 fs-19 lh-1_25">Build the foundation</div><div class="c-soft fs-15">Bring over the evidence model and take the first live reading.</div></div>
<div class="b-line r-12 p-20 d-flex col gap-6"><div class="mono fs-13 c-muted">Phase 3</div><div class="fw-700 fs-19 lh-1_25">Ship the experience</div><div class="c-soft fs-15">Today, Evidence, Service, Environment, Upstream, and the Copilot handoff.</div></div>
<div class="b-line r-12 p-20 d-flex col gap-6"><div class="mono fs-13 c-muted">Phase 4</div><div class="fw-700 fs-19 lh-1_25">Evaluate and publish</div><div class="c-soft fs-15">Try the remaining host features and publish what the app can and can't do.</div></div>
</div>
<div class="d-flex wrap gap-8-24 ai-baseline jc-between">
<p class="m-0 c-soft fs-15"><b>Stopping early is a valid outcome.</b> If the platform can't carry the product, we stop and publish the findings.</p>
<a href="factory.html#plan" class="fw-600 d-iflex ai-center gap-6 td-none">See the full build plan and stop rule ${icon('arrowRight', 15)}</a>
</div>
</div>
</section>

<section class="mw-1120 mx-auto p-64-32-40 d-flex col gap-24">
<div class="d-flex col gap-10">
${eyebrow('About this site', 'c-teal')}
<h2 class="m-0 fs-34 lh-1_15 ls-n01">One project, two views: one for people, one for agents</h2>
<p class="m-0 c-soft">Agents need precise, checkable instructions. People need the context to judge whether the work is right and to direct it. This site is the people's view of the project: the product, the design, the decisions, and the progress.</p>
</div>
<div class="d-grid cols-fit-290 gap-16">
<div class="bg-white b-line r-12 p-22 d-flex col gap-6"><div class="d-iflex ai-center gap-6 mono fs-12 c-teal fw-600">${icon('user', 14)}This site · for people</div><div class="fw-700 fs-19">Understanding · Direction · Acceptance</div><div class="c-soft fs-15">Understand the product, explore the design, weigh the architectural decisions, and follow the work as it is built.</div></div>
<div class="bg-white b-line r-12 p-22 d-flex col gap-6"><div class="d-iflex ai-center gap-6 mono fs-12 c-copilot-deep fw-600">${icon('code', 14)}Specifications and tasks · for agents</div><div class="fw-700 fs-19">Precision · Execution · Verification</div><div class="c-soft fs-15">Precise specifications, engineering constraints, scoped tasks, and acceptance criteria that can be checked.</div></div>
</div>
<p class="m-0 c-soft fs-15">Both describe the same project. The specifications govern what gets built; this site is where people review and question the decisions behind them. When a decision changes, the specification changes first and the site follows. The site is made outside the factory, so changes to it need no task and no separate review.</p>
<h2 class="m-0 mt-14 fs-26 ls-n01">Explore the project</h2>
<div class="d-grid cols-fit-290 gap-16">
<div class="bg-white b-line r-12 p-24 d-flex col gap-10">
<div class="d-iflex ai-center gap-6 mono fs-12 ls-08 upper c-azure">${icon('panel', 14)}Product &amp; Design</div>
<div class="fs-20 fw-700 lh-1_25">What are we building, and how will it work?</div>
<div>
<a href="honest-counts.html" class="d-block p-10-0 bt-line-soft td-none fw-600">Honest counts<span class="d-block fw-400 c-soft fs-14">Fail a source and compare the counts.</span></a>
<a href="canvas-study.html" class="d-block p-10-0 bt-line-soft td-none fw-600">Canvas study<span class="d-block fw-400 c-soft fs-14">Click through the panel design.</span></a>
</div>
</div>
<div class="bg-white b-line r-12 p-24 d-flex col gap-10">
<div class="d-iflex ai-center gap-6 mono fs-12 ls-08 upper c-teal">${icon('database', 14)}Architecture &amp; Platform</div>
<div class="fs-20 fw-700 lh-1_25">How does it work, and why is it designed this way?</div>
<div>
<a href="platform.html" class="d-block p-10-0 bt-line-soft td-none fw-600">Platform capabilities<span class="d-block fw-400 c-soft fs-14">What outside developers can build today.</span></a>
<a href="findings.html" class="d-block p-10-0 bt-line-soft td-none fw-600">Findings<span class="d-block fw-400 c-soft fs-14">25 findings and 11 open questions.</span></a>
<a href="design.html" class="d-block p-10-0 bt-line-soft td-none fw-600">Architecture<span class="d-block fw-400 c-soft fs-14">How readings are taken, stored, and shared.</span></a>
</div>
</div>
<div class="bg-white b-line r-12 p-24 d-flex col gap-10">
<div class="d-iflex ai-center gap-6 mono fs-12 ls-08 upper c-copilot-deep">${icon('shield', 14)}Engineering &amp; Delivery</div>
<div class="fs-20 fw-700 lh-1_25">How will we build it, and know it works?</div>
<div>
<a href="factory.html" class="d-block p-10-0 bt-line-soft td-none fw-600">How we build it<span class="d-block fw-400 c-soft fs-14">Approval gates, model assignments, and metrics.</span></a>
<a href="factory.html#land" class="d-block p-10-0 bt-line-soft td-none fw-600">Try the landing gate<span class="d-block fw-400 c-soft fs-14">Simulate which changes may land, and why.</span></a>
</div>
</div>
</div>
</section>`;
}
