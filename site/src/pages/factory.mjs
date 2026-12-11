// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO, ROADMAP } from '../layout.mjs';
import { e } from '../ui/html.mjs';
import { icon } from '../ui/icons.mjs';
import { initial, render } from '../ui/land.mjs';

export const page = {
  slug: 'factory',
  title: 'How we build',
  description: 'How an AI software factory inside GitHub Copilot builds SPI Watch: who decides what, the loop each task runs, how work runs in parallel, the test layers and landing gate that check it, and how the factory measures itself.',
  demos: ['land'],
};

const DOCS = `${REPO}/blob/main/docs`;
const eyebrow = (text, color) => `<div class="mono fs-12 ls-08 upper ${color}">${text}</div>`;
const head = (eb, color, title, link = '', extra = '') => `<div class="d-flex col gap-10">
<div class="d-flex wrap gap-8-24 jc-between ai-baseline"><div class="d-flex wrap gap-8-16 ai-center">${eyebrow(eb, color)}${extra}</div>${link}</div>
<h2 class="m-0 fs-34 lh-1_15 ls-n01">${title}</h2>
</div>`;
const specLink = (href, label, cls = '') => `<a href="${href}" class="mono fs-13 ${cls}">${label}</a>`;
const pill = (text, kind) => `<span class="fb-st fb-st-${kind}">${text}</span>`;
const PLANNED = pill('Planned · Slice 0', 'plan');

// The repository's files call a model's provider its vendor.
const PROVIDER = { openai: 'OpenAI', anthropic: 'Anthropic', microsoft: 'Microsoft', google: 'Google' };

// Plain-language names for the seats in .agents/seats.json, in the order the page lists them.
const SEAT = {
  logic: ['Logic', 'Ordinary risk, proven by tests'],
  rendered: ['Rendered UI', 'Ordinary risk, proven by a screen capture'],
  high: ['High risk', 'Credentials, command allowlist, SQLite store, Send, localhost server, diagnostics, factory scripts, CI workflows, the seats table'],
  spike: ['Spike', 'Research answer only; never lands'],
  council: ['Council', 'Challenges plans, designs and process rule changes'],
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

// [measured in SPI Code, what it counts, the rule it became]
const LESSONS = [
  ['82 of 204', 'ordinary-risk follow-up fixes landed with no review of the final commit (40%).', 'A pass names one exact commit. A new push needs a new pass.'],
  ['92%', 'of changes over 800 lines needed a fix round.', 'A bead aims for 300 to 600 changed product lines, 800 at most. Tests and fixtures don’t count.'],
  ['2', 'times both reviewers came from the same model provider.', 'The landing gate checks every reviewer’s provider.'],
];

const node = (ic, title, sub, cls = '') => `<div class="fb-node ${cls}"><span class="fb-h">${icon(ic, 15)}${title}</span><span class="fb-sub">${sub}</span></div>`;
const link = (text) => `<div class="fb-link"><span>${text}</span></div>`;

const FACTORY = `<figure class="fb m-0">
${node('user', 'Maintainer', 'Sets intent, approves each slice plan, accepts the result', 'fb-human')}
${link('approves the plan · rules on what agents can’t decide')}
<div class="fb-row3">
${node('book', 'Specs', 'docs/: the intent, written for agents', 'fb-rec')}
${node('sparkle', 'Orchestrator', 'Breaks down the slice, dispatches seats, lands. Writes no product code', 'fb-orch')}
${node('database', 'Bead database', 'The durable record: scope, acceptance, evidence, verdicts, rulings', 'fb-rec')}
</div>
${link('one bead per seat, each builder in its own git worktree')}
<div class="fb-zone fb-seats">
<div class="fb-zh"><span>Seats</span><span class="fb-own">Pinned models from four providers</span></div>
<div class="fb-row3">
${node('code', 'Builder', 'Implements one bead, with evidence for each acceptance line')}
${node('shield', 'Reviewer', 'Another provider. Runs its own checks and records a verdict')}
${node('layers', 'Council', 'Two providers challenge plans and rule changes. Advises only')}
</div>
</div>
${link('a commit, its evidence, and passes on that exact commit')}
<div class="fb-zone fb-gate">
<div class="fb-zh"><span>${icon('lock', 15)}Landing gate</span>${PLANNED}</div>
<ul class="fb-checks m-0 p-0" role="list"><li>Reviewers independent of every builder</li><li>Passes name the exact commit</li><li>CI green on that commit</li><li>Main not broken</li></ul>
<span class="fb-sub">Until then, the orchestrator lands by hand from a written procedure: the exact reviewed commit, no rebase. Before CI exists, only Markdown the maintainer approved may land.</span>
</div>
${link('one landing at a time')}
<div class="fb-row2">
${node('fork', 'main', 'Reviewed, checked changes', 'fb-main')}
${node('user', 'Accept', 'The maintainer judges the result in the real app', 'fb-human')}
</div>
<figcaption class="fb-cap">
<ul class="fb-key m-0 p-0" role="list"><li class="fb-k-human">Human gate</li><li class="fb-k-agent">Agent</li><li class="fb-k-rec">Durable record</li><li class="fb-k-main">Landed work</li><li class="fb-k-plan">Planned, not built</li></ul>
<p class="m-0 fs-16 fw-700 c-ink">Agent sessions end. The engineering record remains.</p>
<p class="m-0">Factory work reaches main only through the gate. This site is made outside the factory, under its own narrower rule: <a href="${REPO}/blob/main/AGENTS.md">AGENTS.md, rule 1</a>.</p>
</figcaption>
</figure>`;

// [role, who, does, decides]
const ROLES = [
  ['Maintainer', 'user', 'Sets intent, approves each slice plan, accepts the result', 'What gets built, and whether it’s done'],
  ['Orchestrator', 'sparkle', 'Plans, dispatches, rules on disputes, lands', 'Who does what, and when'],
  ['Builder', 'code', 'Implements one bead in its own worktree', 'How, inside the bead’s scope'],
  ['Reviewer', 'shield', 'Checks the evidence and runs its own probes', '<span class="mono">pass</span>, <span class="mono">revise</span> or <span class="mono">ruling</span>'],
  ['Council', 'layers', 'Attacks a plan, design or rule change', 'Nothing. It advises'],
  ['Landing gate', 'lock', `Checks the exact commit, then moves main ${pill('Planned · Slice 0', 'plan')}`, 'Whether that commit may land'],
];

// [verdict, meaning, next]
const VERDICTS = [
  ['pass', 'No blocking finding remains', 'Ready once every required reviewer passes', 'fl-v-pass'],
  ['revise', 'A blocker the builder can fix as written', 'Back to the builder, in the reviewer’s words', 'fl-v-rev'],
  ['ruling', 'A blocker the reviewer can’t decide', 'The orchestrator rules, or the maintainer. It never waives acceptance, independence, a check or a pass', 'fl-v-rul'],
];

// The worked example from How we plan, carried through the factory.
const TILES = [['0', 'All read, none', ''], ['3', 'All read, three', ''], ['2+', 'Unread, two', 'hp-partial'], ['?', 'Unread, none', 'hp-partial']];
// [who, what they add, the fields it leaves on the bead]
const RECORD = [
  ['code', 'Builder', 'A test for each acceptance line', 'build.model · build.base · head'],
  ['shield', 'Reviewer', 'Its own edge cases, then a verdict', 'review.verdict · review.head'],
  ['lock', 'Landing gate', 'Independence, exact commit, green CI', 'land.sha'],
  ['user', 'Maintainer', 'Scenario S5, missing source, at a later checkpoint: on a fixture in Slice 4, live in Slice 7', 'its own checkpoint bead'],
];

// [wave, beads] in an illustrative epic. `needs` names what must land first.
const WAVES = [
  ['Wave 1', [['A', 'Domain rule', ''], ['B', 'Store table', '']]],
  ['Wave 2', [['C', 'Collector step', 'after B passes review'], ['D', 'Canvas tile', 'after A passes review']]],
  ['Checkpoint', [['', 'Maintainer checks the result', 'after C and D land', 'is-gate']]],
  ['Wave 3', [['E', 'Next behavior', 'waits for the answer', 'is-wait']]],
];

// [layer, name, what it proves, where it runs]
const LAYERS = [
  ['L0', 'Static', 'Types, source boundaries, the manifest, banned calls', 'Every change'],
  ['L1', 'Unit', 'Count rules, contracts, edge cases', 'Every change'],
  ['L2', 'Integration', 'The built extension, real SQLite, recorded gh and glab output, kill and resume', 'Every change'],
  ['L3', 'Browser', 'Layout, both themes, keyboard, accessibility', 'Every change'],
  ['L4', 'Headless runtime', 'The extension loads and its tools answer in the Copilot CLI', 'On runtime upgrades'],
  ['L5', 'In-host agent', 'Theme, width, Send and actions in the real app', 'When host code changes'],
  ['L6', 'By hand', 'Real pixels, /clear and switching, how Send reads in chat', 'At checkpoints and app upgrades'],
];

// [axis, model, value, share of the larger value]
const EVIDENCE = [
  ['Median fix time on large UI beads', 'min', [['MAI Code 2', 146], ['Claude Opus', 64]]],
  ['Average fix rounds on high-risk beads, four beads each', 'rounds', [['MAI Code 2', 2.25], ['GPT-6.2 Sol', 1.33]]],
];

// [group, measures]
const MEASURES = [
  ['Quality', ['Blockers a reviewer caught that CI and the other reviewer missed', 'Fix rounds by builder seat', 'Reviews that needed a ruling']],
  ['Speed', ['Time in each stage', 'Claim-to-land time', 'Product lines landed']],
  ['Cost', ['Tokens and credits per seat; a missing figure is unknown, never zero', 'CI runs and failures']],
  ['Process', ['Three audit labels per session: task, procedure, efficiency. Observations, not verdicts']],
];

// [road not taken, the choice, why]
const CHOICES = [
  ['Unattended plan-to-merge', 'Attended orchestration', 'The orchestrator sends each wave from a watched session and stops at checkpoints.'],
  ['Self-approved work', 'Independent review', 'Every reviewer comes from a provider that wrote none of the bead’s commits.'],
  ['Unlimited fix loops', 'Bounded fixes, then escalation', 'A blocker that survives a fix gets a different builder, then the maintainer.'],
  ['Unknown model identity', 'Pinned and recorded models', 'Independence depends on knowing which model ran. Copilot’s auto mode never builds or reviews.'],
  ['Landing on an agent’s word', 'A governed landing path', 'Factory work reaches main only through the landing checks on its exact commit.'],
  ['Building on a broken main', 'Stop the line', 'While main is broken nothing else lands, and the fix adds the check that would have caught it.'],
];

// [discipline, the page that holds it]
const JOURNEY = [
  ['Understand the problem', 'Overview'],
  ['Design the experience', 'Honest counts · Canvas study'],
  ['Establish feasibility', 'Capabilities · Findings'],
  ['Design the system', 'Architecture'],
  ['Specify the work', 'How we plan'],
  ['Build and verify', 'How we build'],
];

const NOW = ROADMAP.find((p) => p.state === 'now');

export function body(context) {
  const v = view(context);
  return `<section class="mw-1120 mx-auto p-56-32-40 d-flex col gap-16">
<div class="d-flex wrap gap-12 ai-center"><span class="d-iflex ai-center gap-6 mono fs-13 ls-06 upper c-copilot-deep">${icon('shield', 14)}Engineering &amp; Delivery · How We Build</span><span class="mono fs-12 r-pill p-3-10 b-dash-muted c-soft">Rules written · scripts arrive in Slice 0</span></div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02"><span class="nowrap">Human-directed.</span> <span class="nowrap">Agent-executed.</span> <span class="nowrap">Evidence-validated.</span></h1>
<p class="m-0 fs-19 c-soft">SPI Watch is built by a small AI software factory inside GitHub Copilot. The maintainer sets the direction and accepts the outcome. Agents build and independently review the approved work, and a change reaches main only with evidence on its exact commit.</p>
<nav class="fl-layers" aria-label="The factory by layer">
<a href="#methodology"><b>Methodology</b><span>Who decides what</span></a>
<a href="#loop"><b>Loop</b><span>How one bead gets done</span></a>
<a href="#graph"><b>Graph</b><span>How the beads fit together</span></a>
<a href="#harness"><b>Harness</b><span>How the rules are checked</span></a>
</nav>
<p class="m-0 c-soft fs-15">The four layers come from <a href="planning.html">how we plan</a>, which makes the plan this page builds from.</p>
</section>

<section class="bg-ink c-mist-3">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
${head('Lessons from SPI Code', 'c-teal-bright', 'A factory shaped by experience', '', pill('Measured over one month', 'dark'))}
<ul class="fl-lessons m-0 p-0" role="list">
${LESSONS.map(([n, what, rule]) => `<li><span class="mono fs-40 lh-1 fw-600 c-paper">${n}</span><span class="c-mist-2">${what}</span><span class="fl-rule"><span class="sr-only">The rule it became: </span>${rule}</span></li>`).join('\n')}
</ul>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
${head('Factory architecture', 'c-copilot-deep', 'How the factory fits together', specLink(`${DOCS}/sdlc.md#1-roles`, 'Spec: SDLC §1'))}
${FACTORY}
</section>

<section id="methodology" class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
${head('Layer 1 · Methodology', 'c-amber-deep', 'Defined roles. Bounded authority.')}
<div class="hp-layers fl-roles" role="table" aria-label="Each role, what it does and what it decides">
<div class="hp-layer hp-layer-h" role="row"><div role="columnheader">Role</div><div role="columnheader">Does</div><div role="columnheader">Decides</div></div>
${ROLES.map(([name, ic, does, decides]) => `<div class="hp-layer" role="row"><div role="rowheader" class="hp-lname"><b class="d-iflex ai-center gap-8">${icon(ic, 14)}${name}</b></div><div role="cell" class="c-soft" data-label="Does">${does}</div><div role="cell" data-label="Decides">${decides}</div></div>`).join('\n')}
</div>
<p class="m-0 fs-18">A builder can’t approve its own work, a reviewer can’t change the acceptance, and the orchestrator can’t write a verdict. A question outside a role comes back as a ruling or a decision for the maintainer.</p>
<div class="d-flex col gap-12">
<div class="hp-hand"><a href="planning.html" class="fl-hand-plan">1 to 5 · Define to Approve · how we plan</a><span class="hp-arr" aria-hidden="true">→</span><span class="sr-only">then</span><span class="fl-hand-now">6 · Build, review, land · each bead</span><span class="hp-arr" aria-hidden="true">→</span><span class="sr-only">then</span><span class="hp-hand-acc">7 · Accept</span></div>
<p class="m-0 fs-24 fw-700 lh-1_3">The maintainer approves plans and outcomes, not every diff.</p>
<p class="m-0 c-soft fs-15">Human attention goes to the decisions that need judgment. The factory handles the routine building and checking in between.</p>
</div>
</div>
</section>

<section id="loop" class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
${head('Layer 2 · Loop', 'c-azure', 'The lifecycle of one bead', specLink(`${DOCS}/sdlc.md#4-risk-and-review`, 'Spec: SDLC §4'))}
<div class="fl-loop">
<ol class="fl-steps m-0 p-0" role="list">
<li><span class="mono fs-12 c-azure">stage:build</span><b>Build</b><span>In its own worktree, with evidence for each acceptance line</span></li>
<li class="is-review"><span class="mono fs-12 c-copilot-deep">stage:review</span><b>Review</b><span>Another provider checks the exact commit</span></li>
<li><span class="mono fs-12 c-teal-deep">stage:ready</span><b>Ready</b><span>Every required pass names that commit</span></li>
<li class="is-plan"><span class="mono fs-12 c-muted">scripts/land · Slice 0</span><b>Land</b><span>Checks again, then moves main</span></li>
</ol>
<div class="fl-back"><span class="mono fw-600 c-copilot-deep">↩ revise · stage:fix</span><span>The builder fixes the blocker. The same reviewer checks the new commit; on high-risk work, both do.</span></div>
<ul class="fl-esc m-0 p-0" role="list"><li>Blocker survives the fix <span class="hp-arr" aria-hidden="true">→</span><span class="sr-only">goes to</span> <b>an alternate builder</b></li><li>The same failure twice <span class="hp-arr" aria-hidden="true">→</span><span class="sr-only">goes to</span> <b>the maintainer</b></li><li>Polish and nits <span class="hp-arr" aria-hidden="true">→</span><span class="sr-only">goes to</span> <b>the epic’s sweep bead</b></li></ul>
</div>
<ul class="fl-verdicts m-0 p-0" role="list">
${VERDICTS.map(([v, means, next, cls]) => `<li class="${cls}"><span class="mono fw-600">${v}</span><b>${means}</b><span>${next}</span></li>`).join('\n')}
</ul>
<p class="m-0 c-soft">Only a blocker buys another round: wrong behavior against acceptance, a broken gate, or red CI. The goal is to finish the approved work correctly, not to keep improving it.</p>
<div class="hp-zoom d-flex col gap-16">
<div class="d-flex wrap gap-8-16 ai-center"><h3 class="m-0 fs-22">The bead remembers</h3><span class="hp-lbl hp-lbl-ill mono">Illustrative · not a real record</span></div>
<div class="fl-bead">
<div class="d-flex col gap-8"><b class="fs-18 lh-1_3">Unread sources give a lower bound or unknown, never zero</b><span class="c-soft fs-15">The bead from the <a href="planning.html">how we plan</a> example. In: the domain count rules and their tests.</span><ul class="hp-tiles m-0 p-0" role="list" aria-label="The four results its acceptance requires">${TILES.map(([t, l, c]) => `<li class="hp-tile"><b class="${c}">${t}</b><small>${l}</small></li>`).join('')}</ul></div>
<ol class="fl-rec m-0 p-0" role="list">
${RECORD.map(([ic, who, adds, fields]) => `<li><b class="d-iflex ai-center gap-6">${icon(ic, 14)}${who}</b><span>${adds}</span><span class="mono fs-12">${fields}</span></li>`).join('\n')}
</ol>
</div>
<p class="m-0 c-soft fs-15">Agent sessions are short-lived. The bead keeps what was asked, built, checked and landed, and by which model.</p>
</div>
</section>

<section id="graph" class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
${head('Layer 3 · Graph', 'c-teal', 'Parallel where possible. Sequential where necessary.', '', '<span class="hp-lbl hp-lbl-ill mono">Illustrative epic · not the backlog</span>')}
<ol class="fl-waves m-0 p-0" role="list">
${WAVES.map(([wave, beads]) => `<li><span class="mono fs-12 c-muted">${wave}</span>${beads.map(([id, name, needs, cls = '']) => `<div class="fl-wb ${cls}">${id ? `<span class="mono fw-600">${id}</span>` : icon('user', 14)}<b>${name}</b>${needs ? `<small>${needs}</small>` : ''}</div>`).join('')}</li>`).join('\n')}
</ol>
<div class="d-grid cols-fit-280 gap-16">
<div class="bt-2-ink pt-10"><b>Building is parallel</b><div class="c-soft fs-15">Beads in a wave share no dependency and no file, so builders work at once in their own worktrees. A bead can start once the one it needs has passed review, built on that reviewed commit.</div></div>
<div class="bt-2-ink pt-10"><b>Landing is serial</b><div class="c-soft fs-15">One landing at a time, so agents never race each other onto main.</div></div>
<div class="bt-2-amber pt-10"><b>Checkpoints hold</b><div class="c-soft fs-15">Work behind a checkpoint waits for the maintainer’s answer. Each wave is sent from an attended session, never run unattended.</div></div>
</div>
<div class="fl-now">
<div class="d-flex col gap-6"><span class="d-flex wrap gap-8 ai-center"><span class="mono fs-12 c-teal-deep fw-600">Now · ${e(NOW.tag)}</span>${pill('Measured · app 1.7.0', 'meas')}</span><b class="fs-18">The first platform checkpoint passed</b><span class="c-soft fs-15">On 11 December, checkpointed probe jobs survived <span class="mono">/clear</span> and conversation switches in the Copilot app. That is the probe, not the real collector. Next in Slice 0: the factory scripts, CI and the Send test.</span><a class="fs-15 fw-600" href="findings.html">Findings F26 to F31</a></div>
<div class="fl-stat"><span class="mono fs-40 lh-1 fw-600">6 of 6</span><span class="c-soft fs-14">interrupted jobs finished</span></div>
<div class="fl-stat"><span class="mono fs-40 lh-1 fw-600 nowrap">30–37 s</span><span class="c-soft fs-14">to resume after the last heartbeat</span></div>
</div>
<p class="m-0 c-soft fs-15">Slices set the order of outcomes; the graph coordinates the work inside one. <a href="planning.html">All eleven slices</a>.</p>
</div>
</section>

<section id="harness" class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
${head('Layer 4 · Harness', 'c-copilot-deep', 'A check belongs to the lowest layer that can prove it.', specLink(`${DOCS}/development-plan.md#2-test-layers`, 'Spec: development plan §2'), PLANNED)}
<ol class="fl-tl m-0 p-0" role="list">
${LAYERS.map(([id, name, proves, runs], i) => `<li class="${['is-ci', 'is-ci', 'is-ci', 'is-ci', 'is-cli', 'is-host', 'is-hand'][i]}"><span class="mono fw-600">${id}</span><b>${name}</b><span>${proves}</span><small class="mono">${runs}</small></li>`).join('\n')}
</ol>
<ul class="fb-key m-0 p-0" role="list"><li class="fl-k-ci">CI, outside the Copilot host</li><li class="fl-k-cli">Headless Copilot CLI</li><li class="fl-k-host">The Copilot app</li><li class="fl-k-hand">A person or computer use</li></ul>
<p class="m-0 c-soft">A unit test can’t show the canvas feels native, and a person can’t check every count rule. A CLI pass isn’t an app pass either. Most checks run outside the host; only what needs the app runs inside it.</p>
</section>

<section id="land" class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-20">
${head('Try it', 'c-azure', 'Would this change be allowed to land?', '', '<span class="mono fs-12 r-pill p-3-10 b-dash-muted c-soft">Simulation of the landing checks · assumes each reviewer recorded a pass</span>')}
<p class="m-0 c-soft">Pick a case, or set the models, the commit and CI yourself. It starts on the gap SPI Code hit 82 times: a fix pushed after the review passed.</p>
<div class="d-flex wrap gap-20 ai-stretch" data-ui="land" data-props="${e(JSON.stringify(v.land))}">
${render(initial, v.land)}
</div>
<p class="sr-only" aria-live="polite" data-live="land"></p>
<p class="m-0 fs-20 fw-700">The gate checks the evidence, not the agent’s confidence.</p>
<p class="m-0 c-soft fs-15">scripts/land will also apply the highest review tier the diff requires, run static checks, and check each model recorded on the bead against the seats table. All agents share one account, so these controls catch honest mistakes, not a hostile agent.</p>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
${head('Model seats', 'c-copilot-deep', 'Review effort follows risk', `<a href="${REPO}/blob/main/.agents/seats.json" class="mono fs-13">Rendered from .agents/seats.json</a>`)}
<div class="d-grid cols-fit-280 gap-16">
<div class="bt-2-ink pt-10"><b>Ordinary work: one reviewer</b><div class="c-soft fs-15">From a provider that wrote none of the bead’s commits.</div></div>
<div class="bt-2-ink pt-10"><b>High-risk work: two reviewers</b><div class="c-soft fs-15">Two providers, different from each other and from every builder, on the same commit.</div></div>
<div class="bt-2-ink pt-10"><b>Process rules: council, then two passes</b><div class="c-soft fs-15">Changes to review, landing or authority rules. Other Markdown skips review only with the maintainer’s approval of its exact commit, outside high-risk paths.</div></div>
</div>
<div class="ofx-auto bg-white b-line r-12" role="region" aria-label="Default model seats" tabindex="0">
<table class="collapse w-full minw-640 fs-15">
<thead><tr class="ta-left mono fs-13 c-muted"><th class="p-14-18 fw-500">Seat</th><th class="p-14-18 fw-500">Builder</th><th class="p-14-18 fw-500">Reviewers</th></tr></thead>
<tbody>
${v.seats.map((s) => `<tr class="bt-line"><td class="p-14-18"><b>${e(s.seat)}</b><div class="c-muted fs-14">${e(s.when)}</div></td><td class="p-14-18">${e(s.builder)}<div class="mono fs-12 c-muted">${e(s.bv)}</div></td><td class="p-14-18">${e(s.reviewers)}<div class="mono fs-12 c-muted">${e(s.rv)}</div></td></tr>`).join('')}
</tbody>
</table>
</div>
<p class="m-0 c-soft fs-15">Each model is pinned by its exact ID. The model that ran comes from the runtime’s own report, and its provider from the seats table, never from what the agent says about itself.</p>
<div class="hp-zoom d-flex col gap-16">
<div class="d-flex wrap gap-8-16 ai-center"><h3 class="m-0 fs-22">Assign models by evidence, not reputation</h3>${pill('Measured in SPI Code · small samples', 'meas')}</div>
<div class="fl-ev">
${EVIDENCE.map(([what, unit, pair]) => {
    const max = Math.max(...pair.map(([, n]) => n));
    return `<div class="d-flex col gap-8"><b class="fs-15">${what}</b>${pair.map(([m, n]) => `<div class="fl-bar"><span>${m}</span><span class="fl-bar-t"><span style="width:${Math.round((n / max) * 100)}%"></span></span><span class="mono fw-600">${n} ${unit}</span></div>`).join('')}</div>`;
  }).join('\n')}
</div>
<p class="m-0 c-soft fs-15">The best model for logic isn’t always the best for layout. These seats are today’s working choice, not a ranking, and they change when the numbers say so. Gemini 4 Neon has no history here yet. A different provider makes a review independent under our rules; whether it catches anything different is what the factory measures next.</p>
</div>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
${head('Continuous improvement', 'c-teal', 'The factory is software we are learning to engineer', specLink(`${DOCS}/sdlc.md#7-measuring-the-process`, 'Spec: SDLC §7'), '<span class="mono fs-12 r-pill p-3-10 b-dash-muted c-soft">Planned · no numbers yet</span>')}
<div class="hp-loop">
<span class="hp-chip">${icon('database', 14)}Each bead leaves a record</span><span class="hp-arr" aria-hidden="true">→</span><span class="sr-only">then</span>
<span class="hp-chip">${icon('list', 14)}Each epic closes with a rollup</span><span class="hp-arr" aria-hidden="true">→</span><span class="sr-only">then</span>
<span class="hp-chip">${icon('shield', 14)}A seat or rule change goes through a reviewed bead</span><span class="hp-arr" aria-hidden="true">→</span><span class="sr-only">then</span>
<span class="hp-chip">${icon('refresh', 14)}The next epic runs on it</span>
</div>
<div class="d-grid cols-fit-230 gap-16">
${MEASURES.map(([group, items]) => `<div class="bt-2-ink pt-10"><b>${group}</b><ul class="fl-ms">${items.map((i) => `<li>${i}</li>`).join('')}</ul></div>`).join('\n')}
</div>
<div class="hp-unproven"><div class="d-flex wrap gap-8 ai-center"><b>Replayable builds</b>${pill('Experimental', 'plan')}</div><span class="c-soft fs-15">Each bead records the commit it started from and its acceptance, so a newer model can try past work. The same start doesn’t promise the same output.</span></div>
</div>
</section>

<section class="bg-ink c-mist-3">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-28">
${head('Engineering boundaries', 'c-teal-bright', 'What we deliberately don’t allow')}
<ul class="nb-list d-grid cols-fit-300 gap-16 m-0 p-0" role="list">
${CHOICES.map(([not, chose, why]) => `<li class="nb b-night-line bg-night-2 r-12 p-20"><p class="nb-not"><span class="sr-only">Instead of: </span><s>${e(not)}</s></p><p class="nb-yes">${e(chose)}</p><p class="nb-why">${e(why)}</p></li>`).join('\n')}
</ul>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
${head('Bringing it together', 'c-azure', 'From human intent to accepted software')}
<p class="m-0 c-soft fs-18">The disciplines of software engineering remain. What changes is the division of responsibility: people set the intent and judge the outcome, agents build and check, and evidence connects the two.</p>
<ol class="fl-journey m-0 p-0" role="list">
${JOURNEY.map(([what, where], i) => `<li><span class="mono fs-12 c-muted">0${i + 1}</span><b>${what}</b><span class="mono fs-12">${where}</span></li>`).join('\n')}
</ol>
<p class="m-0 fs-28 fw-700 lh-1_2"><span class="nowrap">Human-directed.</span> <span class="nowrap">Agent-executed.</span> <span class="nowrap">Evidence-validated.</span></p>
<p class="m-0 c-soft">SPI Watch is the experiment. Next we build it, measure what happens, and publish what we learn.</p>
<a href="index.html" class="fs-15 fw-600 d-iflex ai-center gap-6 td-none as-start">Back to the product ${icon('arrowRight', 14)}</a>
</section>`;
}
