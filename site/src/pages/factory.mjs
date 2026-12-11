// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO, ROADMAP } from '../layout.mjs';
import { e } from '../ui/html.mjs';
import { icon } from '../ui/icons.mjs';
import { initial, render } from '../ui/land.mjs';

export const page = {
  slug: 'factory',
  title: 'How we build',
  description: 'How an AI software factory inside GitHub Copilot builds SPI Watch: human approval gates, cross-provider model reviews, exact-commit landing checks, and seat assignments.',
  demos: ['land'],
};

// The repository's files call a model's provider its vendor.
const PROVIDER = { openai: 'OpenAI', anthropic: 'Anthropic', microsoft: 'Microsoft', google: 'Google' };

// Plain-language names for the seats in .agents/seats.json, in the order the page lists them.
const SEAT = {
  logic: ['Logic', 'Ordinary risk, verified by automated tests'],
  rendered: ['Rendered UI', 'Ordinary risk, verified by screen capture'],
  high: ['High risk', 'Credentials, command allowlist, SQLite store, Send, localhost server, diagnostics, factory scripts'],
  spike: ['Spike', 'Research answer only; never lands on main'],
  council: ['Council', 'Challenges plans, architecture, and process rule changes'],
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
<div class="d-flex wrap gap-12 ai-center"><span class="d-iflex ai-center gap-6 mono fs-13 ls-06 upper c-copilot-deep">${icon('shield', 14)}Engineering &amp; Delivery · How We Build</span><span class="mono fs-12 r-pill p-3-10 bg-amber-tint c-amber-deep">Rules written · scripts arrive in Slice 0</span></div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02">Multi-model development, checked before landing</h1>
<p class="m-0 fs-19 c-soft">SPI Watch is built by a small AI software factory running inside GitHub Copilot. Because Copilot gives access to models from Anthropic, OpenAI, Microsoft, and Google, every code change is built by one model and reviewed by a model from a different provider. The human maintainer sets intent, approves each slice plan, and accepts the running extension. No model's work reaches main on its own say-so.</p>
<nav class="fl-layers" aria-label="The factory by layer">
<a href="#stages"><b>Methodology</b><span>Seven stages, three human gates</span></a>
<a href="#loop"><b>Loop</b><span>One bead: build, review, fix</span></a>
<a href="#plan"><b>Graph</b><span>Slices, then beads in waves</span></a>
<a href="#land"><b>Harness</b><span>The landing gate</span></a>
</nav>
<p class="m-0 c-soft fs-15">The plan it builds from is made first: <a href="planning.html">how we plan</a>.</p>
</section>

<section class="bg-ink c-mist-3">
<div class="mw-1120 mx-auto p-48-32 d-flex wrap gap-24-56 ai-center">
<div class="fx-1-1-360 minw-0"><div class="mono fs-84 lh-1 fw-600 c-paper">82 of 204</div><div class="mt-14 fs-20 fw-700 lh-1_3">ordinary-risk follow-up fixes landed without anyone reviewing the final commit.</div><div class="mt-8 c-mist-2">We measured that over one month running an earlier factory on SPI Code. Here, a review pass is bound to one exact commit SHA; push a new fix and it must be re-reviewed before landing.</div></div>
<div class="fx-1-1-320 minw-0 d-flex col gap-16">
<div><span class="mono fs-30 fw-600 c-azure-light">92%</span><div class="c-mist-2 fs-15">of changes over 800 lines required a fix round. Tasks here target 300 to 600 lines and cap out at 800.</div></div>
<div><span class="mono fs-30 fw-600 c-amber-bright">2</span><div class="c-mist-2 fs-15">times, both reviewers came from the same model provider. Starting in Slice 0, scripts/land will enforce provider independence automatically.</div></div>
</div>
<div class="fx-1-1-100pct d-grid cols-fit-260 gap-12 fs-15">
<div class="b-night-line bg-night-2 r-10 p-14"><div class="mono fs-12 c-mist">Measured</div>The three metrics above come from one month of running SPI Code.</div>
<div class="b-teal-bright bg-night-2 r-10 p-14"><div class="mono fs-12 c-teal-bright">Active today</div>Written SDLC rules plus one named runner following the landing checklist by hand.</div>
<div class="b-dash-amber-bright bg-night-2 r-10 p-14"><div class="mono fs-12 c-amber-bright">Arriving in Slice 0</div>The automated landing script and CI checks. All agents share one developer account, so these guardrails catch mistakes rather than acting as a hostile sandbox.</div>
</div>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32-40 d-flex col gap-20">
<h2 class="m-0 fs-32 ls-n01">Roles in the factory</h2>
<div class="d-grid cols-fit-230 gap-16">
<div class="bg-amber-tint b-amber-line r-12 p-20 d-flex col gap-6"><div class="d-iflex ai-center gap-6 mono fs-12 c-amber-deep fw-600">${icon('user', 14)}Human</div><div class="fw-700 fs-19">Maintainer</div><div class="c-soft fs-15">Sets product direction, approves each slice plan once, and accepts the finished build in the real app.</div></div>
<div class="bg-white b-line r-12 p-20 d-flex col gap-6"><div class="d-iflex ai-center gap-6 mono fs-12 c-copilot-deep fw-600">${icon('sparkle', 14)}Agent</div><div class="fw-700 fs-19">Orchestrator</div><div class="c-soft fs-15">Breaks slices into beads, dispatches builders and reviewers, and lands approved work. Never writes product code or verdicts.</div></div>
<div class="bg-white b-line r-12 p-20 d-flex col gap-6"><div class="d-iflex ai-center gap-6 mono fs-12 c-azure fw-600">${icon('code', 14)}Pinned model</div><div class="fw-700 fs-19">Builder</div><div class="c-soft fs-15">Claims one bead in an isolated git worktree and submits tests or captures covering every acceptance criterion.</div></div>
<div class="bg-white b-line r-12 p-20 d-flex col gap-6"><div class="d-iflex ai-center gap-6 mono fs-12 c-teal fw-600">${icon('shield', 14)}Other provider</div><div class="fw-700 fs-19">Reviewer</div><div class="c-soft fs-15">Audits the diff and evidence from an independent model provider, runs its own checks, and records pass or block on the exact SHA.</div></div>
</div>
<p class="m-0 c-soft">A <b>bead</b> is one self-contained task small enough for a single reviewer to reason through completely; the bead database is the factory's shared memory. <b>Pinned</b> means the exact model ID is specified up front so Copilot never routes silently to the wrong provider.</p>
</section>

<section id="loop" class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-20">
<h2 class="m-0 fs-32 ls-n01">Lifecycle of one bead</h2>
<div class="d-flex wrap gap-10 ai-stretch">
<div class="fx-1-1-180 minw-0 bg-paper b-line r-12 p-18"><div class="mono fs-13 c-azure fw-600">stage:build</div><div class="fw-700 m-6-0">Build</div><div class="c-soft fs-15">Builder implements the task in its own worktree and pushes a branch.</div></div>
<div aria-hidden="true" class="d-flex ai-center c-muted">${icon('arrowRight', 20)}</div>
<div class="fx-1-1-180 minw-0 bg-paper b-line r-12 p-18"><div class="mono fs-13 c-copilot-deep fw-600">stage:review</div><div class="fw-700 m-6-0">Review</div><div class="c-soft fs-15">An independent-provider reviewer passes or blocks one exact commit SHA.</div></div>
<div aria-hidden="true" class="d-flex ai-center c-muted">${icon('arrowRight', 20)}</div>
<div class="fx-1-1-180 minw-0 bg-paper b-line r-12 p-18"><div class="mono fs-13 c-teal fw-600">stage:ready</div><div class="fw-700 m-6-0">Ready</div><div class="c-soft fs-15">The recorded pass pins that commit; any later push invalidates it.</div></div>
<div aria-hidden="true" class="d-flex ai-center c-muted">${icon('arrowRight', 20)}</div>
<div class="fx-1-1-180 minw-0 b-2-dash-azure bg-azure-tint r-12 p-17"><div class="mono fs-13 c-azure fw-600">scripts/land · not built yet</div><div class="fw-700 m-6-0">Land</div><div class="c-soft fs-15">Will verify reviewer providers, wait for green CI on that SHA, then fast-forward main.</div></div>
</div>
<div class="d-flex wrap gap-8-16 ai-baseline bg-paper b-line-strong r-10 p-14-18"><span class="mono fw-600 c-amber-deep">↩ stage:fix</span><span class="fx-1-1-520">When a reviewer blocks, the builder pushes a targeted fix and the same reviewer audits that new commit (both reviewers on high-risk work). If the blocker still fails, the task switches to an alternate builder model; a second repeat escalates to the maintainer.</span></div>
<div class="b-line r-10 p-14-18 c-soft fs-15"><b>Three verdicts:</b> <span class="mono">pass</span> counts towards landing, <span class="mono">revise</span> goes back to the builder, and <span class="mono">ruling</span> pauses for a decision by the orchestrator or the maintainer, which may still lead to a fix. One table holds every legal stage move.</div>
<div class="b-line r-10 p-14-18 c-soft fs-15"><b>Before Slice 0 lands the scripts:</b> one named runner executes the same checklist manually. Until CI exists, only Markdown changes approved by the maintainer for an exact commit can land, and they never claim a CI pass.</div>
</div>
</section>

<section id="land" class="mw-1120 mx-auto p-56-32-16 d-flex col gap-18">
<div class="d-flex wrap gap-12-20 ai-center"><h2 class="m-0 fs-32 ls-n01">Try the landing gate</h2><span class="mono fs-12 r-pill p-3-10 b-dash-muted c-soft">Simulation of the written rules · scripts/land arrives in Slice 0</span></div>
<p class="m-0 c-soft">Pick which models wrote commits and who reviewed them to see whether the change is allowed onto main. It starts on the gap SPI Code hit 82 times: a follow-up fix pushed after the review passed.</p>
<div class="d-flex wrap gap-20 ai-stretch" data-ui="land" data-props="${e(JSON.stringify(v.land))}">
${render(initial, v.land)}
</div>
</section>

<section id="stages" class="mw-1120 mx-auto p-56-32-40 d-flex col gap-14">
<h2 class="m-0 fs-32 ls-n01">Seven SDLC stages, three human gates</h2>
<div class="d-grid cols-fit-140 gap-8">
<div class="bg-white b-line r-10 p-14"><div class="mono fs-13 c-muted">1</div><b>Define</b><div class="fs-14 c-soft">Problem &amp; target outcome</div></div>
<div class="bg-white b-line r-10 p-14"><div class="mono fs-13 c-muted">2</div><b>Design</b><div class="fs-14 c-soft">Tradeoffs &amp; spikes</div></div>
<div class="bg-amber-tint b-amber-line r-10 p-14"><div class="mono fs-13 c-amber-deep fw-600">3 · Gate</div><b>Validate</b><div class="fs-14 c-soft">Test prototype on real data</div></div>
<div class="bg-white b-line r-10 p-14"><div class="mono fs-13 c-muted">4</div><b>Plan</b><div class="fs-14 c-soft">Beads attacked by council</div></div>
<div class="bg-amber-tint b-amber-line r-10 p-14"><div class="mono fs-13 c-amber-deep fw-600">5 · Gate</div><b>Approve</b><div class="fs-14 c-soft">Sign off once per slice</div></div>
<div class="bg-teal-tint b-teal-line r-10 p-14"><div class="mono fs-13 c-teal-deep fw-600">6 · Loop</div><b>Build &amp; land</b><div class="fs-14 c-soft">Per-bead factory loop</div></div>
<div class="bg-amber-tint b-amber-line r-10 p-14"><div class="mono fs-13 c-amber-deep fw-600">7 · Gate</div><b>Accept</b><div class="fs-14 c-soft">Verify in the real app</div></div>
</div>
<p class="m-0 c-soft">The maintainer approves plans and outcomes, not every diff.</p>
</section>

<section id="plan" class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
<div class="d-flex col gap-8">
<h2 class="m-0 fs-32 ls-n01">The build plan: eleven slices, four phases</h2>
<p class="m-0 c-soft">Work is broken into eleven vertical <b>slices</b> (0 through 10). Each slice ends with a demonstration the maintainer accepts, except the last, which is the findings write-up. The phases follow plan and design. Inside a slice, beads wait on the beads they depend on and go out in waves, one wave at a time. <a href="${REPO}/blob/main/docs/development-plan.md#5-slices">Every slice, in the development plan</a>.</p>
</div>
<div class="d-grid cols-fit-230 gap-16">
<div class="${ROADMAP[1].state ? 'b-line' : 'b-dash-muted'} r-12 p-20 d-flex col gap-6"><div class="mono fs-13 c-muted">${e(ROADMAP[1].tag)}</div><div class="fw-700 fs-19 lh-1_25">${e(ROADMAP[1].name)}</div><div class="c-soft fs-15">Build the factory scripts and repo skeleton, and test sending a question into the chat. A host-lifecycle checkpoint runs before any other Slice 0 build work.</div><div class="mt-auto fs-13 fw-600 c-amber-deep pt-8">Gate: do checkpointed multi-minute sweeps survive <span class="mono">/clear</span> and conversation switches?</div></div>
<div class="${ROADMAP[2].state ? 'b-line' : 'b-dash-muted'} r-12 p-20 d-flex col gap-6"><div class="mono fs-13 c-muted">${e(ROADMAP[2].tag)}</div><div class="fw-700 fs-19 lh-1_25">${e(ROADMAP[2].name)}</div><div class="c-soft fs-15">Bring over the evidence model, SQLite store, and first live GitHub sweep inside the app.</div></div>
<div class="${ROADMAP[3].state ? 'b-line' : 'b-dash-muted'} r-12 p-20 d-flex col gap-6"><div class="mono fs-13 c-muted">${e(ROADMAP[3].tag)}</div><div class="fw-700 fs-19 lh-1_25">${e(ROADMAP[3].name)}</div><div class="c-soft fs-15">The rail and Inbox, Forks and Activity, Ask Copilot, and the GitLab upstream collector.</div><div class="mt-auto fs-13 fw-600 c-amber-deep pt-8">Gate at Slice 6: does the chosen handoff, or Copy, work on a live reading?</div></div>
<div class="${ROADMAP[4].state ? 'b-line' : 'b-dash-muted'} r-12 p-20 d-flex col gap-6"><div class="mono fs-13 c-muted">${e(ROADMAP[4].tag)}</div><div class="fw-700 fs-19 lh-1_25">${e(ROADMAP[4].name)}</div><div class="c-soft fs-15">Test session-start hooks, slash commands, and workflows, then document the final verdict.</div></div>
</div>
<div class="bl-3-red bg-paper r-8 p-14-18 c-soft fs-15"><b>Stopping early is a valid outcome.</b> We stop building and go straight to the findings write-up if the Slice 0 checkpoint shows the host kills or restarts extensions so often in normal use that sweeps rarely finish even with checkpoints; if no Send variant gets a question and its evidence into the conversation and Copy fails too, checked at Slice 0 and again at Slice 6; if the empty canvas cannot open because of the host at Slice 0; or if, after Slice 6, the morning-check, failing-service, or agent-first scenario fails because of the host.</div>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32-40 d-flex col gap-18">
<div class="d-flex wrap gap-12 ai-center"><h2 class="m-0 fs-32 ls-n01">How the factory will be scored</h2><span class="mono fs-12 r-pill p-3-10 b-dash-muted c-soft">Planned · no numbers yet</span></div>
<p class="m-0 c-soft">Every bead will leave structured telemetry. When a slice epic closes, the orchestrator will publish a rollup so seat assignments and rules evolve based on real evidence.</p>
<div class="d-grid cols-fit-190 gap-12 fs-15">
<div class="bg-ink c-mist-3 r-12 p-18"><b>Unique blockers caught</b><div class="c-mist-2">Defects a reviewer found that CI and the other reviewer missed. This decides whether a seat earns its keep.</div></div>
<div class="bg-white b-line r-12 p-18"><b>Stage cycle time</b><div class="c-soft">Elapsed time from bead claim to main-branch landing.</div></div>
<div class="bg-white b-line r-12 p-18"><b>Fix rounds</b><div class="c-soft">Review-to-fix iterations per bead, grouped by builder model.</div></div>
<div class="bg-white b-line r-12 p-18"><b>Model cost</b><div class="c-soft">Tracked per seat; missing figures stay recorded as unknown, never zero.</div></div>
<div class="bg-white b-line r-12 p-18"><b>Diff size &amp; CI</b><div class="c-soft">Lines landed, CI retries, and failure rates.</div></div>
<div class="bg-white b-line r-12 p-18"><b>Audit labels</b><div class="c-soft">Three labels per agent session: task, procedure, efficiency. Observations, not verdicts.</div></div>
<div class="bg-white b-line r-12 p-18"><b>Replayable builds</b><div class="c-soft">Each build records its starting commit, so a model change can be tried on past work.</div></div>
</div>
</section>

<section class="mw-1120 mx-auto p-16-32-56 d-flex col gap-20">
<div class="d-flex wrap gap-8-32 jc-between ai-baseline">
<h2 class="m-0 fs-32 ls-n01">Default model seats</h2>
<a href="${REPO}/blob/main/.agents/seats.json" class="mono fs-13">Rendered from .agents/seats.json</a>
</div>
<div class="ofx-auto bg-white b-line r-12">
<table class="collapse w-full minw-640 fs-15">
<thead><tr class="ta-left mono fs-13 c-muted"><th class="p-14-18 fw-500">Seat</th><th class="p-14-18 fw-500">Builder</th><th class="p-14-18 fw-500">Reviewers</th></tr></thead>
<tbody>
${v.seats.map((s) => `<tr class="bt-line"><td class="p-14-18"><b>${e(s.seat)}</b><div class="c-muted fs-14">${e(s.when)}</div></td><td class="p-14-18">${e(s.builder)}<div class="mono fs-12 c-muted">${e(s.bv)}</div></td><td class="p-14-18">${e(s.reviewers)}<div class="mono fs-12 c-muted">${e(s.rv)}</div></td></tr>`).join('')}
</tbody>
</table>
</div>
<div class="d-grid cols-fit-280 gap-16">
<div class="bt-2-ink pt-10"><b>Ordinary code: one reviewer</b><div class="c-soft fs-15">Must come from a different provider than every model that authored a commit on the bead.</div></div>
<div class="bt-2-ink pt-10"><b>High-risk code: two reviewers, two providers</b><div class="c-soft fs-15">Covers credentials, the command allowlist, SQLite storage, chat Send, the localhost server, diagnostics, and the factory scripts.</div></div>
<div class="bt-2-ink pt-10"><b>Process rules: council plus two passes</b><div class="c-soft fs-15">Changes to review or landing rules go through a council critique first, then require two exact-commit passes from other providers. Other Markdown approved by the maintainer may land unreviewed (still checked as Markdown-only for one exact commit outside high-risk paths).</div></div>
</div>
<p class="m-0 c-soft">A model's provider comes from the runtime metadata (called "vendor" in the repo's JSON), never from self-reported text. Because all agents share one local account, this guards against process slips rather than a malicious agent.</p>
<div class="bl-3-azure bg-white b-line r-8 p-14-18 c-soft"><b>Why these specific models?</b> Over SPI Code's month, MAI Code 2 handled logic well but struggled with layout fixes (146 min median on large UI updates vs. 64 min for Opus). GPT-6.2 Sol averaged fewer fix rounds than MAI on high-risk beads (1.33 vs. 2.25 across four beads each, a small sample). Gemini 4 Neon starts with no history here; Slice 0 tracks unique blockers caught per reviewer and adjusts seats if Neon adds none.<div class="mono fs-12 c-muted mt-6">Measured in SPI Code · re-evaluated starting in Slice 0</div></div>
</section>

<section class="bg-white bt-line">
<div class="mw-1120 mx-auto p-48-32 d-flex col gap-16">
<h2 class="m-0 fs-26">Non-negotiable rules</h2>
<div class="d-grid cols-fit-230 gap-12-24">
<div>Only scripts/land moves main (or the orchestrator following the written procedure until Slice 0 lands the script).</div>
<div>A broken main stops the line. Nothing else lands until main is green.</div>
<div>Nothing in this repository may ever write to GitHub or GitLab OSDU programs.</div>
<div>No AI attribution or Co-authored-by trailers in commits.</div>
</div>
</div>
</section>`;
}
