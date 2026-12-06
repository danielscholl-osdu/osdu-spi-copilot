// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { AREA_COUNT, READING } from './canvas-data.mjs';
import { askSubject, canvasBody, canvasTop } from './canvas-views.mjs';
import { e } from './html.mjs';
import { brandMark, icon } from './icons.mjs';

// A drawing of the canvas (docs/visual-design.md), not the extension. All data is illustrative.

const SCENARIOS = ['first', 'partial', 'calm', 'busy'];

const winIcon = (d) => `<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const EXPAND = 'M9.5 2.5h4v4M13.5 2.5 9 7M6.5 13.5h-4v-4M2.5 13.5 7 9';
const COLLAPSE = 'M13 7H9V3M9 7l4.5-4.5M3 9h4v4M7 9l-4.5 4.5';

const winBtn = (act, arg, label, inner) => `<button type="button" class="cs-wb" data-act="${act}" data-arg="${arg}" title="${label}" aria-label="${label}">${inner}</button>`;
const SIDE_ICON = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="1.5" y="2.5" width="13" height="11" rx="2"/><path d="M6 2.5v11"/></svg>';
const PANE_ICON = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="1.5" y="2.5" width="13" height="11" rx="2"/><path d="M10 2.5v11"/></svg>';

const SIDE = [
  [['plus', 'New'], ['fork', 'Pull requests'], ['stop', 'Issues'], ['layers', 'Dashboards'], ['clock', 'Automations'], ['code', 'Customize']],
];

const CHAT = {
  q: 'What needs me in SPI today?',
  a: {
    busy: 'Two things are blocked: the entitlements sync has a merge conflict, and three integration checks are waiting on the held environment. Four more are waiting for you.',
    partial: 'Nothing is blocked. GitLab and Dependabot PRs were not read, so upstream work and the Dependabot count are unknown, not zero.',
    calm: 'Nothing is blocked and nothing is waiting for you. Three things can wait: release PRs, Dependabot PRs and two high alerts.',
    first: 'SPI Watch has no reading yet. Its first read is still running.',
  },
};

// What to look at, per reading. Short on purpose.
const LOOK = {
  first: ['No reading yet, so no numbers.', ['The tiles are grey and the tabs wait.', 'Sources shows each area as it is read.', 'The Inbox opens when the read is saved.']],
  partial: ['Nothing unread is shown as zero.', ['One amber line names what was missed and opens Sources.', 'Every value that was not read shows a question mark. Its tile keeps the last known color.', 'The Dependabot card stays, marked Unknown, with the count last seen.']],
  calm: ['Calm is quiet, not empty.', ['Five green tiles, and no badge, because there is nothing to count.', 'Blocked and To do are absent. Later holds what can wait.', 'The dot on Activity says something happened since you last looked.']],
  busy: ['Only decisions are on screen.', ['One card is one decision. The same cause across forks stacks into one card.', 'A red bar is blocked, amber is to do, grey can wait.', 'Tap Upstream, then Open, to see what is coming from GitLab.']],
};

const COMMITS = [
  ['The rail is a status display', 'Tap a tile for a short readout. It never filters the Inbox. Upstream’s counts open their lists.'],
  ['One card, one decision', 'A card leaves only when the program changes. There is no dismiss and no snooze.'],
  ['Nothing here can change the program', 'The ways out are a question for Copilot and a link to the pull request.'],
  ['The last read is always in view', 'Its time sits on the tab line and opens Sources, where Refresh lives.'],
];

export const initial = {
  scenario: 'calm', pane: 'docked', side: false, tab: 'inbox', station: '', up: '', timeline: false, sources: false,
  open: {}, fold: {}, asked: {}, question: '', progress: null, notice: '',
};

const flip = (map, key, fallback = false) => ({ ...map, [key]: !(map[key] ?? fallback) });

export const actions = {
  scenario: (state, id) => ({ ...initial, scenario: id, pane: state.pane, side: state.side }),
  pane: (state, pane) => ({ ...state, pane }),
  side: (state) => ({ ...state, side: !state.side }),
  tab: (state, tab) => ({ ...state, tab, sources: false, up: '', notice: '' }),
  station: (state, key) => ({ ...state, station: state.station === key ? '' : key, up: '', notice: '' }),
  up: (state, stage) => ({ ...state, up: state.up === stage ? '' : stage, sources: false, notice: '' }),
  timeline: (state) => ({ ...state, timeline: !state.timeline }),
  sources: (state) => (READING[state.scenario].first ? undefined : { ...state, sources: !state.sources, up: '', notice: '' }),
  toggle: (state, id) => ({ ...state, open: flip(state.open, id), notice: '' }),
  fold: (state, id) => ({ ...state, fold: flip(state.fold, id, id !== 'rest' && !id.endsWith('backlog')) }),
  ext: (state, what) => ({ ...state, notice: `The product would open ${what} on ${what.includes('!') ? 'GitLab' : 'GitHub'} in the browser. Links leave the canvas; nothing is written.` }),
  ask: (state, key) => {
    const subject = askSubject(READING[state.scenario], key);
    if (!subject) return undefined;
    return {
      ...state, asked: { ...state.asked, [key]: true }, question: subject.question,
      notice: 'Nothing was sent here. The product would hand your question and this card’s evidence to the chat as your message. Whether it is sent or staged for you is settled at Slice 6.',
    };
  },
  refresh: (state) => (state.progress != null
    ? { ...state, notice: 'A read is already running. The product allows one at a time.' }
    : { ...state, progress: 0, notice: 'The product would start a read. The saved reading stays on screen until the whole new one is saved.' }),
  tick: (state) => {
    if (state.progress == null) return undefined;
    if (state.progress + 1 < AREA_COUNT) return { ...state, progress: state.progress + 1 };
    return state.scenario === 'partial'
      ? { ...state, scenario: 'calm', progress: null, notice: 'This time every source was read. The warning, the question marks and the Unknown card are replaced together, by one new saved reading.' }
      : { ...state, progress: null, notice: 'A new reading was saved. In this study it holds the same sample data.' };
  },
};

export function start({ root, dispatch, getState }) {
  // A running read advances by itself, one area at a time.
  setInterval(() => { if (getState().progress != null) dispatch('tick'); }, 650);
  // Arrow keys, Home and End move between tabs, as the ARIA tab pattern expects.
  root.addEventListener('keydown', (event) => {
    const tab = event.target.closest?.('[role="tab"]');
    if (!tab) return;
    const all = [...tab.closest('[role="tablist"]').querySelectorAll('[role="tab"]')];
    const i = all.indexOf(tab);
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: all.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const target = all[(next + all.length) % all.length];
    dispatch(target.dataset.act, target.dataset.arg, true);
    root.querySelector(`#${CSS.escape(target.id)}`)?.focus({ preventScroll: true });
  });
}

export function render(state) {
  const sc = state.scenario;
  const d = READING[sc];
  const full = state.pane === 'full';
  const closed = state.pane === 'closed';
  const narrow = !full;
  const lead = `<span class="cp-dots" aria-hidden="true"><i></i><i></i><i></i></span>${winBtn('side', '', state.side ? 'Hide the sidebar' : 'Show the sidebar', SIDE_ICON)}`;
  const side = state.side ? `<div class="cs-side"><div class="cs-side-h">${lead}</div><div aria-hidden="true">
${SIDE[0].map(([ic, label]) => `<span class="cs-sl">${icon(ic, 14)}${label}</span>`).join('')}
<span class="cs-sh">Projects</span><span class="cs-sl on">${icon('fork', 14, 'cp-branch')}Azure SPI</span>
<span class="cs-sh">Sessions</span><span class="cs-sl">${icon('list', 14)}Chats</span><span class="cs-sl">${icon('list', 14)}SPI triage</span>
</div></div>` : '';
  const [lookTitle, lookPoints] = LOOK[sc];
  return `<div class="cs-study b-ink r-14 bg-paper-2">

<div class="bg-ink c-mist-3 p-14-20 d-flex col gap-12">
<div class="mono fs-13 c-amber-bright">Canvas study · simulated Copilot app · illustrative fleet data · not connected to GitHub, GitLab or Copilot</div>
<div class="d-flex wrap gap-12-28 ai-center">
<div class="d-flex wrap gap-8 ai-center" role="group" aria-label="Reading state">
<span class="fs-14 c-mist-2">Reading</span>
${SCENARIOS.map((id) => `<button type="button" class="pill pill-night" data-act="scenario" data-arg="${id}" aria-pressed="${sc === id}">${READING[id].label}</button>`).join('')}
</div>
</div>
</div>
</div>

<div class="p-20 d-flex col gap-20">

<div class="cp-window cs-app${full ? ' cs-full' : ''}" role="group" aria-label="Simulated GitHub Copilot app with the SPI Watch canvas open, using sample data">
<div class="cs-app-row">
${side}
<div class="cp-chat cs-chat">
<div class="cp-head">${state.side ? '' : lead}<span class="d-iflex ai-center gap-6 c-mist-3 fw-600" aria-hidden="true">${icon('fork', 14, 'cp-branch')}Azure SPI</span>${closed ? `<span class="cs-tabs-end">${winBtn('pane', 'docked', 'Open the canvas pane', PANE_ICON)}</span>` : ''}</div>
<div class="cp-thread cs-thread">
<div class="cp-msg-user">${e(CHAT.q)}</div>
<div class="cs-model">${icon('sparkle', 13)}<span>Copilot Fusion selected <b>GPT-6 Luna</b> since the task has low complexity.</span></div>
<div class="cp-tool">${icon('code', 12)}spi_brief → ${d.first ? 'no reading yet' : `reading of ${d.at}`}</div>
<div class="cp-answer"><p>${e(CHAT.a[sc])}</p></div>
<div class="fs-12 cs-note fw-600">${d.first ? 'Neither side shows a number before the first reading is saved.' : `Both sides answer from the same saved reading, read ${d.at}.`}</div>
${state.question ? `<div class="cp-msg-user cs-sent"><b>${e(state.question)}</b> Your question and its packed evidence would arrive here, as your message. How it appears, and whether the model uses the evidence, is unproven until Slice 6.</div>` : ''}
</div>
<div class="cp-composer" aria-hidden="true">
<span class="cs-sessions">Sessions</span>
<div class="cp-input cs-input">${icon('plus', 15)}<span class="cp-placeholder fx-1-1-auto">Delegate a task. Use / for commands or &amp; for sessions…</span>${icon('mic', 15)}<span class="cp-send">${icon('arrowUp', 13)}</span></div>
<div class="cp-modes cs-modes">${icon('github', 13)}<b>Copilot Fusion</b>Standard<b>Autopilot</b><i></i></div>
</div>
</div>

${closed ? '' : `<div class="cp-canvas cs-dock">
<div class="cp-tabs">
${full && !state.side ? `<span class="cs-tabs-lead">${lead}</span>` : ''}
<span class="cp-tab" aria-hidden="true">${icon('list', 13)}<span>Overview</span></span>
<span class="cp-tab" aria-hidden="true">${icon('book', 13)}<span>Library</span></span>
${full ? `<span class="cp-tab" aria-hidden="true">${icon('clock', 13)}<span>Automations</span></span>` : ''}
<span class="cp-tab cp-tab-on" aria-hidden="true">${brandMark(14)}<span>SPI Watch</span></span>
<span class="cp-tab-add" aria-hidden="true">${icon('plus', 13)}</span>
<span class="cs-tabs-end">${winBtn('pane', full ? 'docked' : 'full', full ? 'Dock the canvas beside the chat' : 'Make the canvas full screen', winIcon(full ? COLLAPSE : EXPAND))}${winBtn('pane', 'closed', 'Close the canvas pane', PANE_ICON)}</span>
</div>
<div class="cs-canvas cs-w${full ? 760 : 372}">
<div class="cs-top">
${canvasTop(state, d, narrow)}
</div>
<div class="cs-body" data-scroll="${e(`${sc}|${state.sources ? 'sources' : state.station === 'up' && state.up ? state.up : state.tab}`)}" tabindex="-1">
${canvasBody(state, d)}
</div>
</div>
</div>`}

</div>
</div>

<div class="cs-explain-h"><span>About this view</span><i></i><span class="c-muted">not part of the app</span></div>
<div class="cs-notice${state.notice ? ' said' : ''}" role="status"><div class="mono fs-12 upper ls-06 mb-4">What the product would do</div>${e(state.notice || 'Press any control in the pane. This box says what the real one would do. The window buttons work too: sidebar, full screen and close.')}</div>
<div class="cs-explain-grid">
<div class="bg-white b-line-strong r-10 p-18 d-flex col gap-10">
<div class="mono fs-12 c-teal upper ls-06">What to look at: ${e(d.label)}</div>
<div class="fs-19 fw-700 lh-1_3">${e(lookTitle)}</div>
<ul class="m-0 pl-20 d-flex col gap-6 c-soft fs-15">
${lookPoints.map((point) => `<li>${e(point)}</li>`).join('\n')}
</ul>
</div>

<div class="bg-white b-line-strong r-10 p-18 d-flex col gap-10">
<div class="mono fs-12 c-teal upper ls-06">What the canvas commits to</div>
<div class="d-grid cols-fit-210 gap-12-20 fs-15">
${COMMITS.map(([head, text]) => `<div><div class="fw-700">${e(head)}</div><div class="c-soft">${e(text)}</div></div>`).join('\n')}
</div>
</div>
</div>

</div>

<div class="p-12-20 bt-ink fs-14 bg-paper c-soft">Every control in the pane is simulated. Nothing is read, sent or opened.</div>
</div>`;
}
