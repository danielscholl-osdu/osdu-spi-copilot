// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { ENV, FLEET, QUIET, RAIL, READING, SYNCED_NOTE, TODAY, UPSTREAM, service } from './canvas-data.mjs';
import { e } from './html.mjs';
import { icon } from './icons.mjs';

// The places inside the drawn canvas. Every list uses one row grammar: subject, what, a status
// word, an age. Rows that carry evidence open in place; rows that name a fork open its Service.

const chip = ([word, tone = '']) => `<span class="cs-status ${tone || 'plain'}">${e(word)}</span>`;
export const hm = (min) => (min >= 60 ? `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}` : `${min} min`);
export const draftKey = (row) => `draft:${row.cause ? row.fork : row.id}`;
const whenOf = (r, ctx) => (typeof r.when === 'function' ? r.when(ctx.reading) : r.when);

function blocksOf(row, ctx) {
  if (!row.cause) return row.blocks || [];
  return [
    ['Cause', row.cause],
    ['Known evidence', row.known(`${ctx.reading.day} ${ctx.reading.at}`)],
    ['Missing evidence', !ctx.partial ? 'None. Every source behind this claim was read.' : row.local ? 'None for this claim. GitLab was not read, but nothing here rests on it.' : `Nothing for this claim; GitHub proves it. Context not read: ${row.upstream[0]}, on GitLab.`, ctx.partial && !row.local ? 'nr' : 'mut'],
    ['Next step', row.next],
  ];
}

function askOf(row, ctx) {
  if (row.cause) {
    return {
      name: row.fork, scope: 'Service', question: row.question,
      evidence: ctx.partial ? row.evidence : [...row.evidence, row.upstream],
      omit: !ctx.partial ? '' : row.local ? `Left out: ${row.upstream[0]}. GitLab was not read; this claim does not rest on it.` : `Omitted: ${row.upstream[0]}. GitLab was not read; Copilot is told so with the evidence.`,
    };
  }
  return row.ask ? { name: row.fork || row.title, scope: ctx.scope, ...row.ask } : null;
}

// A draft keeps the evidence it was packed with; a different reading never swaps it.
function askPanel(state, key, live, ctx, gone = false) {
  const ask = state[`pack:${key}`] || live;
  const cap = state[`cap:${key}`] || ctx.sc;
  const was = READING[cap];
  const stale = cap !== ctx.sc;
  const repack = live && `<button type="button" data-act="repack" data-arg="${e(JSON.stringify({ k: key, p: live }))}" class="cs-inline">Re-pack</button>`;
  const packed = `${ask.evidence.length} rows · ${ask.omit ? '1 omitted' : 'nothing omitted'}`;
  const where = repack || `<span>${gone ? 'The row it was asked on is not in this reading.' : 'Re-pack from the row it was asked on.'}</span>`;
  return `<div class="b-azure r-8 p-10 d-flex col gap-8 bg-white">
<div class="d-flex wrap gap-4-10 jc-between ai-baseline"><span class="fw-600 d-iflex ai-center gap-6">${icon('sparkle', 13, 'c-copilot')}Ask about this</span><button type="button" data-act="keep" class="minh-32 p-0-8 b-0 bg-none c-host-muted">Keep draft</button></div>
<div class="d-flex wrap gap-0-8 host-mono fs-12 c-host-muted"><span class="nowrap">${e(ask.name)} · ${e(ask.scope)}</span><span class="nowrap">captured from the ${was.day} ${was.at} sweep</span></div>
${stale ? `<div class="cs-band"><span>Evidence from the ${was.day} ${was.at} sweep. The canvas now shows ${ctx.reading.day} ${ctx.reading.at}.</span>${where}</div>` : ''}
<textarea rows="3" aria-label="Your question, editable" data-model="${key}" class="b-host-line r-6 p-8 bg-host-surface c-host-ink resize-v w-full bbox">${e(state[key] ?? ask.question)}</textarea>
<div class="d-flex wrap gap-4-10 jc-between fs-12 c-host-muted"><span>Saved</span><span>Evidence · ${packed}</span></div>
<div class="cs-evidence b-host-line r-6 fs-12" role="group" aria-label="The evidence that would be sent with the question">
${ask.evidence.map(([what, fact]) => `<div><span class="c-host-muted">${e(what)}</span><span>${e(fact)}</span></div>`).join('\n')}
</div>
${ask.omit ? `<div class="bl-3-amber-line pl-8 c-amber-deep fs-12">${e(ask.omit)}</div>` : ''}
${state.confirm === key ? `<div class="cs-band" role="group" aria-label="Send older evidence?"><span>This sends evidence from ${was.day} ${was.at}.</span><span class="d-flex gap-8"><button type="button" data-act="sendas" class="cs-inline">Send as is</button>${repack || ''}</span></div>` : ''}
<div class="d-flex wrap gap-8 jc-between">
<button type="button" data-act="del" data-arg="${e(key)}" class="minh-40 p-0-10 b-0 bg-none c-red">Delete draft</button>
<span class="d-flex gap-8"><button type="button" data-act="copy" class="minh-40 p-0-14 r-6 b-host-line bg-host-surface c-host-ink fw-600">Copy</button><button type="button" data-act="send" data-arg="${stale ? e(key) : ''}" class="minh-40 p-0-16 r-6 b-azure bg-azure c-white fw-600">Send</button></span>
</div>
</div>`;
}

// The row a draft was asked on, as the current reading shows it, so Re-pack works from any list.
function liveAsk(state, key, ctx) {
  const subject = key.slice(6);
  const fork = state[`fork:${key}`];
  const todayRow = !ctx.calm && TODAY.flatMap((g) => g.rows).find((x) => x.fork === subject);
  if (todayRow) return askOf(todayRow, ctx);
  const pools = [];
  if (fork && ctx.sc !== 'first') pools.push(...Object.values(service(fork, ctx.sc).tabs).flat());
  if (ENV[ctx.sc]) pools.push({ rows: ENV[ctx.sc].runs }, { rows: borrowRowsOf(ENV[ctx.sc]) });
  if (UPSTREAM[ctx.sc]) for (const st of Object.values(UPSTREAM[ctx.sc])) for (const l of Object.values(st)) if (Array.isArray(l)) pools.push(...l);
  const hit = pools.flatMap((g) => g.rows || []).find((x) => x.id === subject && x.ask);
  return hit ? askOf(hit, { ...ctx, fork, scope: state[`pack:${key}`]?.scope || ctx.scope }) : null;
}

export function row(state, r, ctx) {
  const blocks = blocksOf(r, ctx);
  const ask = askOf(r, ctx);
  const opens = blocks.length > 0 || ask || r.draft;
  const open = opens && state.open === r.id;
  const when = whenOf(r, ctx);
  const lead = `<span class="cs-lead"><span class="fw-600">${e(r.title)}</span>${r.what ? ` <span class="c-host-muted">${e(r.what)}</span>` : ''}${r.sub ? `<span class="cs-sub">${e(r.sub)}</span>` : ''}</span>`;
  const right = `<span class="cs-right">${r.status ? chip(r.status) : ''}${when ? `<span class="cs-when">${e(when)}</span>` : ''}</span>`;
  const inner = lead + right;
  let head;
  if (opens) head = `<button type="button" class="cs-head" data-act="toggle" data-arg="${e(r.id)}" aria-expanded="${open}">${inner}</button>`;
  else if (r.fork && r.fork !== ctx.fork) head = `<button type="button" class="cs-head cs-link" data-act="fork" data-arg="${e(r.fork)}" aria-label="${e(`${r.title}, ${r.what || ''}. Opens ${r.fork}`)}">${inner}</button>`;
  else if (r.go) head = `<button type="button" class="cs-head cs-link" data-act="place" data-arg="${e(r.go)}">${inner}</button>`;
  else if (r.tab && ctx.fork) head = `<button type="button" class="cs-head cs-link" data-act="tab" data-arg="${e(r.tab)}">${inner}</button>`;
  else head = `<div class="cs-head">${inner}</div>`;
  const askArg = ask && JSON.stringify({ k: draftKey(r), f: r.fork || ctx.fork || '', p: ask });
  if (r.draft && open) return `<div class="cs-row open">${head}<div class="p-4-10-12 bt-host-line-soft">${askPanel(state, r.draft, r.gone ? null : liveAsk(state, r.draft, ctx), ctx, r.gone)}</div></div>`;
  const details = !open ? '' : `<div class="p-4-10-12 d-flex col gap-8 bt-host-line-soft">
${blocks.map(([k, v, tone]) => `<div class="${tone === 'nr' ? 'bl-3-amber-line pl-8 c-amber-deep' : tone === 'mut' ? 'c-host-muted' : ''}"><div class="fs-12${tone === 'nr' ? '' : ' c-host-muted'}">${e(k)}</div>${e(v)}</div>`).join('\n')}
${state.ask && ask ? askPanel(state, draftKey(r), ask, ctx) : `<div class="d-flex wrap gap-8">${ask ? `<button type="button" data-act="ask" data-arg="${e(askArg)}" class="minh-40 p-0-14 r-6 b-azure bg-white c-azure fw-600">Ask about this</button>` : ''}${r.fork && r.fork !== ctx.fork ? `<button type="button" data-act="fork" data-arg="${e(r.fork)}" class="minh-40 p-0-10 r-6 b-host-line bg-white c-host-ink">Open ${e(r.fork)} ›</button>` : ''}</div>`}
</div>`;
  return `<div class="cs-row${open ? ' open' : ''}">${head}${details}</div>`;
}

const RUN = { s: 'passed', f: 'failed', r: 'running', n: 'skipped' };
function runRow([name, bars]) {
  const last = bars.at(-1);
  const status = last === 'f' ? ['failed', 'bad'] : last === 'r' ? ['running', 'work'] : ['passed', 'plain'];
  const fails = [...bars].filter((b) => b === 'f').length;
  return `<div class="cs-row"><div class="cs-head"><span class="cs-lead"><span class="fw-600">${e(name)}</span><span class="cs-bars" role="img" aria-label="${e(`${bars.length} runs in 14 days, ${fails} failed, last ${RUN[last]}`)}">${[...bars].map((b) => `<i class="${b}"></i>`).join('')}</span></span><span class="cs-right">${chip(status)}</span></div></div>`;
}

const band = (text) => `<div class="cs-band">${icon('alert', 13)}<span>${e(text)}</span></div>`;

export function sections(state, secs, ctx, { fold = false, plusFor = [] } = {}) {
  return secs.map((s) => {
    const rows = s.rows || [];
    const n = s.runs ? s.runs.length : rows.length;
    const plus = ctx.partial && plusFor.includes(s.group) ? '+' : '';
    const count = !fold && (n || plus || /Blocked|To do/.test(s.group)) ? ` <span class="tnum">${n}${plus}</span>` : '';
    const win = s.win ? `<span class="cs-win">${icon('clock', 11)}${s.win}</span>` : '';
    const isOpen = !fold || (state.fold[s.group] ?? ctx.calm);
    const label = `<i class="cs-dot ${s.tone || ''}"></i>${e(s.group)}${count}${win}`;
    const head = fold
      ? `<h3 class="cs-hx"><button type="button" class="cs-sech cs-fold" data-act="fold" data-arg="${e(s.group)}" aria-expanded="${isOpen}">${label}<span class="cs-chev" aria-hidden="true">${isOpen ? '▾' : '▸'}</span>${isOpen ? '' : `<span class="cs-digest">${rows.map((r) => `${e(r.title)} <span class="${r.status?.[1] === 'nr' ? 'c-amber-deep fw-600' : r.status?.[1] === 'bad' ? 'c-red-deep fw-600' : 'c-host-ink'}">${e(r.status?.[0] || '')}</span>`).join(', ')}</span>`}</button></h3>`
      : `<h3 class="cs-sech">${label}</h3>`;
    if (!isOpen) return `<div class="d-flex col gap-6">${head}</div>`;
    const body = s.runs ? s.runs.map(runRow).join('\n') : rows.map((r) => row(state, r, ctx)).join('\n');
    const empty = !rows.length && !s.runs && !s.band ? `<div class="fs-13 c-host-muted">${e(s.empty || 'Nothing here.')}</div>` : '';
    return `<div class="d-flex col gap-6">${head}${s.note ? `<div class="fs-12 c-host-muted">${e(s.note)}</div>` : ''}${s.band ? band(s.band) : ''}${body}${empty}</div>`;
  }).join('\n');
}

// Tabs follow the ARIA pattern: one tab stop, arrows move between tabs, each owns a panel.
function tabs(group, label, items, selected, act) {
  return `<div class="cs-tabs" role="tablist" aria-label="${e(label)}">${items.map(([id, text, count]) => `<button type="button" role="tab" id="cs-t-${group}-${id}" aria-controls="cs-p-${group}" class="cs-tab" data-act="${act}" data-arg="${id}" aria-selected="${selected === id}" tabindex="${selected === id ? 0 : -1}">${text}${count ? ` ${count}` : ''}</button>`).join('')}</div>`;
}
const panel = (group, selected, body) => `<div role="tabpanel" id="cs-p-${group}" aria-labelledby="cs-t-${group}-${selected}" tabindex="0" class="cs-panel d-flex col gap-12">${body}</div>`;

const firstSweep = (what) => `<div class="d-flex col gap-10 p-8-0-4">
<div class="fs-15 fw-600 c-blue">Reading the fleet…</div>
<div class="d-flex gap-4" role="progressbar" aria-label="Areas read" aria-valuemin="0" aria-valuemax="11" aria-valuenow="4">
${Array.from({ length: 11 }, (_, i) => `<span class="cs-area${i < 4 ? ' done' : i === 4 ? ' now' : ''}"></span>`).join('')}
</div>
<div class="c-host-muted">4 of 11 areas read. Each one is saved as it finishes.</div>
<div class="c-host-muted">${e(what)}</div>
</div>`;

const title = (text, ctx, extra = '') => `<div class="d-flex wrap gap-6-12 ai-center jc-between">
<h2 class="cs-h" tabindex="-1">${e(text)}</h2>
<span class="d-flex gap-8 ai-center">${extra}${ctx.partial && !ctx.noGap ? '<button type="button" data-act="gap" class="minh-32 p-0-10 r-6 b-dash-amber-line bg-amber-tint c-amber-deep fw-600 fs-13">1 not read</button>' : ''}</span>
</div>`;

const rail = (rows) => `<div class="cs-rail b-host-line r-8 of-hidden">
${rows.map(([stage, value, tone, go]) => {
  const cls = tone === 'bad' ? 'c-red-deep fw-600' : tone === 'warn' || tone === 'nr' ? 'c-amber-deep fw-600' : 'c-host-ink';
  const inner = `<span class="c-host-muted">${stage}</span><span class="${cls}">${e(value)}${go ? ' <span class="c-host-muted" aria-hidden="true">›</span>' : ''}</span>`;
  const [act, arg] = go?.startsWith('tab:') ? ['tab', go.slice(4)] : ['place', go];
  const opens = act === 'tab' ? `the ${arg} tab` : go && `${go[0].toUpperCase()}${go.slice(1)}`;
  return go ? `<button type="button" data-act="${act}" data-arg="${arg}" aria-label="${e(`${stage}: ${value}. Opens ${opens}`)}">${inner}</button>` : `<div>${inner}</div>`;
}).join('\n')}
</div>`;

/* ---------- Today ---------- */

function forks(state, ctx) {
  const order = ['bad', 'warn', 'ok'];
  const fleet = [...FLEET[ctx.sc]].sort((a, b) => order.indexOf(a.state) - order.indexOf(b.state));
  const cell = ([w, tone]) => `<span class="cs-mcell ${tone}">${e(w)}</span>`;
  const word = { bad: ['Stopped', 'bad'], warn: ['To do', 'warn'], ok: [ctx.partial ? 'Main passing' : 'Passing', 'plain'] };
  const said = (f) => `${f.name}${f.note ? `, ${f.note}` : ''}. Queued ${f.queued[0] === '?' ? 'not read' : f.queued[0]}, sync PR ${f.sync[0]}, integration ${f.integration[0]}, main ${f.main[0]}. Opens ${f.name}`;
  return `<div class="cs-matrix" role="group" aria-label="Every fork, stopped first">
<div class="cs-mrow cs-mhead" aria-hidden="true"><span>Fork</span><span class="cs-mcell">Queued</span><span class="cs-mcell">Sync PR</span><span class="cs-mcell">Integration</span><span class="cs-mcell">Main</span><span class="cs-mstate">State</span></div>
${fleet.map((f) => `<button type="button" class="cs-mrow" data-act="fork" data-arg="${e(f.name)}" aria-label="${e(said(f))}"><span class="cs-mname"><span class="fw-600">${e(f.name)}</span>${f.note ? `<span class="cs-sub">${e(f.note)}</span>` : ''}</span>${cell(f.queued)}${cell(f.sync)}${cell(f.integration)}${cell(f.main)}<span class="cs-mstate">${chip(word[f.state])}${f.queued[1] === 'nr' ? `<span class="cs-mq">${e(f.queued[0])} queued</span>` : ''}</span></button>`).join('\n')}
</div>
${ctx.partial ? '<div class="fs-12 c-amber-deep">Queued is ? where only GitLab knows, and a lower bound where an open sync PR proves part of it.</div>' : ''}`;
}

export function today(state, ctx) {
  if (ctx.sc === 'first') return title('Today', ctx) + firstSweep('Counts appear when the whole sweep is saved, not before.');
  const lists = [['yours', 'Yours'], ['forks', 'Forks', '<span class="cs-cnt">13</span>']];
  const yours = `${ctx.calm ? `<div class="cs-calm">${icon('check', 18)}<span><b>No action needed</b><span class="c-host-muted"> · every source read at ${ctx.reading.at}</span></span></div>` : sections(state, TODAY, ctx, { plusFor: ['To do'] })}
${sections(state, QUIET[ctx.sc], ctx, { fold: true })}
${(() => { const d = draftRows(state, ctx); return d.length ? sections(state, [{ group: 'Drafts', tone: '', rows: d }], ctx) : ''; })()}
${ctx.partial ? '<div class="b-dash-amber-line r-8 p-8-10 c-amber-deep bg-amber-wash">GitLab upstream was not read: the glab sign-in has expired. More may be waiting to do; nothing blocked depends on GitLab.</div>' : ''}`;
  return `${title('Today', ctx)}
<div class="fs-15 fw-600 tnum ${ctx.partial ? 'c-amber-deep' : 'c-host-ink'}">${ctx.calm ? '0 blocked · 0 to do' : `2 blocked · 3${ctx.partial ? '+' : ''} to do`}</div>
${rail(RAIL[ctx.sc])}
${tabs('today', 'Today lists', lists, state.list, 'list')}
${panel('today', state.list, state.list === 'forks' ? forks(state, ctx) : yours)}`;
}

/* ---------- Service ---------- */

export function draftRows(state, ctx, keep = () => true) {
  return Object.keys(state).filter((k) => k.startsWith('draft:') && keep(k)).map((k) => {
    const cap = READING[state[`cap:${k}`]];
    const subject = k.slice(6);
    const gone = state[`cap:${k}`] !== ctx.sc && !liveAsk(state, k, ctx);
    return { id: `w-${k}`, draft: k, gone, title: 'Draft', what: state[k], sub: `${state[`pack:${k}`]?.name || subject} · captured ${cap.day} ${cap.at}`, status: gone ? ['not in reading', 'nr'] : ['saved', 'plain'], when: '' };
  });
}

const TABS = [['overview', 'Overview'], ['upstream', 'Upstream'], ['prs', 'PRs & issues'], ['runs', 'Runs'], ['security', 'Security'], ['work', 'Work']];
const isTodaySubject = (fork) => TODAY.some((g) => g.rows.some((r) => r.fork === fork));

export function serviceView(state, ctx) {
  const name = state.fork;
  const back = state.from === 'today' ? 'Today' : state.from[0].toUpperCase() + state.from.slice(1);
  const nav = `<div class="d-flex gap-12 ai-center"><button type="button" data-act="back" class="cs-crumb">‹ ${e(back)}</button>${state.from === 'today' && state.list === 'forks' ? '' : '<button type="button" data-act="allforks" class="cs-crumb">All forks</button>'}</div>`;
  const head = `${nav}${title(name, ctx, `<button type="button" data-act="ext" data-arg="Azure/osdu-spi-${e(name)} on GitHub" class="cs-ext">GitHub ↗</button>`)}`;
  if (ctx.sc === 'first') return head + firstSweep(`Nothing about ${name} is shown until its areas are read.`);
  const s = service(name, ctx.sc);
  const sctx = { ...ctx, fork: name, scope: 'Service' };
  const [line, tone] = s.line;
  const tab = state.tab;
  const drafts = draftRows(state, ctx, (k) => state[`fork:${k}`] === name);
  const work = [
    ...(drafts.length ? [{ group: 'Drafts', tone: '', rows: drafts }] : []),
    ...(s.tabs.work.length ? s.tabs.work : [{ group: 'Copilot sessions', tone: '', rows: [], empty: 'None linked. A session appears here only when it carries this fork’s evidence.' }]),
  ];
  const secs = tab === 'work' ? work : s.tabs[tab];
  const workN = drafts.length + (s.counts.work?.[0] || 0);
  const counts = { ...s.counts, work: workN ? [workN, 'q'] : null };
  const items = TABS.map(([id, label]) => [id, label, counts[id] ? `<span class="cs-cnt ${counts[id][1]}">${e(counts[id][0])}</span>` : '']);
  return `${head}
<div class="d-flex wrap gap-4-10 ai-baseline"><span class="host-mono fs-12 c-host-muted">Azure/osdu-spi-${e(name)} · ${e(s.ver)}</span><span class="cs-line ${tone}">${tone === 'ok' ? icon('check', 14) : tone === 'nr' ? icon('alert', 14) : ''}${e(line)}${tone === 'ok' ? `<span class="c-host-muted fw-400"> · read at ${ctx.reading.at}</span>` : ''}</span></div>
${rail(s.rail)}
<div class="fs-12 c-host-muted">Other PRs to main · ${e(s.doors)}</div>
${tabs('svc', name, items, tab, 'tab')}
${panel('svc', tab, sections(state, secs, sctx, { plusFor: tab === 'overview' ? ['To do'] : [] }))}`;
}

/* ---------- Environment ---------- */

const AXIS = [[720, '12:00'], [1080, '18:00'], [1440, '00:00'], [1800, '06:00']];
const clock = (m) => `${String(Math.floor((m % 1440) / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

const borrowRowsOf = (env) => [...env.borrows].reverse().map((b) => ({
  id: b.id, fork: b.fork, title: b.fork, what: b.run, status: b.tone === 'bad' ? ['failed', 'bad'] : ['green', 'ok'], when: hm(b.to - b.from),
  blocks: [['Window', `${clock(b.from)} to ${clock(b.to)}${b.from < 1440 ? ', yesterday' : ''} · ${hm(b.to - b.from)}`], ['Run', b.run]],
  ask: b.tone === 'bad' ? { question: `Did ${b.fork}'s run fail because of the environment or the change?`, evidence: [['Borrow', `${hm(b.to - b.from)}, failed`], ['Run', b.run], ['Smoke', 'green at 08:09, after the borrow']] } : null,
}));

const holdOf = (env, ctx) => (env.status[0] === 'In maintenance' ? { from: env.since, to: ctx.reading.now } : env.hold || null);

// One focusable control per event: runs on their lane, borrows on their fork's lane.
function timeline(state, env, ctx) {
  const start = ctx.reading.now - 1440;
  const pct = (m) => Math.max(0, Math.min(100, ((m - start) / 1440) * 100));
  const at = (b) => `left:${pct(b.from).toFixed(2)}%;width:${Math.max(pct(b.to) - pct(b.from), 0.7).toFixed(2)}%`;
  const bar = (b, cls, label) => `<button type="button" class="cs-bar ${cls}${state.open === b.id ? ' on' : ''}" style="${at(b)}" data-act="toggle" data-arg="${b.id}" aria-expanded="${state.open === b.id}" aria-label="${e(label)}" title="${e(label)}"></button>`;
  const mark = (b, cls, label) => `<span class="cs-bar ${cls}" style="${at(b)}" title="${e(label)}"></span>`;
  const hold = holdOf(env, ctx);
  const lane = (label, cad, content) => `<div class="cs-tl-lab">${e(label)}${cad ? `<small>${e(cad)}</small>` : ''}</div><div class="cs-tl-tr">${content}</div>`;
  const activity = [
    ...env.borrows.map((b) => mark(b, 'borrow', `${b.fork} borrowed ${hm(b.to - b.from)}`)),
    ...(hold ? [mark(hold, 'hold', `In maintenance ${hm(hold.to - hold.from)}`)] : []),
  ].join('');
  return `<div class="cs-tl" role="group" aria-label="Last 24 hours, ${clock(start)} to ${clock(ctx.reading.now)}">
${lane('Activity', '', activity)}
${env.lanes.map((l) => lane(l.name, l.cad, l.bars ? l.bars.map((b) => bar(b, b.tone, `${b.label}, ${clock(b.from)} to ${clock(b.to)}`)).join('') : `<span class="cs-tl-empty">${e(l.empty)}</span>`)).join('\n')}
<div class="cs-tl-lab cs-tl-sub">Forks</div><div></div>
${env.borrows.map((b) => lane(b.fork, '', bar(b, b.tone, `${b.fork}, ${b.run}, ${b.tone === 'bad' ? 'failed' : 'green'}, ${clock(b.from)} to ${clock(b.to)}`))).join('\n')}
<div></div><div class="cs-tl-axis" aria-hidden="true">${AXIS.filter(([m]) => m > start + 60).map(([m, l]) => `<span style="left:${pct(m).toFixed(2)}%">${l}</span>`).join('')}<span class="now">now</span></div>
</div>`;
}

export function environmentView(state, ctx) {
  const ext = '<button type="button" data-act="ext" data-arg="the osdu-spi-stack repository on GitHub" class="cs-ext">osdu-spi-stack ↗</button>';
  const head = title('Environment', { ...ctx, noGap: true }, ext);
  if (ctx.sc === 'first') {
    return `${head}
<div class="cs-envline"><span class="cs-status q dash">Usage unknown</span><span class="c-host-muted">Fork deployments not read yet</span></div>
<div class="b-dash-host r-8 p-12 c-host-muted fs-13">The timeline draws from real timestamps, so it waits for the first sweep. Until then this page never says Idle.</div>`;
  }
  const env = ENV[ctx.sc];
  const maint = env.status[0] === 'In maintenance';
  const borrowed = env.borrows.reduce((a, b) => a + b.to - b.from, 0);
  const hold = holdOf(env, ctx);
  const held = hold ? hold.to - Math.max(hold.from, ctx.reading.now - 1440) : 0;
  const ectx = { ...ctx, scope: 'Environment' };
  const borrowRows = borrowRowsOf(env);
  return `${head}
<div class="cs-envline"><span class="cs-status ${env.status[1] || 'q'}">${e(env.status[0])}</span><span class="tnum">${hm(ctx.reading.now - env.since)}</span><span class="c-host-muted">· ${maint ? `since ${clock(env.since)} · ` : ''}${e(env.reason)}</span></div>
${maint ? `<div class="fs-13">Waiting on it: ${env.waiting.map((f) => `<button type="button" class="cs-inline" data-act="fork" data-arg="${f}">${f}</button>`).join(', ')}, to re-run integration</div>` : `<div class="fs-13 c-host-muted host-mono">${e(env.facts)}</div>`}
${ctx.partial ? `<div class="cs-calm sm">${icon('check', 14)}<span class="c-host-muted">Every source this page reads was read. The GitLab gap does not reach it.</span></div>` : ''}
<div class="d-flex wrap gap-6-12 ai-center jc-between"><span class="fs-12 fw-600 c-host-muted upper ls-04">Last 24 hours</span><span class="cs-seg" role="group" aria-label="Range"><button type="button" aria-pressed="true">24 h</button><button type="button" data-act="range" aria-pressed="false">7 days</button></span></div>
<div class="fs-12 c-host-muted tnum">${env.borrows.length} borrows · ${hm(borrowed)} borrowed${held ? ` · ${hm(held)} maintenance` : ''} · ${hm(1440 - borrowed - held)} idle</div>
${timeline(state, env, ctx)}
<div class="cs-legend fs-12 c-host-muted"><span><i class="borrow"></i>borrowed</span>${hold ? '<span><i class="hold"></i>maintenance</span>' : ''}<span><i class="ok"></i>green</span>${env.borrows.some((b) => b.tone === 'bad') || maint ? '<span><i class="bad"></i>failed</span>' : ''}</div>
${sections(state, [{ group: 'Runs', win: '24h', tone: maint ? 'warn' : '', rows: env.runs }, { group: 'Borrows', win: '24h', tone: '', rows: borrowRows }], ectx)}`;
}

/* ---------- Upstream ---------- */

const STAGES = [['open', 'Open upstream'], ['queued', 'Queued'], ['synced', 'Synced']];

export function defaultStage(sc) {
  const c = UPSTREAM[sc]?.cells;
  if (!c) return 'queued';
  if (/bad|warn/.test(c.queued.tone)) return 'queued';
  if (/bad|warn/.test(c.synced.tone)) return 'synced';
  return 'open';
}

export function upstreamView(state, ctx) {
  if (ctx.sc === 'first') return title('Upstream', ctx) + firstSweep('Open upstream, Queued and Synced appear when the sweep is saved.');
  const u = UPSTREAM[ctx.sc];
  const stage = state.stage || defaultStage(ctx.sc);
  const lens = state.lens;
  const uctx = { ...ctx, scope: 'Upstream' };
  const secs = u[stage][lens];
  const calmLine = stage === 'queued' && ctx.calm ? `<div class="cs-calm">${icon('check', 18)}<span><b>No action needed</b><span class="c-host-muted"> · as of ${ctx.reading.at}</span></span></div>` : '';
  return `${title('Upstream', ctx)}
<div class="cs-stages" role="group" aria-label="Upstream changes by stage, from open to synced">
${STAGES.map(([id, label], i) => {
  const c = u.cells[id];
  return `${i ? '<span class="cs-arrow" aria-hidden="true">→</span>' : ''}<button type="button" class="cs-stage ${c.tone}" data-act="stage" data-arg="${id}" aria-pressed="${stage === id}"><span class="fs-12 c-host-muted">${label}</span><span class="cs-stage-v">${c.tone === 'nr' ? icon('alert', 12) : ''}${e(c.v)}</span><span class="fs-12 c-host-muted">${e(c.s)}</span></button>`;
}).join('')}
</div>
${tabs('up', 'Group by', [['fork', 'By fork'], ['change', 'By change']], lens, 'lens')}
${panel('up', lens, `${calmLine}${stage === 'synced' ? `<div class="fs-12 c-host-muted">${e(SYNCED_NOTE)}</div>` : ''}${sections(state, secs, uctx)}`)}`;
}
