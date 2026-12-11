// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO } from '../layout.mjs';
import { READING } from '../ui/canvas-data.mjs';
import { initial, render } from '../ui/canvas-study.mjs';
import { canvasBody, canvasTop } from '../ui/canvas-views.mjs';
import { e } from '../ui/html.mjs';
import { icon } from '../ui/icons.mjs';

export const page = {
  slug: 'canvas-study',
  title: 'Canvas study',
  description: 'The SPI Watch canvas, an inbox beside the GitHub Copilot conversation: try it on a calm day, a partial read and a busy day, then see what each part answers, what we chose not to build, and how a card becomes a question for Copilot.',
  demos: ['canvas-study'],
};

const eyebrow = (text, color) => `<div class="mono fs-12 ls-08 upper ${color}">${text}</div>`;

// A still of the live canvas: no ids to clash with the study above, and no controls.
const still = (html) => html.replace(/ (?:id|data-act|data-arg|tabindex|title)="[^"]*"/g, '');

const busy = READING.busy;
const conflict = busy.blocked.find((card) => card.id === 'ent');
const oneCard = { ...busy, gap: '', blocked: [conflict], todo: [], later: [] };

const PARTS = [
  ['Rail', 'Where in the pipeline is something wrong?', 'Five stations, upstream to the environment. It shows status and never filters.'],
  ['Inbox', 'What needs a decision from me?', 'Blocked, To do, Later. No dismiss, no snooze.'],
  ['Forks', 'Which fork is it?', 'Stopped forks first. Clear ones fold into one row.'],
  ['Activity', 'What happened since I last looked?', 'Newest first. A dot marks what is new.'],
  ['Sources', 'What was read, what was missed, and when?', 'The time chip is always in view. It opens Sources, where Refresh lives.'],
];

const CHOICES = [
  ['A page for each area', 'One rail and three tabs', 'Designed for a 372 px docked pane. The chat keeps the rest.'],
  ['A list of every alert', 'One card per decision', 'The same cause across forks is one decision, so it is one card.'],
  ['An “all clear” banner', 'A calm day looks calm', 'Green is earned: every needed source read and current.'],
  ['Rerun and Merge buttons', 'Read-only', 'No writes to GitHub or GitLab. The ways out are a question for Copilot and a PR link.'],
];

export function body() {
  return `<section class="mw-1120 mx-auto p-20-32-12 d-flex col gap-12">
<div class="d-flex wrap gap-12 ai-center"><span class="d-iflex ai-center gap-6 mono fs-13 ls-06 upper c-azure">${icon('panel', 14)}Product &amp; Design · Canvas Study</span></div>
</section>

<section class="mw-1120 mx-auto p-0-32-40" data-ui="canvas-study">
${render(initial)}
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-28">
<div class="d-flex col gap-10">
${eyebrow('The design idea', 'c-azure')}
<h2 class="m-0 fs-34 lh-1_15 ls-n01">An inbox beside the conversation</h2>
<p class="m-0 c-soft">Copilot is already where you reason and act. SPI Watch brings the state of the fleet into that workspace, and stays quiet when nothing needs you.</p>
</div>
<div class="ia">
<div class="ia-still cs-canvas cs-w372" inert aria-hidden="true">
<div class="cs-top">${still(canvasTop({ ...initial, scenario: 'busy' }, busy, true))}</div>
<div class="ia-body">${still(canvasBody({ ...initial, scenario: 'busy' }, busy))}</div>
</div>
<div class="ia-parts">
<p class="m-0 mono fs-12 c-muted">Sample data, busy day.</p>
<ol class="m-0 p-0" role="list">
${PARTS.map(([name, ask, rule]) => `<li><b class="ia-name">${e(name)}</b> <span class="ia-ask">${e(ask)}</span> <span class="ia-rule">${e(rule)}</span></li>`).join('\n')}
</ol>
</div>
</div>
</div>
</section>

<section class="bg-ink c-mist-3">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-28">
<div class="d-flex col gap-10">
${eyebrow('What we chose not to build', 'c-teal-bright')}
<h2 class="m-0 fs-34 lh-1_15 ls-n01">Designed for attention, not volume</h2>
</div>
<ul class="nb-list d-grid cols-fit-240 gap-16 m-0 p-0" role="list">
${CHOICES.map(([not, chose, why]) => `<li class="nb b-night-line bg-night-2 r-12 p-20"><p class="nb-not"><span class="sr-only">Instead of: </span><s>${e(not)}</s></p><p class="nb-yes">${e(chose)}</p><p class="nb-why">${e(why)}</p></li>`).join('\n')}
</ul>
<p class="m-0 fs-18 c-mist-2">The measure is how fast an engineer sees what matters and decides what to do next.</p>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-28">
<div class="d-flex col gap-10">
<div class="d-flex wrap gap-12 ai-center">${eyebrow('From a card to the chat', 'c-copilot-deep')}<span class="ho-tag">Proposed · tested at slice 0</span></div>
<h2 class="m-0 fs-34 lh-1_15 ls-n01">You decide when to ask. Your question carries the evidence.</h2>
</div>
<ol class="ho m-0 p-0" role="list" aria-label="From a blocked fork to a question for Copilot">
<li><span class="ho-step c-azure">${icon('alert', 14)}Spot it</span>
<div class="cs-canvas ho-still" inert aria-hidden="true">${still(canvasBody(initial, oneCard))}</div>
<p class="ho-say">A red edge means blocked. It needs a decision first.</p></li>
<li><span class="ho-step c-teal-deep">${icon('database', 14)}Understand it</span>
<div class="cs-canvas ho-still" inert aria-hidden="true">${still(canvasBody({ ...initial, open: { ent: true } }, oneCard))}</div>
<p class="ho-say">It opens in place: cause, evidence, PR links. No separate inspector.</p></li>
<li><span class="ho-step c-copilot-deep">${icon('sparkle', 14)}Act on it</span>
<div class="ho-chat"><div class="ho-msg"><p><span class="sr-only">Example message: </span>${e(conflict.ask)}</p><div class="ho-ev">Evidence · reading of ${e(busy.at)}</div><dl class="ho-dl">${conflict.evidence.map(([k, v]) => `<dt>${e(k)}</dt><dd>${e(v)}</dd>`).join('')}</dl></div></div>
<p class="ho-say">Ask Copilot puts it in the real chat as your message. One conversation, not two.</p></li>
</ol>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-20">
<div class="d-flex col gap-8">
${eyebrow('From design to product', 'c-amber')}
<h2 class="m-0 fs-34 lh-1_15 ls-n01">What the real app has to prove</h2>
<p class="m-0 c-soft">The study shows the intended design. These three need the real app and real data.</p>
</div>
<div class="d-grid cols-fit-260 gap-16">
<div class="b-line r-12 p-20 d-flex col gap-8"><div class="fw-700 fs-18">Does it look right in the real pane?</div><div class="c-soft fs-15">We drew it from screenshots of the app, in light mode. The real pane brings its own fonts, colors and narrowest width.</div><div class="mt-auto bg-amber-tint b-amber-line c-amber-ink r-8 p-10-12 fs-14"><b>Planned validation:</b> Slice 3, in the app</div></div>
<div class="b-line r-12 p-20 d-flex col gap-8"><div class="fw-700 fs-18">Does Ask Copilot reach the chat?</div><div class="c-soft fs-15">In a probe the host accepted one plain message. Where it appeared is unknown, and a question with its evidence is untried.</div><div class="mono fs-13 c-muted">Observed, admission only · F17</div><div class="mt-auto bg-amber-tint b-amber-line c-amber-ink r-8 p-10-12 fs-14"><b>Planned validation:</b> Slice 0, built at slice 6</div></div>
<div class="b-line r-12 p-20 d-flex col gap-8"><div class="fw-700 fs-18">Does it hold on a real day?</div><div class="c-soft fs-15">The busy sample has six cards to act on and nine open upstream merge requests. The fleet has about ninety open.</div><div class="mt-auto bg-amber-tint b-amber-line c-amber-ink r-8 p-10-12 fs-14"><b>Planned validation:</b> live scenarios on SPI data</div></div>
</div>
<p class="m-0 c-soft">The rules behind the study are in the <a href="${REPO}/blob/main/docs/visual-design.md">visual design spec</a>. What the Copilot app allows is in <a href="findings.html">Findings</a>. The study is drawn with plain modules for this site; the real canvas is built in React from the same design. When it exists, this page shows it in place of the study.</p>
</div>
</section>`;
}
