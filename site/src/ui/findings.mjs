// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { AREAS, FINDINGS, SOURCES } from '../data/findings.mjs';
import { note, tag } from './evidence.mjs';
import { e } from './html.mjs';

// The four things a finding can mean for someone building on the host.
export const STANCES = [
  { name: 'Works', note: 'Seen working.', tone: 'c-teal-deep' },
  { name: 'Limit', note: 'The host says no, or sets a condition.', tone: 'c-ink' },
  { name: 'Measured', note: 'Numbers that shape the design.', tone: 'c-soft' },
  { name: 'Unproven', note: 'What SPI Watch needs from it is still open.', tone: 'c-amber-deep' },
];

export const count = (name) => FINDINGS.filter((f) => f.stance === name).length;

export const initial = { filter: 'All', area: 'All' };

export const actions = {
  filter: (state, name) => ({ ...state, filter: name }),
  area: (state, name) => ({ ...state, area: name }),
  show: (_, name) => ({ filter: name, area: 'All' }),
  reset: () => initial,
};

const matching = (state) => FINDINGS.filter((f) => (state.filter === 'All' || f.stance === state.filter) && (state.area === 'All' || f.area === state.area));

// The count is announced from a live region outside the repainted root, so screen readers hear each change.
export function after(act, root, arg, state) {
  const status = document.getElementById('fd-status');
  if (status) status.textContent = `${matching(state).length} of ${FINDINGS.length} findings shown`;
  if (act === 'show') {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.querySelector('#every')?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
    root.querySelector('#catalog-h')?.focus({ preventScroll: true });
  }
  if (act === 'reset' && arg === 'clear') root.querySelector('[data-act="filter"]')?.focus();
}

// Links elsewhere on the page can open the catalog on an outcome, and a finding link must land on a visible card.
export function start({ root, dispatch }) {
  const known = new Set(FINDINGS.map((f) => `#${f.id.toLowerCase()}`));
  const hidden = (hash) => known.has(hash) && !root.querySelector(hash);
  const samePage = (a) => a.pathname.replace(/\.html$/, '') === location.pathname.replace(/\.html$/, '');
  document.addEventListener('click', (event) => {
    const show = event.target.closest('[data-show]');
    if (show && !root.contains(show)) {
      event.preventDefault();
      dispatch('show', show.dataset.show);
      return;
    }
    // Clear the filters before the browser follows a link to a hidden card, even when the hash is unchanged.
    const link = event.target.closest('a[href*="#f"]');
    if (link && samePage(link) && hidden(link.hash)) dispatch('reset', 'link');
  });
  const reveal = () => {
    if (!hidden(location.hash)) return;
    dispatch('reset', 'link');
    document.querySelector(location.hash)?.scrollIntoView({ block: 'start' });
  };
  window.addEventListener('hashchange', reveal);
  reveal();
}

const source = (key) => {
  const [label, href] = SOURCES[key];
  return href ? `<a href="${e(href)}">${e(label)}</a>` : e(label);
};

function card(f) {
  return `<article id="${f.id.toLowerCase()}" class="finding finding-${f.stance.toLowerCase()}">
<div class="fd-top"><span class="mono fs-12 c-muted">${e(f.id)} · ${e(f.area)}</span><span class="ev-row">${f.ev.map(tag).join('')}${f.qual ? note(f.qual) : ''}</span></div>
<h4 class="fd-title">${e(f.title)}</h4>
<p class="fd-fact">${e(f.fact)}</p>
<p class="fd-so"><b>For SPI Watch:</b> ${e(f.so)}</p>
<div class="fd-foot">${f.how ? `<span>${e(f.how)}</span>` : ''}<span>Source: ${f.src.map(source).join(', ')}</span></div>
</article>`;
}

const pills = (act, label, options, current) => `<div class="fd-filter" role="group" aria-label="Filter by ${label.toLowerCase()}"><span class="fd-flabel">${label}</span>
${options.map(([name, n]) => `<button type="button" class="pill p-0-14${n ? '' : ' is-zero'}" data-act="${act}" data-arg="${e(name)}" aria-pressed="${current === name}">${e(name)} · ${n}</button>`).join('')}
</div>`;

export function render(state) {
  const inArea = FINDINGS.filter((f) => state.area === 'All' || f.area === state.area);
  const match = matching(state);
  const groups = STANCES.map((s) => ({ ...s, list: match.filter((f) => f.stance === s.name) })).filter((g) => g.list.length);
  const outcomes = [['All', inArea.length], ...STANCES.map((s) => [s.name, inArea.filter((f) => f.stance === s.name).length])];
  const inOutcome = FINDINGS.filter((f) => state.filter === 'All' || f.stance === state.filter);
  const areas = [['All', inOutcome.length], ...AREAS.map((a) => [a, inOutcome.filter((f) => f.area === a).length])];
  const filtered = state.filter !== 'All' || state.area !== 'All';
  return `<section id="every" class="mw-1120 mx-auto p-56-32 d-flex col gap-18">
<div class="d-flex col gap-10">
<div class="mono fs-12 ls-08 upper c-azure">Explore the evidence</div>
<h2 id="catalog-h" tabindex="-1" class="m-0 fs-34 lh-1_15 ls-n01">The findings catalog</h2>
<p class="m-0 c-soft">The outcome is what a finding means for a builder. The tag is how we know it.</p>
</div>
<div class="d-flex col gap-10">
${pills('filter', 'Outcome', outcomes, state.filter)}
${pills('area', 'Area', areas, state.area)}
</div>
<div class="d-flex wrap gap-12 ai-center"><span class="mono fs-13 c-muted">${match.length} of ${FINDINGS.length} findings</span>${filtered ? '<button type="button" class="fd-clear" data-act="reset" data-arg="clear">Clear filters</button>' : ''}</div>
${groups.map((g) => `<div class="d-flex col gap-12 mt-10">
<div class="d-flex wrap gap-4-14 ai-baseline"><h3 class="m-0 fs-20 fw-700 ${g.tone}">${g.name} · ${g.list.length}</h3><span class="c-soft fs-15">${e(g.note)}</span></div>
<div class="d-grid cols-fill-320 gap-14">
${g.list.map(card).join('\n')}
</div>
</div>`).join('\n')}
${groups.length ? '' : '<p class="m-0 c-soft">No finding has that outcome in that area.</p>'}
</section>`;
}
