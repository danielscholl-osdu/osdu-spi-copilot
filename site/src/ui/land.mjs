// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { e } from './html.mjs';
import { icon } from './icons.mjs';

// A simulation of the written landing rules (docs/sdlc.md, .agents/seats.json "rules").
// `props.models` is [{ id, label, provider }], taken from .agents/seats.json when the site is built.

const BASE = { risk: 'std', wrote: ['mai-code-2'], r1: 'claude-opus-5.5', r2: 'gemini-4-neon', moved: false, ci: true, broken: false };

// [id, label, the state it sets]
const CASES = [
  ['fix', 'A fix after review', { moved: true }],
  ['same', 'Builder’s provider reviews', { wrote: ['claude-opus-5.5'] }],
  ['alt', 'Alternate builder', { wrote: ['mai-code-2', 'claude-opus-5.5'] }],
  ['high', 'High-risk change', { risk: 'high', wrote: ['gpt-6.2-sol'] }],
  ['pair', 'Two reviewers, one provider', { risk: 'high', wrote: ['gpt-6.2-sol'], r2: 'claude-sonnet-5.5' }],
  ['ci', 'Failed CI', { ci: false }],
  ['main', 'Broken main', { broken: true }],
].map(([id, label, set]) => [id, label, { ...BASE, ...set }]);

export const initial = CASES[0][2];

const key = (s) => ({ ...s, wrote: [...s.wrote].sort(), r2: s.risk === 'high' ? s.r2 : '' });
const same = (a, b) => Object.keys(BASE).every((k) => String(key(a)[k]) === String(key(b)[k]));

export const actions = {
  preset: (state, id) => CASES.find(([c]) => c === id)?.[2] ?? state,
  risk: (state, risk) => ({ ...state, risk }),
  // More than one model can have written commits; the last one cannot be deselected.
  wrote: (state, id) => {
    const rest = state.wrote.filter((x) => x !== id);
    if (rest.length === state.wrote.length) return { ...state, wrote: [...state.wrote, id] };
    return rest.length ? { ...state, wrote: rest } : state;
  },
  r1: (state, id) => ({ ...state, r1: id }),
  r2: (state, id) => ({ ...state, r2: id }),
  moved: (state, value) => ({ ...state, moved: value === 'yes' }),
  ci: (state, value) => ({ ...state, ci: value === 'green' }),
  broken: (state, value) => ({ ...state, broken: value === 'yes' }),
};

function check(state, models) {
  const provider = (id) => models.find((m) => m.id === id).provider;
  const wrote = state.wrote.map(provider);
  const clash = (id) => wrote.includes(provider(id));
  const high = state.risk === 'high';
  const checks = [];
  if (high) {
    const clashing = clash(state.r1) ? provider(state.r1) : provider(state.r2);
    checks.push({
      text: 'Neither reviewer’s provider wrote a commit',
      holds: !clash(state.r1) && !clash(state.r2),
      why: `A reviewer comes from ${clashing}, which also wrote a commit on this change, so the review is not independent.`,
    });
    checks.push({
      text: 'The two reviewers come from two providers',
      holds: provider(state.r1) !== provider(state.r2),
      why: `Both reviewers come from ${provider(state.r1)}. High-risk work requires two different providers.`,
    });
  } else {
    checks.push({
      text: 'The reviewer’s provider wrote none of the commits',
      holds: !clash(state.r1),
      why: `The reviewer comes from ${provider(state.r1)}, which also wrote a commit on this change, so the review is not independent.`,
    });
  }
  checks.push({
    text: high ? 'Both passes name the exact commit being landed' : 'The pass names the exact commit being landed',
    holds: !state.moved,
    why: high ? 'The passes cover an earlier commit. Both reviewers must check the fix first.' : 'The pass covers an earlier commit. The fix goes back to the reviewer first. This is the 82 of 204 case.',
  });
  checks.push({ text: 'CI is green on that commit', holds: state.ci, why: 'CI is not green on this exact commit. No review overrides a failed check.' });
  checks.push({ text: 'Main is not broken', holds: !state.broken, why: 'A main-broken bead is open. Until its fix lands, nothing else does, and this change is not that fix.' });
  return checks;
}

function group(label, act, options) {
  return `<div class="d-flex col gap-6" role="group" aria-label="${e(label)}">
<div class="fw-700 fs-15">${e(label)}</div>
<div class="d-flex wrap gap-8">
${options.map((o) => `<button type="button" class="opt" data-act="${act}" data-arg="${e(o.arg)}" aria-pressed="${o.on}"><span class="fw-600">${e(o.label)}</span><span class="mono fs-11">${e(o.sub ?? '')}</span></button>`).join('')}
</div>
</div>`;
}

export function render(state, props) {
  const { models } = props;
  const high = state.risk === 'high';
  const pick = (isOn) => models.map((m) => ({ arg: m.id, label: m.label, sub: m.provider, on: isOn(m.id) }));
  const checks = check(state, models);
  const failed = checks.find((c) => !c.holds);
  return `<div class="fx-1_4-1-440 minw-0 bg-white b-line r-14 p-22 d-flex col gap-14">
${group('Start from a case', 'preset', CASES.map(([id, label, set]) => ({ arg: id, label, on: same(state, set) })))}
<div class="bt-line"></div>
${group('Kind of change', 'risk', [
  { arg: 'std', label: 'Ordinary code', on: !high },
  { arg: 'high', label: 'High-risk code', on: high },
])}
${group('Commits written by · pick every model that wrote one', 'wrote', pick((id) => state.wrote.includes(id)))}
${group(high ? 'First reviewer' : 'Reviewed by', 'r1', pick((id) => state.r1 === id))}
${high ? group('Second reviewer', 'r2', pick((id) => state.r2 === id)) : ''}
${group('After the review passed', 'moved', [
  { arg: 'no', label: 'Nothing changed', on: !state.moved },
  { arg: 'yes', label: 'A fix was pushed', on: state.moved },
])}
${group('CI on that commit', 'ci', [
  { arg: 'green', label: 'Green', on: state.ci },
  { arg: 'red', label: 'Red', on: !state.ci },
])}
${group('Main', 'broken', [
  { arg: 'no', label: 'Green', on: !state.broken },
  { arg: 'yes', label: 'Broken', on: state.broken },
])}
</div>
<div class="fx-1-1-340 minw-0 bg-ink c-mist-3 r-14 p-24 d-flex col gap-14 as-start">
<div class="d-iflex ai-center gap-6 mono fs-13 c-mist">${icon('shield', 14, failed ? 'c-paper' : 'c-teal-bright')}Landing gate result</div>
<div data-verdict class="mono fs-52 lh-1 fw-600 ${failed ? 'c-paper' : 'c-teal-bright'}">${failed ? 'Refused' : 'Eligible'}</div>
<div data-why class="fs-16">${e(failed ? failed.why : 'Every check shown here holds. scripts/land would run its remaining checks before moving main to this commit.')}</div>
<div class="d-flex col gap-8 bt-night-line pt-14">
${checks.map((c) => `<div class="d-flex gap-12 jc-between ai-baseline fs-15"><span>${e(c.text)}</span><span class="mono fs-13 fw-600 nowrap ${c.holds ? 'c-teal-bright' : 'c-paper fails'}">${c.holds ? 'Holds' : 'Fails'}</span></div>`).join('\n')}
</div>
</div>`;
}

// The result card is repainted on every change, so the verdict is announced from a region outside it.
export function after(act, root) {
  const live = root.parentElement?.querySelector('[data-live="land"]');
  if (live) live.textContent = `${root.querySelector('[data-verdict]').textContent}. ${root.querySelector('[data-why]').textContent}`;
}
