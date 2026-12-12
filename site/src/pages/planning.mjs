// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO, ROADMAP } from '../layout.mjs';
import { e } from '../ui/html.mjs';
import { icon } from '../ui/icons.mjs';

export const page = {
  slug: 'planning',
  title: 'How we plan',
  description: 'Follow a dashboard decision from a human-readable design to a testable task. See what the maintainer approves and how we’ll evaluate the Living Project Brief.',
};

const DOCS = `${REPO}/blob/main/docs`;
const head = (label, title, extra = '') => `<div class="d-flex col gap-8">
<div class="d-flex wrap gap-8-16 ai-center jc-between"><span class="mono fs-13 upper ls-06 c-teal-deep">${label}</span>${extra}</div>
<h2 class="m-0 fs-34 lh-1_15 ls-n01">${title}</h2>
</div>`;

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

const QUESTIONS = [
  ['Isn’t this spec-driven development plus a website?', 'Yes. The experiment is whether a person reviewing the site spots something they would miss in the specification and prototype alone.'],
  ['Why build a site before the product?', 'A prototype can show one interaction. The site connects it to other decisions. For example, a reader can trace a warning on the dashboard back to the limits of data collection.'],
  ['Why not generate every page?', 'We already read model assignments directly from the repository. Choosing a scenario that makes a misleading count obvious takes design judgment.'],
  ['How do the two versions stay aligned?', 'The maintainer settles disagreements. We confirm or correct the specification first, then update the plan and the site. We propose pausing affected work until they agree. Site-only changes follow a separate publishing process.'],
];

const DECISIONS = [
  ['1–2 · Define and design', 'The maintainer describes the problem. The team explores alternatives and builds a prototype.', '3 · Validate', 'Are we designing the right thing?', 'Try the prototype on real data and decide what needs to change.'],
  ['4 · Plan', 'One agent coordinates the work. This orchestrator divides it into tasks and asks a council of two models to challenge the plan.', '5 · Approve', 'Is this the right plan to build it?', 'Agree on scope, risks and where the work must pause for a decision.'],
  ['6 · Build, review and land', 'Agents implement and independently check each change before it joins the shared code.', '7 · Accept', 'Did we achieve the intended outcome?', 'Try the result in the Copilot app and judge it against the original goal.'],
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
  ['Epic', 'One record holds the outcome for the whole slice. Later slices stay at this level until their turn.'],
  ['Beads', 'Each task names one behavior, what’s outside its scope, what it depends on and how to prove it works.'],
  ['Council', 'Two models from different providers look for missing work, hidden dependencies and checks that could never fail. They advise the maintainer.'],
  ['Approval', 'The maintainer approves the order of work, parallel tasks, high-risk changes and who will check what automation can’t. Scope then freezes.'],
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
  ['Loop', 'How does one unit of work get done?', 'Plan, implement, validate', 'Build, get independent review, correct blockers and verify the change before landing'],
  ['Graph', 'How do the units fit together?', 'Dependencies, parallel work, gates', 'Beads with dependencies under one epic, sent out in waves from an attended session'],
  ['Harness', 'What runs the work and enforces the rules?', 'Sandboxes, hooks, CI', 'A worktree per bead and pinned models, by rule. <span class="hp-planned">Automated seat launching, CI on the exact commit, and the landing script arrive in Slice 0. Landing is by hand until then.</span>'],
];

export function body() {
  return `<section class="hero-band">
<div class="fw-section">
<div class="d-flex wrap gap-12 ai-center"><span class="mono fs-13 ls-06 upper c-copilot-deep">01 · How we plan</span><span class="mono fs-12 r-pill p-3-10 b-dash-muted c-soft">Experiment · unproven</span></div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02">Plan for people. Specify for agents.</h1>
<p class="fw-lead">When writing gets cheap, judgment is the bottleneck. AI can draft a brief, a design, a specification and the code. A person still decides what’s worth building and whether the result is right.</p>
</div>
</section>

<section class="bg-white bt-line bb-line">
<div class="fw-section">
${head('02 · The planning model', 'One project. Two representations.')}
<p class="fw-lead">You’ve been reading one half of our planning process. This Living Project Brief lets you see what a decision means for someone using SPI Watch. The other half lives in the repository, where agents need precise rules they can test.</p>
<div class="hp-pairs" role="table" aria-label="Each site page and the specification behind it">
<div class="hp-pair hp-pair-h" role="row">
<div role="columnheader" class="hp-for hp-people"><span>${icon('user', 14)} For people · this site</span><small>Understand and judge</small></div>
<div role="columnheader" class="hp-mid"><span class="sr-only">What it records</span></div>
<div role="columnheader" class="hp-for hp-agents"><span>${icon('code', 14)} For agents · specs and tasks</span><small>Build and verify</small></div>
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
<p class="m-0 c-soft"><b>The specification governs the build.</b> If this site and the specification disagree, the maintainer resolves the difference. Each individual task has its own record, called a <b>bead</b>.</p>
<details class="fw-more"><summary>Questions about the approach</summary>
<p>A plan written for teammates can leave details to a conversation. When an agent takes over a task in a fresh session, it needs the decisions, constraints and examples in writing. The question is how best to help a person judge them.</p>
<dl class="hp-questions">
${QUESTIONS.map(([q, a]) => `<dt>${e(q)}</dt><dd>${e(a)}</dd>`).join('')}
</dl>
<p class="m-0 fw-700 c-ink">Automate the facts. Design the experience.</p>
</details>
</div>
</section>

<section class="fw-section">
${head('03 · A worked example', 'How a decision becomes work')}
<ol class="hp-wks m-0 p-0" role="list">
${step('01', 'Intent', 'The maintainer', '<p class="m-0 fs-20 fw-700">Never show zero when a source is unread.</p><p class="m-0 c-soft fs-15">If GitLab is unavailable, someone looking at the dashboard needs to know that the count is incomplete.</p>')}
${step('02', 'View for people', 'Honest counts', `<ul class="hp-tiles m-0 p-0" role="list">${TILES.map(([v, l, c]) => `<li class="hp-tile"><b class="${c}">${v}</b><small>${l}</small></li>`).join('')}</ul><a class="fs-15 fw-600 d-iflex ai-center gap-6" href="honest-counts.html">Try the missing-source case in Honest counts ${icon('arrowRight', 13)}</a>`)}
${step('03', 'Spec for agents', '<a href="' + DOCS + '/architecture.md#evidence-and-count-rules-carried-over-unchanged">architecture §5</a> and <a href="' + DOCS + '/architecture.md#13-goal-1-scenarios-and-stop-rule">§13</a>', '<blockquote class="hp-quote">A count is exact, a lower bound or unknown, with a unit and scope.</blockquote><blockquote class="hp-quote">A missing source never becomes zero, green or reassurance.</blockquote><div class="hp-quote"><b>Scenario S5 · Missing source.</b> When GitLab sign-in expires and nothing is confirmed, the dashboard must show an amber <code>?</code>. Sources must explain why GitLab is missing.</div>')}
${step('04', 'Bead', 'Count rule · Slice 1', `<div class="hp-bead"><div class="d-flex wrap gap-8 ai-center"><span class="hp-lbl hp-lbl-ill mono">Illustrative task</span></div><div class="d-flex wrap gap-8 ai-center"><b>Unread sources give a lower bound or unknown, never zero</b><span class="hp-lbl mono">risk:std</span><span class="hp-lbl mono">gate:logic</span></div><div class="c-soft fs-15">This task covers the count rule and its tests. Collecting data and drawing the dashboard come later.</div><table class="hp-acc"><caption class="mono fs-12 c-muted ta-left">Acceptance · blocked changes across the fleet</caption><thead><tr><th scope="col"><span class="sr-only">Case</span></th><th scope="col"><span class="sr-only">Shows</span></th></tr></thead><tbody>${ACCEPT.map(([given, show]) => `<tr><td>${given}</td><td class="mono">${show}</td></tr>`).join('')}</tbody></table></div>`)}
${step('05', 'Verify and accept', 'Reviewer and maintainer', '<p class="m-0">A reviewer checks the rule independently. Later, the maintainer checks the warning in the app with simulated data in Slice 4 and a live GitLab connection in Slice 7.</p>')}
</ol>
<div class="hp-approval">
<h3 class="m-0 fs-20">What have we actually approved?</h3>
<p class="m-0 c-soft">We’ve agreed on the behavior and four examples. The last row covers both one unread source and several. A test that makes every source unread could still miss what happens when GitHub reports zero and GitLab is unavailable.</p>
<a href="factory.html#loop" class="fw-600 d-iflex ai-center gap-6 as-start">See how a reviewer catches the false zero ${icon('arrowRight', 14)}</a>
</div>
</section>

<section class="bg-white bt-line bb-line">
<div class="fw-section">
${head('04 · The maintainer’s decisions', 'From an idea to an approved plan', `<a class="mono fs-13" href="${DOCS}/sdlc.md#2-lifecycle">All seven stages</a>`)}
<p class="fw-lead">The maintainer makes three decisions. The first two guide the work before implementation. The third comes when there’s working software to try.</p>
<ol class="hp-decisions m-0 p-0" role="list">
${DECISIONS.map(([stage, action, gate, question, check]) => `<li>
<b>${stage}</b><p>${action}</p>
<div><span class="mono fs-13 fw-600 c-amber-deep">${gate}</span><h3 class="fs-18 lh-1_3">${question}</h3><p>${check}</p></div>
</li>`).join('')}
</ol>
<p class="m-0 c-soft">The <a href="canvas-study.html">Canvas study</a> helps us judge the design. It uses sample data, so validation with real data is still a separate step.</p>
</div>
</section>

<section class="fw-section">
${head('05 · The roadmap', 'Plan the journey. Detail the next step.', `<a class="mono fs-13" href="${DOCS}/development-plan.md#5-slices">All eleven slices</a>`)}
<p class="fw-lead">A slice is a roadmap step that ends in a demonstration. We set the order of all eleven slices up front and plan only the active one in detail. What we learn from each demonstration can change what comes next.</p>
<ol class="hp-road m-0 p-0" role="list" aria-label="The eleven slices by phase">${slices()}</ol>
<ol class="hp-bd m-0 p-0" role="list">
${BREAKDOWN.map(([name, what]) => `<li><b>${name}</b><span>${what}</span></li>`).join('')}
</ol>
<details class="fw-more"><summary>How we describe the four layers of agent-built software</summary>
<p>We use these terms to connect planning with the way the factory runs. Other teams may group the work differently.</p>
<div class="hp-layers" role="table" aria-label="Four layers, with examples and how SPI Watch fills each">
<div class="hp-layer hp-layer-h" role="row"><div role="columnheader"><span class="sr-only">Layer</span></div><div role="columnheader">Examples</div><div role="columnheader" class="c-teal-deep">SPI Watch</div></div>
${LAYERS.map(([name, q, ex, here]) => `<div class="hp-layer" role="row"><div role="rowheader" class="hp-lname"><b>${name}</b><span>${q}</span></div><div role="cell" class="c-soft" data-label="Examples">${ex}</div><div role="cell" data-label="SPI Watch">${here}</div></div>`).join('\n')}
</div>
</details>
</section>

<section class="bg-white bt-line">
<div class="fw-section">
${head('06 · The experiment', 'Does the second view improve judgment?', '<span class="mono fs-12 r-pill p-3-10 b-dash-muted c-soft">Proposed · no results yet</span>')}
<p class="fw-lead">Can the maintainer make sound decisions faster with this site? Can it also reveal a requirement that nobody thought to write down?</p>
<div class="hp-ab">
<div class="hp-arm"><span class="mono fs-12 c-muted">A · Baseline</span><b>Review the specification and prototype</b></div>
<div class="hp-arm hp-arm-b"><span class="mono fs-12 c-teal-deep">B · With the brief</span><b>Review the specification, prototype and this site</b></div>
</div>
<p class="m-0 c-soft">Starting with the first user-facing decisions, we’ll pair at least four groups of comparable complexity (matched by rule count and interaction surface) and alternate which review gets the site. We’ll time each review and record the amortized effort it takes to keep the site accurate.</p>
<div class="hp-two">
<div><h3>Did we miss a written rule?</h3><p>Before each review, make a checklist from the specification. Record the share of rules missed. Approving a reassuring zero when a source is unread would count as a miss.</p></div>
<div><h3>Was a rule missing?</h3><p>Suppose the spec required a question mark but never said where to explain it. If seeing the tile led us to add that explanation, we’d record a new requirement.</p></div>
</div>
<p class="m-0 c-soft">In both groups, record which decisions changed, which assumptions proved wrong and which requirements we added or clarified before building. Count avoided rework only when linked to a documented design revision or specification edit.</p>
<p class="m-0"><b>What would justify the upkeep?</b> Keep the site if it saves more review time than it costs to maintain without increasing the share of missed rules, or exposes unstated requirements early enough to avoid documented post-implementation rework. Minor edits alone do not justify the maintenance cost.</p>
<details class="fw-more"><summary>What this experiment can tell us</summary>
<p>This is one maintainer reviewing a site they helped create. Familiarity can affect timing. We’ll track disagreements between the site and the spec, and fixes caused by gaps in the plan. These results won’t establish how other teams or tools would perform.</p>
<p>A factory can run a wrong plan fast. We measure <a href="${DOCS}/sdlc.md#7-measuring-the-process">how well the factory works</a> separately.</p>
</details>
</div>
</section>

<footer class="bg-ink c-mist-3">
<div class="fw-section">
<h2 class="m-0 fs-28 lh-1_2">An approved plan is where building begins.</h2>
<p class="m-0 c-mist-2 fs-18">The maintainer has agreed on the outcome, the design and the work. Can a team of AI agents deliver that outcome reliably?</p>
<a href="factory.html" class="c-azure-light fw-600 d-iflex ai-center gap-6 as-start">How we build SPI Watch ${icon('arrowRight', 15)}</a>
</div>
</footer>`;
}
