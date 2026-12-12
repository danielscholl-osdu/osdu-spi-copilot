// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO } from '../layout.mjs';
import { icon } from '../ui/icons.mjs';

export const page = {
  slug: 'study',
  title: 'What Can an Engineer Delegate?',
  description: 'A prospective study of fleet operations, pre-code UX alignment and governed AI delivery in a software factory building SPI Watch.',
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
  `SPI Watch. <a href="${source}/docs/sdlc.md">Development process (SDLC)</a>, sections 1 to 8, including <a href="${source}/docs/sdlc.md#3-beads">bead sizing from SPI Code</a>. <a href="${source}/.agents/orchestration/README.md#L230">Historical review coverage from SPI Code</a>.`,
  `SPI Watch. <a href="${source}/docs/development-plan.md#2-test-layers">Seven-layer verification model (L0 to L6)</a> and <a href="${source}/docs/development-plan.md#5-slices">slice checkpoints</a>.`,
  `Forsgren, Storey, Maddila, Zimmermann, Houck and Butler. <a href="https://www.microsoft.com/en-us/research/publication/the-space-of-developer-productivity-theres-more-to-it-than-you-think/">The SPACE of Developer Productivity</a>. <i>ACM Queue</i> 19 (1), 2021, pp. 20 to 48.`,
  `<a href="https://blog.ianp.io/papers/3x-tpds-study.html">Modeling the Toyota Product Development System in Software Engineering</a>. Working draft v2, December 2026, section 5.3.`,
  `SPI Watch. <a href="${source}/docs/findings.md#extension-model">Windows host experiments F1 to F31</a> and <a href="${source}/docs/findings.md#agent-and-conversation">message handoff F17</a>. December 2026.`,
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

const workspaceDiagram = `<div class="diagram-wrap"><svg class="diagram" viewBox="0 0 720 226" role="img" aria-label="Planned GitHub Copilot desktop layout showing native chat beside the SPI Watch canvas with its five-station fleet rail, Inbox tabs, evidence card and Ask Copilot handoff">
  <!-- Outer app chrome -->
  <rect x="6" y="6" width="708" height="214" rx="10" fill="#f7f8f8" stroke="#c4cdce" stroke-width="1.4"/>
  <rect x="6" y="6" width="708" height="28" rx="10" fill="#e8eeee"/>
  <rect x="6" y="24" width="708" height="10" fill="#e8eeee"/>
  <line x1="6" y1="34" x2="714" y2="34" stroke="#c4cdce" stroke-width="1"/>
  <text x="20" y="24" class="svg-kicker">GITHUB COPILOT DESKTOP APP (SHARED DEVELOPER PLATFORM)</text>

  <!-- Left pane: Native Copilot Chat -->
  <rect x="18" y="44" width="276" height="164" rx="8" fill="#ffffff" stroke="#c4cdce" stroke-width="1.2"/>
  <text x="30" y="64" class="svg-node">Native Copilot chat</text>
  <text x="30" y="79" class="svg-small">Copilot owns the conversation</text>
  <rect x="30" y="92" width="252" height="44" rx="6" fill="#f2f6f6" stroke="#c4cdce" stroke-width="1"/>
  <text x="40" y="109" class="svg-small">Scoped question + SnapshotKey</text>
  <text x="40" y="125" class="svg-small">Dated facts, source age and gaps</text>
  <rect x="30" y="146" width="252" height="48" rx="6" fill="#eef5f5" stroke="#005f6b" stroke-width="1"/>
  <text x="40" y="164" class="svg-bar-dark">Grounded diagnosis</text>
  <text x="40" y="180" class="svg-small">Operator decides and acts outside app</text>

  <!-- Right pane: SPI Watch Canvas -->
  <rect x="312" y="44" width="390" height="164" rx="8" fill="#ffffff" stroke="#005f6b" stroke-width="1.4"/>
  <text x="326" y="64" class="svg-node">SPI Watch canvas</text>
  <text x="688" y="64" text-anchor="end" class="svg-mono">Read 2m ago · Sources</text>

  <!-- Five-station fleet rail -->
  <rect x="326" y="74" width="68" height="36" rx="5" fill="#fdf6e7" stroke="#c88a1e" stroke-width="1.2"/>
  <text x="360" y="89" text-anchor="middle" class="svg-small">Upstream</text>
  <text x="360" y="103" text-anchor="middle" class="svg-gate">?</text>

  <rect x="400" y="74" width="68" height="36" rx="5" fill="#fdf6e7" stroke="#c88a1e" stroke-width="1.2"/>
  <text x="434" y="89" text-anchor="middle" class="svg-small">Sync</text>
  <text x="434" y="103" text-anchor="middle" class="svg-gate">2+</text>

  <rect x="474" y="74" width="68" height="36" rx="5" fill="#dafbe1" stroke="#8cd8a1" stroke-width="1.2"/>
  <text x="508" y="89" text-anchor="middle" class="svg-small">Integ</text>
  <text x="508" y="103" text-anchor="middle" class="svg-bar-dark">0</text>

  <rect x="548" y="74" width="68" height="36" rx="5" fill="#dafbe1" stroke="#8cd8a1" stroke-width="1.2"/>
  <text x="582" y="89" text-anchor="middle" class="svg-small">Main</text>
  <text x="582" y="103" text-anchor="middle" class="svg-bar-dark">0</text>

  <rect x="622" y="74" width="68" height="36" rx="5" fill="#fdf6e7" stroke="#c88a1e" stroke-width="1.2"/>
  <text x="656" y="89" text-anchor="middle" class="svg-small">Env</text>
  <text x="656" y="103" text-anchor="middle" class="svg-gate">1</text>

  <!-- Tabs line -->
  <text x="326" y="128" class="svg-kicker">INBOX</text>
  <text x="380" y="128" class="svg-small">Forks · Activity</text>
  <line x1="326" y1="134" x2="690" y2="134" stroke="#dfe5e6" stroke-width="1"/>

  <!-- Sample grouped card -->
  <rect x="326" y="142" width="364" height="54" rx="6" fill="#f7f9f9" stroke="#c4cdce" stroke-width="1"/>
  <text x="338" y="159" class="svg-bar-dark">Blocked: Shared environment hold (6 repositories)</text>
  <text x="338" y="175" class="svg-small">Grouped evidence lines and links open in place</text>
  <rect x="598" y="168" width="82" height="20" rx="4" fill="#005f6b"/>
  <text x="639" y="181" text-anchor="middle" class="svg-bar-light">Ask Copilot</text>

  <!-- Connecting arrow from Ask Copilot to chat -->
  <path d="M312 162 L296 162" fill="none" stroke="#005f6b" stroke-width="1.6" marker-end="url(#arr-teal-ws)"/>
  <defs>
    <marker id="arr-teal-ws" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M1 1.5 L8.5 5 L1 8.5" fill="none" stroke="#005f6b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>
</svg></div>`;

const factoryDiagram = `<div class="diagram-wrap"><svg class="diagram" viewBox="0 0 720 264" role="img" aria-label="Factory lifecycle showing three maintainer gates around an attended per-bead loop coordinated by an orchestrator and backed by a shared bead record">
  <defs>
    <marker id="arr-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M1 1.5 L8.5 5 L1 8.5" fill="none" stroke="#005f6b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
    <marker id="arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M1 1.5 L8.5 5 L1 8.5" fill="none" stroke="#9a6100" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>

  <!-- Attended factory enclosure -->
  <rect x="218" y="10" width="368" height="178" rx="10" fill="#f4f8f8" stroke="#9bb8bc" stroke-width="1.2" stroke-dasharray="5 4"/>
  <text x="232" y="28" class="svg-kicker">ATTENDED PER-BEAD LOOP (ORCHESTRATOR DISPATCHES WAVES)</text>

  <!-- Gate 1: Validate -->
  <rect x="8" y="48" width="88" height="86" rx="8" fill="#fdf6e7" stroke="#c88a1e" stroke-width="1.5"/>
  <text x="52" y="68" text-anchor="middle" class="svg-gate">GATE 1</text>
  <text x="52" y="88" text-anchor="middle" class="svg-node">Validate</text>
  <text x="52" y="105" text-anchor="middle" class="svg-sub">Try prototype</text>
  <text x="52" y="120" text-anchor="middle" class="svg-sub">on real data</text>

  <!-- Gate 2: Approve -->
  <rect x="112" y="48" width="88" height="86" rx="8" fill="#fdf6e7" stroke="#c88a1e" stroke-width="1.5"/>
  <text x="156" y="68" text-anchor="middle" class="svg-gate">GATE 2</text>
  <text x="156" y="88" text-anchor="middle" class="svg-node">Approve</text>
  <text x="156" y="105" text-anchor="middle" class="svg-sub">Council check</text>
  <text x="156" y="120" text-anchor="middle" class="svg-sub">Freeze slice</text>

  <!-- Builder -->
  <rect x="232" y="48" width="102" height="78" rx="8" fill="#ffffff" stroke="#005f6b" stroke-width="1.4"/>
  <text x="283" y="70" text-anchor="middle" class="svg-node">Builder</text>
  <text x="283" y="88" text-anchor="middle" class="svg-sub">Isolated worktree</text>
  <text x="283" y="103" text-anchor="middle" class="svg-sub">Acceptance proof</text>

  <!-- Reviewer -->
  <rect x="350" y="48" width="114" height="78" rx="8" fill="#ffffff" stroke="#005f6b" stroke-width="1.4"/>
  <text x="407" y="70" text-anchor="middle" class="svg-node">Reviewer</text>
  <text x="407" y="88" text-anchor="middle" class="svg-sub">Other provider</text>
  <text x="407" y="103" text-anchor="middle" class="svg-sub">Pass, revise or</text>
  <text x="407" y="117" text-anchor="middle" class="svg-sub">refer for ruling</text>

  <!-- Integrate -->
  <rect x="480" y="48" width="92" height="78" rx="8" fill="#ffffff" stroke="#005f6b" stroke-width="1.4"/>
  <text x="526" y="70" text-anchor="middle" class="svg-node">Integrate</text>
  <text x="526" y="88" text-anchor="middle" class="svg-sub">Exact-SHA CI</text>
  <text x="526" y="103" text-anchor="middle" class="svg-sub">Serial land</text>

  <!-- Gate 3: Accept -->
  <rect x="602" y="48" width="110" height="86" rx="8" fill="#fdf6e7" stroke="#c88a1e" stroke-width="1.5"/>
  <text x="657" y="68" text-anchor="middle" class="svg-gate">GATE 3</text>
  <text x="657" y="88" text-anchor="middle" class="svg-node">Accept</text>
  <text x="657" y="105" text-anchor="middle" class="svg-sub">Exercise slice</text>
  <text x="657" y="120" text-anchor="middle" class="svg-sub">in Copilot app</text>

  <!-- Forward arrows -->
  <line x1="96" y1="91" x2="110" y2="91" stroke="#9a6100" stroke-width="1.5" marker-end="url(#arr-amber)"/>
  <line x1="200" y1="91" x2="230" y2="91" stroke="#005f6b" stroke-width="1.5" marker-end="url(#arr-teal)"/>
  <line x1="334" y1="86" x2="348" y2="86" stroke="#005f6b" stroke-width="1.5" marker-end="url(#arr-teal)"/>
  <line x1="464" y1="86" x2="478" y2="86" stroke="#005f6b" stroke-width="1.5" marker-end="url(#arr-teal)"/>
  <line x1="572" y1="86" x2="600" y2="86" stroke="#005f6b" stroke-width="1.5" marker-end="url(#arr-teal)"/>

  <!-- Fix round return path -->
  <path d="M407 126 L407 151 L283 151 L283 128" fill="none" stroke="#005f6b" stroke-width="1.3" stroke-dasharray="3 3" marker-end="url(#arr-teal)"/>
  <text x="402" y="165" text-anchor="middle" class="svg-small">At most one fix round, re-read on new commit hash</text>

  <!-- Orchestrator ruling note -->
  <text x="402" y="180" text-anchor="middle" class="svg-small">Orchestrator rules within frozen scope or escalates to maintainer</text>

  <!-- Shared bead record bar -->
  <rect x="8" y="204" width="704" height="50" rx="8" fill="#19232b"/>
  <text x="24" y="224" class="svg-bar-title">SHARED BEAD RECORD</text>
  <text x="24" y="242" class="svg-bar-sub">Scope, non-goals, acceptance criteria, runtime model provenance, verdicts, rulings and landed commits survive every session</text>
</svg></div>`;

const recoveryDiagram = `<div class="diagram-wrap"><svg class="diagram" viewBox="0 0 720 166" role="img" aria-label="Measured timeline of finding F29 showing a 720-second stand-in job interrupted at 300 seconds and finishing at 800 seconds, with aggregate six-job recovery bounds noted below">
  <!-- Axis baseline -->
  <line x1="44" y1="74" x2="676" y2="74" stroke="#c4cdce" stroke-width="2"/>

  <!-- Checkpoints every 60s along top of initial run -->
  <line x1="91" y1="54" x2="91" y2="64" stroke="#005f6b" stroke-width="1.4"/>
  <line x1="139" y1="54" x2="139" y2="64" stroke="#005f6b" stroke-width="1.4"/>
  <line x1="186" y1="54" x2="186" y2="64" stroke="#005f6b" stroke-width="1.4"/>
  <line x1="234" y1="54" x2="234" y2="64" stroke="#005f6b" stroke-width="1.4"/>
  <text x="162" y="45" text-anchor="middle" class="svg-small">Checkpoints saved every 60 s</text>

  <!-- Initial run (0 to 300s -> x=44 to x=281) -->
  <rect x="44" y="64" width="237" height="20" rx="4" fill="#d9ecee" stroke="#005f6b" stroke-width="1.3"/>
  <text x="162" y="78" text-anchor="middle" class="svg-bar-dark">Initial process (0 to 300 s)</text>

  <!-- Interruption marker at 300s (x=281) -->
  <line x1="281" y1="22" x2="281" y2="92" stroke="#9a6100" stroke-width="2"/>
  <circle cx="281" cy="74" r="5" fill="#9a6100" stroke="#ffffff" stroke-width="2"/>
  <text x="281" y="16" text-anchor="middle" class="svg-gate">Interrupted at 300 s</text>

  <!-- Illustrative takeover window + resumed execution (300s to 800s) -->
  <rect x="281" y="64" width="32" height="20" fill="#fdf6e7" stroke="#c88a1e" stroke-width="1.2" stroke-dasharray="3 2"/>
  <rect x="313" y="64" width="363" height="20" rx="4" fill="#005f6b"/>
  <text x="494" y="78" text-anchor="middle" class="svg-bar-light">Resuming process completes job at 800 s (80 s overhead)</text>

  <!-- Start, interruption and end axis timestamps -->
  <circle cx="44" cy="74" r="4.5" fill="#005f6b"/>
  <circle cx="676" cy="74" r="4.5" fill="#005f6b"/>
  <text x="44" y="104" text-anchor="middle" class="svg-mono">0 s</text>
  <text x="275" y="104" text-anchor="end" class="svg-mono">300 s</text>
  <text x="676" y="104" text-anchor="middle" class="svg-mono">800 s</text>

  <!-- Illustrative takeover callout + 6-job aggregate range -->
  <path d="M297 86 L297 124 L314 124" fill="none" stroke="#9a6100" stroke-width="1.2"/>
  <text x="320" y="128" class="svg-small">Illustrative gap. Six-job range: resumed 30 to 37 s after last heartbeat.</text>
  <text x="320" y="144" class="svg-small">Lost work lower bound: up to 9.1 s at 15 s, up to 46 s at 60 s.</text>
</svg></div>`;

const content = `
<header class="masthead">
<div class="running"><span><b>SPI Watch</b> <span class="slash">/</span> Working paper</span><span>v${version} · Prospective study design</span></div>
<h1>${page.title}</h1>
<p class="subtitle">A study of human judgment in an AI software factory</p>
<p class="byline"><b>${page.article.author}</b><span>Prospective study design</span><time datetime="${page.article.date}">11 December 2026</time></p>
</header>

<section class="abstract" aria-label="Abstract">
<p><b class="label">Abstract</b> Maintaining more than twenty interdependent repositories synced with an upstream open-source ecosystem creates an operational bottleneck: each repository is understandable alone, yet assessing the whole fleet across issues, pull requests, automated sync, security, environments and CI/CD becomes a daily logistical problem. SPI Watch addresses that problem as a read-only canvas extension inside the GitHub Copilot desktop app, keeping fleet triage inside an existing shared developer platform. Building and verifying a canvas extension inside a desktop host also creates two distinct delivery challenges: aligning on a human-usable design before writing code, and organizing the software development lifecycle (SDLC) into a governed software factory that AI agents can execute reliably. This prospective study examines one central question across three tracks: whether an interactive human brief improves pre-code alignment (H1), whether cross-provider review and layered verification let a maintainer delegate implementation without absorbing routine rework (H2), and whether evidence-first triage beside Copilot improves operator decisions (H3). Present tense describes the planned product and factory design, while past tense reports completed measurements and prior work.</p>
</section>

<nav class="toc" aria-label="Sections">
<b class="label">Contents</b>
<ol>
<li><a href="#context">Two problems, one evidence standard</a></li>
<li><a href="#problem">The product problem: fleet operations</a></li>
<li><a href="#planning">Planning a human-usable canvas</a></li>
<li><a href="#factory">Aligning the SDLC to a factory</a></li>
<li><a href="#verification">Evidence and layered verification</a></li>
<li><a href="#attention">Measuring human attention</a></li>
<li><a href="#platform">Host feasibility and operator trial</a></li>
<li><a href="#roadmap">Roadmap and limits</a></li>
</ol>
</nav>

<section id="context">
<h2><span>01</span> Introduction: two problems, one evidence standard</h2>
<p>Many engineering teams using AI today still work in an assisted coding mode. An engineer prompts an agent, reads the generated diff line by line, corrects edge cases by hand and merges the change. That workflow speeds up drafting, yet human diff review still caps every change.</p>
<p>Moving toward agentic engineering touches both daily operations and software delivery, and AI appears twice in this study with different authority. In daily operations, Copilot sits beside a fleet dashboard inside an existing developer host to help an operator triage twenty-plus repositories while the operator keeps sole authority to act. In software delivery, a governed software factory carries approved plans through implementation, independent review and integration under three maintainer gates.</p>
<p>Those two applications correspond to two distinct engineering problems examined in this paper. First is the <strong>product problem</strong> (Section 02): giving an operator one accurate, high-altitude picture across more than twenty interdependent repositories. Second is the <strong>planning and delivery problem</strong> (Sections 03 and 04): aligning on a human-usable canvas interface before code exists, then organizing an AI-ready repository and SDLC pipeline that agents can execute without turning the maintainer into a full-time supervisor.</p>
<p>An early SPI Watch prototype exposed the link between those problems in a simulated sample of 13 services drawn from the fleet. Every main branch check passed, while a GitHub rate limit left the count of open dependency updates unknown. The dashboard displayed a question mark on a bright green tile.</p>
<figure>
<div class="comparison">
${tile('Early prototype', 'Green suggested it was safe to move on.', 'green')}
${tile('Revised design', 'A neutral tile withholds the all-clear.', 'neutral')}
</div>
<figcaption><b class="label">Figure 1</b> The same simulated sample before and after design review. Both tiles show a question mark for an unknown count, and only the background tone changed.${cite(1)}</figcaption>
</figure>
<p>A reassuring green tile with missing data fails the operator. Accepting software without knowing what checks ran fails the maintainer. That shared standard of earned confidence anchors the entire study.</p>
<div class="callout">
<p class="question"><b class="label">Central research question</b> What evidence lets a maintainer delegate implementation and review to AI agents without having to repeat the work?</p>
</div>
<table>
<caption><b class="label">Table 1</b> Three decisions governed by one evidence standard across this study</caption>
<thead><tr><th scope="col">Decision maker</th><th scope="col">Decision</th><th scope="col">Evidence required</th><th scope="col">Tested by</th></tr></thead>
<tbody>
<tr><th scope="row">Maintainer</th><td>Is this the right design to build?</td><td>An interactive design exercised before code and a specification that agrees with it.</td><td class="mono">H1 (§03)</td></tr>
<tr><th scope="row">Maintainer</th><td>Is the built change acceptable?</td><td>Cross-provider review, layered automated checks and an exact-commit record.</td><td class="mono">H2 (§04 to §06)</td></tr>
<tr><th scope="row">Operator</th><td>Is the fleet clear to move on?</td><td>Dated reads from every required forge, honest counts and visible gaps.</td><td class="mono">H3 (§02, §07)</td></tr>
</tbody>
</table>
</section>

<section id="problem">
<h2><span>02</span> The product problem: high-altitude fleet operations</h2>
<p>OSDU is an open-source data platform for the energy industry. Under the Azure SPI program, the Azure engineering team maintains forks of more than twenty repositories developed upstream. Azure work lives in GitHub, while upstream contributors work in GitLab. Every signal on a single repository is straightforward to read in a browser tab. When more than twenty repositories must stay synchronized and deploy together as one ecosystem, assembling a high-altitude operational picture across two code hosts (forges) becomes a daily logistical bottleneck.</p>
<table>
<caption><b class="label">Table 2</b> Operational surfaces that are readable per repository yet hard to coordinate across a 20+ repository fleet</caption>
<thead><tr><th scope="col">Operational surface</th><th scope="col">Clear on one repository</th><th scope="col">Logistical problem across 20+ repositories</th></tr></thead>
<tbody>
<tr><th scope="row">Upstream changes</th><td>One GitLab merge request list.</td><td>Knowing which upstream changes block Azure forks across all services.</td></tr>
<tr><th scope="row">Automated sync</th><td>One scheduled sync pull request.</td><td>Spotting stalled sync branches and merge conflicts scattered across twenty forks.</td></tr>
<tr><th scope="row">Integration and CI/CD</th><td>One workflow run log.</td><td>Distinguishing an isolated code break from a pipeline issue affecting half the fleet.</td></tr>
<tr><th scope="row">Main branch health</th><td>One status badge and commit check.</td><td>Knowing whether every service in the release set is green at the same time.</td></tr>
<tr><th scope="row">Shared environments</th><td>One deployment job status.</td><td>Seeing when one shared environment hold explains red runs across many repositories.</td></tr>
<tr><th scope="row">Security, issues and approvals</th><td>One alert queue and PR review list.</td><td>Prioritizing dependency updates, security alerts and blocked approvals in one order.</td></tr>
</tbody>
</table>
<p>Consider a common morning failure: a shared test environment enters maintenance overnight and causes integration runs to fail across six repositories. Inspecting one repository suggests a service regression, while inspecting all twenty tabs wastes the morning. SPI Watch collapses that repetitive operational check into one high-altitude view, stacking all six affected repositories into a single blocked decision card while separating upstream waits from Azure fork fixes.${cite(2)}</p>
<p>SPI Watch carries forward the evidence model from SPI Code (a standalone desktop tool built earlier for the same fleet) into an existing shared developer platform: the GitHub Copilot desktop app. Built as a read-only canvas extension using standard <code>gh</code> and <code>glab</code> command-line tools, it tests how far an existing developer host can be pushed before a team builds custom web infrastructure. Deterministic code collects dated facts on request and calculates every count. Copilot sits beside the canvas to investigate follow-up questions using the exact dated evidence the operator sees, and nothing in SPI Watch writes to GitHub or GitLab. Section 07 details what the desktop host already proved and what remains to be verified.</p>
<figure>
${workspaceDiagram}
<figcaption><b class="label">Figure 2</b> Planned GitHub Copilot desktop workspace. SPI Watch owns the five-station fleet rail (Upstream, Sync, Integration, Main, Env) and grouped evidence cards, while native Copilot chat handles scoped follow-up investigation.${cite(2)}</figcaption>
</figure>
<table>
<caption><b class="label">Table 3</b> Fleet-level evidence rules governing blocked-change counts in SPI Watch</caption>
<thead><tr><th scope="col">Evidence available across the fleet</th><th scope="col" class="center">Display</th><th scope="col">Permitted conclusion</th></tr></thead>
<tbody>
<tr><th scope="row">All required sources read cleanly for the current snapshot, none found</th><td class="mono center">0</td><td>No changes are blocked as of that reading.</td></tr>
<tr><th scope="row">One source unread among twenty repositories, none found</th><td class="mono center">?</td><td>The count is unknown and cannot clear the fleet.</td></tr>
<tr><th scope="row">One source unread, two blocked items confirmed</th><td class="mono center">2+</td><td>At least two items are blocked, and more may be hidden.</td></tr>
</tbody>
</table>
<p>At fleet scale, one missing source among twenty repositories must never round down to zero or green. Showing <code>0</code> when GitLab sign-in expired, or displaying a stale reading without surfacing its age, tells an operator there is nothing to investigate.</p>
</section>

<section id="planning">
<h2><span>03</span> Planning a human-usable canvas before code</h2>
<p>Building a canvas extension inside a desktop host introduces a planning challenge separate from fleet triage. Because a software factory delegates diff-level coding to agents, <strong>plan approval becomes the highest-leverage human act.</strong> If the maintainer does not inspect every pull request line by line, the maintainer must be able to evaluate the planned behavior accurately before implementation starts.</p>
<p>That requirement creates a tension between human usability and machine precision. Human usability is judged through interaction, especially for a narrow panel docked beside Copilot chat where terminal agents and CI cannot see the rendered screen. Without a way to exercise the interface upfront, the maintainer's first real look at layout, hierarchy and edge states arrives only at final acceptance. Conversely, coding agents need exhaustive written rules covering every combination of fresh, stale and missing sources, plus concrete usability targets such as rendering the last saved reading within one second, surfacing source age immediately and opening evidence cards in place.</p>
<p>The green tile in Figure 1 illustrated why written specifications alone fall short during design review. Inspection showed that the specification itself contained two conflicting rules for the tile color: a summary table called for amber, the detailed prose called for neutral, and the early prototype rendered green. Exercising the visual screen exposed all three mismatches before product code existed.${cite(1)}</p>
<p>To bridge human evaluation and machine specification, the project pairs two synchronized views of every design decision. Markdown specifications in the repository govern implementation and automated tests. Alongside them sits a <em>Living Project Brief</em>, a public site with interactive scenarios such as the <a href="${SITE}/honest-counts.html">missing-source count rules</a> where the maintainer tests how rules behave on screen. Before coding starts on any slice, throwaway prototypes are exercised on realistic data (the <strong>Validate</strong> gate), and a council of two models from different providers challenges the written slice breakdown for missing work, hidden dependencies and untestable acceptance checks prior to scope freeze (the <strong>Approve</strong> gate). Whenever the brief and specification disagree, the maintainer settles the design and corrects the specification first, treating the site as the bug until both agree.${cite(3)}</p>
<div class="hypothesis">
<p><b class="label">Hypothesis H1 (Planning and UX alignment)</b> Evaluating user-facing decisions with the Living Project Brief alongside the specification and prototype saves more review time than brief upkeep costs without increasing the share of missed written rules, or exposes unstated requirements early enough to avoid documented post-implementation rework.</p>
<p><strong>Test and falsification:</strong> At least four paired groups of user-facing design decisions (matched by rule count and interaction surface) are evaluated, alternating which group includes the brief. Before each review, every governing rule in the specification is placed on a checklist to define the denominator. Afterward, the record logs the share of written rules missed, newly added requirements, changed decisions, review minutes and amortized brief upkeep minutes. Avoided rework is credited only when linked to a documented design revision or specification edit. H1 fails if the brief increases total review plus upkeep minutes without lowering the missed-rule share, or if discoveries produce only minor edits that do not offset its maintenance cost.${cite(3)}</p>
</div>
</section>

<section id="factory">
<h2><span>04</span> Aligning the SDLC to a software factory</h2>
<p>Once a slice design is validated and its plan is approved, delivery shifts from human design alignment to repeatable agent execution. In this study, a software factory is a structured SDLC pipeline that carries an approved plan through isolated implementation, independent cross-provider review, automated verification and serialized integration. Its central rule is simple: <strong>the maintainer approves plans and outcomes, not every individual diff.</strong>${cite(4)}</p>
<p>Reliable delegation depends first on an <strong>AI-ready repository</strong> before any agent starts coding. Four repository artifacts supply the structure agents need: unambiguous Markdown specifications, explicit agent instructions and boundary rules (<code>AGENTS.md</code> and role skills), bounded task definitions with explicit non-goals, and automated verification checks. On top of that substrate, the factory aligns seven SDLC stages into one repeatable lifecycle.</p>
<table>
<caption><b class="label">Table 4</b> Seven-stage SDLC alignment separating maintainer gates from agent execution</caption>
<thead><tr><th scope="col">Stage</th><th scope="col">Owner</th><th scope="col">Evidence left behind</th></tr></thead>
<tbody>
<tr><th scope="row">1. Define</th><td>Maintainer and orchestrator</td><td>Problem statement and target slice outcome.</td></tr>
<tr><th scope="row">2. Design</th><td>Orchestrator, council, builder</td><td>Design alternatives, critiques and throwaway prototypes (never landed).</td></tr>
<tr><th scope="row">3. Validate (Gate 1)</th><td>Maintainer</td><td>Prototype exercised on realistic data, with design revisions recorded.</td></tr>
<tr><th scope="row">4. Plan</th><td>Orchestrator and council</td><td>Active slice broken into dependency-ordered beads attacked by two providers.</td></tr>
<tr><th scope="row">5. Approve (Gate 2)</th><td>Maintainer</td><td>Frozen slice scope, risk tiers and decision checkpoints signed off once.</td></tr>
<tr><th scope="row">6. Build, review, land</th><td>Attended seats, CI, land script</td><td>Worktree diff, acceptance proof, cross-provider verdict and exact-SHA landing.</td></tr>
<tr><th scope="row">7. Accept (Gate 3)</th><td>Maintainer</td><td>Finished slice exercised in the desktop app against the slice outcome.</td></tr>
</tbody>
</table>
<p>Delivery spans eleven incremental <em>slices</em>, and only the active slice is broken into tasks, called <em>beads</em>. Each bead targets 300 to 600 changed product lines, capped at 800 lines excluding tests, fixtures and smoke scripts. That range reflects measurements from the earlier SPI Code project, where small beads under 150 lines incurred disproportionate review and CI overhead while beads above 800 lines required a fix round 92 percent of the time.${cite(4)} A private bead database preserves scope, non-goals, acceptance criteria, runtime-recorded model provenance, verdicts, rulings and landing commits across sessions. An attended orchestrator dispatches parallel waves of independent builders in isolated git worktrees (unattended orchestration is explicitly excluded), rules on ambiguities within frozen scope, escalates scope or product questions as decision beads, and serializes integration onto <code>main</code> one verified commit at a time.</p>
<figure>
${factoryDiagram}
<figcaption><b class="label">Figure 3</b> Planned factory lifecycle and authority boundaries. Amber boxes mark maintainer gates, the dashed box marks attended per-bead execution coordinated by the orchestrator, and the dark bar marks persistent bead state.${cite(4)}</figcaption>
</figure>
</section>

<section id="verification">
<h2><span>05</span> Evidence, independence and layered verification</h2>
<p>Review coverage was a measurable weak point in the earlier SPI Code project, where 82 of 204 standard fixes reached the shared branch without review of the final commit.${cite(4)} That count measures a coverage gap instead of a defect rate, yet it shows how easily informal rework slips past checks when speed dominates. Similarly, an automated test checking only for the question mark in Figure 1 would have passed all three conflicting tile colors. Safe delegation requires both independent review on every final commit and deterministic checks matched to what could go wrong.</p>
<table>
<caption><b class="label">Table 5</b> Cross-provider review and enforcement tiers in the SPI Watch factory</caption>
<thead><tr><th scope="col">Change scope</th><th scope="col">Required review</th><th scope="col">Enforcement mechanism</th></tr></thead>
<tbody>
<tr><th scope="row">Ordinary product work (<code>risk:std</code>)</th><td>One reviewer from a different model provider than every builder on the bead.</td><td>Landing script checks runtime usage files and exact commit hash (SHA).</td></tr>
<tr><th scope="row">Sensitive paths (<code>risk:high</code>)</th><td>Two parallel reviewers from two different providers, both distinct from builders.</td><td>Tier derived from actual diff paths (credentials, allowlists, SQLite, session boundary, CI, factory scripts), never trusting the label alone.</td></tr>
<tr><th scope="row">Process-governing docs</th><td>Two-provider council critique plus two independent review passes on exact SHA.</td><td>Mandatory even for Markdown, preventing the factory from weakening its own controls.</td></tr>
<tr><th scope="row">Every fix round</th><td>Fresh re-read of the exact new commit hash by the required reviewer seats.</td><td>Prior pass verdicts are invalidated whenever a new commit is pushed.</td></tr>
</tbody>
</table>
<p>Model provenance comes from runtime usage files instead of agent self-reporting. Because every agent still runs under the maintainer's local account, pinned models and cross-provider checks act as working agreements against honest errors and correlated blind spots, not as a security sandbox. Separately, a strict stop-the-line rule governs integration: if <code>main</code> turns red or a landed change causes a regression, a priority blocker halts all other landings until the branch is green and a regression check is added.${cite(4)}</p>
<p>Models and host runtimes change quickly, so consistent quality depends on what an engineering team controls: unambiguous specifications, bounded task scope, deterministic verification and explicit acceptance standards. Because neither a terminal agent nor CI can see inside the Copilot desktop app's webview, testing is organized into seven layers governed by one rule: <strong>a check belongs to the lowest layer that can prove it.</strong>${cite(5)}</p>
<table>
<caption><b class="label">Table 6</b> Seven-layer verification ladder in the SPI Watch factory (L0 to L6)</caption>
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
<p>Automated checks and cross-provider reviews still do not replace human judgment. A colleague documented an evaluation in which an AI reviewer found two defects and rated both minor, while the engineer responsible for the tool judged both serious enough to block release.${cite(7)} Detecting a flaw and judging its operational consequence remain distinct responsibilities. Layers L0 to L5 clear routine verification so L6 concentrates maintainer attention on judgment calls automation cannot make. As of this edition, dispatch and landing follow a manual checklist while Slice 0 builds the automated seat launcher, Windows CI workflow and landing script.</p>
</section>

<section id="attention">
<h2><span>06</span> Measuring human attention and factory performance</h2>
<p>Throughput alone is a misleading metric for agentic development. An agent can wait an hour for a two-minute decision, or finish a task in minutes while leaving the maintainer an hour of subtle cleanup. Drawing on the SPACE framework for developer productivity, this study tracks delivery speed, defect containment and human effort together.${cite(6)}</p>
<p>For each slice, the bead record captures completed and stopped tasks, median time from claim to integration, diff size in product lines, review and fix rounds, escalations to ruling, CI failures and model token and credit costs. Missing runtime telemetry stays recorded as unknown, never zero.${cite(4)} Confirmed defects are separated into blocking defects (wrong behavior against acceptance, broken gate or red CI) and non-blocking polish routed to the slice sweep bead. Every confirmed blocking defect is counted once, recording both its earliest detecting layer and every layer that detected it so unique cross-provider reviewer catches remain measurable. Any blocking defect first noticed during maintainer acceptance counts as a miss for automated checks and AI review. Objections dismissed after investigation are counted separately because false alarms consume maintainer attention too.</p>
<table class="attention">
<caption><b class="label">Table 7</b> Maintainer attention accounting recorded per slice</caption>
<thead><tr><th scope="col">Category</th><th scope="col">What goes on the clock</th></tr></thead>
<tbody>
<tr><th scope="row">Direction</th><td>Defining outcomes, clarifying ambiguous requirements and settling design tradeoffs.</td></tr>
<tr><th scope="row">Supervision</th><td>Starting waves, monitoring progress and handling routine operational handoffs.</td></tr>
<tr><th scope="row">Correction</th><td>Diagnosing agent mistakes, rewriting broken task instructions and steering rework.</td></tr>
<tr><th scope="row">Acceptance</th><td>Exercising the finished slice in the desktop app against the intended outcome.</td></tr>
<tr><th scope="row">Waiting</th><td>Elapsed clock time blocked on a maintainer decision, reported outside active minutes.</td></tr>
</tbody>
</table>
<p>Alongside active minutes, the study tracks the <strong>unassisted completion rate</strong>: the share of assigned build beads that reach integration without unscheduled maintainer rescue. Planned gates count as routine. Rewriting task instructions mid-flight or manually guiding a fix counts as intervention, and stopped tasks remain in the denominator. Active minutes are logged once even during parallel waves, one-time Slice 0 setup is separated from recurring effort in Slices 1 to 10, and published editions report aggregate timings and counts only.</p>
<div class="hypothesis">
<p><b class="label">Hypothesis H2 (Factory and attention)</b> Across Slices 1 to 10, cross-provider review, bounded bead sizing and layered verification keep recurring Supervision plus Correction below Direction plus Acceptance while containing most confirmed blocking defects before L6 acceptance.</p>
<p><strong>Test and falsification:</strong> Evaluated on aggregate totals across Slices 1 to 10 from the bead database and maintainer attention log, with zero-defect slices reported separately so escape ratios stay well defined. H2 fails if Supervision plus Correction exceeds Direction plus Acceptance, if more than half of confirmed blocking defects escape layers L0 to L5 and AI review to L6 acceptance, or if fewer than half of assigned build beads complete without unscheduled maintainer rescue.</p>
</div>
</section>

<section id="platform">
<h2><span>07</span> Host feasibility and operator trial</h2>
<p>A well-governed factory still fails if the host app cannot sustain fleet collection or if the finished panel makes morning triage worse. This track separates host behavior already measured before implementation from operator trials scheduled once the product runs.</p>

<h3>Observed before implementation</h3>
<p>Initial Windows probes on Copilot desktop 1.6.1 established that a user-scoped extension loads, opens a canvas, writes to <code>node:sqlite</code>, invokes signed-in <code>gh</code> and <code>glab</code> CLIs, writes to the clipboard and admits a plain chat message (F1 to F20, though F17 confirmed admission only and live evidence grounding remains to be verified in Slices 0 and 6).${cite(8)} Because collecting fleet evidence across GitHub and GitLab can take minutes, a dedicated process-survival checkpoint on Copilot desktop 1.7.0 exercised stand-in jobs across chat switches and terminations (F26 to F30). Switching conversations or closing the canvas left the running job intact. Clearing or deleting a conversation killed its process immediately, and in 13 of 13 observed terminations the exit handler never ran. Four background processes also stopped with no user action in their conversation. Consequently, SPI Watch relies on per-area SQLite checkpoints and a timed lock (lease) that another live process can claim after heartbeats stop.</p>
<figure>
${recoveryDiagram}
<figcaption><b class="label">Figure 4</b> <strong>Measured (Finding F29).</strong> A 720-second stand-in job checkpointing every 60 seconds was interrupted at 300 seconds and finished at 800 seconds. Aggregate recovery timings across all six interrupted jobs are noted below the axis. Copilot desktop 1.7.0 on Windows.${cite(8)}</figcaption>
</figure>
<p>All six interrupted test jobs completed within twice their baseline length, resuming 30 to 37 seconds after the last heartbeat and losing at most one checkpoint interval (measured as a lower bound from the last saved checkpoint). On Windows (1.7.0, F30), every in-flight <code>gh</code> child process disappeared when its parent extension terminated, leaving zero orphans. Separately, more than 2,000 <code>gh api rate_limit</code> reads completed with zero failures. Those results cleared the initial host stop rule. Recovery with a real collector when only one conversation is open remains unverified and is scheduled for the Slice 2 checkpoint.${cite(8)}</p>

<h3>Planned operator trial and stop rules</h3>
<p>Once SPI Watch renders live fleet data, the same operator runs paired morning triage sessions comparing the manual browser workflow against SPI Watch across at least four comparable mornings (matched by active failure load and alternating which method runs first), including at least one morning with a genuine missing-forge or expired-authentication gap. Timing starts at the triage request and ends when the operator states a correct, source-verified first decision, the age of the evidence, any missing source and the next action.${cite(9)} Opening a cached reading and running a fresh sweep receive separate timings. For failing services handed off to chat, verification checks whether Copilot's answer actually cites and reasons from the passed evidence. A faster wrong answer, or unsupported reassurance when a source is missing, counts as a failed trial and stays in the error count.</p>
<div class="hypothesis">
<p><b class="label">Hypothesis H3 (Operator triage)</b> Evidence-first triage beside Copilot reduces median time to a correct, source-verified morning decision without increasing missed gaps or misrouted actions, including when one forge is unavailable.</p>
<p><strong>Test and publication commitment:</strong> Paired timings, error counts, failed trials and friction notes are published even if the manual workflow wins.${cite(9)}</p>
</div>
<p>Three pre-committed host stop rules halt development early and move straight to the final write-up:</p>
<ol class="structured">
<li>Normal host terminations prevent sweep-length jobs from finishing reliably even with checkpoints (checked 11 December 2026 and did not fire, F29).</li>
<li>Neither native chat handoff nor clipboard Copy delivers a usable question and evidence payload into chat at Slice 0 or in Scenario S2 at Slice 6.</li>
<li>A host-caused failure prevents opening the empty canvas from the agent at Slice 0, or causes Scenario S1 (morning check), S2 (failing service) or S4 (agent-first query) to fail after Slice 6.${cite(9)}</li>
</ol>
</section>

<section id="roadmap">
<h2><span>08</span> Study roadmap, limitations and adoption criteria</h2>
<p>This working paper evolves across four dated editions so that prospective hypotheses and stop rules recorded before coding remain visible beside eventual measurements. Any amendments to the study protocol are recorded in the repository's commit history alongside the edition that introduces them.</p>
<table>
<caption><b class="label">Table 8</b> Planned study editions from prospective design through final findings</caption>
<thead><tr><th scope="col">Edition</th><th scope="col">Milestone</th><th scope="col">Scope of evidence</th></tr></thead>
<tbody>
<tr><th scope="row" class="mono">v0.1 (current)</th><td>Before product code</td><td>Research questions, fleet model, factory governance, prospective hypotheses and Windows host probes.</td></tr>
<tr><th scope="row" class="mono">v0.2</th><td>After Slices 0 to 3</td><td>Factory bootstrap cost, initial bead metrics, early interventions and first live sweep timings.</td></tr>
<tr><th scope="row" class="mono">v0.3</th><td>After Slices 4 to 8</td><td>Sustained attention ratios, cross-provider review yield, false-alarm rates and chat handoff results.</td></tr>
<tr><th scope="row" class="mono">v1.0</th><td>Slice 10 or early stop</td><td>Paired morning triage results, full defect attribution, limits and recommendations for other teams.</td></tr>
</tbody>
</table>

<h3>Decisions this study informs</h3>
<p>Instead of declaring the methodology a universal template, the study provides visible, evidence-backed examples to inform three concrete adoption decisions for other engineering teams:</p>
<ul class="structured">
<li><strong>Keep the Living Project Brief?</strong> Weigh missed-rule share and early requirement discoveries against the measured hours spent authoring and synchronizing the public site.</li>
<li><strong>Adopt cross-provider review?</strong> Weigh unique defects caught only by independent reviewers against dismissed objections, extra fix rounds and defects that still reached acceptance.</li>
<li><strong>Expand delegation boundaries?</strong> Separate task classes that consistently finish without unscheduled rescue from handoffs that repeatedly draw the maintainer back into routine work.</li>
</ul>

<h3>Limits and threats to validity</h3>
<p>Several confounds constrain how far these results generalize. One maintainer helped author both the specifications and the Living Project Brief, so domain familiarity and learning effects across slices affect timing and review accuracy. Running both workflows on the same morning can transfer context between paired trials despite alternating order. Underlying models and Copilot desktop builds change during development, and different model providers sharing one written specification can still make correlated mistakes. Finally, because no second team is building SPI Watch by hand in parallel, this study measures internal attention allocation, defect containment and workflow tradeoffs without claiming an absolute productivity multiplier.</p>
<p>Return to the green tile from Section 01. When a source goes missing overnight, the test of the product is whether the operator sees the gap and makes the right call, the test of planning is whether that gap was specified accurately before code existed, and the test of the software factory is how much of the maintainer's judgment and attention it took to deliver software worthy of that trust.</p>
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
