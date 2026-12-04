// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { e } from './html.mjs';
import { brandMark, icon } from './icons.mjs';

// A drawing of the Today view (docs/visual-design.md), not the extension. All data is illustrative.

// Each scenario is a different saved reading, so each has its own revision and sweep time.
const READING = {
  partial: { rev: 42, at: '09:24' },
  complete: { rev: 43, at: '09:41' },
  calm: { rev: 44, at: '09:58' },
};

const SCENARIOS = [
  ['partial', 'Partial read'],
  ['complete', 'Complete read'],
  ['calm', 'Calm'],
  ['first', 'First sweep'],
];

const PLACES = ['Today', 'Service', 'Environment', 'Upstream', 'Evidence'];

// `evidence` is what Ask about this would pack. `upstream` is the one row GitLab adds when it was read.
const GROUPS = [
  {
    name: 'Blocked',
    status: 'stopped',
    rows: [
      {
        name: 'entitlements', what: 'Sync halted', status: 'Stopped',
        cause: 'The upstream sync stopped on a merge conflict in the integration branch.',
        known: (at) => `The sync PR reports a merge conflict, and its check failed at 08:51. Read from GitHub at ${at}.`,
        question: 'Why did the entitlements sync halt, and does the fix belong upstream or in our fork?',
        evidence: [['Sync PR', 'open, merge conflict reported'], ['Sync check', 'failed at 08:51'], ['Conflicting files', '2, on the integration branch'], ['Last good sync', 'yesterday 16:02'], ['Integration run', 'not started, waits on the sync'], ['Main', 'checks passing']],
        upstream: 'open, 3 commits ahead of the fork',
      },
      {
        name: 'storage', what: 'Integration checks failed', status: 'Stopped',
        cause: 'Two integration tests failed on the first attempt after the last sync.',
        known: (at) => `Workflow run failed at 07:40 with two failed tests. Read from GitHub at ${at}.`,
        question: 'Which storage integration tests failed, and is the failure in the fork or upstream?',
        evidence: [['Integration run', 'failed at 07:40, first attempt'], ['Failed tests', '2 of 148'], ['Sync PR', 'merged yesterday'], ['Retry', 'none yet'], ['Main', 'checks passing']],
        upstream: 'merged upstream yesterday',
      },
    ],
  },
  {
    name: 'To do',
    status: 'todo',
    rows: [
      {
        name: 'legal', what: 'Sync PR waiting for review', status: 'Action needed',
        cause: 'The sync finished cleanly and its pull request has no reviewer yet.',
        known: (at) => `Sync PR opened yesterday, checks passing. Read from GitHub at ${at}.`,
        question: 'What changed upstream in the legal sync PR, and is anything risky?',
        evidence: [['Sync PR', 'opened yesterday, no reviewer'], ['Sync check', 'passing'], ['Changed files', '14'], ['Main', 'checks passing']],
        upstream: 'merged upstream two days ago',
      },
      {
        name: 'indexer', what: 'Release PR ready', status: 'Action needed',
        cause: 'A release pull request is open with all checks passing.',
        known: (at) => `Release PR checks passing. Read from GitHub at ${at}.`,
        question: 'What is in the indexer release PR?',
        evidence: [['Release PR', 'open, all checks passing'], ['Version', 'minor'], ['Main', 'checks passing']],
        upstream: 'none open',
      },
      {
        name: 'search', what: 'Security alert in shipped code', status: 'Action needed',
        cause: 'One open alert affects code the fork ships.',
        known: (at) => `Alert opened two days ago. Read from GitHub security at ${at}.`,
        question: 'Which search dependency has the alert, and what is the smallest fix?',
        evidence: [['Alert', 'open for two days, high severity'], ['Affected code', 'a dependency the fork ships'], ['Fix available', 'yes, a patch release'], ['Main', 'checks passing']],
        upstream: 'none open',
      },
    ],
  },
];

const CHAT = {
  partial: 'At least two items are blocked. GitLab upstream was not read, so there may be more.',
  complete: 'Two items are blocked: the entitlements sync, and storage’s integration checks.',
  calm: 'Nothing is blocked. Every source was read at 09:58.',
  first: 'SPI Watch has no reading yet. Its first sweep is still running.',
};

const LOOK = {
  partial: ['One source failed, so nothing on the panel claims to be complete.', ['The gap sits beside the title: 1 not read.', 'Both counts are lower bounds: 2+ and 3+.', 'The open row names the evidence it is missing.', 'Upstream shows ?, not 0.']],
  complete: ['Every source was read, so the counts are exact.', ['No gap link beside the title.', '2 and 3, with no plus.', 'The open row says no evidence is missing.']],
  calm: ['The one state that is allowed to say nothing needs doing.', ['An exact zero, every source read and current, no failed attempt.', 'One unread source would turn this into ? and remove the words.', 'The age of the reading is still shown.']],
  first: ['No reading exists yet, so the panel shows progress and no numbers.', ['No 0 and no "No action needed" while the first sweep runs.', 'Each area is saved as it finishes, so a restart resumes instead of starting over.', 'Sweep now is unavailable: only one sweep runs at a time.']],
};

export const initial = { scenario: 'partial', width: 520, open: 'entitlements', ask: false, sent: false, notice: '' };

const say = (notice) => (state) => ({ ...state, notice });
const draftKey = (name) => `draft:${name}`;

export const actions = {
  scenario: (state, id) => ({ ...initial, scenario: id, width: state.width }),
  width: (state, px) => ({ ...state, width: Number(px) }),
  place: (state, place) => ({ ...state, notice: place === 'Today' ? '' : `Only Today is drawn in this study. ${place} is specified and follows the same page layout.` }),
  gap: say('The product would open Evidence, scoped to the one source that was not read.'),
  forks: say('Only Yours is drawn in this study. Forks is a compact table of every Azure SPI Service, with stopped ones first.'),
  toggle: (state, name) => ({ ...state, open: state.open === name ? '' : name, ask: false, notice: '' }),
  ask: (state) => ({ ...state, ask: true, notice: `The product would pack the evidence for this row against rev ${READING[state.scenario].rev} and save it as a draft before showing this panel. The question is yours to edit, and the evidence is listed under it.` }),
  keep: (state) => ({ ...state, ask: false, notice: 'Closing the panel keeps the draft. It is listed with the other open drafts and survives a restart.' }),
  del: (state, name) => {
    const { [draftKey(name)]: dropped, ...rest } = state;
    return { ...rest, ask: false, sent: false, notice: `The product would delete the saved draft for ${name}. This button is the only thing that removes a draft.` };
  },
  copy: say('Nothing was copied here. The product would report "Copied; nothing sent". Clipboard writes worked in the probe, so Copy is the fallback if Send cannot be proven.'),
  send: (state) => ({ ...state, sent: true, notice: 'Nothing was sent here. What the product reports depends on which way of sending survives Slice 6: a direct send would say "Queued", never "Answered"; staging would say "Staged in composer".' }),
  sweep: (state) => ({
    ...state,
    notice: state.scenario === 'first'
      ? 'A sweep is already running. The product allows one at a time.'
      : 'The product would start a sweep. The reading on screen stays as it is until the whole sweep is saved.',
  }),
};

export function after(act, root) {
  if (act === 'ask') root.querySelector('textarea[data-model]')?.focus();
  else if (act === 'keep' || act === 'del') root.querySelector('[data-act="ask"]')?.focus();
}

function askPanel(state, row, reading, partial) {
  const evidence = partial ? row.evidence : [...row.evidence, ['Upstream merge request', row.upstream]];
  const packed = partial ? `${evidence.length} rows · 1 omitted` : `${evidence.length} rows · nothing omitted`;
  return `<div class="b-azure r-8 p-10 d-flex col gap-8 bg-white">
<div class="d-flex wrap gap-4-10 jc-between ai-baseline"><span class="fw-600 d-iflex ai-center gap-6">${icon('sparkle', 13, 'c-copilot')}Ask about this</span><button type="button" data-act="keep" class="minh-32 p-0-8 b-0 bg-none c-host-muted">Keep draft</button></div>
<div class="d-flex wrap gap-0-8 host-mono fs-12 c-host-muted"><span class="nowrap">${e(row.name)} · Service</span><span class="nowrap">rev ${reading.rev} · swept ${reading.at}</span></div>
<textarea rows="3" aria-label="Your question, editable" data-model="${draftKey(row.name)}" class="b-host-line r-6 p-8 bg-host-surface c-host-ink resize-v w-full bbox">${e(state[draftKey(row.name)] ?? row.question)}</textarea>
<div class="d-flex wrap gap-4-10 jc-between fs-12 c-host-muted"><span>Question saved</span><span>Evidence · ${packed}</span></div>
<div class="cs-evidence b-host-line r-6 fs-12" role="group" aria-label="The evidence that would be sent with the question">
${evidence.map(([what, fact]) => `<div><span class="c-host-muted">${e(what)}</span><span>${e(fact)}</span></div>`).join('\n')}
</div>
${partial ? '<div class="bl-3-amber-line pl-8 c-amber-deep fs-12">Omitted: the upstream merge request. GitLab was not read, and the question says so.</div>' : ''}
<div class="d-flex wrap gap-8 jc-between">
<button type="button" data-act="del" data-arg="${e(row.name)}" class="minh-40 p-0-10 b-0 bg-none c-red">Delete draft</button>
<span class="d-flex gap-8"><button type="button" data-act="copy" class="minh-40 p-0-14 r-6 b-host-line bg-host-surface c-host-ink fw-600">Copy</button><button type="button" data-act="send" class="minh-40 p-0-16 r-6 b-azure bg-azure c-white fw-600">Send</button></span>
</div>
</div>`;
}

function fleetRow(state, group, row, reading, partial) {
  const open = state.open === row.name;
  const details = !open ? '' : `<div class="p-4-10-12 d-flex col gap-8 bt-host-line-soft">
<div><div class="fs-12 c-host-muted">Cause</div>${e(row.cause)}</div>
<div><div class="fs-12 c-host-muted">Known evidence</div>${e(row.known(reading.at))}</div>
<div class="${partial ? 'bl-3-amber-line pl-8 c-amber-deep' : 'c-host-muted'}"><div class="fs-12">Missing evidence</div>${partial ? 'The upstream merge request on GitLab. That source was not read in this sweep.' : 'None. Every source behind this claim was read.'}</div>
<div><div class="fs-12 c-host-muted">Next step</div>Inspect the first failed attempt, or ask Copilot.</div>
${state.ask ? askPanel(state, row, reading, partial) : '<div><button type="button" data-act="ask" class="minh-40 p-0-14 r-6 b-azure bg-white c-azure fw-600">Ask about this</button></div>'}
</div>`;
  return `<div class="cs-row${open ? ' open' : ''}">
<button type="button" class="cs-head" data-act="toggle" data-arg="${e(row.name)}" aria-expanded="${open}">
<span class="d-flex wrap gap-2-8 ai-baseline"><span class="fw-600">${e(row.name)}</span><span class="c-host-muted">${e(row.what)}</span></span>
<span class="cs-status ${group.status}">${e(row.status)}</span>
</button>
${details}
</div>`;
}

function canvasBody(state) {
  const sc = state.scenario;
  if (sc === 'first') {
    return `<div class="d-flex col gap-10 p-8-0-4">
<div class="fs-15 fw-600 c-blue">Reading the fleet…</div>
<div class="d-flex gap-4" aria-label="4 of 11 areas read">
${Array.from({ length: 11 }, (_, i) => `<span class="cs-area${i < 4 ? ' done' : i === 4 ? ' now' : ''}"></span>`).join('')}
</div>
<div class="c-host-muted">4 of 11 areas read. Each one is saved as it finishes.</div>
<div class="c-host-muted">Counts appear when the whole sweep is saved, not before.</div>
</div>`;
  }
  const partial = sc === 'partial';
  const calm = sc === 'calm';
  const reading = READING[sc];
  const plus = partial ? '+' : '';
  const good = 'c-host-ink';
  const warn = 'c-amber-deep fw-600';
  const bad = 'c-red-deep fw-600';
  const rail = calm
    ? [['Upstream', '0 open', good], ['Sync PR', '0 open', good], ['Integration', 'Passing', good], ['Main', 'Passing', good], ['Environment', 'Idle', good]]
    : [['Upstream', partial ? 'Not read · ?' : '4 open upstream', partial ? warn : good], ['Sync PR', '2 open', good], ['Integration', '1 stopped', bad], ['Main', 'Passing', good], ['Environment', 'In maintenance', warn]];
  return `<div class="fs-15 fw-600 tnum ${partial ? 'c-amber-deep' : 'c-host-ink'}">${calm ? '0 blocked · 0 to do' : `2${plus} blocked · 3${plus} to do`}</div>

<div class="cs-rail b-host-line r-8 of-hidden">
${rail.map(([stage, value, tone]) => `<div><span class="c-host-muted">${stage}</span><span class="${tone}">${value}</span></div>`).join('\n')}
</div>

<div class="d-flex gap-14 bb-host-line" role="group" aria-label="Today lists"><span class="p-6-0 fw-600 bb-2-azure">Yours</span><button type="button" data-act="forks" class="minh-32 p-0 b-0 bg-none c-host-muted">Forks</button></div>

${calm ? `<div class="p-18-4 d-flex col gap-4"><span class="fs-15 fw-600">No action needed</span><span class="c-host-muted">All sources read at ${reading.at}. Nothing blocked, nothing to do.</span></div>` : GROUPS.map((group) => `<div class="d-flex col gap-6">
<div class="d-flex gap-8 ai-baseline fs-12 fw-600 c-host-muted upper ls-04"><span>${group.name}</span><span class="tnum">${group.rows.length}${plus}</span></div>
${group.rows.map((row) => fleetRow(state, group, row, reading, partial)).join('\n')}
</div>`).join('\n')}

${partial ? '<div class="b-dash-amber-line r-8 p-8-10 c-amber-deep bg-amber-wash">GitLab upstream was not read: the glab sign-in has expired. More items may exist.</div>' : ''}`;
}

export function render(state) {
  const sc = state.scenario;
  const first = sc === 'first';
  const reading = READING[sc];
  const narrow = state.width < 420;
  const [lookTitle, lookPoints] = LOOK[sc];
  const points = narrow ? [...lookPoints, 'At 360 px each row puts its status on a second line, and the tabs tighten to stay on one.'] : lookPoints;
  return `<div class="b-ink r-14 of-hidden bg-paper-2">

<div class="bg-ink c-mist-3 p-14-20 d-flex col gap-12">
<div class="mono fs-13 c-amber-bright">Design study v0.7 · simulated canvas · illustrative fleet data · not connected to GitHub, GitLab or Copilot</div>
<div class="d-flex wrap gap-12-28 ai-center">
<div class="d-flex wrap gap-8 ai-center" role="group" aria-label="Reading state">
<span class="fs-14 c-mist-2">Reading</span>
${SCENARIOS.map(([id, label]) => `<button type="button" class="pill pill-night" data-act="scenario" data-arg="${id}" aria-pressed="${sc === id}">${label}</button>`).join('')}
</div>
<div class="d-flex wrap gap-8 ai-center" role="group" aria-label="Canvas width">
<span class="fs-14 c-mist-2">Panel width</span>
${[520, 360].map((px) => `<button type="button" class="pill pill-night" data-act="width" data-arg="${px}" aria-pressed="${state.width === px}">${px} px</button>`).join('')}
</div>
</div>
</div>

<div class="p-20 d-flex wrap gap-20 ai-stretch">

<div class="fx-1-1-240 minw-0 d-flex col gap-16">

<div class="fx-1-1-auto minh-280 b-copilot-line bg-white r-10 p-16 d-flex col gap-12">
<div class="d-iflex ai-center gap-6 mono fs-12 c-copilot-deep fw-600">${icon('sparkle', 13)}Copilot conversation · owned by host · sample data</div>
<div class="as-end mw-85pct bg-paper-2 b-line r-10 p-8-12 fs-15">What's blocked in SPI today?</div>
<div class="mono fs-12 c-copilot-deep bg-copilot-tint b-copilot-line r-6 p-4-12 as-start">${icon('code', 12)} spi_brief → ${first ? 'no reading yet' : `rev ${reading.rev}`}</div>
<div class="fs-15 mw-90pct">${e(CHAT[sc])}</div>
<div class="fs-14 c-teal fw-600">${first ? 'Neither side shows a number before the first reading is saved.' : `Both sides answer from the same saved reading, rev ${reading.rev}.`}</div>
${state.sent ? '<div class="b-dash-amber bg-amber-tint c-amber-ink r-10 p-12 fs-14"><b>Your question and its evidence would arrive here.</b> How it appears, and whether the model uses the evidence, is unproven until Slice 6.</div>' : ''}
<div class="mt-auto b-line-strong bg-paper r-10 p-12 fs-14 c-muted">The app's own message box. SPI Watch never adds a second one.</div>
</div>

<div class="cs-notice${state.notice ? ' said' : ''}" role="status"><div class="mono fs-12 upper ls-06 mb-4">What the product would do</div>${e(state.notice || 'Press any control in the panel. This box says what the real one would do.')}</div>

<div class="bg-white b-line-strong r-10 p-18 d-flex col gap-10">
<div class="mono fs-12 c-teal upper ls-06">What to look at in this reading</div>
<div class="fs-19 fw-700 lh-1_3">${e(lookTitle)}</div>
<ul class="m-0 pl-20 d-flex col gap-6 c-soft fs-15">
${points.map((point) => `<li>${e(point)}</li>`).join('\n')}
</ul>
</div>

<div class="bg-white b-line-strong r-10 p-18 d-flex col gap-10">
<div class="mono fs-12 c-teal upper ls-06">What the design commits to</div>
<div class="d-grid cols-fit-210 gap-12-20 fs-15">
<div><div class="fw-700">The gap is always in view</div><div class="c-soft">"1 not read" sits beside the title and opens the evidence for what was missed. The note under the list names the cause.</div></div>
<div><div class="fw-700">Counts admit what they miss</div><div class="c-soft">Switch between the partial and complete readings: 2+ becomes 2 only when every source was read.</div></div>
<div><div class="fw-700">Calm has to be earned</div><div class="c-soft">"No action needed" appears only for an exact zero with every source read and current.</div></div>
<div><div class="fw-700">Rows open in place</div><div class="c-soft">Cause, known evidence, missing evidence, next step. No second pane, no pop-up.</div></div>
<div><div class="fw-700">Nothing here can change the program</div><div class="c-soft">There is no Rerun and no Merge. The only way out of a row is a question for Copilot.</div></div>
<div><div class="fw-700">One conversation, not two</div><div class="c-soft">The panel has no chat box of its own. A question and its evidence are reviewed here and sent by a person, never by the agent.</div></div>
</div>
</div>

</div>

<div class="cs-canvas cs-w${state.width}${narrow ? ' cs-narrow' : ''}">

<div class="d-flex wrap gap-4-12 ai-center jc-between p-10-14 bb-host-line">
<div class="d-flex wrap gap-8 ai-center">${brandMark(20)}<span class="fw-700">SPI Watch</span><span class="c-host-muted">Azure SPI Services</span></div>
<span class="host-mono fs-12 c-host-muted nowrap">${first ? 'no reading yet' : `rev ${reading.rev} · swept ${reading.at}`}</span>
</div>

<div class="cs-nav" role="group" aria-label="Canvas places">
${PLACES.map((place, i) => `<button type="button" class="cs-place" data-act="place" data-arg="${place}"${i === 0 ? ' aria-current="page"' : ''}>${place}</button>`).join('')}
</div>

<div class="p-14 d-flex col gap-12">

<div class="d-flex wrap gap-6-12 ai-baseline jc-between">
<span class="fs-22 fw-600 lh-1_2">Today</span>
${sc === 'partial' ? '<button type="button" data-act="gap" class="minh-32 p-0-10 r-6 b-amber-line bg-amber-tint c-amber-deep fw-600 fs-13">1 not read</button>' : ''}
</div>

${canvasBody(state)}

</div>

<div class="d-flex wrap gap-6-12 ai-center jc-between p-8-14 bt-host-line bg-host-surface">
<span class="c-host-muted">${first ? 'First sweep running · 4 of 11 areas' : 'Swept 2 min ago'}</span>
<button type="button" data-act="sweep" class="cs-sweep${first ? ' busy' : ''}">Sweep now</button>
</div>

</div>
</div>

<div class="p-12-20 bt-ink fs-14 bg-paper c-soft">Every control in the panel is simulated. Nothing is read, sent or copied.</div>
</div>`;
}
