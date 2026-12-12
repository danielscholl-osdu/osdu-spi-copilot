// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO } from '../layout.mjs';
import { icon } from '../ui/icons.mjs';

export const page = {
  slug: 'study',
  title: 'What Can an Engineer Delegate?',
  description: 'A working paper on human judgment, layered verification and attention accounting in an AI software factory building SPI Watch.',
  article: { author: 'Daniel Scholl', date: '2026-12-11' },
};

const version = '0.1';
const SITE = 'https://danielscholl-osdu.github.io/osdu-spi-copilot';
// Pin the research record so later revisions of the product do not rewrite this edition.
const source = `${REPO}/blob/b196f63b271fd5c6d4a8343ab484ade814138e8b`;

const refs = [
  `SPI Watch. <a href="${REPO}/blob/9c9bd678bf20b4ca83263f3e6a38998a9292bb29/docs/visual-design.md#L113-L130">Original color rules</a> and <a href="${REPO}/commit/ac1d95d7105aebfc5d134c14e34636dae5302c04">design review revision</a>. The example uses simulated data.`,
  `SPI Watch. <a href="${source}/docs/product-description.md">Product description</a> and <a href="${source}/docs/architecture.md#5-identity-and-consistency">rules for evidence, freshness and counts</a>.`,
  `SPI Watch. <a href="${SITE}/planning.html">How we plan</a>, section 6, and <a href="${source}/site/src/pages/planning.mjs#L180-L197">original comparison design</a> for the Living Project Brief.`,
  `SPI Watch. <a href="${source}/docs/sdlc.md">Development process (SDLC)</a>, sections 1 to 7, including <a href="${source}/docs/sdlc.md#3-beads">bead sizing from SPI Code</a>. <a href="${source}/.agents/orchestration/README.md#L230">Historical review coverage from SPI Code</a>.`,
  `SPI Watch. <a href="${source}/docs/development-plan.md#2-test-layers">Seven-layer verification model (L0 to L6)</a> and <a href="${source}/docs/development-plan.md#5-slices">slice checkpoints</a>.`,
  `Forsgren, Storey, Maddila, Zimmermann, Houck and Butler. <a href="https://www.microsoft.com/en-us/research/publication/the-space-of-developer-productivity-theres-more-to-it-than-you-think/">The SPACE of Developer Productivity</a>. <i>ACM Queue</i> 19 (1), 2021, pp. 20 to 48.`,
  `<a href="https://blog.ianp.io/papers/3x-tpds-study.html">Modeling the Toyota Product Development System in Software Engineering</a>. Working draft v2, December 2026, section 5.3.`,
  `SPI Watch. <a href="${source}/docs/findings.md#extension-model">Windows host experiments F26 to F31</a> and <a href="${source}/docs/findings.md#agent-and-conversation">message handoff F17</a>. December 2026.`,
  `SPI Watch. <a href="${source}/docs/architecture.md#13-goal-1-scenarios-and-stop-rule">Operator scenarios, paired morning comparison and stop rules</a>.`,
];

function cite(n) {
  return `<sup><a href="#ref-${n}" aria-label="Reference ${n}">[${n}]</a></sup>`;
}

// Redraw just the Main tile, keeping the historical comparison independent of the live demo.
function tile(label, text, tone) {
  return `<div class="example">
<span class="tile ${tone}" aria-hidden="true">
<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="12" r="2"/><path d="M6 7v10M6 7c0 4 4 5 10 5"/>
</svg><b>?</b></span>
<div><strong>${label}</strong>${text}</div></div>`;
}

const factoryDiagram = `<svg class="diagram" viewBox="0 0 720 236" role="img" aria-label="Factory lifecycle showing three human gates around an autonomous per-bead loop backed by a shared bead record">
  <defs>
    <marker id="arr-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M1 1.5 L8.5 5 L1 8.5" fill="none" stroke="#005f6b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
    <marker id="arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M1 1.5 L8.5 5 L1 8.5" fill="none" stroke="#9a6100" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>

  <!-- Autonomous factory enclosure -->
  <rect x="224" y="12" width="352" height="148" rx="10" fill="#f4f8f8" stroke="#9bb8bc" stroke-width="1.2" stroke-dasharray="5 4"/>
  <text x="238" y="30" class="svg-kicker">AUTONOMOUS PER-BEAD LOOP (PARALLEL WAVES)</text>

  <!-- Gate 1: Validate -->
  <rect x="8" y="44" width="90" height="82" rx="8" fill="#fdf6e7" stroke="#c88a1e" stroke-width="1.5"/>
  <text x="53" y="64" text-anchor="middle" class="svg-gate">GATE 1</text>
  <text x="53" y="83" text-anchor="middle" class="svg-node">Validate</text>
  <text x="53" y="100" text-anchor="middle" class="svg-sub">Try prototype</text>
  <text x="53" y="114" text-anchor="middle" class="svg-sub">on real data</text>

  <!-- Gate 2: Approve -->
  <rect x="116" y="44" width="90" height="82" rx="8" fill="#fdf6e7" stroke="#c88a1e" stroke-width="1.5"/>
  <text x="161" y="64" text-anchor="middle" class="svg-gate">GATE 2</text>
  <text x="161" y="83" text-anchor="middle" class="svg-node">Approve</text>
  <text x="161" y="100" text-anchor="middle" class="svg-sub">Council check</text>
  <text x="161" y="114" text-anchor="middle" class="svg-sub">Freeze slice</text>

  <!-- Builder -->
  <rect x="238" y="44" width="98" height="72" rx="8" fill="#ffffff" stroke="#005f6b" stroke-width="1.4"/>
  <text x="287" y="65" text-anchor="middle" class="svg-node">Builder</text>
  <text x="287" y="83" text-anchor="middle" class="svg-sub">Isolated worktree</text>
  <text x="287" y="98" text-anchor="middle" class="svg-sub">Acceptance proof</text>

  <!-- Reviewer -->
  <rect x="352" y="44" width="102" height="72" rx="8" fill="#ffffff" stroke="#005f6b" stroke-width="1.4"/>
  <text x="403" y="65" text-anchor="middle" class="svg-node">Reviewer</text>
  <text x="403" y="83" text-anchor="middle" class="svg-sub">Other provider</text>
  <text x="403" y="98" text-anchor="middle" class="svg-sub">Pass, revise, rule</text>

  <!-- Integration -->
  <rect x="470" y="44" width="92" height="72" rx="8" fill="#ffffff" stroke="#005f6b" stroke-width="1.4"/>
  <text x="516" y="65" text-anchor="middle" class="svg-node">Integrate</text>
  <text x="516" y="83" text-anchor="middle" class="svg-sub">Exact-SHA CI</text>
  <text x="516" y="98" text-anchor="middle" class="svg-sub">Serial land</text>

  <!-- Gate 3: Accept -->
  <rect x="594" y="44" width="118" height="82" rx="8" fill="#fdf6e7" stroke="#c88a1e" stroke-width="1.5"/>
  <text x="653" y="64" text-anchor="middle" class="svg-gate">GATE 3</text>
  <text x="653" y="83" text-anchor="middle" class="svg-node">Accept</text>
  <text x="653" y="100" text-anchor="middle" class="svg-sub">Exercise slice</text>
  <text x="653" y="114" text-anchor="middle" class="svg-sub">in Copilot app</text>

  <!-- Forward arrows -->
  <line x1="98" y1="85" x2="114" y2="85" stroke="#9a6100" stroke-width="1.5" marker-end="url(#arr-amber)"/>
  <line x1="206" y1="85" x2="236" y2="85" stroke="#005f6b" stroke-width="1.5" marker-end="url(#arr-teal)"/>
  <line x1="336" y1="80" x2="350" y2="80" stroke="#005f6b" stroke-width="1.5" marker-end="url(#arr-teal)"/>
  <line x1="454" y1="80" x2="468" y2="80" stroke="#005f6b" stroke-width="1.5" marker-end="url(#arr-teal)"/>
  <line x1="562" y1="80" x2="592" y2="80" stroke="#005f6b" stroke-width="1.5" marker-end="url(#arr-teal)"/>

  <!-- Fix round return path -->
  <path d="M403 116 L403 139 L287 139 L287 118" fill="none" stroke="#005f6b" stroke-width="1.3" stroke-dasharray="3 3" marker-end="url(#arr-teal)"/>
  <text x="345" y="152" text-anchor="middle" class="svg-small">At most one fix round, re-read on new head</text>

  <!-- Shared bead record bar -->
  <rect x="8" y="178" width="704" height="48" rx="8" fill="#19232b"/>
  <text x="24" y="198" class="svg-bar-title">SHARED BEAD RECORD</text>
  <text x="24" y="215" class="svg-bar-sub">Scope, explicit non-goals, acceptance criteria, runtime model provenance, verdicts and landed commits survive every session</text>
</svg>`;

const recoveryDiagram = `<svg class="diagram" viewBox="0 0 720 164" role="img" aria-label="Timeline of finding F29 showing a 720-second job interrupted at 300 seconds, resumed after 30 to 37 seconds by another process, and finished at 800 seconds">
  <!-- Axis baseline -->
  <line x1="44" y1="78" x2="676" y2="78" stroke="#c4cdce" stroke-width="2"/>

  <!-- Checkpoints every 60s along top of Process A bar -->
  <line x1="91" y1="58" x2="91" y2="68" stroke="#005f6b" stroke-width="1.4"/>
  <line x1="139" y1="58" x2="139" y2="68" stroke="#005f6b" stroke-width="1.4"/>
  <line x1="186" y1="58" x2="186" y2="68" stroke="#005f6b" stroke-width="1.4"/>
  <line x1="234" y1="58" x2="234" y2="68" stroke="#005f6b" stroke-width="1.4"/>
  <text x="162" y="49" text-anchor="middle" class="svg-small">Saved checkpoints every 60 s</text>

  <!-- Process A segment (0 to 300s -> x=44 to x=281) -->
  <rect x="44" y="68" width="237" height="20" rx="4" fill="#d9ecee" stroke="#005f6b" stroke-width="1.3"/>
  <text x="162" y="82" text-anchor="middle" class="svg-bar-dark">Process A (0 to 300 s)</text>

  <!-- Termination marker at 300s (x=281) -->
  <line x1="281" y1="26" x2="281" y2="96" stroke="#9a6100" stroke-width="2"/>
  <circle cx="281" cy="78" r="5" fill="#9a6100" stroke="#ffffff" stroke-width="2"/>
  <text x="281" y="19" text-anchor="middle" class="svg-gate">Chat cleared at 300 s (no exit handler)</text>

  <!-- Takeover gap (~34s -> x=281 to x=308) -->
  <rect x="281" y="68" width="27" height="20" fill="#fdf6e7" stroke="#c88a1e" stroke-width="1.2" stroke-dasharray="3 2"/>

  <!-- Process B segment (334s to 800s -> x=308 to x=676) -->
  <rect x="308" y="68" width="368" height="20" rx="4" fill="#005f6b"/>
  <text x="492" y="82" text-anchor="middle" class="svg-bar-light">Process B resumes from last checkpoint and finishes at 800 s</text>

  <!-- Start, interruption and end axis timestamps -->
  <circle cx="44" cy="78" r="4.5" fill="#005f6b"/>
  <circle cx="676" cy="78" r="4.5" fill="#005f6b"/>
  <text x="44" y="109" text-anchor="middle" class="svg-mono">0 s</text>
  <text x="275" y="109" text-anchor="end" class="svg-mono">300 s</text>
  <text x="676" y="109" text-anchor="middle" class="svg-mono">800 s</text>

  <!-- Lease takeover callout -->
  <path d="M295 90 L295 130 L312 130" fill="none" stroke="#9a6100" stroke-width="1.2"/>
  <text x="318" y="134" class="svg-small">Lease takeover: 30 to 37 s after last heartbeat</text>
  <text x="318" y="150" class="svg-small">Work re-run bounded by one checkpoint interval (up to 46 s at 60 s)</text>
</svg>`;

const content = `
<header class="masthead">
<div class="running"><span><b>SPI Watch</b> <span class="slash">/</span> Working paper</span><span>v${version} · Study design</span></div>
<h1>${page.title}</h1>
<p class="subtitle">A study of human judgment in an AI software factory</p>
<p class="byline"><b>${page.article.author}</b><span>Pre-implementation study design</span><time datetime="${page.article.date}">11 December 2026</time></p>
</header>

<section class="abstract" aria-label="Abstract">
<p><b class="label">Abstract</b> As AI coding agents reduce the cost of writing code, the limiting factor in software delivery shifts from implementation to specification, verification and engineering judgment. This paper sets out a pre-registered study of a governed software factory built to develop SPI Watch, a read-only triage panel inside the GitHub Copilot desktop app. In this operating model, a maintainer approves plans and accepts finished outcomes while specialized agents from separate model providers implement and review bounded tasks. The study examines three questions: whether an interactive human brief catches design gaps that written specifications miss, what evidence lets a maintainer delegate implementation and review without repeating the work, and whether the resulting tool improves multi-repository morning triage. Because this edition is written before product implementation begins, it records prior baselines, pre-implementation platform observations, explicit hypotheses and falsification criteria that later editions report against.</p>
</section>

<nav class="toc" aria-label="Sections">
<b class="label">Contents</b>
<ol>
<li><a href="#context">From assisted coding to a factory</a></li>
<li><a href="#problem">The multi-forge triage problem</a></li>
<li><a href="#planning">Planning for human judgment</a></li>
<li><a href="#factory">A governed software factory</a></li>
<li><a href="#verification">Evidence and verification</a></li>
<li><a href="#attention">Measuring human attention</a></li>
<li><a href="#platform">Platform and operator trial</a></li>
<li><a href="#roadmap">Roadmap and limits</a></li>
</ol>
</nav>

<section id="context">
<h2><span>01</span> From assisted coding to a software factory</h2>
<p>Most engineering teams using AI today operate in an assisted coding mode. An engineer prompts an agent, reads the generated diff line by line, fixes edge cases by hand and merges the change. That workflow speeds up typing, yet human review capacity still bounds every change.</p>
<p>Moving up the maturity curve toward a software factory applies agents across both new development and routine operations. In development, agents carry approved work from specification and task breakdown through implementation, independent review, automated testing and integration into the shared branch. In operations, agents work alongside engineers on repetitive workflows such as build and test failure triage. That shift introduces a harder engineering question than code generation. When a maintainer no longer reads every line an agent writes, what evidence earns confidence in the result without turning the maintainer into a full-time agent supervisor?</p>
<p>An early SPI Watch prototype exposed this tension in concrete form. In a sample of 13 services, every main branch check passed, while a GitHub rate limit left the count of open dependency updates unknown. The dashboard displayed a question mark on a bright green tile.</p>
<figure>
<div class="comparison">
${tile('Early prototype', 'Green suggested it was safe to move on.', 'green')}
${tile('Revised design', 'A neutral tile withholds the all-clear.', 'neutral')}
</div>
<figcaption><b class="label">Figure 1</b> The same sample before and after design review. Both tiles show a question mark for an unknown count, and only the background tone changed.${cite(1)}</figcaption>
</figure>
<p>Inspection showed that the written specification itself gave two conflicting answers for the color. A summary table called for amber, the detailed prose called for neutral, and the prototype rendered green. An automated test checking only for the question mark passed all three variants.</p>
<p>Design review brought the table, prose and prototype into agreement. The episode captures a single principle tested twice in this study. An engineer needs verified evidence before declaring a service healthy, and a maintainer needs verified evidence before accepting the software that makes that call.</p>
<div class="callout">
<p class="question"><b class="label">Central research question</b> What evidence lets a maintainer delegate implementation and review to AI agents without having to repeat the work?</p>
<p class="tracks">To answer that question without conflating planning, build governance and product value, this study separates the effort into three tracks: <strong>Track 1 (Planning)</strong> evaluates a human-facing interactive brief alongside agent specifications, <strong>Track 2 (Factory)</strong> measures cross-provider review, layered verification and human attention, and <strong>Track 3 (Product)</strong> tests platform survival and operator triage in GitHub Copilot.</p>
</div>
</section>

<section id="problem">
<h2><span>02</span> The engineering problem: multi-forge triage</h2>
<p>Methodology studies are easy to flatter with toy applications. SPI Watch provides a realistic, bounded engineering testbed because it combines strict data-integrity rules, two external code hosts, local persistence and an unfamiliar desktop host runtime.</p>
<p>OSDU is an open-source data platform for the energy industry. The Azure engineering team maintains forks of more than twenty services developed upstream. Azure work lives in GitHub, while upstream development lives in GitLab. When a change stalls in a build pipeline overnight, the engineer starting the morning faces a branching decision: investigate the Azure fork, coordinate with upstream maintainers or wait on a shared test environment. Each choice sends work to a different team, and each can look reasonable from a single browser tab.</p>
<p>SPI Watch turns that repetitive morning check into an integrated workflow inside an existing shared platform rather than a bespoke web portal. Built as a read-only canvas extension for the GitHub Copilot desktop app using standard command-line tools, it tests how far an existing developer host can be pushed before a team builds custom infrastructure. Deterministic code collects dated facts from both hosts on request and computes every status count, while Copilot investigates follow-up questions beside the canvas using the exact dated evidence the engineer is looking at. Nothing in the extension modifies GitHub or GitLab.${cite(2)}</p>
<table>
<caption><b class="label">Table 1</b> Evidence rules governing blocked-change counts in SPI Watch</caption>
<thead><tr><th scope="col">Evidence available</th><th scope="col" class="center">Display</th><th scope="col">Permitted conclusion</th></tr></thead>
<tbody>
<tr><th scope="row">All required sources read, none found</th><td class="mono center">0</td><td>No changes are blocked.</td></tr>
<tr><th scope="row">One source unread, none found</th><td class="mono center">?</td><td>The count is unknown and cannot clear the service.</td></tr>
<tr><th scope="row">One source unread, two found</th><td class="mono center">2+</td><td>At least two changes are blocked, and more may be hidden.</td></tr>
</tbody>
</table>
<p>These rules make subtle bugs easy to recognize and costly to miss. Showing <code>0</code> when GitLab timed out is not a cosmetic slip, because it tells an engineer there is nothing to investigate. That requirement makes SPI Watch a demanding test of whether an agent factory can preserve domain invariants from specification to running interface.</p>
</section>

<section id="planning">
<h2><span>03</span> Planning for human judgment</h2>
<p>Humans and coding agents read designs differently. A maintainer looking at an interactive screen spots a misleading green tile in seconds. An agent implementing the reducer needs exhaustive state rules covering every combination of fresh, stale and missing sources.</p>
<p>To bridge that gap, SPI Watch maintains two paired representations of the same product decisions. Markdown specifications in the repository govern implementation and tests. Alongside them sits a <em>Living Project Brief</em>, a public website with interactive scenarios where a reviewer can exercise decisions before code exists, such as the <a href="${SITE}/honest-counts.html">missing-source count rules</a>.${cite(3)}</p>
<p>Whenever the brief and the specification disagree, the maintainer resolves the design question and corrects the written specification first. Until they agree, the specification governs implementation and the site is treated as a bug. Because keeping two accounts current carries real authoring and review cost, the study treats the brief as an unproven hypothesis rather than a settled best practice.</p>
<div class="hypothesis">
<p><b class="label">Hypothesis H1 (Planning)</b> Reviewing decisions with the Living Project Brief alongside the specification and prototype reduces missed requirements or exposes unstated rules early enough to pay back its authoring and maintenance time.</p>
<p><strong>Test and falsification:</strong> Groups of design decisions of comparable complexity are paired. The maintainer reviews both groups with the specification and prototype, alternating which group also includes the brief. Before each review, the governing rules are enumerated. Afterward, the record captures missed rules, newly discovered requirements, changed decisions, review minutes and brief upkeep minutes. H1 fails if the brief increases total review and upkeep cost without reducing missed rules or producing documented design corrections.${cite(3)}</p>
</div>
</section>

<section id="factory">
<h2><span>04</span> A governed software factory</h2>
<p>In this study, a software factory is a repeatable pipeline that moves an approved plan through task breakdown, isolated implementation, independent cross-provider review, automated verification and serialized integration. Its central governance rule is simple: <strong>the maintainer approves plans and outcomes, not every individual diff.</strong>${cite(4)}</p>
<p>Reliable delegation starts with an AI-ready repository before an agent writes a line of code: clear specifications, explicit agent instructions, bounded tasks and automated checks. Four structural choices anchor the pipeline:</p>
<ul class="structured">
<li><strong>Just-in-time slice breakdown and council critique.</strong> Delivery spans eleven incremental <em>slices</em>, from platform verification and core persistence to live multi-forge triage. Only the active slice is broken into tasks, called <em>beads</em>. Before scope freezes, a council of two models from different providers attacks the breakdown for missing work, hidden dependencies and acceptance checks that cannot fail.</li>
<li><strong>Bounded task sizing grounded in prior measurements.</strong> Each bead covers one self-contained behavior targeting 300 to 600 changed product lines, capped at 800 lines excluding tests and fixtures. That boundary reflects measurements from an earlier project, SPI Code, where small beads under 150 lines incurred disproportionate review and CI overhead while beads above 800 lines required a fix round 92 percent of the time.${cite(4)}</li>
<li><strong>Persistent bead records and isolated worktrees.</strong> A private bead database stores each task's scope, explicit non-goals, acceptance criteria, runtime-recorded model provenance, review verdicts and landing commit across agent sessions. Each builder works in its own git worktree so independent tasks run in parallel waves, while integration lands onto <code>main</code> one verified commit at a time.</li>
<li><strong>Three explicit human gates.</strong> Maintainer authority concentrates at three checkpoints: <strong>Validate</strong> (exercising throwaway prototypes on realistic data), <strong>Approve</strong> (signing off on the active slice plan and risk tiers once) and <strong>Accept</strong> (judging the finished slice inside the Copilot desktop app). Questions outside an agent's authority pause dependent work as explicit decision beads.</li>
</ul>
<figure>
${factoryDiagram}
<figcaption><b class="label">Figure 2</b> Planned lifecycle and authority boundaries in the SPI Watch factory. Amber boxes mark maintainer gates, dashed enclosure marks autonomous parallel agent work, and the dark bar marks persistent factory state.${cite(4)}</figcaption>
</figure>
</section>

<section id="verification">
<h2><span>05</span> Evidence, independence and layered verification</h2>
<p>Review coverage was a measurable weak point in the earlier SPI Code project, where 82 of 204 standard fixes reached the shared branch without review of the final commit.${cite(4)} That count measures a gap in coverage rather than a defect rate, yet it shows how easily informal rework slips past checks when speed dominates.</p>
<p>SPI Watch closes that gap with four enforcement rules. First, every fix round requires a fresh review of the exact commit SHA about to enter <code>main</code>. Second, reviewer independence is enforced by model provider rather than by prompt wording: ordinary product tasks (<code>risk:std</code>) require one reviewer from a different provider than every builder who committed to the task. Third, sensitive changes (<code>risk:high</code>, covering credential handling, command allowlists, SQLite storage and leases, Copilot session boundaries, CI and factory scripts) require two parallel reviewers from two different providers, and the landing script derives that tier from the actual diff paths rather than trusting the task label. Fourth, process-governing documents that define review, landing or authority rules require both a cross-provider council and two independent review passes, preventing the factory from weakening its own controls.</p>
<p>Two caveats keep the trust model honest. Model identities come from runtime usage files rather than self-reporting, and every agent still runs under the maintainer's local account. Independence and pinned models are working agreements against honest errors and correlated blind spots, not a security sandbox. If <code>main</code> turns red or a landed change causes a regression, a priority blocker halts all other landings until the branch is green and a regression check is added.${cite(4)}</p>
<p>Independent review works best when deterministic checks carry everything they can prove. Because models and host runtimes change rapidly, durable reliability rests on what an engineering team controls: unambiguous specifications, bounded task scope, deterministic verification and explicit acceptance standards. Since neither a terminal agent nor CI can see inside the Copilot desktop app's webview, SPI Watch organizes testing into seven layers governed by one rule: <strong>a check belongs to the lowest layer that can prove it.</strong>${cite(5)}</p>
<table>
<caption><b class="label">Table 2</b> Seven-layer verification ladder in SPI Watch (L0 to L6)</caption>
<thead><tr><th scope="col">Layer</th><th scope="col">Mechanism</th><th scope="col">Cadence</th><th scope="col">What it proves</th></tr></thead>
<tbody>
<tr><th scope="row" class="mono">L0 Static</th><td>Biome, TypeScript, source and manifest scans</td><td>Every change</td><td>Allowed imports, command allowlists, no forbidden SDK or external-repo references.</td></tr>
<tr><th scope="row" class="mono">L1 Unit</th><td>Vitest on Node and happy-dom</td><td>Every change</td><td>Count rules, golden fixtures, allowlist matching, error types and UI reducers.</td></tr>
<tr><th scope="row" class="mono">L2 Integration</th><td>Built bundle, fake SDK, real SQLite, recorded CLI output</td><td>Every change</td><td>Collectors, per-area checkpoints, kill-and-resume leases and loopback auth.</td></tr>
<tr><th scope="row" class="mono">L3 Browser</th><td>Playwright on Edge and WebKit, axe-core</td><td>Every change</td><td>Responsive layout at 360 px to full width, both themes, zoom, keyboard and CSP.</td></tr>
<tr><th scope="row" class="mono">L4 Runtime</th><td>Headless Copilot CLI (<code>copilot -p</code>)</td><td>Runtime upgrades</td><td>Bundle loads in real CLI, SQLite opens and registered tools return valid receipts.</td></tr>
<tr><th scope="row" class="mono">L5 In-host</th><td>Copilot app agent diagnostics</td><td>Host-facing edits</td><td>Live theme variables, real session identity, canvas actions and message budgets.</td></tr>
<tr><th scope="row" class="mono">L6 Acceptance</th><td>Maintainer in Copilot desktop app</td><td>Slice checkpoints</td><td>Visual fidelity, chat switching, clearing chats and live operator workflows.</td></tr>
</tbody>
</table>
<p>Even strong automated checks and cross-provider reviews do not eliminate human judgment. A colleague documented an evaluation in which an AI reviewer identified two defects and rated both minor, while the engineer responsible for the tool judged both serious enough to block release.${cite(7)} Finding a flaw in code and judging its operational consequence are separate responsibilities. Layers L0 to L5 clear routine verification so that L6 concentrates human attention on judgment calls automation cannot make.</p>
<p>As of this edition, dispatch and landing follow a manual checklist while Slice 0 builds the automated seat launcher, Windows CI workflow and landing script.</p>
</section>

<section id="attention">
<h2><span>06</span> Measuring human attention and factory performance</h2>
<p>Throughput alone is a misleading metric for agentic development. An agent can sit idle for an hour waiting on a two-minute decision, or finish a task in minutes while leaving the maintainer an hour of subtle cleanup. Following the SPACE framework for developer productivity, this study tracks delivery speed, defect containment and human effort together.${cite(6)}</p>
<p>For each slice, the bead record captures completed and stopped tasks, median time from claim to integration, diff size in product lines, review and fix rounds, escalations to ruling, CI failures and model token and credit costs. Missing runtime telemetry stays recorded as unknown rather than zero.${cite(4)} Every confirmed defect is counted once and attributed to the earliest check that detected it. Any defect first noticed during maintainer acceptance counts as a miss for automated checks and AI review. Objections dismissed after investigation are counted separately because false alarms consume human attention too.</p>
<table class="attention">
<caption><b class="label">Table 3</b> Human attention accounting recorded per slice</caption>
<thead><tr><th scope="col">Category</th><th scope="col">What goes on the clock</th></tr></thead>
<tbody>
<tr><th scope="row">Direction</th><td>Defining outcomes, clarifying ambiguous requirements and settling design tradeoffs.</td></tr>
<tr><th scope="row">Supervision</th><td>Starting waves, monitoring progress and handling routine operational handoffs.</td></tr>
<tr><th scope="row">Correction</th><td>Diagnosing agent mistakes, rewriting broken briefs and steering rework.</td></tr>
<tr><th scope="row">Acceptance</th><td>Exercising the finished slice in the desktop app against the intended outcome.</td></tr>
<tr><th scope="row">Waiting</th><td>Elapsed clock time blocked on a human decision, reported outside active minutes.</td></tr>
</tbody>
</table>
<p>Alongside active minutes, the study tracks the <strong>unassisted completion rate</strong>: the share of assigned build beads that reach integration without unscheduled maintainer rescue. Planned gates count as routine. Rewriting task instructions mid-flight or manually guiding a fix counts as intervention, and stopped tasks remain in the denominator. Active minutes are logged once even when agents run in parallel, one-time factory setup is separated from recurring slice effort, and published editions report aggregate timings and counts only.</p>
<div class="hypothesis">
<p><b class="label">Hypothesis H2 (Factory and attention)</b> Cross-provider review, bounded bead sizing and layered verification catch blocking defects before human acceptance while keeping Supervision plus Correction below Direction plus Acceptance once Slice 0 setup completes.</p>
<p><strong>Test and falsification:</strong> Tracked across Slices 1 to 10 from the bead database and maintainer attention log. H2 fails if Supervision and Correction dominate maintainer time, if most defects escape until L6 acceptance, or if the unassisted completion rate stays low enough that direct implementation would be faster and safer.</p>
</div>
</section>

<section id="platform">
<h2><span>07</span> Platform feasibility and operator evaluation</h2>
<p>A well-governed factory still fails if the host platform cannot sustain the workload or if the finished extension makes morning triage worse. Track 3 separates host behavior already measured before implementation from operator trials scheduled once the product runs.</p>

<h3>Observed before implementation</h3>
<p>Collecting multi-repository evidence across GitHub and GitLab can take minutes, longer than an engineer stays inside one chat. Before building the collector, pre-implementation probes exercised a stand-in job inside the GitHub Copilot desktop app on Windows (builds 1.6.1 and 1.7.0).${cite(8)} Switching away from a conversation or closing its canvas left the extension process running. Clearing or deleting a conversation killed its process immediately, and in 13 of 13 observed terminations the exit handler never ran. Four background processes also stopped unexpectedly with no user action in their conversation. Consequently, correctness in SPI Watch rests on durable SQLite checkpoints and lease handoff rather than assuming any process survives.</p>
<figure>
${recoveryDiagram}
<figcaption><b class="label">Figure 3</b> <strong>Measured (Finding F29).</strong> A 720-second stand-in job checkpointing every 60 seconds was interrupted at 300 seconds and finished at 800 seconds after another live process claimed the lease. Copilot desktop 1.7.0 on Windows.${cite(8)}</figcaption>
</figure>
<p>Across six interrupted test jobs, every job completed within twice its baseline length, resuming 30 to 37 seconds after the last heartbeat and losing at most one checkpoint interval. On Windows, child <code>gh</code> reads exited cleanly with their parent extension process, leaving zero orphans across more than 2,000 reads. Those results justified proceeding past the initial platform gate. Recovery with a real collector when only a single conversation is open remains unverified and is scheduled for the Slice 2 checkpoint.${cite(8)}</p>

<h3>Planned operator trial and stop rules</h3>
<p>Once SPI Watch renders live multi-forge data, the same engineer runs paired morning triage sessions comparing the manual browser workflow against SPI Watch on comparable mornings, alternating which method goes first and including at least one morning with an incomplete reading. Timing starts when triage begins and ends when the engineer states the first decision, the age of the evidence, any missing source and the next action, verified directly against GitHub and GitLab.${cite(9)}</p>
<p>Opening a cached reading and running a fresh collection receive separate timings. For failing services handed off to chat, verification checks whether Copilot's answer actually cites and reasons from the passed evidence rather than relying on message admission alone. A faster wrong answer counts as a failure.</p>
<div class="hypothesis">
<p><b class="label">Hypothesis H3 (Operator triage)</b> Evidence-first triage beside Copilot reduces time to a verified morning decision without increasing missed gaps or misrouted actions, including when one code host is unavailable.</p>
<p><strong>Test, publication commitment and stop rules:</strong> Paired timings, error counts and missed decisions are published even if the manual workflow wins. Pre-committed stop rules halt development early if the host prevents passing a question and its evidence into chat even via clipboard fallback, or if repeated sweeps cannot finish reliably inside the app.${cite(9)}</p>
</div>
</section>

<section id="roadmap">
<h2><span>08</span> Study roadmap, limitations and adoption criteria</h2>
<p>This working paper is designed to evolve across four dated editions so that expectations recorded before coding remain visible beside the eventual measurements.</p>
<table>
<caption><b class="label">Table 4</b> Planned study editions from pre-registration through final findings</caption>
<thead><tr><th scope="col">Edition</th><th scope="col">Milestone</th><th scope="col">Scope of evidence</th></tr></thead>
<tbody>
<tr><th scope="row" class="mono">v0.1 (current)</th><td>Before product code</td><td>Research questions, factory governance, pre-registered hypotheses and Windows host probes.</td></tr>
<tr><th scope="row" class="mono">v0.2</th><td>After Slices 0 to 3</td><td>Factory bootstrap cost, initial bead metrics, early interventions and first live sweep timings.</td></tr>
<tr><th scope="row" class="mono">v0.3</th><td>After Slices 4 to 8</td><td>Sustained attention ratios, cross-provider review yield, false-alarm rates and chat handoff results.</td></tr>
<tr><th scope="row" class="mono">v1.0</th><td>Slice 10 or early stop</td><td>Paired morning triage results, full defect attribution, limits and recommendations for other teams.</td></tr>
</tbody>
</table>

<h3>Decisions this study informs</h3>
<p>Rather than declaring the methodology a universal model, the study provides visible, evidence-backed examples to inform three concrete adoption decisions for other engineering teams:</p>
<ul class="structured">
<li><strong>Keep the Living Project Brief?</strong> Weigh missed rules and early requirement discoveries against the measured hours spent authoring and synchronizing the public site.</li>
<li><strong>Adopt cross-provider review?</strong> Weigh defects caught only by independent reviewers against dismissed objections, extra fix rounds and defects that still reached acceptance.</li>
<li><strong>Expand delegation boundaries?</strong> Separate task classes that consistently finish without unscheduled rescue from handoffs that repeatedly draw the maintainer back into routine work.</li>
</ul>

<h3>Limits and threats to validity</h3>
<p>Several confounds constrain how far these results generalize. One maintainer helped author both the specifications and the Living Project Brief, so domain familiarity and learning effects across slices affect timing and review accuracy. Underlying models and Copilot desktop builds change during development. Different model providers sharing the same written specification can still make correlated mistakes. Finally, because no second team is building SPI Watch by hand in parallel, this study measures internal attention allocation, defect containment and workflow tradeoffs rather than claiming an absolute productivity multiplier.</p>
<p>Return to the green tile from Section 01. When a source goes missing overnight, the test of SPI Watch is whether the engineer sees the gap and makes the right call. The test of the software factory is how much of the maintainer's judgment and attention it takes to build software worthy of that trust.</p>
</section>

<section class="references-section" id="references">
<h2 class="references">References and evidence</h2>
<ol class="sources" role="list">${refs.map((ref, i) => `<li id="ref-${i + 1}">${ref}</li>`).join('')}</ol>
</section>`;

export function body() {
  return `<nav id="top" aria-label="Paper" class="tools">
<a href="index.html">${icon('arrowRight', 16, 'back')} SPI Watch</a>
<a href="assets/spi-watch-study-v${version}.pdf" download>${icon('arrowUp', 16, 'download')} Download PDF</a>
</nav>
<main id="main">
<article aria-label="${page.title}" class="paper">
${content}
</article>
</main>`;
}
