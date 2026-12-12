// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { AREAS, AREA_COUNT, FORKS, FORK_COLS, STATIONS, UPSTREAM_STAGES } from './canvas-data.mjs';
import { e } from './html.mjs';

// The canvas body: the rail, the tab line, and one of Inbox, Forks, Activity, Sources or an Upstream list.

const GLYPHS = {
  down: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  sync: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
  branch: '<circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/><path d="M6 8v8M18 16V10a3 3 0 0 0-3-3h-4M13 5l-2 2 2 2"/>',
  merge: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="12" r="2"/><path d="M6 7v10M6 7c0 4 4 5 10 5"/>',
  env: '<rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="13" width="16" height="7" rx="2"/><path d="M8 7.5h.01M8 16.5h.01"/>',
  tag: '<path d="M3 12V4h8l10 10-7 7z"/><circle cx="7.5" cy="7.5" r="1"/>',
  bot: '<rect x="5" y="8" width="14" height="11" rx="2"/><path d="M12 4v4M9.5 13h.01M14.5 13h.01"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  person: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/>',
  pr: '<circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/><path d="M6 8v8M18 16v-6"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  alert: '<path d="M12 4l9 16H3zM12 10v4M12 17v.01"/>',
};

const glyph = (name, size = 16, cls = '') => `<svg class="sw-ic${cls ? ` ${cls}` : ''}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${GLYPHS[name]}</svg>`;

// The Copilot mark, from GitHub Octicons (MIT).
const COPILOT = '<path d="M7.998 15.035c-4.562 0-7.873-2.914-7.998-3.749V9.338c.085-.628.677-1.686 1.588-2.065.013-.07.024-.143.036-.218.029-.183.06-.384.126-.612-.201-.508-.254-1.084-.254-1.656 0-.87.128-1.769.693-2.484.579-.733 1.494-1.124 2.724-1.261 1.206-.134 2.262.034 2.944.765.05.053.096.108.139.165.044-.057.094-.112.143-.165.682-.731 1.738-.899 2.944-.765 1.23.137 2.145.528 2.724 1.261.566.715.693 1.614.693 2.484 0 .572-.053 1.148-.254 1.656.066.228.098.429.126.612.012.076.024.148.037.218.924.385 1.522 1.471 1.591 2.095v1.872c0 .766-3.351 3.795-8.002 3.795Zm0-1.485c2.28 0 4.584-1.11 5.002-1.433V7.862l-.023-.116c-.49.21-1.075.291-1.727.291-1.146 0-2.059-.327-2.71-.991A3.222 3.222 0 0 1 8 6.303a3.24 3.24 0 0 1-.544.743c-.65.664-1.563.991-2.71.991-.652 0-1.236-.081-1.727-.291l-.023.116v4.255c.419.323 2.722 1.433 5.002 1.433ZM6.762 2.83c-.193-.206-.637-.413-1.682-.297-1.019.113-1.479.404-1.713.7-.247.312-.369.789-.369 1.554 0 .793.129 1.171.308 1.371.162.181.519.379 1.442.379.853 0 1.339-.235 1.638-.54.315-.322.527-.827.617-1.553.117-.935-.037-1.395-.241-1.614Zm4.155-.297c-1.044-.116-1.488.091-1.681.297-.204.219-.359.679-.242 1.614.091.726.303 1.231.618 1.553.299.305.784.54 1.638.54.922 0 1.28-.198 1.442-.379.179-.2.308-.578.308-1.371 0-.765-.123-1.242-.37-1.554-.233-.296-.693-.587-1.713-.7Z"/><path d="M6.25 9.037a.75.75 0 0 1 .75.75v1.501a.75.75 0 0 1-1.5 0V9.787a.75.75 0 0 1 .75-.75Zm4.25.75v1.501a.75.75 0 0 1-1.5 0V9.787a.75.75 0 0 1 1.5 0Z"/>';
export const copilotMark = (size = 15) => `<svg width="${size}" height="${size}" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">${COPILOT}</svg>`;

/** Pull request and merge request numbers become links that leave the canvas. */
function linked(text) {
  return String(text).split(/((?:PR )?[#!]\d+)/).map((part, i) => (i % 2
    ? `<button type="button" class="sw-lnk" data-act="ext" data-arg="${e(part)}">${e(part)}<i aria-hidden="true">↗</i></button>`
    : e(part))).join('');
}

const stationName = (key) => STATIONS.find(([k]) => k === key)[1];

function rail(state, d) {
  const tiles = STATIONS.map(([key, name, g]) => {
    const label = key === 'env' ? '<span class="sw-short">Env</span><span class="sw-long">Environment</span>' : name;
    const [value, word, tone] = d.flow[key];
    const unread = value === '?';
    const counted = unread || tone === 'bad' || tone === 'warn' || (tone === '' && value !== '0');
    const badge = counted ? `<span class="sw-bdg ${unread ? 'warn' : tone}">${e(value)}</span>` : '';
    const tip = unread ? `${name}: ${word}` : `${name}: ${[/^\d/.test(value) ? value : '', word].filter(Boolean).join(' ')}`;
    return `<button type="button" class="sw-st ${tone}" data-act="station" data-arg="${key}" aria-pressed="${state.station === key}" title="${e(tip)}" aria-label="${e(tip)}"><span class="sw-tile">${glyph(g, 19)}${badge}</span><span class="sw-st-l">${label}</span></button>`;
  }).join('');
  return `<div class="sw-rail"><div class="sw-tiles">${tiles}</div>${readout(state, d)}</div>`;
}

const cell = ([label, value, sub, tone]) => `<div class="sw-met ${tone}"><span class="l">${e(label)}</span><b>${e(value)}</b><span class="w">${sub ? e(sub) : '&nbsp;'}</span></div>`;

// An Upstream count is also the way into its list.
const stageCell = (state, [label, value, sub, tone], stage) => `<button type="button" class="sw-met go ${tone}" data-act="up" data-arg="${stage}" aria-pressed="${state.up === stage}" title="List ${label.toLowerCase()}"><span class="l">${e(label)}${glyph('chev', 11)}</span><b>${e(value)}</b><span class="w">${sub ? e(sub) : '&nbsp;'}</span></button>`;

const listing = (state) => state.sources || upstreamOpen(state);
const upstreamOpen = (state) => state.station === 'up' && Boolean(state.up);

function readout(state, d) {
  const key = state.station;
  if (!key) return '';
  const at = (STATIONS.findIndex(([k]) => k === key) + 0.5) * 20;
  let body;
  if (key === 'env') {
    const env = d.env;
    body = `<p class="sw-rdv"><b>${e(env.version)}</b><span class="${env.tone}">${e(env.state)}</span></p><p class="sw-rdl">${e(env.line)}</p>`
      + `<button type="button" class="sw-tlb" data-act="timeline" aria-expanded="${state.timeline}">Last 24 hours${glyph('chev', 13)}</button>${state.timeline ? timeline(env) : ''}`;
  } else {
    const { line, cells } = d.readout[key];
    const draw = key === 'up' ? (c, i) => stageCell(state, c, UPSTREAM_STAGES[i]) : cell;
    body = `${line ? `<p class="sw-rdl">${e(line)}</p>` : ''}<div class="sw-mets${cells.length > 3 ? ' four' : ''}">${cells.map(draw).join('')}</div>`;
  }
  return `<div class="sw-rdo" style="--at:${at}%" role="group" aria-label="${stationName(key)} readout">${body}</div>`;
}

// Bar positions come from the timestamps: a leading y means yesterday.
function timeline(env) {
  const now = env.nowMin;
  const pos = (stamp) => {
    if (stamp === 'now') return 100;
    const [h, m] = stamp.replace('y', '').split(':').map(Number);
    const ago = stamp[0] === 'y' ? now + 1440 - (h * 60 + m) : now - (h * 60 + m);
    return Math.max(0, 100 - ago / 14.4);
  };
  const ticks = [0, 6, 12, 18]
    .map((hour) => [100 - (((now - hour * 60) + 1440) % 1440) / 14.4, `${String(hour).padStart(2, '0')}:00`])
    .filter(([x]) => x > 3 && x < 80);
  const lanes = env.lanes.map(([name, bars]) => `<div class="sw-ln"><span class="sw-ln-n">${name}</span><div class="sw-ln-t">${bars.map(([from, to, tone, label]) => {
    const x = pos(from);
    return `<b class="${tone}" style="left:${x}%;width:${Math.max(pos(to) - x, 0.8)}%" title="${e(`${label} · ${from.replace('y', 'yesterday ')} to ${to.replace('y', '')}`)}"></b>`;
  }).join('')}</div></div>`).join('');
  return `<div class="sw-tl">${lanes}<div class="sw-ax" aria-hidden="true">${ticks.map(([x, label]) => `<span style="left:${x}%">${label}</span>`).join('')}<span style="left:100%">now</span></div></div>`;
}

/** How far a read has got: a number while one runs, otherwise null. */
const progressOf = (state) => state.progress;

// One control for the last read: its time, and the way into Sources.
function readChip(state, d, narrow) {
  const n = progressOf(state);
  const running = n != null;
  const tip = running ? `Sources, reading ${n} of ${AREA_COUNT}` : `Sources, last read ${d.at}. ${d.gap ?? ''}`;
  const text = running ? `${n} of ${AREA_COUNT}` : narrow ? d.now : d.at;
  const cls = `sw-read${state.sources ? ' on' : ''}${d.gap ? ' gap' : ''}${running ? ' run' : ''}`;
  return `<button type="button" class="${cls}" data-act="sources" title="${e(tip)}" aria-label="${e(tip)}" aria-pressed="${Boolean(state.sources)}">${running ? glyph('refresh', 14) : d.gap ? glyph('alert', 14) : ''}<span>Sources<span class="sw-time">${e(text)}</span></span></button>`;
}

function tabLine(state, d, narrow) {
  const need = d.blocked.length + d.todo.length;
  const fresh = !state.activitySeen && d.log.some(([, events]) => events.some((event) => event[5]));
  const tab = (id, label, extra = '') => `<button type="button" role="tab" id="sw-t-${id}" class="sw-tab" data-act="tab" data-arg="${id}" aria-selected="${!listing(state) && state.tab === id}" tabindex="${state.tab === id ? 0 : -1}">${label}${extra}</button>`;
  return `<div class="sw-tabs"><span role="tablist" aria-label="Canvas views" class="sw-tablist">`
    + tab('inbox', 'Inbox', need ? `<span class="sw-chip ${d.blocked.length ? 'bad' : 'warn'}">${need}${d.todoIncomplete ? '+' : ''}</span>` : '')
    + tab('forks', 'Forks', `<span class="sw-chip">${FORKS.length}</span>`)
    + tab('activity', 'Activity', fresh ? '<i class="sw-new" title="New since you last looked"></i>' : '')
    + `</span>${readChip(state, d, narrow)}</div>`;
}

function card(state, d, item) {
  const open = Boolean(state.open[item.id]);
  const asked = (key) => Boolean(state.asked[key]);
  const members = item.members ? `<div class="sw-mem">${item.members.map((m) => {
    const key = `${item.id}:${m.where}`;
    return `<div class="sw-mm"><b>${e(m.where)}</b><span>${linked(m.detail)}</span><span class="w">${e(m.age)}</span><button type="button" class="sw-ma${asked(key) ? ' done' : ''}" data-act="ask" data-arg="${e(key)}" title="Ask Copilot about ${e(m.where)} only" aria-label="Ask Copilot about ${e(m.where)} only">${asked(key) ? glyph('check', 14) : copilotMark(14)}</button></div>`;
  }).join('')}</div>` : '';
  const body = open ? `<div class="sw-cb"><p>${e(item.say)}</p>${members}<dl>${item.evidence.map(([k, v]) => `<dt>${e(k)}</dt><dd>${linked(v)}</dd>`).join('')}</dl>`
    + `<button type="button" class="sw-ask${asked(item.id) ? ' done' : ''}" data-act="ask" data-arg="${item.id}">${asked(item.id) ? `${glyph('check', 15)} Accepted` : `${copilotMark(15)} ${item.members ? `Ask Copilot about all ${item.members.length}` : 'Ask Copilot'}`}</button></div>` : '';
  return `<div class="sw-card${item.members ? ' stack' : ''}"><button type="button" class="sw-ch" data-act="toggle" data-arg="${item.id}" aria-expanded="${open}">`
    + `${item.fresh ? `<i class="sw-new" title="New since you last looked, ${e(d.seen)}"></i>` : ''}${glyph(item.glyph, 16)}`
    + `<span class="sw-ct">${e(item.where)}<span> · ${e(item.what)}</span></span><span class="sw-cs${item.unread ? ' warn' : ''}${item.quiet ? ' quiet' : ''}">${e(item.status)}</span>`
    + `<span class="sw-cd">${e(item.detail)}</span><span class="sw-cw">${item.unread ? `<span class="sw-unread" title="${e(item.unread)}">${glyph('alert', 13)}</span>` : e(item.age)}</span>`
    + `<span class="sw-cc">${glyph('chev', 13)}</span></button>${body}</div>`;
}

export const countItems = (items) => items.reduce((n, item) => n + (item.count ?? 1), 0);

function group(state, d, id, name, tone, items, unit = '') {
  if (!items.length) return '';
  const count = countItems(items);
  const suffix = unit ? ` ${unit}${count === 1 ? '' : 's'}` : id === 'todo' && d.todoIncomplete ? '+' : '';
  const open = state.fold[id] ?? !id.endsWith('backlog');
  return `<div class="sw-g ${tone}"><button type="button" class="sw-gb" data-act="fold" data-arg="${id}" aria-expanded="${open}"><span class="sw-dot"></span>${name}<span class="n">${count}${suffix}</span>${glyph('chev', 13)}</button>`
    + `${open ? `<div class="sw-cards">${items.map((item) => card(state, d, item)).join('')}</div>` : ''}</div>`;
}

const gapNotice = (d) => d.gap ? `<button type="button" class="sw-gapn" data-act="sources">${glyph('alert', 14)}<span>${e(d.gap)}</span>${glyph('chev', 13)}</button>` : '';

function inbox(state, d) {
  return gapNotice(d) + group(state, d, 'blocked', 'Blocked', 'bad', d.blocked) + group(state, d, 'todo', 'To do', 'warn', d.todo) + group(state, d, 'later', 'Later', 'later', d.later);
}

function upstream(state, d) {
  const stage = state.up;
  const [title, kind, line] = d.upstream.note[stage];
  const head = `<div class="sw-swhd"><span><b>${title}</b> · ${kind}</span><button type="button" class="sw-back" data-act="up" data-arg="${stage}">Close</button></div>`;
  const unit = { open: 'MR', queued: 'commit', synced: 'PR' }[stage];
  const groups = d.upstream[stage];
  if (!groups) {
    const [gap, known] = d.upstream.unread[stage];
    return `${head}<button type="button" class="sw-gapn" data-act="sources">${glyph('alert', 14)}<span>${e(gap)}</span>${glyph('chev', 13)}</button>${known ? `<p class="sw-sub">${e(known)}</p>` : ''}`;
  }
  if (!groups.length) return `${head}<p class="sw-sub">Nothing queued. ${e(line)}</p>`;
  return `${head}<p class="sw-sub">${e(line)}</p>${groups.map(([name, items], i) => group(state, d, `up-${stage}-${name === 'Backlog' ? 'backlog' : i}`, name, 'later', items, unit)).join('')}`;
}

// A quiet cell requires coverage. Main here means branch checks, separate from PRs.
const required = {
  up: ['Upstream MRs', 'Upstream commits'], sync: ['Sync PRs'], int: ['Integration runs'],
  main: ['Main checks'], rel: ['Release PRs'], al: ['Code scanning'],
};

export function forkRows(d) {
  const alerts = d.later.find((item) => item.id === 'alr')?.members ?? [];
  return FORKS.map((fork) => {
    const cells = { ...d.forks[fork] };
    if (alerts.some((m) => m.where === fork)) cells.al = ['High', 'warn'];
    for (const [key, areas] of Object.entries(required)) {
      if (areas.some((area) => d.missed?.includes(area))) cells[key] = ['unknown', 'miss'];
    }
    const known = Object.values(cells).filter(([, tone]) => tone !== 'miss');
    const rank = known.some(([, tone]) => tone === 'bad') ? 3 : known.some(([, tone]) => tone === 'warn') ? 2 : known.length ? 1 : 0;
    return { fork, cells, rank };
  }).sort((a, b) => b.rank - a.rank);
}

function forks(state, d) {
  const rows = forkRows(d);
  const rest = rows.filter((row) => !row.rank);
  const row = ({ fork, cells }) => {
    const text = [];
    const squares = FORK_COLS.map(([key, name]) => {
      const [value, tone] = cells[key] ?? [key === 'main' ? 'passing' : 'clear', ''];
      if (tone) text.push(`${name} ${value}`);
      return `<i class="${tone}" title="${name}: ${e(value)}">${tone === 'miss' ? '?' : ''}</i>`;
    }).join('');
    return `<div class="sw-fk"><span class="nm">${fork}</span><span class="sw-sq" aria-hidden="true">${squares}</span><span class="ws">${e(text.join(' · ') || (d.gap ? 'Incomplete' : 'in step · passing'))}</span></div>`;
  };
  const open = state.fold.rest ?? false;
  const more = rest.length ? `<button type="button" class="sw-rest" data-act="fold" data-arg="rest" aria-expanded="${open}"><b>${rest.length} ${d.gap ? 'more forks' : 'forks clear'}</b><span>${d.gap ? 'coverage incomplete' : 'in step, passing'}</span>${glyph('chev', 14)}</button>` : '';
  return gapNotice(d)
    + `<div class="sw-fkh" aria-hidden="true">${FORK_COLS.map(([, name, g]) => `<span title="${name}">${glyph(g, 14)}</span>`).join('')}</div>`
    + `<div class="sw-list">${rows.filter((r) => r.rank).map(row).join('')}</div>` + more
    + (open ? `<div class="sw-list">${rest.map(row).join('')}</div>` : '');
}

function activity(d) {
  return d.log.map(([day, events]) => `<p class="sw-sec">${day}</p><div class="sw-list">${events.map(([time, who, what, result, tone, fresh]) => `<div class="sw-lg"><span class="t">${fresh ? '<i class="sw-new" title="New since you last looked"></i>' : ''}${time}</span><span class="w"><b>${e(who)}</b> · ${linked(what)}</span><span class="s ${tone}">${e(result)}</span></div>`).join('')}</div>`).join('');
}

function sources(state, d) {
  const n = progressOf(state);
  const running = n != null;
  const missed = running ? [] : d.missed || [];
  const missedIn = (areas) => areas.filter((area) => missed.includes(area)).length;
  const head = `<div class="sw-swhd"><span><b>Sources</b></span><button type="button" class="sw-ask" data-act="refresh"${running ? ' aria-disabled="true"' : ''}>${glyph('refresh', 15)} ${running ? 'Reading' : 'Refresh'}</button></div>`;
  const order = [...AREAS].sort((a, b) => missedIn(b[1]) / b[1].length - missedIn(a[1]) / a[1].length);
  let seen = 0;
  const index = new Map(AREAS.flatMap(([, areas]) => areas).map((area) => [area, seen++]));
  const identity = `<p class="sw-sub">Azure SPI · saved ${e(d.at)}<br><span class="mono fs-12">azure-spi / sample-1 / ${d.revision}</span></p>`;
  return head + identity + order.map(([source, areas]) => {
    const gone = missedIn(areas);
    const states = areas.map((area) => {
      if (missed.includes(area)) return 'miss';
      if (!running) return 'ok';
      const k = index.get(area);
      return k < n ? 'ok' : k === n ? 'run' : 'wait';
    });
    const all = states.every((s) => s === 'ok');
    const any = states.some((s) => s === 'run');
    const status = gone === areas.length ? `${glyph('alert', 13)} not read` : gone ? `${glyph('alert', 13)} ${gone} not read` : all ? `${glyph('check', 13)} read` : any ? 'reading' : 'waiting';
    const mark = { ok: glyph('check', 14), miss: glyph('alert', 14), run: `<span class="sw-spin">${glyph('refresh', 13)}</span>`, wait: '<i class="sw-wait"></i>' };
    return `<div class="sw-src${gone ? ' miss' : ''}"><div class="h"><b>${source}</b><span class="${gone ? 'miss' : all ? 'ok' : any ? 'run' : ''}">${status}</span></div>`
      + `${gone && d.missedWhy?.[source] ? `<p>${e(d.missedWhy[source])}</p>` : ''}${areas.map((area, k) => {
        const status = states[k];
        const when = running ? { ok: 'read', run: 'reading', wait: 'waiting' }[status]
          : status === 'miss' ? `Missed ${d.observed[source]} · last read ${d.lastGood[area]}` : d.observed[source];
        return `<div class="a ${status}"><span>${area}</span><span class="sw-when">${e(when)}</span>${mark[status]}</div>`;
      }).join('')}</div>`;
  }).join('');
}

/** The pinned top of the canvas: the rail and the tab line. */
export function canvasTop(state, d, narrow) {
  return rail(state, d) + tabLine(state, d, narrow);
}

/** The scrolling part of the canvas. */
export function canvasBody(state, d) {
  if (state.sources) return sources(state, d);
  if (upstreamOpen(state)) return upstream(state, d);
  if (state.tab === 'forks') return forks(state, d);
  if (state.tab === 'activity') return activity(d);
  return inbox(state, d);
}

/** The card, or the fork inside a stacked card, that an Ask Copilot button names. */
export function askSubject(d, key) {
  const [id, fork, extra] = key.split(':');
  const up = UPSTREAM_STAGES.flatMap((stage) => (d.upstream?.[stage] || []).flatMap(([, items]) => items));
  const item = [...(d.blocked || []), ...(d.todo || []), ...(d.later || []), ...up].find((x) => x.id === id);
  if (!item || extra !== undefined) return null;
  if (fork === undefined) {
    const members = item.members?.map((m) => [m.where, m.detail]) ?? [];
    return { question: item.ask, evidence: [...members, ...item.evidence] };
  }
  const member = item.members?.find((m) => m.where === fork);
  if (!member) return null;
  // A member's question and evidence must have the same scope.
  return { question: item.askMember(fork), evidence: [[fork, member.detail], ...(item.shareEvidence ? item.evidence : [])] };
}

// Inert illustrations share the interactive rendering without duplicating IDs or actions.
export const still = (html) => html.replace(/ (?:id|data-act|data-arg|tabindex|title)="[^"]*"/g, '');
