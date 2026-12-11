// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO } from '../layout.mjs';
import { e } from '../ui/html.mjs';
import { icon } from '../ui/icons.mjs';
import * as walk from '../ui/walkthrough.mjs';
import * as land from '../ui/land.mjs';

export const page = {
  slug: 'factory',
  title: 'How we build',
  description: 'Follow one change through SPI Watch, from an approved plan to independent review, integration and a human check in the Copilot app.',
  demos: ['walkthrough', 'land'],
};

const SOURCE = `${REPO}/blob/main`;
const SDLC = `${SOURCE}/docs/sdlc.md`;
const PROVIDER = { openai: 'OpenAI', anthropic: 'Anthropic', microsoft: 'Microsoft', google: 'Google' };
const TEAMS = [
  ['logic', 'Application logic', 'Proved by tests'],
  ['rendered', 'Rendered UI', 'Needs a screen capture'],
  ['high', 'High risk', 'Storage, credentials, Send or factory controls'],
  ['spike', 'Research', 'Answers a question and never lands'],
  ['council', 'Council', 'Advises on plans, designs and process changes'],
];

function teams({ seats, models }) {
  const model = ({ model: id }) => `<span>${e(models[id].label)} <small>${e(PROVIDER[models[id].vendor])}</small></span>`;
  return TEAMS.map(([id, title, scope]) => {
    const { builder, reviewers } = seats[id];
    return `<tr><th scope="row">${title}<small>${scope}</small></th>
<td data-label="Builder">${builder ? model(builder) : 'No build'}</td>
<td data-label="Review">${reviewers.map(model).join('') || 'No review'}</td></tr>`;
  }).join('');
}

// [wave, beads] in an illustrative epic. `needs` names what must happen first.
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

function heading(number, label, title) {
  return `<div class="d-flex col gap-8">
<div class="mono fs-13 upper ls-06 c-teal-deep">${number} · ${label}</div>
<h2 class="m-0 fs-34 lh-1_15 ls-n01">${title}</h2></div>`;
}

function demo(name, ui, props) {
  return `<div class="fw-${name}" data-ui="${name}" data-props="${e(JSON.stringify(props))}">${ui.render(ui.initial, props)}</div>
<p class="sr-only" aria-live="polite" aria-atomic="true" data-live="${name}"></p>`;
}

export function body({ seats: config }) {
  const { seats, models } = config;
  const task = { builder: models[seats.logic.builder.model].label, reviewer: models[seats.logic.reviewers[0].model].label };
  const choices = Object.entries(models).map(([id, { label, vendor }]) => ({ id, label, provider: PROVIDER[vendor] }));
  return `<section id="methodology" class="hero-band">
<div class="fw-section">
<div class="mono fs-13 c-copilot-deep upper ls-06">01 · Inside the software factory</div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02">How we build SPI Watch</h1>
<p class="fw-lead">One maintainer approves a plan and judges the result in GitHub Copilot. Between those decisions, agents build and independently review each small change.</p>
<nav class="fw-nav" aria-label="How we build"><a href="#loop">Follow a change ↓</a><a href="#team">Models</a><a href="#graph">Parallel work</a><a href="#harness">Quality checks</a><a href="#learn">What we measure</a></nav>

<figure class="m-0">
<ol class="fw-flow m-0 p-0" aria-label="From the Copilot app to the main branch">
<li><b>${icon('sparkle', 16)} Copilot Project</b>The orchestrator turns the <a href="planning.html">approved plan</a> into tasks and decides which can start.</li>
<li><b>${icon('terminal', 16)} Windows runner</b>A coding session carries out the named jobs on the maintainer’s machine while the maintainer is present.</li>
<li><b>${icon('code', 16)} Copilot CLI</b>A builder makes the change. A reviewer from another provider tests it in a separate copy of the code.</li>
<li><b>${icon('fork', 16)} Integration</b>The runner checks the evidence before moving the change to the shared branch, <code>main</code>. We call that landing.</li>
</ol>
<figcaption class="fw-memory">${icon('database', 18)} <span>Each task has a record called a <b>bead</b>. It keeps the scope, evidence, decisions and commit history across sessions.</span></figcaption>
</figure>
<p class="fw-bootstrap"><b>Today</b> the runner follows a written checklist. Before continuous integration (CI) is available, only specifically approved Markdown can land through the factory. <b>Planned in Slice 0</b> are automated dispatch, GitHub Actions checks and a landing script. <a href="${SOURCE}/AGENTS.md">This site has its own publishing rule.</a></p>
</div>
</section>

<section id="loop" class="bg-white bt-line bb-line">
<div class="fw-section">
${heading('02', 'Follow a change', 'When a passing test isn’t enough')}
<p class="fw-lead">GitHub reports zero blocked changes. GitLab is unread. Showing <b>0</b> would suggest everything is clear. Follow the <a href="planning.html">count rule from the plan</a> through the factory and see how a reviewer catches the mistake.</p>
<div class="mono fs-13 c-muted">Illustration · planned workflow · sample data</div>
${demo('walkthrough', walk, task)}
<details class="fw-more"><summary>Read the full walkthrough</summary>${walk.transcript(task)}</details>
</div>
</section>

<section id="team" class="fw-section">
${heading('03', 'The engineering team', 'Who builds and who reviews?')}
<p class="fw-lead">A task’s risk and the evidence it needs determine the model assignments. For ordinary work, one independent review is enough. High-risk changes need two reviewers from different providers. Neither provider can have written any of the commits.</p>
<table class="fw-team" aria-label="Default model assignments">
<thead><tr><th scope="col">Work</th><th scope="col">Builder</th><th scope="col">Review or advice</th></tr></thead>
<tbody>${teams(config)}</tbody>
</table>
<p class="m-0 c-soft">The runner checks which model actually ran using the runtime report. If another builder contributes, the orchestrator checks independence again. <a href="${SOURCE}/.agents/seats.json">See the assignments and alternates</a>.</p>
<details class="fw-more"><summary>Why these models?</summary>
<p><b>Measured in SPI Code.</b> MAI Code 2 handled logic well. On large UI changes, median fix time was <b>64 minutes with Claude Opus</b> and <b>146 minutes with MAI Code 2</b>. That’s why we start with Opus for layout.</p>
<p>In a small sample of high-risk tasks, GPT-6.2 Sol needed fewer fix rounds than MAI Code 2. Those results helped us choose builders. We still need to measure which reviewers catch real defects and let correct changes pass.</p>
</details>
</section>

<section id="graph" class="bg-white bt-line bb-line">
<div class="fw-section">
${heading('04', 'Working in parallel', 'Several tasks can run. One lands at a time.')}
<p class="fw-lead">The orchestrator sends a group of independent tasks together. Each builder owns different files. A dependent builder can start from a reviewed commit while it waits to land.</p>
<ol class="fl-waves m-0 p-0" aria-label="Illustrative sequence of work">
${WAVES.map(([wave, beads]) => `<li><span class="mono fs-12 c-muted">${wave}</span>${beads.map(([id, name, needs, cls = '']) => `<div class="fl-wb ${cls}">${id ? `<span class="mono fw-600">${id}</span>` : icon('user', 14)}<b>${name}</b>${needs ? `<small>${needs}</small>` : ''}</div>`).join('')}</li>`).join('')}
</ol>
<p class="m-0 c-soft">In this example, the canvas can use the reviewed count rule while the collector is still being built. The next group waits for the maintainer’s answer. The four-agent limit includes the runner, and waiting high-risk reviews get priority.</p>
</div>
</section>

<section id="harness" class="fw-section">
${heading('05', 'Quality checks', 'What earns another round of work?')}
<p class="fw-lead">Returning <b>0</b> for an unread source breaks an agreed rule. Renaming a helper is a preference. Only the first should send the builder back to work.</p>
<dl class="fw-verdicts">
<dt>Pass</dt><dd>The change meets the requirements. Optional polish stays out of the fix.</dd>
<dt>Revise</dt><dd>The reviewer found incorrect behavior, a broken safeguard or failed CI. The builder addresses the blockers together. Reviewers check the fix on the new commit.</dd>
<dt>Ruling</dt><dd>A decision is needed to judge the change. The orchestrator resolves it within scope. Only the maintainer can change the requirements.</dd>
</dl>
<p class="m-0 c-soft">If a blocker survives a fix, the orchestrator can change builders. A repeated failure goes to the maintainer. A broken main stops all other landings. <a href="${SDLC}#4-risk-and-review">Review rules</a>.</p>
<details class="fw-more"><summary>Where the seven planned test layers run</summary>
<p><b>A check belongs to the lowest layer that can prove it.</b> A unit test can prove the count rule. Seeing whether the warning makes sense takes the real app.</p>
<ol class="fl-tl m-0 p-0">
${LAYERS.map(([id, name, proves, runs], i) => `<li class="${['is-ci', 'is-ci', 'is-ci', 'is-ci', 'is-cli', 'is-host', 'is-hand'][i]}"><span class="mono fw-600">${id}</span><b>${name}</b><span>${proves}</span><small class="mono">${runs}</small></li>`).join('')}
</ol>
<p><a href="${SOURCE}/docs/development-plan.md#2-test-layers">Test strategy</a></p></details>
<details class="fw-more" id="land"><summary>Try the landing checks · simulation</summary>
<p><b>Measured in SPI Code</b> · 82 of 204 ordinary fixes landed without review of the final commit. Try pushing a fix after a pass, then see what it takes to land.</p>
<p>This example assumes reviewers passed and no rebase is needed. It checks provider independence, commit identity, CI and the health of main. The <a href="${SOURCE}/.agents/skills/bead-land/SKILL.md">full procedure</a> also covers risk, static checks and changes to the base branch.</p>
${demo('land', land, { models: choices })}
</details>
</section>

<section id="learn" class="bg-white bt-line">
<div class="fw-section">
${heading('06', 'Learning from each build', 'Did the review earn its cost?')}
<p class="fw-lead">A useful reviewer catches the false zero and lets a correct change pass. Counting comments alone tells us very little about either skill.</p>
<p class="m-0 c-soft"><b>Planned measurement.</b> After each slice we’ll look at defects each reviewer caught that other checks missed, fix rounds, decisions, time and model costs. When the evidence supports a change to a rule or model assignment, we put it through the same review process we use for product code.</p>
<p class="m-0"><a href="${SDLC}#7-measuring-the-process">How we measure the factory</a> · <a href="honest-counts.html">Try the count rule</a> · <a href="findings.html">What we’ve learned so far</a></p>
</div></section>

<footer class="bg-ink c-mist-3">
<div class="fw-section">
<h2 class="m-0 fs-28 lh-1_2">From human intent to working software</h2>
<p class="m-0 c-mist-2">People decide what to build and judge the result. Agents build and verify the work. Evidence connects the two.</p>
<p class="m-0 fs-24 fw-700 lh-1_3 c-teal-bright"><span class="nowrap">Human-directed.</span> <span class="nowrap">Agent-executed.</span> <span class="nowrap">Evidence-validated.</span></p>
<p class="m-0 c-mist-2">SPI Watch is our experiment in putting this approach into practice. Now we build, measure and learn.</p>
<a href="index.html" class="c-azure-light fw-600 d-iflex ai-center gap-6 as-start">Back to the product vision ${icon('arrowRight', 15)}</a>
</div>
</footer>`;
}
