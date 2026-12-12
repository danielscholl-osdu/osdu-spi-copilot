// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { icon } from './icons.mjs';
import { tag, f } from './evidence.mjs';

// Small illustrations of the surfaces, not screenshots of the host.
const lines = '<i></i><i></i><i></i>';
const views = [
  {
    name: 'Excel', file: 'Services.xlsx', key: 'excel', tier: 'Session extension',
    art: `<div class="ex-sheet">${['Service', 'Checks', 'Sync', 'storage', 'Failed', 'OK', 'partition', 'Failed', 'OK', 'file', 'Failed', 'OK', 'search', 'Passed', 'OK'].map(v => `<span>${v}</span>`).join('')}</div>`,
    title: 'A selection can travel into chat',
    fact: 'Excel puts a selected range in the composer as an attachment. You can review it before you send.',
    takeaway: `We can try the same handoff with a card’s evidence. We still have to test what the model receives. ${f('F25')}`,
    chip: 'Services · A2:B4',
  },
  {
    name: 'Word', file: 'Release notes.docx', key: 'word', tier: 'Session extension',
    art: `<div class="ex-page"><strong>Release notes</strong>${lines}<b>Service updates</b>${lines}</div>`,
    title: 'A tool can open the document',
    fact: 'Word calls the canvas API from a tool. Opening the same instance again refreshes the panel beside the conversation.',
    takeaway: `Copilot can bring a service into view when you ask about it. We tested agent actions in a sample canvas. ${f('F10')}`,
  },
  {
    name: 'PowerPoint', file: 'Service review.pptx', key: 'slides', tier: 'Session extension',
    art: `<div class="ex-slide"><strong>Service review</strong><span>Weekly update</span><div><i></i><i></i><i></i></div></div>`,
    title: 'A full editor can live in a session',
    fact: 'PowerPoint ships inside a plugin. Like Word and Excel, it joins the conversation and registers a canvas through the session SDK.',
    takeaway: 'We can use the same extension model for a custom panel with its own layout and controls.',
  },
  {
    name: 'Azure DevOps', file: 'Pull requests', key: 'ado', tier: 'App extension',
    art: `<div class="ex-pr"><strong>Pull requests</strong>${['Update dependencies','Fix integration checks','Prepare release'].map(t => `<span>${icon('fork',14)} ${t}</span>`).join('')}</div>`,
    title: 'The bundled version gets a sidebar entry',
    fact: 'The bundled Azure DevOps extension is the only entry we found in the app catalog. It can signal unread activity outside a conversation.',
    takeaway: `Our test account couldn’t load an app extension. The public Azure DevOps plugin uses the session tier instead. ${f('F2')}`,
  },
  {
    name: 'PDF preview', file: 'Report.pdf', key: 'pdf', tier: 'Native feature',
    art: `<div class="ex-page"><strong>Fleet report</strong>${lines}<div class="ex-plot"><i></i><i></i><i></i><i></i></div>${lines}</div>`,
    title: 'The app opens the PDF itself',
    fact: 'The desktop app hands the file to its built-in viewer. No extension registers this panel.',
    takeaway: 'If we want to show a report in the panel, we’ll have to render it ourselves.',
  },
  {
    name: 'SPI Watch', file: 'SPI Watch', key: 'spi', tier: 'Session extension',
    art: `<div class="ex-watch"><div>${['?', '1', '3', '0', '!'].map(n => `<b>${n}</b>`).join('')}</div><strong>Blocked · 2</strong><span>entitlements · Sync PR #58</span><span>3 forks · Integration checks</span></div>`,
    title: 'One reading for the panel and the agent',
    fact: 'Our design gives Copilot tools to read the same evidence you see. You decide when to send a question from a card.',
    takeaway: `A test extension opened a canvas and registered tools. The next question is whether the evidence reaches the chat. ${f('F1')} ${f('F17')}`,
  },
];

export const initial = { index: 0 };
export const actions = { choose: (_, i) => ({ index: Number(i) }) };

export function render({ index }) {
  const v = views[index];
  const app = v.key === 'ado';
  const native = v.key === 'pdf';
  const planned = v.key === 'spi';
  return `<div class="ex-options" role="group" aria-label="Explore an experience">
${views.map((x, i) => `<button type="button" data-act="choose" data-arg="${i}" aria-pressed="${index === i}">${x.name}</button>`).join('')}
</div>
<div class="ex-body">
<div class="ex-window ex-${v.key}" aria-hidden="true">
<div class="ex-bar">${icon('panel',15)} GitHub Copilot <span>Illustration</span></div>
<div class="ex-panes">
<div class="ex-nav"><b>${icon('plus',14)} New chat</b><i></i><i></i><i></i>${app ? '<small>Canvases</small><b class="ex-active">Azure DevOps •</b>' : ''}</div>
<div class="ex-chat"><strong>${icon('sparkle',14)} Conversation</strong><em></em>${lines}<div>${v.chip ? `<b>${v.chip}</b>` : ''}Ask Copilot… ${icon('arrowUp',14)}</div></div>
<div class="ex-canvas"><strong>${icon(native ? 'book' : 'panel',14)} ${v.file}</strong>${v.art}<small>${native ? 'Host viewer' : app ? 'App-wide' : 'In this chat'}</small></div>
</div>
</div>
<div class="ex-readout">
<div class="ev-row"><b>${v.tier}</b> ${planned ? '<span class="ev ev-note">Planned</span>' : tag('insp')}</div>
<h2 class="m-0 fs-24 lh-1_25">${v.title}</h2>
<p class="m-0 c-soft">${v.fact}</p>
<p class="m-0 pt-10 bt-line-soft fs-15"><b class="c-teal-deep">For SPI Watch</b> ${v.takeaway}</p>
</div>
</div>`;
}

export function after(act, root, arg, { index }) {
  const v = views[index];
  document.getElementById('ex-status').textContent = [v.name, v.tier, v.title, v.fact, root.querySelector('.ex-readout p:last-child').textContent].join('. ');
}
