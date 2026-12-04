// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { brandMark, icon } from '../ui/icons.mjs';

export const page = {
  slug: 'index',
  title: 'SPI Watch: Azure OSDU SPI inside GitHub Copilot',
  description: 'The design for SPI Watch, a planned read-only GitHub Copilot extension that will show what needs attention across the Azure SPI Services. No product code yet.',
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
<p class="m-0 fs-18 c-soft mw-540">OSDU is the energy industry's open-source data platform. The Azure SPI Services are its Azure service forks on GitHub, and keeping them in step with upstream OSDU on GitLab means watching sync pull requests, integration runs, upstream merge requests, shared environments, and security alerts.</p>
<p class="m-0 fs-18 c-soft mw-540">SPI Watch is designed to bring that picture into the GitHub Copilot app as a read-only panel beside your conversation: what needs attention, which sources were actually read, and the evidence to start investigating with Copilot.</p>
<div class="d-flex wrap gap-12 ai-center">
<a href="canvas-study.html" class="btn-primary">Explore the product design ${icon('arrowRight', 15)}</a>
<a href="factory.html" class="btn-secondary">${icon('shield', 15, 'c-copilot-deep')}How we're building it</a>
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
<div class="d-flex jc-between ai-center c-muted bt-line pt-10 fs-12"><span>Azure SPI Services · read-only</span><span class="d-iflex ai-center gap-4 c-teal fw-600">${icon('refresh', 12)}Sweep now</span></div>
</div>
</div>
</div>
</section>
</div>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
<div class="d-flex col gap-10">
${eyebrow('The problem', 'c-muted')}
<h2 class="m-0 fs-34 lh-1_15 ls-n01 mw-820">Knowing the state of SPI shouldn't take an investigation</h2>
<p class="m-0 c-soft mw-760">When something breaks across the services (a halted sync pull request, a red integration run, an upstream merge request blocking a fork, a shared environment stuck in maintenance), asking the question is the easy part. The hard part is gathering the facts first.</p>
</div>
<div class="d-grid cols-fit-260 gap-16">
<div class="b-line r-12 p-20 d-flex col gap-6">${icon('layers', 18, 'c-azure')}<div class="fw-700 fs-18">Scattered sources</div><div class="c-soft fs-15">The answer is spread across GitHub forks, upstream GitLab, CI runs, and the shared environments.</div></div>
<div class="b-line r-12 p-20 d-flex col gap-6">${icon('terminal', 18, 'c-azure')}<div class="fw-700 fs-18">Manual gathering</div><div class="c-soft fs-15">Engineers rebuild the picture tab by tab before they can start fixing anything, then paste it into chat by hand.</div></div>
<div class="b-line r-12 p-20 d-flex col gap-6">${icon('alert', 18, 'c-amber')}<div class="fw-700 fs-18">Quiet gaps</div><div class="c-soft fs-15">An expired login or a timed-out API can make a page look clear when it simply wasn't read.</div></div>
</div>
<p class="m-0 fw-600 mw-760">SPI Watch aims to shorten the distance between spotting a problem and understanding what to do about it.</p>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
<div class="d-flex col gap-10">
${eyebrow('The experience', 'c-azure')}
<h2 class="m-0 fs-34 lh-1_15 ls-n01 mw-820">A morning in the life of an SPI engineer</h2>
<p class="m-0 c-soft mw-760">This is the morning SPI Watch is designed for. You want to know what happened across the services overnight, what is blocked, and where to focus. SPI Watch keeps the facts and Copilot holds the conversation. Both read the same saved evidence, and with <b>Ask about this</b> you review what goes into chat.</p>
</div>
<ol class="m-0 p-0 d-grid cols-fit-260 gap-10" role="list" aria-label="How evidence flows">
<li class="d-block bg-white b-line r-12 p-16"><div class="mono fs-12 c-muted">1 · Read only</div><div class="fw-700">GitHub and GitLab</div><div class="c-soft fs-14">A <b>sweep</b> reads the forks, upstream, and their runs. Nothing is written back.</div></li>
<li class="d-block bg-teal-tint b-teal-line r-12 p-16"><div class="mono fs-12 c-teal-deep">2 · One reading</div><div class="fw-700">Saved evidence</div><div class="c-soft fs-14">Every source, when it was read, and anything that failed.</div></li>
<li class="d-block bg-white b-line r-12 p-16"><div class="mono fs-12 c-muted">3 · Two views</div><div class="fw-700"><span class="c-azure">SPI Watch</span> and <span class="c-copilot-deep">Copilot</span></div><div class="c-soft fs-14">See and inspect in the panel; ask and investigate in chat.</div></li>
</ol>
<div class="d-grid cols-fit-230 gap-16">
<div class="bg-white b-line r-12 p-20 d-flex col gap-6"><div class="d-flex jc-between ai-center"><span class="mono fs-24 fw-600 c-azure">01</span>${icon('fork', 18, 'c-azure')}</div><div class="fw-700 fs-18">See what needs attention</div><div class="c-soft fs-15">The <b>Today</b> view opens from the last saved reading. The halted entitlements sync and storage's failing integration run are at the top.</div></div>
<div class="bg-white b-line r-12 p-20 d-flex col gap-6"><div class="d-flex jc-between ai-center"><span class="mono fs-24 fw-600 c-amber">02</span>${icon('alert', 18, 'c-amber')}</div><div class="fw-700 fs-18">See what couldn't be read</div><div class="c-soft fs-15">Your GitLab sign-in expired overnight, so upstream is marked unread and the blocked count shows 2+, not 2.</div></div>
<div class="bg-white b-line r-12 p-20 d-flex col gap-6"><div class="d-flex jc-between ai-center"><span class="mono fs-24 fw-600 c-teal">03</span>${icon('database', 18, 'c-teal')}</div><div class="fw-700 fs-18">Inspect the evidence</div><div class="c-soft fs-15">See why something is flagged, which source it came from, and exactly when that source was read.</div></div>
<div class="bg-white b-line r-12 p-20 d-flex col gap-6"><div class="d-flex jc-between ai-center"><span class="mono fs-24 fw-600 c-copilot">04</span>${icon('sparkle', 18, 'c-copilot')}</div><div class="fw-700 fs-18">Investigate with Copilot</div><div class="c-soft fs-15"><b>Ask about this</b> drafts a question with the relevant rows and what's missing. You review it, then send it into chat or copy it. Copying into chat already worked in host tests; sending directly is tested later in the build.</div></div>
</div>
</section>

<section class="bg-ink c-mist-3">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-32">
<div class="d-flex wrap gap-16-48 ai-baseline jc-between">
<div class="d-flex col gap-8 ai-start">
<div class="mono fs-12 ls-08 upper c-teal-bright">Core product principle</div>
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

<section class="mw-1120 mx-auto p-64-32-40 d-flex col gap-24">
<div class="d-flex col gap-10">
${eyebrow('Project objectives', 'c-teal')}
<h2 class="m-0 fs-34 ls-n01">What we're setting out to prove</h2>
<p class="m-0 c-soft mw-760">SPI Watch grows out of <b>SPI Code</b>, an earlier standalone desktop tool for the same services; its evidence model and a month of factory lessons carry over. Two questions drive the experiment, and a third tests how it is built. Work is planned as eleven <b>slices</b> (0 through 10). Each ends in a demonstration the maintainer accepts, except the last, which is the findings write-up.</p>
</div>
<div class="d-grid cols-fit-300 gap-20">
<div class="bg-white b-line r-12 p-28 d-flex col gap-12">
<div class="d-iflex ai-center gap-8 mono c-azure fs-13 fw-600">${icon('panel', 15)}01 · Product</div>
<h3 class="m-0 fs-22 lh-1_25">Can engineers triage the SPI Services from a panel in Copilot?</h3>
<p class="m-0 c-soft">Five real operator scenarios on live Azure OSDU SPI data, from the morning check to an expired GitLab sign-in, handing Copilot questions backed by evidence.</p>
<div class="mt-auto bg-amber-tint b-amber-line c-amber-ink r-8 p-10-12 fs-14"><b>Status:</b> The morning check runs live at Slice 4. The Copilot handoff scenarios follow at Slice 6, and upstream and live GitLab at Slice 8.</div>
</div>
<div class="bg-white b-line r-12 p-28 d-flex col gap-12">
<div class="d-iflex ai-center gap-8 mono c-teal fs-13 fw-600">${icon('layers', 15)}02 · Platform</div>
<h3 class="m-0 fs-22 lh-1_25">Can the GitHub Copilot app host this kind of tool?</h3>
<p class="m-0 c-soft">We probed the running desktop app and inspected bundled first-party extensions to map what works today, where the host blocks you, and what remains open.</p>
<div class="mt-auto bg-amber-tint b-amber-line c-amber-ink r-8 p-10-12 fs-14"><b>Status:</b> Observed on one Windows machine: session canvases, agent tools, local SQLite, copying evidence into chat, and reusing the gh and glab command-line sign-ins all work. Open: whether long sweeps survive clearing or switching the conversation (Slice 0), and whether sending evidence straight into chat works (Slice 6).</div>
</div>
<div class="bg-white b-line r-12 p-28 d-flex col gap-12">
<div class="d-iflex ai-center gap-8 mono c-copilot-deep fs-13 fw-600">${icon('shield', 15)}03 · Engineering</div>
<h3 class="m-0 fs-22 lh-1_25">Can an AI software factory deliver it reliably?</h3>
<p class="m-0 c-soft">Whether one maintainer, directing models from several providers, can get trustworthy software out of the process described below.</p>
<div class="mt-auto bg-amber-tint b-amber-line c-amber-ink r-8 p-10-12 fs-14"><b>Status:</b> Rules are written and followed by hand. The landing script and CI arrive in Slice 0, and a metrics rollup will follow each slice.</div>
</div>
</div>
</section>

<section class="bg-ink c-mist-3">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
<div class="d-flex col gap-10">
${eyebrow('How we build', 'c-copilot-bright')}
<h2 class="m-0 fs-34 lh-1_15 ls-n01">Human-directed. Agent-executed. Evidence-validated.</h2>
<p class="m-0 c-mist-2 mw-760">A person decides what to build and whether it is done. AI agents turn that intent into working software in small, scoped tasks, and every code change must carry evidence that it meets its acceptance criteria before it can land.</p>
</div>
<div class="d-grid cols-fit-230 gap-16">
<div class="bt-2-amber-bright pt-12 d-flex col gap-6"><div class="d-iflex ai-center gap-6 mono fs-12 c-amber-bright">${icon('user', 14)}Human direction</div><div class="fw-700 fs-18">Define · Validate · Approve</div><div class="c-mist-2 fs-15">The maintainer sets the problem and target outcome, checks the design on real data, and approves each slice plan.</div></div>
<div class="bt-2-copilot-bright pt-12 d-flex col gap-6"><div class="d-iflex ai-center gap-6 mono fs-12 c-copilot-bright">${icon('sparkle', 14)}AI software factory</div><div class="fw-700 fs-18">Design · Plan · Build · Review</div><div class="c-mist-2 fs-15">Agents work through the design, split each slice into small tasks, and build each one in its own worktree; a model from another provider reviews it.</div></div>
<div class="bt-2-dash-teal-bright pt-12 d-flex col gap-6"><div class="d-iflex ai-center gap-6 mono fs-12 c-teal-bright">${icon('check', 14)}Verified landing · arrives in Slice 0</div><div class="fw-700 fs-18">Exact commit · CI · main</div><div class="c-mist-2 fs-15">A review pass binds to one commit, and the landing script will require green CI on it before main moves.</div></div>
<div class="bt-2-amber-bright pt-12 d-flex col gap-6"><div class="d-iflex ai-center gap-6 mono fs-12 c-amber-bright">${icon('user', 14)}Human acceptance</div><div class="fw-700 fs-18">Accept in the real app</div><div class="c-mist-2 fs-15">The maintainer checks the working extension in the GitHub Copilot app against the original intent.</div></div>
</div>
<a href="factory.html" class="c-copilot-bright fw-600 as-start p-10-0 d-iflex ai-center gap-6 td-none">Explore the factory: approval gates, model seats, and the landing gate simulator ${icon('arrowRight', 15)}</a>
</div>
</section>

<section id="roadmap" class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
<div class="d-flex col gap-10">
${eyebrow('The roadmap', 'c-azure')}
<h2 class="m-0 fs-34 ls-n01">From design to working software</h2>
<p class="m-0 c-soft mw-760">The eleven slices fall into four phases. Each ends with a check in the real app, except the last, which publishes the findings.</p>
</div>
<div class="d-grid cols-fit-230 gap-16">
<div class="b-line r-12 p-20 d-flex col gap-6"><div class="mono fs-13 c-muted">Phase 1</div><div class="fw-700 fs-19 lh-1_25">Test the platform</div><div class="c-soft fs-15">Stand up the factory, and test whether long sweeps survive the app clearing or switching conversations.</div></div>
<div class="b-line r-12 p-20 d-flex col gap-6"><div class="mono fs-13 c-muted">Phase 2</div><div class="fw-700 fs-19 lh-1_25">Build the foundation</div><div class="c-soft fs-15">Bring over the evidence model and store, and take the first live reading inside the app.</div></div>
<div class="b-line r-12 p-20 d-flex col gap-6"><div class="mono fs-13 c-muted">Phase 3</div><div class="fw-700 fs-19 lh-1_25">Ship the experience</div><div class="c-soft fs-15">Today, Evidence, Service, Environment, Upstream, and the handoff into Copilot.</div></div>
<div class="b-line r-12 p-20 d-flex col gap-6"><div class="mono fs-13 c-muted">Phase 4</div><div class="fw-700 fs-19 lh-1_25">Evaluate and publish</div><div class="c-soft fs-15">Try the host's remaining features, then publish what the Copilot app can and can't do.</div></div>
</div>
<div class="d-flex wrap gap-8-24 ai-baseline jc-between">
<p class="m-0 c-soft fs-15 mw-720"><b>Stopping early is a valid outcome.</b> If the platform can't carry the product, we stop and publish the findings.</p>
<a href="factory.html#plan" class="fw-600 d-iflex ai-center gap-6 td-none">See the full build plan and stop rule ${icon('arrowRight', 15)}</a>
</div>
</div>
</section>

<section class="mw-1120 mx-auto p-64-32-40 d-flex col gap-24">
<div class="d-flex col gap-10">
${eyebrow('About this site', 'c-teal')}
<h2 class="m-0 fs-34 lh-1_15 ls-n01 mw-820">One project, two views: one for people, one for agents</h2>
<p class="m-0 c-soft mw-760">This site brings the product vision, experience design, architecture, and delivery plan together for people to read, question, and approve. The agents work from the precise version: specifications and factory rules in the repository, and tasks, acceptance criteria, and review evidence in the factory's private bead database, where each <b>bead</b> is one scoped task.</p>
</div>
<div class="d-grid cols-fit-290 gap-16">
<div class="bg-white b-line r-12 p-22 d-flex col gap-6"><div class="d-iflex ai-center gap-6 mono fs-12 c-teal fw-600">${icon('user', 14)}This site · for people</div><div class="fw-700 fs-19">Understand, challenge, and approve</div><div class="c-soft fs-15">See the problem, try the experience, question the decisions, and judge the outcome.</div></div>
<div class="bg-white b-line r-12 p-22 d-flex col gap-6"><div class="d-iflex ai-center gap-6 mono fs-12 c-copilot-deep fw-600">${icon('code', 14)}Specs and beads · for agents</div><div class="fw-700 fs-19">Specify, build, and verify</div><div class="c-soft fs-15">Specifications, factory rules, scoped tasks, acceptance criteria, and the evidence each change must carry.</div></div>
</div>
<p class="m-0 c-muted fs-15 mw-760">The site is made outside the factory. When it and the specification disagree, the specification is right and the site is the bug.</p>
<h2 class="m-0 mt-14 fs-26 ls-n01">Explore the project</h2>
<div class="d-grid cols-fit-290 gap-16">
<div class="bg-white b-line r-12 p-24 d-flex col gap-10">
<div class="d-iflex ai-center gap-6 mono fs-12 ls-08 upper c-azure">${icon('panel', 14)}Product &amp; Design</div>
<div class="fs-20 fw-700 lh-1_25">What are we building, and how will it work?</div>
<div>
<a href="honest-counts.html" class="d-block p-10-0 bt-line-soft td-none fw-600">Honest counts<span class="d-block fw-400 c-soft fs-14">Fail a source and watch a naive dashboard go green while SPI Watch doesn't.</span></a>
<a href="canvas-study.html" class="d-block p-10-0 bt-line-soft td-none fw-600">Canvas study<span class="d-block fw-400 c-soft fs-14">The panel design you can click through, at full and narrow widths.</span></a>
</div>
</div>
<div class="bg-white b-line r-12 p-24 d-flex col gap-10">
<div class="d-iflex ai-center gap-6 mono fs-12 ls-08 upper c-teal">${icon('database', 14)}Architecture &amp; Platform</div>
<div class="fs-20 fw-700 lh-1_25">How does it work, and why is it designed this way?</div>
<div>
<a href="platform.html" class="d-block p-10-0 bt-line-soft td-none fw-600">Platform capabilities<span class="d-block fw-400 c-soft fs-14">What the Copilot app lets an outside developer build today.</span></a>
<a href="findings.html" class="d-block p-10-0 bt-line-soft td-none fw-600">Findings<span class="d-block fw-400 c-soft fs-14">25 host findings and the 11 open questions left to test.</span></a>
<a href="design.html" class="d-block p-10-0 bt-line-soft td-none fw-600">Architecture<span class="d-block fw-400 c-soft fs-14">How readings are taken, stored, and shared with Copilot, read only.</span></a>
</div>
</div>
<div class="bg-white b-line r-12 p-24 d-flex col gap-10">
<div class="d-iflex ai-center gap-6 mono fs-12 ls-08 upper c-copilot-deep">${icon('shield', 14)}Engineering &amp; Delivery</div>
<div class="fs-20 fw-700 lh-1_25">How will we build it, and know it works?</div>
<div>
<a href="factory.html" class="d-block p-10-0 bt-line-soft td-none fw-600">How we build it<span class="d-block fw-400 c-soft fs-14">Human approval gates, model seats, and what the factory measures.</span></a>
<a href="factory.html#land" class="d-block p-10-0 bt-line-soft td-none fw-600">Try the landing gate<span class="d-block fw-400 c-soft fs-14">Simulate which changes are allowed onto main, and why.</span></a>
</div>
</div>
</div>
</section>`;
}
