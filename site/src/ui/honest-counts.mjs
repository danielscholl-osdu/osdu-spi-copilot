// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { e } from './html.mjs';
import { brandMark } from './icons.mjs';

const SOURCES = [
  { id: 'gh', label: 'GitHub pull requests' },
  { id: 'gl', label: 'GitLab upstream' },
  { id: 'sec', label: 'Security alerts' },
];

// What is really blocked in each source, per scenario. The demo never shows this directly.
const FOUND = {
  none: { gh: 0, gl: 0, sec: 0 },
  hidden: { gh: 0, gl: 1, sec: 0 },
  busy: { gh: 2, gl: 1, sec: 0 },
};

const SCENARIOS = [
  ['none', 'Nothing'],
  ['hidden', 'One, upstream'],
  ['busy', 'Three'],
];

const ALL = { gh: true, gl: true, sec: true };
const NO_GITLAB = { gh: true, gl: false, sec: true };

// The story plays once, from nothing blocked to an exact count again, then waits for Replay.
const STORY = [
  { scenario: 'none', read: ALL, ms: 3400, caption: 'Every source is read and nothing is blocked. Both say 0, and both are right.' },
  { scenario: 'hidden', read: ALL, ms: 3400, caption: 'A change gets blocked upstream. Both read GitLab, so both say 1.' },
  { scenario: 'hidden', read: NO_GITLAB, ms: 5600, caption: "GitLab sign-in expires. The dashboard counts it as zero and says all clear. SPI Watch says it can't tell." },
  { scenario: 'busy', read: NO_GITLAB, ms: 4800, caption: 'Two GitHub pull requests get blocked too. The dashboard says 2 and misses 1. SPI Watch says at least 2.' },
  { scenario: 'busy', read: ALL, ms: 0, caption: 'GitLab is read again. Both say 3, and both are right.' },
];
const LAST = STORY.length - 1;

const at = (beat) => ({ scenario: STORY[beat].scenario, read: STORY[beat].read });

export const initial = { ...at(0), beat: 0, playing: false };

export const actions = {
  scenario: (state, id) => ({ ...state, scenario: id, beat: null, playing: false }),
  toggle: (state, id) => ({ ...state, read: { ...state.read, [id]: !state.read[id] }, beat: null, playing: false }),
  step: (state, i) => ({ ...at(Number(i)), beat: Number(i), playing: false, seq: (state.seq ?? 0) + 1 }),
  // Starts the story only from a fresh first step; a reader's own play or pause always wins.
  autoplay: (state) => (state.beat === 0 && !state.playing ? { ...state, playing: true } : null),
  play: (state) => {
    if (state.playing) return { ...state, playing: false };
    if (state.beat === null || state.beat === LAST) return { ...at(0), beat: 0, playing: true, seq: (state.seq ?? 0) + 1 };
    return { ...state, playing: true };
  },
  tick: (state) => {
    if (!state.playing || state.beat === null) return null;
    const beat = state.beat + 1;
    return { ...at(beat), beat, playing: beat < LAST };
  },
};

export const caption = (state) => (state.beat === null ? explain(view(state)) : STORY[state.beat].caption);

// Outside the story, the line above the cards says what the reader's own scenario shows.
function explain(v) {
  if (v.allRead) return `Every source is read. Both say ${v.known}, and both are right.`;
  const missing = v.sources.filter((s) => !s.read);
  if (missing.length === v.sources.length) return "No source is read. The dashboard says all clear anyway. SPI Watch says it can't tell.";
  const unread = `${missing.map((s) => s.label).join(' and ')} ${missing.length > 1 ? 'are' : 'is'} not read.`;
  const honest = v.known > 0 ? `SPI Watch says at least ${v.known}.` : "SPI Watch says it can't tell.";
  if (v.known < v.truth) return `${unread} The dashboard counts ${missing.length > 1 ? 'them' : 'it'} as zero and misses ${v.truth - v.known}. ${honest}`;
  return `${unread} The dashboard is right only by luck. ${honest}`;
}

function view(state) {
  const found = FOUND[state.scenario];
  const sources = SOURCES.map((s) => ({ ...s, read: state.read[s.id], n: found[s.id] }));
  const truth = sources.reduce((sum, s) => sum + s.n, 0);
  const known = sources.reduce((sum, s) => sum + (s.read ? s.n : 0), 0);
  const unread = sources.filter((s) => !s.read).length;
  const allRead = unread === 0;
  const calm = allRead && known === 0;

  return {
    sources,
    truth,
    known,
    allRead,
    calm,
    naiveLabel: known === 0 ? 'All clear' : `${known} blocked`,
    naiveMark: allRead
      ? { tone: 'bg-teal-tint c-teal-deep', text: 'Right' }
      : known < truth
        ? { tone: 'bg-red-tint c-red-deep', text: 'Wrong' }
        : { tone: 'bg-amber-tint c-amber-ink', text: 'Lucky' },
    honest: allRead ? String(known) : known > 0 ? `${known}+` : '?',
    honestTone: calm ? 'c-teal-deep' : allRead ? 'c-ink' : 'c-amber',
    honestLabel: calm ? 'No action needed' : allRead ? `${known} blocked` : known > 0 ? `At least ${known} blocked` : 'Unknown',
    conditions: [
      { text: 'Nothing actionable was found in the sources that were read.', met: known === 0 },
      { text: 'Every required source was read, is current, and had no failed attempt.', met: allRead },
    ],
    verdict: calm ? 'Both hold, so SPI Watch may say "No action needed".' : 'Not both, so SPI Watch may not say it.',
  };
}

// A ring that fills around the current step dot while it plays: progress at the edge of vision.
const ring = (ms) => `<svg class="hc-ring" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="16.5" pathLength="100" style="animation-duration:${ms}ms"/></svg>`;

function storyBar(state) {
  const button = state.playing ? 'Pause' : state.beat === null || state.beat === LAST ? 'Replay' : 'Play';
  return `<div class="hc-story">
<div class="hc-caption"><span class="mono fs-12 c-muted">${state.beat === null ? 'Your turn' : `Step ${state.beat + 1} of ${STORY.length}`}</span><span class="hc-line">${e(caption(state))}</span></div>
<div class="hc-controls">
<div class="d-flex gap-4" role="group" aria-label="Story steps">
${STORY.map((_, i) => `<button type="button" class="hc-dot" data-act="step" data-arg="${i}" aria-label="Step ${i + 1} of ${STORY.length}"${state.beat === i ? ' aria-current="step"' : ''}>${i + 1}${state.beat === i && i < LAST ? ring(STORY[i].ms) : ''}</button>`).join('')}
</div>
<button type="button" class="pill hc-play" data-act="play">${button}</button>
</div>
</div>`;
}

// Marks a value that changed since the last paint, so the eye lands on it.
const changed = (now, before) => (before !== undefined && now !== before ? ' hc-changed' : '');

// One "How it added up" row. A count above zero stands out, and a row that changed flashes.
function row(s, before, value, tone, note = '', dot) {
  const key = (x) => `${x.read}:${x.n}`;
  const hot = s.read && s.n > 0 ? ' hc-hot' : '';
  const light = dot === undefined ? '' : `<span class="hc-light ${dot > 0 ? 'is-bad' : 'is-ok'}" aria-hidden="true"></span>`;
  const gap = !s.read && dot === undefined ? ' is-gap' : '';
  return `<div class="hc-row${gap}${before ? changed(key(s), key(before)) : ''}"><span class="d-iflex ai-center gap-8">${light}${e(s.label)}</span><span class="d-iflex ai-center gap-6">${note}<span class="figure${tone}${hot}">${value}</span></span></div>`;
}

export function render(state, props, prev) {
  const v = view(state);
  const p = prev ? view(prev) : null;
  return `<section class="mw-1120 mx-auto p-0-32-56 d-flex wrap gap-20 ai-stretch">
${storyBar(state)}

<div class="fx-1_15-1-320 minw-0 bg-white b-line r-14 p-24 d-flex col gap-12">
<div class="fw-700 fs-18">What is really blocked</div>
<div class="d-flex wrap gap-8" role="group" aria-label="Choose what is really blocked">
${SCENARIOS.map(([id, label]) => `<button type="button" class="pill${state.scenario === id ? changed(id, prev?.scenario) : ''}" data-act="scenario" data-arg="${id}" aria-pressed="${state.scenario === id}">${e(label)}</button>`).join('')}
</div>
<div class="fw-700 fs-18 mt-6">Data sources</div>
${v.sources.map((s, i) => `<button type="button" class="source${changed(s.read, p?.sources[i].read)}" data-act="toggle" data-arg="${s.id}" aria-pressed="${s.read}">
<span class="d-flex col gap-2 ta-left"><span class="fw-600">${e(s.label)}</span><span class="mono fs-13">${s.read ? `Read · ${s.n} blocked` : 'Not read · sign-in expired'}</span></span>
<span class="fs-13 fw-700 b-current r-pill p-4-12 nowrap">${s.read ? 'Fail it' : 'Restore'}</span>
</button>`).join('\n')}
<div class="mt-auto bt-line pt-12 d-flex jc-between gap-12 ai-baseline"><span class="mono fs-13 c-muted">Answer key · the truth</span><span class="fw-700${changed(v.truth, p?.truth)}">${v.truth} blocked</span></div>
</div>

<div class="fx-1-1-250 minw-0 hc-card hc-dash" data-result>
<div class="hc-bar"><span class="hc-tiles" aria-hidden="true"><i></i><i></i><i></i><i></i></span>Status dashboard</div>
<div class="hc-body">
<div class="mono fs-112 lh-1 fw-600 c-soft tnum${changed(v.known, p?.known)}">${v.known}</div>
<div class="d-flex ai-center gap-10 wrap"><span class="hc-light ${v.known === 0 ? 'is-ok' : 'is-bad'}" aria-hidden="true"></span><span class="fs-20 fw-700 c-soft">${e(v.naiveLabel)}</span><span class="hc-mark ${v.naiveMark.tone}${changed(v.naiveMark.text, p?.naiveMark.text)}">${v.naiveMark.text}</span></div>
<div class="hc-rows">
${v.sources.map((s, i) => row(s, p?.sources[i], s.read ? s.n : '0', '', s.read ? '' : '<span class="hc-assumed">assumed</span>', s.read ? s.n : 0)).join('\n')}
</div>
</div>
</div>

<div class="fx-1-1-250 minw-0 hc-card hc-panel" data-result>
<div class="hc-bar">${brandMark(18)}<b>SPI Watch</b><span class="hc-gap ${v.allRead ? 'is-ok' : 'is-gap'}${changed(v.allRead, p?.allRead)}">${v.allRead ? 'All read' : `${v.sources.filter((x) => !x.read).length} not read`}</span></div>
<div class="hc-body">
<div class="mono fs-112 lh-1 fw-600 tnum ${v.honestTone}${changed(v.honest, p?.honest)}">${e(v.honest)}</div>
<div class="fs-20 fw-700">${e(v.honestLabel)}</div>
<div class="hc-rows">
${v.sources.map((s, i) => row(s, p?.sources[i], s.read ? s.n : 'Not read · ?', s.read ? '' : ' c-amber-ink fw-700')).join('\n')}
</div>
</div>
</div>

</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex wrap gap-40">
<div class="fx-1-1-380 minw-0 d-flex col gap-14">
<h2 class="m-0 fs-30 ls-n01">When "No action needed" may appear</h2>
<p class="m-0 c-soft">Both must hold. They follow the demo above.</p>
${v.conditions.map((c) => `<div class="d-flex gap-12 ai-start b-line r-10 p-14">
<span class="mono fw-600 minw-72 ${c.met ? 'c-teal' : 'c-amber'}">${c.met ? 'Holds' : 'Not yet'}</span>
<span>${e(c.text)}</span>
</div>`).join('\n')}
<div class="fw-700">${e(v.verdict)}</div>
</div>
<div class="fx-1-1-380 minw-0 d-flex col gap-14">
<h2 class="m-0 fs-30 ls-n01">A failed retry does not make old evidence new</h2>
<p class="m-0 c-soft">"Read" is not the whole story. A source can have a good older reading and a failed latest attempt. SPI Watch keeps both facts.</p>
<div class="b-line r-10 p-16 d-flex col gap-6">
<div class="d-flex jc-between gap-12"><b>GitLab upstream</b><span class="mono fs-12 c-muted">Illustrative</span></div>
<div class="mono fs-14">Observed 09:24 · last attempt 09:31 failed</div>
<div class="bg-amber-tint c-amber-ink r-8 p-10-12">Last attempt failed; showing saved evidence from 09:24.</div>
<div class="c-soft fs-15">The read time stays 09:24, so the evidence keeps getting older. It never resets because the screen redrew.</div>
</div>
</div>
</div>
</section>`;
}

// What a screen reader hears after the reader changes the demo themselves.
function summary(state) {
  const v = view(state);
  const counts = `Dashboard: ${v.known}, ${v.naiveLabel.toLowerCase()}. SPI Watch: ${v.honest}, ${v.honestLabel.toLowerCase()}.`;
  return `${caption(state)} ${counts}`;
}

/**
 * Plays the story once when the comparison is in view. It holds, keeping its place, while the tab
 * is hidden, the panels are off screen, or keyboard focus is inside the demo, and it never starts
 * on its own after the reader has touched the controls or asked for reduced motion. Where the
 * panels are too tall to see at once, the reader starts it with Play.
 */
export function start({ root, dispatch, getState }) {
  const status = document.getElementById('hc-status');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const observed = 'IntersectionObserver' in window;
  let visible = !observed;
  let held = false;
  let begun = calm || !observed;
  let timer = 0;
  let due = 0;
  let left = 0;
  let key = '';

  const hold = () => {
    if (!timer) return;
    clearTimeout(timer);
    timer = 0;
    left = Math.max(0, due - Date.now());
  };

  // One clock drives both the step and its progress bar, so a hold pauses both in place.
  function run() {
    const state = getState();
    // A new step, a chosen dot or a replay starts the clock fresh; Pause then Play keeps its place.
    const now = `${state.beat}:${state.seq ?? 0}`;
    if (now !== key) {
      clearTimeout(timer);
      timer = 0;
      key = now;
      left = state.beat === null ? 0 : STORY[state.beat].ms;
    }
    const going = state.playing && visible && !held && !document.hidden;
    root.toggleAttribute('data-held', !going);
    if (!going) hold();
    else if (!timer) {
      due = Date.now() + left;
      timer = setTimeout(() => { timer = 0; dispatch('tick'); }, left);
    }
    // The ring is set from the same clock on every pass, and paused or played with the step.
    const anim = root.querySelector('.hc-ring circle')?.getAnimations?.()[0];
    if (anim && state.beat !== null) {
      anim.currentTime = STORY[state.beat].ms - (timer ? due - Date.now() : left);
      if (going) anim.play(); else anim.pause();
    }
  }

  // Seen is how much of each result panel is on screen; the story needs the comparison, not the controls.
  const seen = new Map();
  const observer = observed
    ? new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.target.isConnected) seen.set(entry.target, entry.intersectionRatio);
      const ratios = [...seen.values()];
      visible = ratios.some((r) => r >= 0.6);
      if (!begun && !held && ratios.length === 2 && ratios.every((r) => r >= 0.6)) {
        begun = true;
        dispatch('autoplay');
      }
      run();
    }, { threshold: [0, 0.6] })
    : null;

  // The panels are repainted on every step, so the observer follows the newest copies.
  function watch() {
    if (!observer) return;
    observer.disconnect();
    seen.clear();
    root.querySelectorAll('[data-result]').forEach((panel) => observer.observe(panel));
  }

  root.addEventListener('focusin', (event) => {
    begun = true;
    held = !event.target.closest('.hc-play');
    run();
  });
  root.addEventListener('focusout', (event) => {
    // Leaving the window is not leaving the demo.
    if (!document.hasFocus() || root.contains(event.relatedTarget)) return;
    held = false;
    run();
  });
  document.addEventListener('visibilitychange', run);

  root.addEventListener('click', (event) => {
    if (!event.target.closest('[data-act]')) return;
    begun = true;
    if (status && !getState().playing) status.textContent = summary(getState());
  });

  new MutationObserver(() => { watch(); run(); }).observe(root, { childList: true });
  watch();
  run();
}
