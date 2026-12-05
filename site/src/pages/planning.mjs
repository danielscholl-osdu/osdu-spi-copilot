// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO } from '../layout.mjs';
import { icon } from '../ui/icons.mjs';

export const page = {
  slug: 'planning',
  title: 'How we plan',
  description: 'Why SPI Watch plans with one decision written twice: a view for people to judge and specifications for agents to build from. An experiment, not yet proven.',
  source: `<span class="mono fs-13">Spec: <a href="${REPO}/blob/main/docs/sdlc.md">SDLC process</a> and <a href="${REPO}/blob/main/docs/architecture.md#evidence-and-count-rules-carried-over-unchanged">architecture §5</a> and <a href="${REPO}/blob/main/docs/architecture.md#13-goal-1-scenarios-and-stop-rule">§13</a></span>`,
};

const cell = (pair, name, what, weak) =>
  `<div class="pl-cell"><span class="pl-pair">${pair}</span><div class="fw-700">${name}</div><div class="c-soft fs-15">${what}</div><div class="pl-weak">${weak}</div></div>`;

const gate = (n, name, judges, when) =>
  `<div class="pl-g"><span class="mono fs-12 c-amber-ink fw-600">Stage ${n} · person decides</span><b class="fs-18">${name}</b><span>${judges}</span><span class="c-muted fs-14">${when}</span></div>`;

const layer = (name, defines, elsewhere, here) =>
  `<div class="pl-layer"><div class="pl-lname"><b>${name}</b><span>${defines}</span></div><div class="pl-lcol"><span class="pl-lk">Elsewhere</span>${elsewhere}</div><div class="pl-lcol"><span class="pl-lk pl-lk-here">Here</span>${here}</div></div>`;

export function body() {
  return `<section class="mw-1120 mx-auto p-56-32-40 d-flex col gap-16">
<div class="d-flex wrap gap-12 ai-center"><span class="d-iflex ai-center gap-6 mono fs-13 ls-06 upper c-copilot-deep">${icon('book', 14)}Engineering &amp; Delivery · How We Plan</span><span class="mono fs-12 r-pill p-3-10 b-dash-muted c-soft">An experiment · not yet proven</span></div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02">When writing gets cheap, judgment is the bottleneck</h1>
<p class="m-0 fs-19 c-soft">AI can now draft the brief, the design, and the code. A person still has to decide what to build and whether it came out right. We plan so that person's time goes to judging, not to wading through pages.</p>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-20">
<div class="d-flex col gap-8">
<h2 class="m-0 fs-32 ls-n01">One decision, written twice</h2>
<p class="m-0 c-soft">A source that wasn't read is never a zero. Here is that same rule in two forms: one for a person to judge, one for the agents that build.</p>
</div>
<div class="pl-twice">
<a class="pl-view pl-people" href="honest-counts.html">
<span class="ev-for c-teal">${icon('user', 13)}For people · Honest counts</span>
<span class="pl-tiles" aria-hidden="true"><span class="pl-tile"><small>Dashboard</small><b class="ev-wrong">0</b></span><span class="pl-tile"><small>SPI Watch</small><b class="pl-unk">?</b></span></span>
<span class="fw-600">Watch a dashboard say “all clear” while GitLab goes unread. Then try it.</span>
<span class="pl-cue">Something to judge in a minute. Try it ${icon('arrowRight', 13)}</span>
</a>
<div class="pl-view pl-agents">
<span class="ev-for c-copilot-deep">${icon('code', 13)}For agents · <a href="${REPO}/blob/main/docs/architecture.md#evidence-and-count-rules-carried-over-unchanged">architecture §5</a> and <a href="${REPO}/blob/main/docs/architecture.md#13-goal-1-scenarios-and-stop-rule">§13</a></span>
<blockquote class="pl-quote">Show <code>0</code> only for an exact, supported zero, <code>1+</code> for a proven lower bound, <code>?</code> otherwise.</blockquote>
<blockquote class="pl-quote">A missing source never becomes zero, green or reassurance.</blockquote>
<div class="pl-quote"><b>Scenario S5, Missing source.</b> GitLab sign-in expired. Passes when Today shows <code>?</code> and the auth gap, never green or zero.</div>
<span class="c-soft fs-14">Rules and an acceptance scenario to test against.</span>
</div>
</div>
<div class="pl-order">
<span class="pl-step">${icon('user', 14)}A decision changes</span><span class="ev-arr" aria-hidden="true">→</span>
<span class="pl-step">${icon('code', 14)}The spec changes first</span><span class="ev-arr" aria-hidden="true">→</span>
<span class="pl-step">${icon('book', 14)}This site follows</span><span class="ev-arr" aria-hidden="true">→</span>
<span class="pl-step pl-step-rule">If they disagree, the spec wins</span>
</div>
<ul class="pl-notes">
<li><b>Not every decision gets a view.</b> Some product rules, the design, and the process do; individual tasks live in beads.</li>
<li>Nothing compares the two automatically, beyond the seat list the site reads from the repo. This site has no factory review.</li>
<li>When a spec changes, AI redrafts the affected page and the maintainer checks it. <span class="pl-src pl-src-new">proposed</span></li>
</ul>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-20">
<div class="d-flex col gap-8">
<h2 class="m-0 fs-32 ls-n01">Why not the way we planned before?</h2>
<p class="m-0 c-soft">Every way of planning puts a writer in front of a reader. Each pairing has a weak spot.</p>
</div>
<div class="pl-grid">
<div aria-hidden="true"></div><div class="pl-ax">${icon('user', 14)}Read by a person</div><div class="pl-ax">${icon('code', 14)}Read by an agent</div>
<div class="pl-ax pl-ax-row">${icon('user', 14)}Written by a person</div>
${cell('Person → person', 'Waterfall and agile', 'Briefs, requirements, mocks, and architecture, in one big pass or in sprints.', 'Rules that must hold across the whole system can get lost between documents.')}
${cell('Person → agent', 'AI assistants', 'Wikis, briefs, and slides handed to an assistant as context.', 'Written for people, so edge cases and acceptance criteria often stay implicit.')}
<div class="pl-ax pl-ax-row">${icon('sparkle', 14)}Written by AI</div>
<div class="pl-cell pl-span"><span class="pl-pair">AI → person and agent</span><div class="fw-700">Spec-driven development</div><div class="c-soft fs-15">Spec Kit (spec, plan, tasks) and BMAD (PRD, UX, architecture, stories), on their fuller routes. Agents draft the documents, people review them, and agents build from them.</div><div class="pl-weak">The documents serve the build. No maintained view brings related decisions together for a person to judge.</div></div>
</div>
<p class="m-0 c-soft fs-15">Left out on purpose: running unattended from plan to merge. Here an attended orchestrator session sends out work one wave at a time, and it stops at checkpoints for the maintainer.</p>
<div class="pl-bet">
<div class="d-flex wrap gap-10 ai-center"><span class="fw-700 fs-19">What we're trying</span><span class="mono fs-12 r-pill p-3-10 b-dash-amber c-amber-ink">The bet · unproven</span></div>
<div class="ev-hflow">
<div class="ev-node"><b>${icon('user', 16)}A person decides</b><small>What to build, and why</small></div>
<span class="ev-arr" aria-hidden="true">→</span>
<div class="ev-node ev-ai-node"><b>${icon('sparkle', 16)}AI does the writing</b><small>Once for each reader</small></div>
<span class="ev-arr" aria-hidden="true">→</span>
<div class="ev-outs">
<div class="ev-out ev-people"><span class="ev-for c-teal">${icon('user', 13)}For people · this site</span><span>Stories, diagrams, and things to try</span></div>
<div class="ev-out ev-agents"><span class="ev-for c-copilot-deep">${icon('code', 13)}For agents · specs and tasks</span><span>Exact rules and acceptance lines</span></div>
</div>
</div>
</div>
<p class="pl-faq m-0"><b>Isn't this spec-driven development plus a website?</b> Largely, yes. The specs in <code>docs/</code> stay the authority, tasks are beads, and the factory adapts the process that built SPI Code. What's new is a second view for the decisions that are hard to judge in prose, drafted by AI like everything else.</p>
<p class="pl-faq m-0"><b>Why not one spec with a demo linked from it?</b> For a decision that stands alone, that's enough. The bet is that related product, design, and process decisions in one place, each something to see or try, save the maintainer rebuilding the picture from specs and demos. If not, a spec and a demo is the fallback.</p>
<p class="pl-faq m-0"><b>Why not generate the view from the spec?</b> A view restated mechanically is still the spec. What a person judges fastest, a story to watch or a control to try, has to be designed for them.</p>
<p class="pl-faq m-0"><b>Why build views before any product code?</b> AI makes them cheap to draft, a concrete view can surface wrong assumptions before a single build cycle, and stopping early is a valid outcome.</p>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-20">
<div class="d-flex col gap-8">
<h2 class="m-0 fs-32 ls-n01">Where a person judges</h2>
<p class="m-0 c-soft">Planning is the first five of seven stages. The maintainer and the orchestrator define the problem; then the maintainer decides at three gates, two of them in planning.</p>
</div>
<div class="pl-gates">
${gate(3, 'Validate', 'A prototype of anything user-facing, exercised on real data', 'Before the build breakdown')}
${gate(5, 'Approve', 'The slice\'s task breakdown and its checkpoints, after a council of models from two providers attacks it', 'Once per slice')}
${gate(7, 'Accept', 'The real result in the Copilot app, against the slice\'s outcome', 'At each slice\'s checkpoint; the last slice ends with the findings')}
</div>
<div class="pl-walk"><span class="mono fs-12 c-muted">When a decision has a view <span class="pl-src pl-src-new">proposed</span></span><span class="pl-step">${icon('book', 14)}Look at the view</span><span class="ev-arr" aria-hidden="true">→</span><span class="pl-step">${icon('code', 14)}Check the spec lines it cites</span><span class="ev-arr" aria-hidden="true">→</span><span class="pl-step">${icon('user', 14)}Decide</span></div>
<p class="m-0 c-soft fs-15">A view adds to the prototype at Validate and the running app at Accept. It never replaces them.</p>
<div class="pl-hand"><span class="pl-hand-plan">Stages 1 to 5 · how we plan</span><span class="ev-arr" aria-hidden="true">→</span><a href="factory.html#loop">Stage 6 · how we build it ${icon('arrowRight', 13)}</a><span class="ev-arr" aria-hidden="true">→</span><span class="pl-hand-acc">Stage 7 · accept</span></div>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-20">
<h2 class="m-0 fs-32 ls-n01">What we haven't proven</h2>
<div class="pl-two">
<div class="pl-unproven">
<div class="fw-700">Not yet shown</div>
<ul>
<li>You judge from the view, and the agents build from the spec. If the two drift, your judgment covered the wrong thing.</li>
<li>Whether the two stay aligned once slices move fast, and what writing and keeping this site up costs.</li>
<li>Whether it beats using Spec Kit or BMAD as they are. We haven't compared them.</li>
<li>Anything beyond one maintainer. This is a sample of one.</li>
</ul>
</div>
<div class="pl-watch">
<div class="fw-700">What we'll watch</div>
<ul>
<li>Fix rounds per bead, and blockers a reviewer caught that CI or the other reviewer missed <span class="pl-src">in SDLC §7</span></li>
<li>Fix rounds caused by a gap in the spec <span class="pl-src pl-src-new">proposed</span></li>
<li>Time the maintainer spends at each gate <span class="pl-src pl-src-new">proposed</span></li>
<li>Time spent keeping this site up <span class="pl-src pl-src-new">proposed</span></li>
<li>Places the site and the spec disagree <span class="pl-src pl-src-new">proposed</span></li>
</ul>
</div>
</div>
<p class="m-0"><b>The test</b> <span class="pl-src pl-src-new">proposed</span> From the first slice with user-facing decisions, alternate bundles of related new decisions between a spec with a demo and this site. Give both the same specs and demos, match bundles by complexity, and score missed rules against a checklist drawn from the spec, not from the view. Count judging time, and the time to draft and keep up the site. Keep the site only if judging is faster after upkeep, with no more misses.</p>
</section>

<section class="bg-white bt-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-20">
<div class="d-flex col gap-8">
<h2 class="m-0 fs-32 ls-n01">Four layers of agent-built software</h2>
<p class="m-0 c-soft">One way to sort the methods for building with agents: each answers a different question. Placing them on a layer shows what we borrow and what we leave out.</p>
</div>
<div class="pl-layers">
${layer('Methodology', 'How we work', 'Spec Kit, BMAD', 'Seven stages, three human gates')}
${layer('Loop', 'How we iterate', 'Plan, implement, validate; some loops repeat unattended', 'Build, then independent review by another provider, or two on high-risk work, with a bounded number of fix rounds.')}
${layer('Graph', 'How we orchestrate', 'Dependencies, parallel work, gates', 'Beads with dependencies under one epic, sent out in waves from an attended session')}
${layer('Harness', 'How we execute and verify', 'Sandboxes, hooks, CI', 'A worktree per builder and pinned models, by rule. <span class="pl-planned">Automated seat launching, CI on the exact commit, and the landing script arrive in Slice 0. Landing is by hand until then.</span>')}
</div>
<a href="factory.html" class="fs-15 fw-600 d-iflex ai-center gap-6 td-none">How the factory runs each layer ${icon('arrowRight', 14)}</a>
</div>
</section>`;
}
