// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO, ROADMAP } from '../layout.mjs';
import { e } from '../ui/html.mjs';
import { icon } from '../ui/icons.mjs';

export const page = {
  slug: 'planning',
  title: 'How we plan',
  description: 'How SPI Watch is planned: one project in two representations, a view for people to judge and specifications for agents to build from, five planning stages, and a worked example from a decision to a bead. An experiment, not yet proven.',
};

const DOCS = `${REPO}/blob/main/docs`;
const eyebrow = (text, color) => `<div class="mono fs-12 ls-08 upper ${color}">${text}</div>`;
const head = (eb, color, title, link = '', extra = '') => `<div class="d-flex col gap-10">
<div class="d-flex wrap gap-8-24 jc-between ai-baseline"><div class="d-flex wrap gap-8-16 ai-center">${eyebrow(eb, color)}${extra}</div>${link}</div>
<h2 class="m-0 fs-34 lh-1_15 ls-n01">${title}</h2>
</div>`;
const specLink = (href, label, cls = '') => `<a href="${href}" class="mono fs-13 ${cls}">${label}</a>`;
const arrow = '<span class="hp-arr" aria-hidden="true">→</span>';

// [site page, its slug, what the discipline produces, the spec files behind it]
const PAIRS = [
  ['Overview', 'index', 'Product brief', [['product-description.md', 'product-description.md']]],
  ['Honest counts', 'honest-counts', 'A product rule', [['architecture.md#evidence-and-count-rules-carried-over-unchanged', 'architecture.md §5']]],
  ['Canvas study', 'canvas-study', 'Experience design', [['visual-design.md', 'visual-design.md']]],
  ['Capabilities', 'platform', 'Platform assessment', [['research.md', 'research.md']]],
  ['Findings', 'findings', 'Experiments and evidence', [['findings.md', 'findings.md']]],
  ['Architecture', 'design', 'System design', [['architecture.md', 'architecture.md']]],
  ['How we plan', 'planning', 'Planning method', [['sdlc.md#2-lifecycle', 'sdlc.md §2'], ['development-plan.md#5-slices', 'development-plan.md §5']]],
  ['How we build', 'factory', 'The factory', [['sdlc.md', 'sdlc.md']]],
];

const writes = '<span class="hp-arr" aria-hidden="true">→</span><span class="sr-only"> writes for </span>';
const who = (ic, name) => `<span>${icon(ic, 13)}${name}</span>`;
const PERSON = who('user', 'Person');
const AGENT = who('code', 'Agent');
const AI = who('sparkle', 'AI');

// [name, what it looks like, what happens, who writes and who reads]
const EVOLUTION = [
  ['Traditional', 'Waterfall, agile', 'People write requirements and designs for people. Much of the shared picture lives in conversation.', `${PERSON}${writes}${PERSON}`],
  ['AI-assisted', 'Assistants with context', 'People hand their documents to an assistant. Edge cases and acceptance often stay implicit.', `${PERSON}${writes}${AGENT}`],
  ['Spec-driven', 'Spec Kit, BMAD', 'Agents draft specs, plans and tasks, people review them, and agents build from them.', `${AI}${writes}${PERSON}<span>+</span>${AGENT}<span class="hp-form">one form</span>`],
];

const QUESTIONS = [
  ['Isn’t this spec-driven development plus a website?', 'Largely, yes. The specs in docs/ stay the authority, tasks are beads, and the factory adapts the process that built SPI Code. The experiment is the second view.'],
  ['Why not one spec with a demo linked from it?', 'For one decision, that’s enough: it is arm A of the experiment below. The site gathers related product, design and process decisions in one place.'],
  ['Why not generate the view from the spec?', 'Some facts already are: the model seats on How we build are read from the repo at build time. The rest is restated by hand. What a person judges fastest, a story to watch or a control to try, has to be designed.'],
  ['Why build views before any product code?', 'They are cheap to draft, a concrete view surfaces wrong assumptions before a build cycle, and stopping early is a valid outcome.'],
];

// [n, name, what happens, who, gate question or output]
const STAGES = [
  [1, 'Define', 'The problem and the outcome we want', 'Maintainer and orchestrator', 'Out: the product intent'],
  [2, 'Design', 'Alternatives, critiques, throwaway prototypes and research spikes', 'Orchestrator, council, builders', 'Out: designs and specs'],
  [3, 'Validate', 'Exercise the prototype on real data. Accept or redraw', 'Maintainer', 'Are we designing the right thing?'],
  [4, 'Plan', 'Break the active slice into beads. The council challenges the breakdown', 'Orchestrator and council', 'Out: a plan the factory can run'],
  [5, 'Approve', 'Sign off the breakdown, once per slice', 'Maintainer', 'Is this the right plan?'],
];
const GATES = new Set([3, 5]);

const TERMS = [
  ['Orchestrator', 'The agent session that plans and sends out work. It writes no product code.'],
  ['Council', 'Two models from different providers that challenge a design or plan. They advise; the maintainer decides.'],
  ['Slice', 'One roadmap step that ends in a demonstration. Its epic is the parent of its beads.'],
  ['Bead', 'One task, small enough for a single reviewer to hold in mind.'],
];

// Slice states come from ROADMAP, the one place the project's position is stated.
const sliceRange = (tag) => {
  const m = tag.match(/Slices? (\d+)(?:–(\d+))?/);
  if (!m) return [];
  const [a, b = a] = [Number(m[1]), m[2] && Number(m[2])];
  return Array.from({ length: b - a + 1 }, (_, i) => a + i);
};
const NOW = ROADMAP.find((p) => p.state === 'now');
const ACTIVE = NOW?.slice;
if (!sliceRange(NOW?.tag ?? '').includes(ACTIVE)) throw new Error('ROADMAP: the now entry needs a slice inside its tag range');
function slices() {
  return ROADMAP.filter((p) => sliceRange(p.tag).length).map((p) => {
    const nums = sliceRange(p.tag);
    const dot = (n) => {
      const done = p.state === 'done' || (p === NOW && n < ACTIVE);
      const [cls, state] = done ? ['is-done', 'done'] : n === ACTIVE ? ['is-now', 'active'] : ['', 'not started'];
      return `<li class="hp-dot ${cls}"><span class="sr-only">Slice </span>${n}<span class="sr-only">, ${state}</span></li>`;
    };
    return `<li class="hp-ph"><ol class="hp-dots m-0 p-0" role="list" aria-label="${e(p.name)}">${nums.map(dot).join('')}</ol><span class="hp-phn" aria-hidden="true">${e(p.name)}${p === NOW ? ' · now' : ''}</span></li>`;
  }).join('');
}

const BREAKDOWN = [
  ['Epic', 'Only the active slice’s epic is broken into beads; later slices wait their turn.'],
  ['Beads', 'One behavior each, aimed at 300 to 600 changed product lines. Each records what exists afterwards, scope, non-goals, acceptance, risk and dependencies.'],
  ['Council', 'Looks for gaps, wrong dependencies and acceptance that cannot fail.'],
  ['Approval', 'The maintainer approves, once: the waves of beads built together, the high-risk beads, what CI can’t prove and who proves it, and the open rulings. Scope then freezes.'],
];

const TILES = [['0', 'Exact zero', ''], ['3', 'Exact count', ''], ['2+', 'Lower bound', 'hp-partial'], ['?', 'Unknown', 'hp-partial']];

const ACCEPT = [
  ['Every required source read, nothing found', '0'],
  ['Every required source read, three items confirmed', '3'],
  ['A source unread, two items confirmed', '2+'],
  ['A source unread, nothing confirmed', '?'],
];

const step = (n, label, who, content) => `<li class="hp-wk"><div class="hp-wk-k"><span class="hp-wk-n">${n}</span><b>${label}</b><span>${who}</span></div><div class="hp-wk-v">${content}</div></li>`;

// [layer, the question it answers, examples elsewhere, how SPI Watch does it]
const LAYERS = [
  ['Methodology', 'How is the work organized?', 'Spec Kit, BMAD', 'Seven stages, three human gates, and a proposed test of the second view'],
  ['Loop', 'How does one unit of work get done?', 'Plan, implement, validate; some loops run unattended', 'Build, review by another provider (two on high-risk work), at most one fix round, then land'],
  ['Graph', 'How do the units fit together?', 'Dependencies, parallel work, gates', 'Beads with dependencies under one epic, sent out in waves from an attended session'],
  ['Harness', 'What runs the work and enforces the rules?', 'Sandboxes, hooks, CI', 'A worktree per bead and pinned models, by rule. <span class="hp-planned">Automated seat launching, CI on the exact commit, and the landing script arrive in Slice 0. Landing is by hand until then.</span>'],
];

export function body() {
  return `<section class="mw-1120 mx-auto p-56-32-40 d-flex col gap-16">
<div class="d-flex wrap gap-12 ai-center"><span class="d-iflex ai-center gap-6 mono fs-13 ls-06 upper c-copilot-deep">${icon('book', 14)}Engineering &amp; Delivery · How We Plan</span><span class="mono fs-12 r-pill p-3-10 b-dash-muted c-soft">An experiment · not yet proven</span></div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02">Plan for people. Specify for agents.</h1>
<p class="m-0 fs-19 c-soft">When writing gets cheap, judgment is the bottleneck. AI now drafts the brief, the design, the specs and the code. A person still decides what is worth building and whether it came out right, so we plan for both readers: clear for the person, exact for the agents.</p>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
${head('The planning model', 'c-teal', 'One project. Two representations.')}
<p class="m-0 c-soft">People and agents need the same project in different forms. The pages on this site are one form; the specs behind them are the other.</p>
<div class="hp-pairs" role="table" aria-label="Each site page and the specification behind it">
<div class="hp-pair hp-pair-h" role="row">
<div role="columnheader" class="hp-for hp-people"><span>${icon('user', 14)} For people · this site</span><small>Understand and judge</small></div>
<div role="columnheader" class="hp-mid"><span class="sr-only">What it records</span></div>
<div role="columnheader" class="hp-for hp-agents"><span>${icon('code', 14)} For agents · docs/ and beads</span><small>Build and verify</small></div>
</div>
${PAIRS.map(([name, slug, what, specs]) => `<div class="hp-pair" role="row">
<div role="cell"><a class="hp-pg" href="${slug}.html"${slug === page.slug ? ' aria-current="page"' : ''}>${e(name)}</a></div>
<div role="cell" class="hp-mid"><span>${e(what)}</span></div>
<div role="cell" class="hp-specs">${specs.map(([href, label]) => `<a class="hp-sp mono" href="${DOCS}/${href}">${e(label)}</a>`).join('')}</div>
</div>`).join('\n')}
<div class="hp-pair" role="row">
<div role="cell" class="hp-none">No page</div>
<div role="cell" class="hp-mid"><span>Individual tasks</span></div>
<div role="cell"><span class="hp-sp hp-sp-bead mono">beads</span></div>
</div>
</div>
<div class="d-flex col gap-10">
<h3 class="m-0 fs-20">Keeping them aligned</h3>
<div class="hp-loop">
<span class="hp-chip">${icon('book', 14)}Review on the site</span>${arrow}
<span class="hp-chip">${icon('user', 14)}The maintainer decides</span>${arrow}
<span class="hp-chip">${icon('code', 14)}The spec is confirmed or changed first</span>${arrow}
<span class="hp-chip">${icon('book', 14)}The site and the plan follow</span>
<span class="hp-chip hp-rule">The spec governs the build</span>
</div>
<p class="m-0 c-soft fs-15">The maintainer resolves disagreements. This site gets no factory review, and only the model seats are read from the repo. Affected work waits until the two agree. <span class="hp-src hp-src-new">proposed</span></p>
</div>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
${head('The evolution of planning', 'c-azure', 'The audience for our plans has changed.')}
<ol class="hp-evo m-0 p-0" role="list">
${EVOLUTION.map(([name, kind, what, flow]) => `<li class="hp-era"><span class="mono fs-12 c-muted">${e(kind)}</span><b class="fs-18">${e(name)}</b><span class="c-soft fs-15">${e(what)}</span><span class="hp-wr">${flow}</span></li>`).join('\n')}
<li class="hp-era hp-era-us"><span class="mono fs-12 c-soft">The experiment</span><b class="fs-18">What we’re exploring</b><span class="c-soft fs-15">Keep the specs exact for agents, and design a second view for the person who judges.</span><span class="hp-wr">${AI}${writes}${PERSON}<span>+</span>${AGENT}<span class="hp-form">two forms</span></span></li>
</ol>
<p class="m-0 c-muted fs-14">Not a ranking. These approaches overlap, and any of them can add a view for people. Here that view is a planned part of the method.</p>
</section>

<section class="bg-ink c-mist-3">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-28">
${head('Challenging the approach', 'c-teal-bright', 'Does the second view earn its keep?')}
<ul class="hp-qs m-0 p-0" role="list">
${QUESTIONS.map(([q, a]) => `<li class="b-night-line bg-night-2 r-12 p-20"><b>${e(q)}</b><span>${e(a)}</span></li>`).join('\n')}
</ul>
<p class="m-0 fs-20 fw-700 c-paper">Automate the facts. Design the experience.</p>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
${head('The planning lifecycle', 'c-teal', 'From an idea to an approved plan', specLink(`${DOCS}/sdlc.md#2-lifecycle`, 'Spec: SDLC §2'))}
<p class="m-0 c-soft">Planning is the first five of seven stages. Two of the three human gates come before the build.</p>
<dl class="tm m-0">
${TERMS.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}
</dl>
<ol class="hp-stages m-0 p-0" role="list">
${STAGES.map(([n, name, what, who, out]) => {
    const gate = GATES.has(n);
    return `<li class="hp-st${gate ? ' is-gate' : ''}"><span class="mono fs-12 ${gate ? 'c-amber-deep fw-600' : 'c-muted'}">${n}${gate ? ' · Gate' : ''}</span><b class="fs-18">${name}</b><span class="c-soft fs-15">${what}</span><span class="hp-who">${who}</span><span class="hp-out${gate ? ' hp-q' : ''}">${out}</span></li>`;
  }).join('\n')}
</ol>
<div class="hp-hand"><span class="hp-hand-plan">Stages 1 to 5 · how we plan</span>${arrow}<a href="factory.html#loop">6 · Build, review, land</a>${arrow}<span class="hp-hand-acc">7 · Gate · Accept: did it achieve the outcome?</span></div>
<p class="m-0 c-soft fs-15">A view adds to the prototype at Validate and the running app at Accept; it never replaces them. The canvas study runs on sample data, so it informs Validate but doesn’t pass it.</p>
<div class="hp-zoom d-flex col gap-18">
<div class="d-flex col gap-6">
<h3 class="m-0 fs-22">Plan the journey. Detail the next step.</h3>
<p class="m-0 c-soft fs-15">Eleven slices set the order. Only the active one is planned in detail. ${specLink(`${DOCS}/development-plan.md#5-slices`, 'Every slice')}</p>
</div>
<ol class="hp-road m-0 p-0" role="list" aria-label="The eleven slices by phase">${slices()}</ol>
<ol class="hp-bd m-0 p-0" role="list">
${BREAKDOWN.map(([name, what]) => `<li><b>${name}</b><span>${what}</span></li>`).join('\n')}
</ol>
</div>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
${head('A worked example', 'c-copilot-deep', 'How a decision becomes work')}
<ol class="hp-wks m-0 p-0" role="list">
${step('01', 'Intent', 'The maintainer', '<p class="m-0 fs-20 fw-700">A source that wasn’t read is never a zero.</p><p class="m-0 c-soft fs-15">Incomplete evidence must never look like reassurance.</p>')}
${step('02', 'View for people', 'Honest counts', `<ul class="hp-tiles m-0 p-0" role="list">${TILES.map(([v, l, c]) => `<li class="hp-tile"><b class="${c}">${v}</b><small>${l}</small></li>`).join('')}</ul><a class="fs-15 fw-600 d-iflex ai-center gap-6" href="honest-counts.html">Watch a dashboard say “all clear” while GitLab goes unread, then try it ${icon('arrowRight', 13)}</a>`)}
${step('03', 'Spec for agents', '<a href="' + DOCS + '/architecture.md#evidence-and-count-rules-carried-over-unchanged">architecture §5</a> and <a href="' + DOCS + '/architecture.md#13-goal-1-scenarios-and-stop-rule">§13</a>', '<blockquote class="hp-quote">A count is exact, a lower bound or unknown, with a unit and scope.</blockquote><blockquote class="hp-quote">A missing source never becomes zero, green or reassurance.</blockquote><div class="hp-quote"><b>Scenario S5, Missing source.</b> GitLab sign-in expired. Passes when the rail shows an amber <code>?</code> and Sources shows the auth gap, never green or zero.</div>')}
${step('04', 'Bead', 'Slice 1 epic', `<div class="hp-bead"><div class="d-flex wrap gap-8 ai-center"><span class="hp-lbl hp-lbl-ill mono">Illustrative · not from the backlog</span></div><div class="d-flex wrap gap-8 ai-center"><b>Unread sources give a lower bound or unknown, never zero</b><span class="hp-lbl mono">risk:std</span><span class="hp-lbl mono">gate:logic</span></div><div class="c-soft fs-15"><b class="c-ink">In:</b> the domain count rules and their tests. <b class="c-ink">Out:</b> the canvas, collection.</div><table class="hp-acc"><caption class="mono fs-12 c-muted ta-left">Acceptance · blocked changes across the fleet</caption><thead><tr><th scope="col"><span class="sr-only">Case</span></th><th scope="col"><span class="sr-only">Shows</span></th></tr></thead><tbody>${ACCEPT.map(([given, show]) => `<tr><td>${given}</td><td class="mono">${show}</td></tr>`).join('')}</tbody></table></div>`)}
${step('05', 'Verify and accept', 'Factory, then maintainer', '<p class="m-0 c-soft fs-15">The builder proves each acceptance line with a test. A reviewer from another provider checks it on the exact commit. Then S5 runs at a checkpoint, where the maintainer checks the result: on a fixture in Slice 4, live in Slice 7.</p>')}
</ol>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
${head('The experiment', 'c-azure', 'Does the second view improve judgment?', '', '<span class="mono fs-12 r-pill p-3-10 b-dash-muted c-soft">Proposed · no results yet</span>')}
<p class="m-0 fs-18">The bet: a view designed for the person lets the maintainer judge decisions faster, with no higher share of missed rules, while agents build from specs that are just as exact.</p>
<div class="hp-ab">
<div class="hp-arm"><span class="mono fs-12 c-muted">A</span><b>Spec + demo</b><span class="hp-items"><span>Specs</span><span>Prototype</span></span></div>
<div class="hp-arm hp-arm-b"><span class="mono fs-12 c-muted">B</span><b>Spec + demo + this site</b><span class="hp-items"><span>Same specs</span><span>Same prototype</span><span class="hp-plus">The view for people</span></span></div>
<div class="hp-cmp"><span class="mono fs-12 c-muted">Compare</span><span class="hp-items"><span>Judging time</span><span>Missed rules</span><span>Spec gaps found</span><span>Upkeep</span></span><span class="fs-14 c-soft">Keep the site if the review time it saves outweighs its upkeep with no higher share of missed rules, or if the spec gaps it finds before the build justify the cost.</span></div>
</div>
<p class="m-0 c-soft fs-15">From the first slice with user-facing decisions, alternate bundles of related decisions matched by complexity, and score missed rules as a share of a checklist drawn from the spec before the review, not from the view.</p>
<div class="hp-two">
<div class="hp-col"><div class="d-flex wrap gap-8 ai-center"><b>Is the plan right?</b><span class="hp-src hp-src-new">proposed</span></div><ul><li>The four measures above</li><li>Fix rounds caused by a gap in the spec</li><li>Places the site and the spec disagree</li></ul></div>
<div class="hp-col"><div class="d-flex wrap gap-8 ai-center"><b>Is the build working?</b><a class="hp-src" href="${DOCS}/sdlc.md#7-measuring-the-process">SDLC §7</a></div><ul><li>Fix rounds per bead</li><li>Blockers a reviewer caught that CI or the other reviewer missed</li><li>Reviews that needed a ruling from the orchestrator or maintainer</li><li>Model cost per seat</li></ul></div>
</div>
<p class="m-0 c-soft fs-15">A factory can run a wrong plan fast, so the two are measured apart.</p>
<div class="hp-unproven">
<b>Not yet shown</b>
<ul>
<li>That the view and the spec stay in step. If they drift, the maintainer judges the wrong thing.</li>
<li>Whether it beats Spec Kit or BMAD as they are. We haven’t compared them.</li>
<li>Anything beyond one maintainer, who also wrote the views. Familiarity speeds review, and faster isn’t better.</li>
</ul>
</div>
</section>

<section class="bg-white bt-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
${head('The agent development model', 'c-copilot-deep', 'Four layers of agent-built software', '', '<span class="mono fs-12 r-pill p-3-10 b-dash-muted c-soft">Our taxonomy · not a standard</span>')}
<p class="m-0 c-soft">Each layer answers a different question: a methodology defines the process, loops do each task, a graph coordinates them, and a harness runs them under its controls.</p>
<div class="hp-layers" role="table" aria-label="Four layers, with examples and how SPI Watch fills each">
<div class="hp-layer hp-layer-h" role="row"><div role="columnheader"><span class="sr-only">Layer</span></div><div role="columnheader">Examples</div><div role="columnheader" class="c-teal-deep">SPI Watch</div></div>
${LAYERS.map(([name, q, ex, here]) => `<div class="hp-layer" role="row"><div role="rowheader" class="hp-lname"><b>${name}</b><span>${q}</span></div><div role="cell" class="c-soft" data-label="Examples">${ex}</div><div role="cell" data-label="SPI Watch">${here}</div></div>`).join('\n')}
</div>
<a href="factory.html" class="fs-15 fw-600 d-iflex ai-center gap-6 td-none">Follow a change through the factory ${icon('arrowRight', 14)}</a>
</div>
</section>`;
}
