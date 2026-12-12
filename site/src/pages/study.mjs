// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO } from '../layout.mjs';
import { icon } from '../ui/icons.mjs';

export const page = {
  slug: 'study',
  title: 'What Can One Engineer Delegate?',
  description: 'A study of human judgment in an AI software factory. How one maintainer will evaluate the agents building SPI Watch and the decisions the tool helps engineers make.',
  article: { author: 'Daniel Scholl', date: '2026-12-11' },
};

const version = '0.1';
// Pin the research record so later revisions of the product don't rewrite this edition.
const source = `${REPO}/blob/b196f63b271fd5c6d4a8343ab484ade814138e8b`;
const refs = [
  `SPI Watch. <a href="${REPO}/blob/9c9bd678bf20b4ca83263f3e6a38998a9292bb29/docs/visual-design.md#L113-L130">Original color rules</a> and <a href="${REPO}/commit/ac1d95d7105aebfc5d134c14e34636dae5302c04">design review revision</a>. The example uses simulated data.`,
  `SPI Watch. <a href="${source}/docs/product-description.md">Product description</a> and <a href="${source}/docs/architecture.md#5-identity-and-consistency">rules for evidence, freshness and counts</a>.`,
  `SPI Watch. <a href="planning.html">How we plan</a>, section 6. <a href="${source}/site/src/pages/planning.mjs#L180-L197">Original comparison design</a> for the Living Project Brief.`,
  `SPI Watch. <a href="${source}/docs/sdlc.md">Development process</a>, sections 1, 2 and 4 to 7. <a href="${source}/.agents/orchestration/README.md#L230">Historical review count from SPI Code</a>.`,
  `<a href="https://www.microsoft.com/en-us/research/publication/the-space-of-developer-productivity-theres-more-to-it-than-you-think/">The SPACE of Developer Productivity</a>. <i>ACM Queue</i> 19 (1), 2021, pp. 20–48.`,
  `SPI Watch. <a href="${source}/docs/findings.md#extension-model">Windows experiments F26 to F31</a> and <a href="${source}/docs/findings.md#agent-and-conversation">message handoff F17</a>. December 2026.`,
  `SPI Watch. <a href="${source}/docs/architecture.md#13-goal-1-scenarios-and-stop-rule">Operator scenarios, paired comparison and stop rules</a>. <a href="${source}/docs/development-plan.md#5-slices">Development checkpoints</a>.`,
  `<a href="https://blog.ianp.io/papers/3x-tpds-study.html">Modeling the Toyota Product Development System in Software Engineering</a>. Working draft v2, December 2026, section 5.3.`,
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

const opening = `
<header>
<h1>${page.title}</h1>
<p class="subtitle">A study of human judgment in an AI software factory</p>
<p class="byline"><b>${page.article.author}</b> <span>Study design</span> <time datetime="${page.article.date}">11 December 2026</time></p>
</header>
<p class="abstract"><b class="label">Abstract</b> We will study how one engineer directs AI agents through the development of SPI Watch, a read-only panel in GitHub Copilot. The maintainer will evaluate designs, approve plans and judge the results in the running application. Separate agents will implement and review changes. We will trace which defects each step catches, where the maintainer intervenes and how much human time the work requires. A separate trial will measure whether the tool helps an engineer decide what needs attention across more than twenty repositories. This paper sets out the study before product implementation begins.</p>

<h2 id="question"><span>01</span> A question mark on a green light</h2>
<p>In an early SPI Watch prototype, all 13 services in a sample passed their main branch checks. A GitHub rate limit left the number of open dependency updates unknown. The dashboard showed a question mark on a green tile.</p>
<figure>
<div class="comparison">
${tile('Early prototype', 'Green suggested it was safe to move on.', 'green')}
${tile('Revised design', 'A neutral tile withholds the all-clear.', 'neutral')}
</div>
<figcaption><b class="label">Figure 1</b> The same sample before and after design review. Both tiles show a question mark for an unknown count. Only the color changed.${cite(1)}</figcaption>
</figure>
<p>The written specification gave two answers for the color. A table called for amber and the detailed instructions called for neutral. The prototype supplied a third. A test for the question mark alone would have passed all three.</p>
<p>The review brought the table, instructions and prototype into agreement. That correction illustrates a principle we want to test twice. An engineer needs evidence before declaring a service healthy. A maintainer needs evidence before accepting the software that makes that call.</p>
<p class="question"><b class="label">Research question</b> What evidence lets one maintainer delegate implementation and review without having to repeat the work?</p>`;

const planning = `
<h2 id="problem"><span>02</span> The first decision of the morning</h2>
<p>Suppose a change stops moving through a service’s build pipeline overnight. Should the engineer investigate the Azure version, contact the upstream maintainers or wait for a shared test environment? Each answer sends someone to a different place. Each can be reasonable on the evidence in a single browser tab.</p>
<p>OSDU is an open-source data platform for the energy industry. The Azure team maintains its own versions of services developed upstream. GitHub holds the Azure work. GitLab holds the upstream work. An engineer must piece together what changed, when it changed and which source is missing before deciding who should act.</p>
<p>SPI Watch would collect those facts on request and show them beside a Copilot conversation. Code would calculate the counts. Copilot could investigate a question using the same dated evidence the engineer saw. The extension would leave both systems unchanged.${cite(2)}</p>

<h2 id="planning"><span>03</span> One decision, two ways to read it</h2>
<p>A person looking at a screen can ask whether the green tile is misleading. An agent implementing the count needs to know exactly what to do for every combination of available and missing sources. The project maintains a <em>Living Project Brief</em>, a website where a person can try the design, alongside the written specification that governs implementation.</p>
<table class="counts">
<caption><b class="label">Table 1</b> How much can an engineer conclude about blocked changes?</caption>
<thead><tr><th scope="col">Evidence available</th><th scope="col">Display</th><th scope="col">Permitted conclusion</th></tr></thead>
<tbody>
<tr><th scope="row">All sources read, none found</th><td>0</td><td>None are blocked.</td></tr>
<tr><th scope="row">One source unread, none found</th><td>?</td><td>The count is unknown.</td></tr>
<tr><th scope="row">One source unread, two found</th><td>2+</td><td>At least two are blocked.</td></tr>
</tbody></table>
<p>Consider the <a href="honest-counts.html">missing-source example</a>. An engineer might approve zero despite a written rule forbidding it. Or the design might correctly show a question mark but leave the engineer unable to discover which source failed. The first is a missed requirement. The second could expose a requirement nobody wrote.</p>
<p>When the brief and specification disagree, the maintainer resolves the question and corrects the written rule first. Maintaining two accounts of a decision takes time. The brief has to earn that time back.${cite(3)}</p>`;

const factory = `
<h2 id="authority"><span>04</span> Where authority changes hands</h2>
<p>For this study a software factory is a repeatable way to take an approved plan through implementation, review and integration. An engineer directs the work. A coordinating agent, the orchestrator, divides the work into tasks. Each has a written scope, acceptance criteria and a record that survives the agent session.</p>
<p>The plan covers eleven steps, called <em>slices</em>. Only the active slice gets a detailed breakdown. Two models from different providers challenge its assumptions before the maintainer approves the plan. The maintainer can change direction after each demonstration.${cite(4)}</p>
<figure>
<ol class="sequence" role="list">
<li><strong>Maintainer</strong><span>Try the design, settle open questions and approve what the agents should build.</span></li>
<li><strong>Builder</strong><span>Implement one behavior in a separate copy of the code. Show how each acceptance criterion was checked.</span></li>
<li><strong>Reviewer</strong><span>Use a fresh copy to look for a case the builder missed. Report a pass, a required fix or a question that needs a decision.</span></li>
<li><strong>Integration</strong><span>Verify that the required reviews and automated tests apply to the exact revision about to enter the shared branch.</span></li>
<li><strong>Maintainer</strong><span>Use the result in the desktop app and decide whether the slice achieves the intended outcome.</span></li>
</ol>
<figcaption><b class="label">Figure 2</b> The planned path for a product change. The maintainer approves the plan and accepts the outcome. Several changes can proceed between those decisions.</figcaption>
</figure>
<h2 id="review"><span>05</span> What earns a pass?</h2>
<p>In SPI Code, an earlier project, 82 of 204 ordinary fixes reached the shared branch without review of the final revision. That count measures a gap in review coverage. It tells us nothing about how many of those fixes contained defects.${cite(4)}</p>
<p>In SPI Watch, a fix requires a fresh review of the changed lines. The reviewer’s model provider must differ from the builder’s. Sensitive changes, such as access to credentials or stored evidence, require two reviewers from different providers. A broken shared build stops further integration until it is repaired.</p>
<p>Today the project uses a manual checklist. The first slice will automate assignment, continuous integration and the final checks before a change enters the shared branch.</p>`;

const method = `
<h2 id="method"><span>06</span> Where does the engineer’s time go?</h2>
<p>An agent can spend an hour waiting for a decision that takes an engineer two minutes. It can also finish in minutes and leave the engineer an hour of repair work. Drawing on the SPACE framework for developer productivity, we will measure time, effort and quality together.${cite(5)}</p>

<h3>Planning decisions</h3>
<p>We will pair groups of decisions of similar complexity. The maintainer will use the specification and prototype for both groups. We will alternate which group also gets the brief. Before each review we will list the written rules. Afterward we will record the share missed, requirements discovered, decisions changed and time spent reviewing. We will include the cost of keeping the brief current.${cite(3)}</p>

<h3>Development work</h3>
<p>For each slice we will count completed and stopped tasks, report median time from assignment to integration for completed work and record fix rounds, test failures and model costs. Missing measurements stay unknown.${cite(4)}</p>
<p>We will count each confirmed defect once and record which checks found it. A defect first noticed at a demonstration counts as a miss for the earlier checks. We will also count objections dismissed after investigation. They cost time too.</p>

<table class="attention">
<caption><b class="label">Table 2</b> Proposed record of human attention for each slice</caption>
<thead><tr><th scope="col">Record separately</th><th scope="col">What goes on the clock</th></tr></thead>
<tbody>
<tr><th scope="row">Direction</th><td>Defining the outcome, clarifying requirements and deciding tradeoffs.</td></tr>
<tr><th scope="row">Supervision</th><td>Starting work, checking progress and resolving routine handoffs.</td></tr>
<tr><th scope="row">Correction</th><td>Diagnosing mistakes and directing rework.</td></tr>
<tr><th scope="row">Acceptance</th><td>Exercising the result and checking it against the original need.</td></tr>
<tr><th scope="row">Waiting</th><td>Elapsed time blocked on a human decision, reported outside active minutes.</td></tr>
</tbody></table>
<p>We propose tracking the share of assigned build tasks that reach integration without unscheduled help from the maintainer. A planned approval is routine. Rewriting instructions mid-task or personally directing a fix counts as intervention. Stopped tasks stay in the denominator.</p>
<p>The maintainer would log active minutes once, even when agents work in parallel. We would report setup separately from recurring effort, and publish only aggregate counts and timings.</p>`;

const tests = `
<h2 id="outcome"><span>07</span> Can the engineer act on the result?</h2>
<p>A passing build can still make the morning harder. The Copilot app must let SPI Watch finish collecting evidence, even across interruptions. Then an engineer must be able to act on what it found.</p>

<h3>What we have observed</h3>
<p>Collecting evidence can take longer than a conversation stays open. Before building the collector, we ran a stand-in job in the GitHub Copilot desktop app on Windows. Switching chats left it running. Clearing a chat ended the process immediately. In 13 observed process terminations, the code intended to run on exit never ran.${cite(6)}</p>
<figure>
<div class="timeline" aria-hidden="true">
<div class="markers"><span>Start</span><span>Interruption</span><span>Finish</span></div>
<div class="track"><i></i></div>
<div class="markers"><span>0 s</span><span>300 s</span><span>800 s</span></div>
</div>
<figcaption><b class="label">Figure 3</b> <strong>Measured.</strong> One 720-second test job was interrupted at 300 seconds and finished at 800 seconds. The line shows elapsed time, including recovery. Copilot desktop 1.7.0 on Windows, finding F29.${cite(6)}</figcaption>
</figure>
<p>All six interrupted test jobs finished after another process took over from saved progress. Work resumed 30 to 37 seconds after the last sign of life from the previous process. The result justified continuing the build. Recovery with a real collector and only one conversation remains unverified.</p>

<h3>What we will test with an operator</h3>
<p>On comparable mornings, the same engineer will use the current manual workflow and SPI Watch, alternating which goes first. Timing starts when triage is requested. It ends when the engineer correctly identifies the first decision, the age of the evidence, any missing source and the next action. We will check the answer against the sources and include a morning with an incomplete reading.${cite(7)}</p>
<p>We will report both times, mistakes and missed decisions. Opening a saved reading and collecting fresh data get separate timings. For a failing service, we will also check whether Copilot actually uses the intended evidence in its answer. A message receipt alone cannot establish that.</p>
<p>A faster wrong answer fails. We will publish the paired results even if the manual workflow wins. We have also agreed when to stop. For example, if the host prevents the engineer from getting a question and its evidence into chat even by copying them, we will stop building and publish the findings.</p>`;

const discussion = `
<h2 id="implications"><span>08</span> What would justify a second trial?</h2>
<p>A colleague describes a case in which an AI reviewer found two defects and rated both minor. The engineer responsible for the tool judged both serious enough to block delivery.${cite(8)} Finding an error and judging its consequences are different jobs.</p>
<p>We will use the results to make three decisions about a second trial.</p>
<ul class="decisions">
<li><strong>Keep the brief?</strong> Does it save more time than it costs without increasing the share of missed rules? An important gap found early may also justify upkeep if we can show which decision changed.</li>
<li><strong>Extend independent review?</strong> Weigh defects that only reviewers caught against false alarms, extra rounds and errors that still reached the operator.</li>
<li><strong>Delegate more?</strong> Identify which tasks consistently finish without rescue. Redesign handoffs that keep drawing the maintainer back into routine work.</li>
</ul>

<h3>Limits of the study</h3>
<p>One maintainer helped write both versions of the plan. Familiarity, practice, changing models and differences between tasks may affect the results. Agents share an account and a specification. Different providers can still make the same mistake. Without a second team building the same product by hand, we cannot estimate a general productivity gain.</p>
<p>Return to the green tile. Did the engineer notice the gap and make the right call? And how much of the maintainer’s day did it take to get there?</p>

<h2 class="references" id="references">References and evidence</h2>
<ol class="sources" role="list">${refs.map((ref, i) => `<li id="ref-${i + 1}">${ref}</li>`).join('')}</ol>`;

const sheets = [
  ['Study design', opening],
  ['The planning experiment', planning],
  ['The software factory', factory],
  ['Study method', method],
  ['Evidence and evaluation', tests],
  ['Implications and references', discussion],
];

export function body() {
  return `<nav id="top" aria-label="Paper" class="tools">
<a href="index.html">${icon('arrowRight', 16, 'back')} SPI Watch</a>
<a href="assets/spi-watch-study-v${version}.pdf" download>${icon('arrowUp', 16, 'download')} Download PDF</a>
</nav>
<main id="main">
<article aria-label="${page.title}">
${sheets.map(([topic, content], i) => `<div class="sheet">
<div class="running"><span><b>SPI Watch</b> <span class="slash">/</span> Working paper</span><span>v${version}</span></div>
<div class="text">${content}</div>
<div class="folio"><span>${topic}</span><span>${String(i + 1).padStart(2, '0')} / ${String(sheets.length).padStart(2, '0')}</span></div>
</div>`).join('\n')}
</article>
</main>
<nav class="tools" aria-label="End of paper"><a href="index.html">${icon('arrowRight', 16, 'back')} SPI Watch</a><a href="#top">Back to top ${icon('arrowUp', 16)}</a></nav>`;
}
