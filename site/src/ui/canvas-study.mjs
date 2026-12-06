// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { READING } from './canvas-data.mjs';
import { environmentView, serviceView, today, upstreamView } from './canvas-views.mjs';
import { e } from './html.mjs';
import { brandMark, icon } from './icons.mjs';

// A drawing of the canvas (docs/visual-design.md), not the extension. All data is illustrative.
// One saved reading drives every place, so switching the reading shows each place busy and calm.

const SCENARIOS = [
  ['first', 'First sweep'],
  ['partial', 'Partly read'],
  ['calm', 'Calm'],
  ['busy', 'Busy'],
];

const PLACES = [['today', 'Today'], ['environment', 'Environment'], ['upstream', 'Upstream']];

const CHAT = {
  today: {
    q: () => 'What’s blocked in SPI today?', tool: 'spi_brief',
    a: {
      busy: () => 'Two items are blocked: the entitlements sync, and storage’s integration checks. Three more need you.',
      partial: () => 'Two items are blocked. At least three need you; GitLab was not read, so there may be more to do.',
      calm: () => 'Nothing is blocked and nothing needs you. Every source was read at 09:58.',
      first: () => 'SPI Watch has no reading yet. Its first sweep is still running.',
    },
  },
  service: {
    q: (f) => `What’s going on with ${f}?`, tool: 'spi_inspect',
    a: {
      busy: (f) => (f === 'entitlements' ? 'Its sync PR #58 has a merge conflict in two files. Integration waits on it. Main still passes.' : `Here is ${f} as of the same reading.`),
      partial: (f) => (f === 'entitlements' ? 'Its sync PR #58 has a merge conflict. What is still queued upstream is unknown: GitLab was not read.' : `Here is ${f}, without GitLab.`),
      calm: (f) => `${f} needs nothing today. Its next upstream sync runs at 18:00.`,
      first: (f) => `There is no reading of ${f} yet.`,
    },
  },
  environment: {
    q: () => 'Can we use the shared environment?', tool: 'spi_brief',
    a: {
      busy: () => 'Not yet. It has been in maintenance since 08:32, when Refresh v0.35.10 started; the refresh failed at 08:49. storage is waiting on it.',
      partial: () => 'Not yet. It has been in maintenance since 08:32; Refresh v0.35.10 failed at 08:49. This part of the reading is complete.',
      calm: () => 'Yes. It has been idle for 12 h 33 min, since schema’s integration run, and this morning’s smoke run passed.',
      first: () => 'Unknown so far. Fork deployments have not been read.',
    },
  },
  upstream: {
    q: () => 'Is anything waiting on upstream, or on us?', tool: 'spi_brief',
    a: {
      busy: () => 'On us: entitlements has a conflicted sync PR, and legal’s sync PR needs a reviewer. 14 upstream merge requests are still open.',
      partial: () => 'On us: entitlements and legal, from GitHub. Open upstream work and the rest of the queue are unknown: GitLab was not read.',
      calm: () => 'Nothing is waiting on us. Every fork took last night’s sync; 13 upstream merge requests are open, none of them ours to act on yet.',
      first: () => 'No reading yet.',
    },
  },
};

// What to look at, per place and reading. Short on purpose.
const LOOK = {
  today: {
    busy: ['Decisions first; the rest folds to one line.', ['Blocked and To do are open, with exact counts.', 'Automation, Backlog and Activity each fold to a digest.', 'Every total adds up from the forks under it.']],
    partial: ['One source failed, so nothing claims to be complete.', ['The gap sits beside the title: 1 not read.', 'To do becomes 3+: GitLab could add work. Blocked stays 2: halts are GitHub facts.', 'Forks shows ? only where GitLab is the only witness, at both widths.']],
    calm: ['Calm is not empty.', ['"No action needed" is earned: exact zero, every source read.', 'The quiet groups open, because they are all there is.', 'What runs next and what just happened stay in view.']],
    first: ['No reading yet, so no numbers.', ['No 0 and no "No action needed" while the sweep runs.', 'Each area is saved as it finishes.']],
  },
  service: {
    busy: ['Everything about one fork, healthy parts included.', ['The same halt Today shows, with the same draft.', 'Runs, Security and the upstream queue are only here.', 'Tabs carry counts, so a quiet tab is visibly quiet.']],
    partial: ['The gap reaches only what GitLab feeds.', ['Queued is ? or a proven lower bound; Open upstream says not read.', 'Runs, Security and PRs are exact.']],
    calm: ['A calm fork still answers questions.', ['No action needed, then what runs next.', 'Passed runs are grey, and yesterday’s failure stays in the 14-day strip beside its re-run.', 'A draft whose subject is gone stays, marked not in the reading.']],
    first: ['No reading of this fork yet.', ['Nothing is shown until its areas are read.']],
  },
  environment: {
    busy: ['One status word, and why.', ['Maintenance outranks usage.', 'The forks waiting on it are named.', 'Bar widths come from real timestamps.']],
    partial: ['This page is complete in a partial reading.', ['It reads nothing from GitLab, so it says so.', 'A gap only marks what depends on it.']],
    calm: ['Idle, with its age and the last borrow.', ['Never "Ready" as a word for Idle.', 'Facts return when nothing holds the environment.']],
    first: ['Usage unknown, never Idle.', ['A page that has not read borrows cannot claim the environment is free.']],
  },
  upstream: {
    busy: ['Is it waiting on upstream, or on us?', ['Opens on the stage that needs attention.', 'By change groups look-alikes and says it is a heuristic.', 'Synced is not main.']],
    partial: ['Each stage is as honest as its source.', ['Open upstream is ?: only GitLab knows.', 'Queued keeps its 1 stopped: halts are GitHub facts. The rest of the queue is not read.', 'Synced is exact: it comes from GitHub.']],
    calm: ['Calm opens on Open upstream: possible future work.', ['Queued is empty: every fork took last night’s sync.', 'Nothing here is a promise of arrival.']],
    first: ['No reading yet.', ['The stages appear when the sweep is saved.']],
  },
};

const COMMITS = {
  today: [
    ['The gap is always in view', '"1 not read" sits beside the title. The note under the list names the cause.'],
    ['Counts admit what they miss', '3+ becomes 3 only when every source was read.'],
    ['Busy folds, calm opens', 'The same groups in every reading. Density follows how much needs a decision.'],
    ['Nothing here can change the program', 'No Rerun and no Merge. The only way out of a row is a question for Copilot.'],
  ],
  service: [
    ['Not a place, a destination', 'Any fork name opens it. All forks is one click away.'],
    ['Six tabs, one fork', 'Overview, Upstream, PRs & issues, Runs, Security, Work.'],
    ['Same subject, same draft', 'A draft keeps the reading it was packed against, and lists under Work.'],
    ['Work is references only', 'Copilot sessions appear only when one carries this fork’s evidence.'],
  ],
  environment: [
    ['Four words, fixed order', 'In maintenance, In use, Usage unknown, Idle. The first that holds wins.'],
    ['Click a bar, read it in place', 'The run or borrow opens below the timeline, with Ask about this.'],
    ['Observational next steps', 'Inspect the failed job or ask. Never a reset button.'],
    ['Borrows lead to forks', 'Each borrow names its fork and opens it.'],
  ],
  upstream: [
    ['Three stages, left to right', 'Open upstream, Queued, Synced. The pressed cell picks the list.'],
    ['Two lenses', 'By fork for ownership; By change for one fix landing in many forks.'],
    ['Never sum unrelated sources', 'A stage shows ? or a proven lower bound, never a blended total.'],
    ['Open is possible, not promised', 'A merge request may never arrive.'],
  ],
};

export const initial = {
  scenario: 'calm', width: 520, place: 'today', from: 'today', list: 'yours', fork: '', tab: 'overview',
  stage: '', lens: 'fork', open: '', ask: false, sent: false, confirm: '', notice: '', fold: {},
};

const say = (notice) => (state) => ({ ...state, notice });
const go = (state, place) => ({ ...state, place, open: '', ask: false, sent: false, confirm: '', notice: '' });
const at = (r) => `${r.day} ${r.at}`;
const rev = (state) => at(READING[state.scenario]);
const sent = (state, how = '') => ({ ...state, sent: true, confirm: '', notice: `Nothing was sent here. A direct send ${how}would say "Queued", never "Answered"; staging would say "Staged in composer". Slice 6 decides which.` });

export const actions = {
  scenario: (state, id) => ({ ...state, scenario: id, stage: '', ask: false, sent: false, confirm: '', notice: '', fold: {} }),
  width: (state, px) => ({ ...state, width: Number(px) }),
  place: (state, place) => go(state, place),
  list: (state, list) => ({ ...state, list, open: '', ask: false, notice: '' }),
  fork: (state, fork) => (state.place === 'service'
    ? { ...go(state, 'service'), fork, tab: 'overview' }
    : { ...go(state, 'service'), fork, tab: 'overview', from: state.place, fromOpen: state.open }),
  back: (state) => ({ ...go(state, state.from), open: state.fromOpen || '' }),
  allforks: (state) => ({ ...go(state, 'today'), list: 'forks' }),
  range: say('The 7-day view would draw one pill per fork per day, inside the canvas. It is not drawn in this study.'),
  tab: (state, tab) => ({ ...state, tab, open: '', ask: false, notice: '' }),
  stage: (state, stage) => ({ ...state, stage, open: '', ask: false, notice: '' }),
  lens: (state, lens) => ({ ...state, lens, open: '', ask: false, notice: '' }),
  fold: (state, group) => ({ ...state, fold: { ...state.fold, [group]: !(state.fold[group] ?? state.scenario === 'calm') } }),
  toggle: (state, id) => ({ ...state, open: state.open === id ? '' : id, ask: false, notice: '' }),
  gap: say('The product would open Evidence, scoped to the one source that was not read: GitLab upstream, glab sign-in expired.'),
  ext: (state, what) => ({ ...state, notice: `The product would open ${what} in the browser. Links leave the canvas; nothing is written.` }),
  ask: (state, arg) => {
    const { k, f, p } = JSON.parse(arg);
    const cap = state[`cap:${k}`] || state.scenario;
    return {
      ...state, ask: true, confirm: '', [k]: state[k] ?? p.question, [`cap:${k}`]: cap, [`fork:${k}`]: f, [`pack:${k}`]: state[`pack:${k}`] || p,
      notice: cap === state.scenario
        ? `The product would pack this row's evidence from the ${rev(state)} sweep and save it as a draft before showing this panel. The question is yours to edit.`
        : `This draft was packed from the ${at(READING[cap])} sweep. Its evidence stays as captured until you re-pack.`,
    };
  },
  repack: (state, arg) => {
    const { k, p } = JSON.parse(arg);
    return { ...state, confirm: '', [`cap:${k}`]: state.scenario, [`pack:${k}`]: p, notice: `Re-packed from the ${rev(state)} sweep. Your question was left as you wrote it.` };
  },
  keep: (state) => ({ ...state, ask: false, confirm: '', kept: state.open, open: state.open.startsWith('w-') ? '' : state.open, notice: 'Closing the panel keeps the draft and the evidence it was packed with. A fork’s drafts are listed under its Work tab and survive a restart.' }),
  del: (state, key) => {
    const { [key]: a, [`cap:${key}`]: b, [`fork:${key}`]: c, [`pack:${key}`]: d, ...rest } = state;
    return { ...rest, open: state.open === `w-${key}` ? '' : state.open, ask: false, sent: false, confirm: '', notice: 'The product would delete the saved draft. This button is the only thing that removes a draft.' };
  },
  copy: say('Nothing was copied here. The product would report "Copied; nothing sent". Copy is the fallback if Send cannot be proven.'),
  send: (state, stale) => (stale
    ? { ...state, confirm: stale, notice: 'Older evidence is never sent silently. Choose below.' }
    : sent(state)),
  sendas: (state) => sent(state, 'as is, with the evidence as captured, '),
  sweep: (state) => ({
    ...state,
    notice: state.scenario === 'first'
      ? 'A sweep is already running. The product allows one at a time.'
      : 'The product would start a sweep. The reading on screen stays as it is until the whole sweep is saved.',
  }),
};

// A repaint must never strand focus on the page body.
export function after(act, root, arg, state) {
  const to = (sel) => { const el = root.querySelector(sel); if (!el) return undefined; el.focus({ preventScroll: true }); return el; };
  if (act === 'ask') to('textarea[data-model]');
  else if (act === 'keep' && state.kept?.startsWith('w-')) to(`[data-act="toggle"][data-arg="${CSS.escape(state.kept)}"]`);
  else if (act === 'keep' || act === 'del') to('[data-act="ask"]') ?? to('[data-act="toggle"][data-arg^="w-draft:"]') ?? to(`#cs-t-svc-${state.tab}`) ?? to('.cs-canvas .cs-h');
  else if (act === 'send' && state.confirm) to('[data-act="sendas"]');
  else if (act === 'sendas' || act === 'repack') to('[data-act="send"]');
  else if (act === 'fork') to('.cs-canvas .cs-h');
  else if (act === 'back' || act === 'allforks') {
    const sel = `[data-act="fork"][data-arg="${CSS.escape(state.fork)}"]`;
    const fork = root.querySelector(`.cs-row.open ${sel}`) || root.querySelector(sel);
    if (fork) fork.focus({ preventScroll: true }); else to('.cs-canvas .cs-h');
  }
}

// Arrow keys, Home and End move between tabs, as the ARIA tab pattern expects.
export function start({ root, dispatch }) {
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
    // Another control can share the tab's action, so focus the tab by its id.
    root.querySelector(`#${CSS.escape(target.id)}`)?.focus({ preventScroll: true });
  });
}

const VIEWS = { today, service: serviceView, environment: environmentView, upstream: upstreamView };

export function render(state) {
  const sc = state.scenario;
  const first = sc === 'first';
  const reading = READING[sc];
  const narrow = state.width < 420;
  const place = state.place;
  const ctx = { sc, reading, partial: sc === 'partial', calm: sc === 'calm', fork: '', scope: 'Service' };
  const chat = CHAT[place];
  const [lookTitle, lookPoints] = LOOK[place][sc];
  const points = narrow ? [...lookPoints, 'At 360 px rows put their status on a second line, and wide tables keep only the words that decide.'] : lookPoints;
  const navPlace = place === 'service' ? state.from : place;
  return `<div class="cs-study b-ink r-14 bg-paper-2">

<div class="bg-ink c-mist-3 p-14-20 d-flex col gap-12">
<div class="mono fs-13 c-amber-bright">Canvas study · simulated Copilot app · illustrative fleet data · not connected to GitHub, GitLab or Copilot</div>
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

<div class="p-20 d-flex col gap-20">

<div class="cp-window cs-app" role="group" aria-label="Simulated GitHub Copilot app with the SPI Watch canvas open, using sample data">
<div class="cs-app-row">

<div class="cp-chat cs-chat">
<div class="cp-head" aria-hidden="true"><span class="cp-dots"><i></i><i></i><i></i></span>${icon('panel', 14)}<span class="d-iflex ai-center gap-6 c-mist-3 fw-600">${icon('fork', 13, 'cp-branch')}SPI triage</span></div>
<div class="cp-thread cs-thread">
<div class="cp-msg-user">${e(chat.q(state.fork))}</div>
<div class="cp-tool">${icon('code', 12)}${chat.tool} → ${first ? 'no reading yet' : `reading of ${at(reading)}`}</div>
<div class="cp-answer"><p>${e(chat.a[sc](state.fork))}</p></div>
<div class="fs-12 cs-note fw-600">${first ? 'Neither side shows a number before the first reading is saved.' : `Both sides answer from the same saved reading, swept ${at(reading)}.`}</div>
${state.sent ? '<div class="cp-msg-user cs-sent"><b>Your question and its packed evidence would arrive here, as your message.</b> How it appears, and whether the model uses the evidence, is unproven until Slice 6.</div>' : ''}
</div>
<div class="cp-composer" aria-hidden="true">
<div class="cp-input">
<span class="cp-placeholder">Delegate a task. Use / …</span>
<div class="d-flex ai-center gap-8">${icon('plus', 14)}<span class="fx-1-1-auto"></span>${icon('mic', 14)}<span class="cp-send">${icon('arrowUp', 13)}</span></div>
</div>
<div class="cp-modes">${icon('github', 11)}Copilot Fusion<span>Autopilot</span></div>
</div>
</div>

<div class="cp-canvas cs-dock">
<div class="cp-tabs" aria-hidden="true">
<span class="cp-tab">${icon('list', 13)}<span>Overview</span></span>
<span class="cp-tab">${icon('book', 13)}<span>Library</span></span>
<span class="cp-tab">${icon('clock', 13)}<span>Automations</span></span>
<span class="cp-tab cp-tab-on">${brandMark(14)}<span>SPI Watch</span></span>
<span class="cp-tab-add">${icon('plus', 13)}</span>
</div>
<div class="cs-canvas cs-w${state.width}${narrow ? ' cs-narrow' : ''}">

<div class="d-flex wrap gap-4-12 ai-center jc-between p-10-14 bb-host-line">
<div class="d-flex wrap gap-8 ai-center">${brandMark(20)}<span class="fw-700">SPI Watch</span><span class="c-host-muted">Azure SPI Services</span></div>
<span class="host-mono fs-12 c-host-muted nowrap">${first ? 'no reading yet' : `swept ${at(reading)}`}</span>
</div>

<div class="cs-nav" role="group" aria-label="Canvas places">
${PLACES.map(([id, label]) => `<button type="button" class="cs-place" data-act="place" data-arg="${id}"${id === navPlace ? ' aria-current="page"' : ''}>${label}</button>`).join('')}
</div>

<div class="cs-body p-14 d-flex col gap-12" data-scroll="${e(`${sc}|${place}|${state.fork}|${state.tab}|${state.list}|${state.stage}|${state.lens}`)}" tabindex="-1">
${VIEWS[place](state, ctx)}
</div>

<div class="d-flex wrap gap-6-12 ai-center jc-between p-8-14 bt-host-line bg-host-surface">
<span class="c-host-muted">${first ? 'First sweep running · 4 of 11 areas' : 'Swept just now'}</span>
<button type="button" data-act="sweep" class="cs-sweep${first ? ' busy' : ''}"${first ? ' aria-disabled="true"' : ''}>Sweep now</button>
</div>

</div>
</div>
</div>
</div>

<div class="cs-explain-h"><span>About this view</span><i></i><span class="c-muted">not part of the app</span></div>
<div class="cs-notice${state.notice ? ' said' : ''}" role="status"><div class="mono fs-12 upper ls-06 mb-4">What the product would do</div>${e(state.notice || 'Press any control in the panel. This box says what the real one would do.')}</div>
<div class="cs-explain-grid">
<div class="bg-white b-line-strong r-10 p-18 d-flex col gap-10">
<div class="mono fs-12 c-teal upper ls-06">What to look at: ${place === 'service' ? e(state.fork) : e(PLACES.find(([id]) => id === place)[1])}</div>
<div class="fs-19 fw-700 lh-1_3">${e(lookTitle)}</div>
<ul class="m-0 pl-20 d-flex col gap-6 c-soft fs-15">
${points.map((point) => `<li>${e(point)}</li>`).join('\n')}
</ul>
</div>

<div class="bg-white b-line-strong r-10 p-18 d-flex col gap-10">
<div class="mono fs-12 c-teal upper ls-06">What ${place === 'service' ? 'Service' : e(PLACES.find(([id]) => id === place)[1])} commits to</div>
<div class="d-grid cols-fit-210 gap-12-20 fs-15">
${COMMITS[place].map(([head, text]) => `<div><div class="fw-700">${e(head)}</div><div class="c-soft">${e(text)}</div></div>`).join('\n')}
</div>
</div>
</div>

</div>

<div class="p-12-20 bt-ink fs-14 bg-paper c-soft">Every control in the panel is simulated. Nothing is read, sent or copied.</div>
</div>`;
}
