// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

// The epic board behind the spi-beads canvas, worked out from derive()'s view: each epic's
// state, its beads as a strip and as bars on a calendar, each bead's story from the times the
// tracker records, the safety signals, and the few process measures the record supports.
// Usage comes only from the records seat runs leave (usage.mjs); nothing here estimates it.

import { DAY, WEEK_DAYS, splitModels } from './derive.mjs';
import { runsOf, usageByWeek, usageOf } from './usage.mjs';

const ms = (v) => {
  const t = Date.parse(v ?? '');
  return Number.isFinite(t) ? t : null;
};
const str = (v) => (v == null ? '' : String(v).trim());
const iso = (t) => (t == null ? null : new Date(t).toISOString());
const round = (v) => Math.round(v * 1e4) / 1e4;
const numTail = (id) => id.split(/[.-]/).map((p) => (/^\d+$/.test(p) ? p.padStart(6, '0') : p)).join('.');
const commentsOf = (x) => (x.comments ?? []).filter((c) => c && typeof c === 'object');

export const KIND_ORDER = ['landed', 'closed', 'broken', 'working', 'you', 'idle', 'ready', 'notstarted'];
export const EPIC_ORDER = ['accepted', 'accept', 'building', 'approval', 'notstarted'];
export const WEEKS = 8;

// Where a bead sits on its epic's strip. In flight at build, review or fix means an agent seat
// has claimed it; the tracker can't tell whether that agent is running right now.
export function beadKind(x, youNow = new Set()) {
  if (x.mainBroken) return 'broken';
  if (x.closed) return x.place === 'landed' ? 'landed' : 'closed';
  if (youNow.has(x.id)) return 'you';
  if (x.place === 'flight') return x.stage === 'ready' && !x.landingUnfinished ? 'idle' : 'working';
  if (x.place === 'blocked' || x.place === 'deferred') return 'idle';
  return 'notstarted';
}

// accept: every bead in it is closed, but the epic is still open.
export function epicState(s) {
  if (s.closed) return 'accepted';
  if (!s.total) return 'notstarted';
  if (!s.approved) return 'approval';
  if (!s.open) return 'accept';
  return 'building';
}

export function epicTitle(title) {
  const t = str(title).replace(/^\[epic\]\s*/i, '');
  const name = t.replace(/^slice\s+\d+\s*[:\-–—]\s*/i, '') || t;
  return name.charAt(0).toUpperCase() + name.slice(1);
}

// The epic's own acceptance text, or the "Done when" paragraph of its description.
export function doneWhen(b) {
  if (str(b.acceptance_criteria)) return b.acceptance_criteria;
  const m = /^[ \t]*done when\b:?\s*([\s\S]*?)(?=\n\s*\n|$(?![\s\S]))/im.exec(str(b.description).replace(/\r\n?/g, '\n'));
  return m ? m[1].charAt(0).toUpperCase() + m[1].slice(1) : '';
}

function summaryOf(text, max = 220) {
  const line = str(text).split(/\r?\n/).map((l) => l.trim()).find(Boolean) ?? '';
  return line.length <= max ? line : `${line.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
}

// Builds and reviews each model is recorded for; counts, not hours.
export function modelsOf(beads, seats) {
  const m = new Map();
  const add = (raw, role) => {
    const id = str(raw);
    if (!id) return;
    const seat = seats?.models && Object.hasOwn(seats.models, id) ? seats.models[id] : null;
    const r = m.get(id) ?? { id, label: str(seat?.label) || id, vendor: str(seat?.vendor) || null, built: 0, reviewed: 0 };
    r[role]++;
    m.set(id, r);
  };
  for (const x of beads) {
    for (const b of splitModels(x.md['build.model'])) add(b, 'built');
    add(x.md['review.model'], 'reviewed');
    add(x.md['review2.model'], 'reviewed');
  }
  return [...m.values()].sort((a, b) => (b.built + b.reviewed) - (a.built + a.reviewed) || b.built - a.built || a.label.localeCompare(b.label));
}

// Only open work runs to the read. An axis bound is never evidence of a bead event.
export function calendarOf(e, kids, NOW) {
  const end = e.closed ? ms(e.b.closed_at) : NOW;
  const ranges = [];
  let begin = null;
  for (const x of kids) {
    const created = ms(x.b.created_at);
    const started = ms(x.b.started_at);
    const stop = x.closed ? ms(x.b.closed_at) : NOW;
    if (started != null) {
      if ((created != null && started < created) || started > (stop ?? NOW)) continue;
      if (begin == null || started < begin) begin = started;
    } else if (x.b.started_at != null || x.place === 'flight' || x.place === 'landed') continue;
    if (created == null || stop == null || stop < created || stop > NOW) continue;
    ranges.push({ x, created, started, stop });
  }
  const span = begin != null && end != null && begin <= end && end <= NOW
    ? { from: iso(begin), to: iso(end), ms: end - begin, open: !e.closed } : null;
  if (!ranges.length) return { span, axis: null, bars: {} };
  const from = Math.min(...ranges.map((r) => r.created));
  const to = Math.max(end != null && end <= NOW ? end : -Infinity, ...ranges.map((r) => r.stop));
  const len = Math.max(to - from, 1);
  const f = (t) => round((t - from) / len);
  const bars = {};
  for (const { x, created, started, stop } of ranges) {
    bars[x.id] = {
      wait: [f(created), f(started ?? stop)],
      claimed: started == null ? null : [f(started), f(stop)],
      ticks: commentsOf(x).map((c) => ms(c.created_at)).filter((t) => t != null && t >= from && t <= to).map(f),
      open: !x.closed,
    };
  }
  return { span, axis: { from: iso(from), to: iso(to), open: !e.closed }, bars };
}

// One entry per calendar day of the epic's span. 0: no bead was claimed that day. 1: a bead was
// claimed. 2: a claim, comment or closure was also recorded that day. A claim says an agent
// seat held the bead, not that an agent ran.
export const MAX_DAYS = 366;
const localDay = (t) => new Date(t).setHours(0, 0, 0, 0);
export function activityOf(kids, span, NOW, dayOf = localDay) {
  if (!span) return null;
  const from = ms(span.from), to = ms(span.to);
  const starts = [];
  for (let d = dayOf(from); d <= to && starts.length <= MAX_DAYS; d = dayOf(d + DAY + 2 * 36e5)) starts.push(d);
  if (starts.length > MAX_DAYS) return null;
  const level = starts.map(() => 0);
  const idx = (t) => starts.findLastIndex((d) => d <= t);
  const mark = (t) => { if (t != null && t >= from && t <= to) level[idx(t)] = 2; };
  for (const x of kids) {
    const started = ms(x.b.started_at);
    const stop = x.closed ? ms(x.b.closed_at) : NOW;
    if (started != null && stop != null && started <= stop && started <= to && stop >= from) {
      for (let i = idx(Math.max(started, from)); i <= idx(Math.min(stop, to)); i++) level[i] = Math.max(level[i], 1);
      mark(started);
    }
    if (x.closed) mark(ms(x.b.closed_at));
    for (const c of commentsOf(x)) mark(ms(c.created_at));
  }
  return { days: starts.map((d, i) => ({ at: iso(d), level: level[i] })), recorded: level.filter((l) => l === 2).length };
}

// Open beads an agent seat holds, or that sit blocked or waiting to land. Beads waiting on the
// maintainer are asks, not listed here. Stuck first, then the longest since a recorded event.
export function nowOf(beads, kinds, stories) {
  const rank = { broken: 0, idle: 1, working: 2 };
  return beads
    .filter((x) => !x.epic && !x.closed && (kinds[x.id] === 'broken' || ((x.place === 'flight' || x.place === 'blocked') && kinds[x.id] !== 'you')))
    .map((x) => ({ id: x.id, epic: x.slice ?? null, kind: kinds[x.id], idle: stories[x.id]?.idle ?? null }))
    .sort((a, b) => rank[a.kind] - rank[b.kind] || (b.idle ?? -1) - (a.idle ?? -1) || numTail(a.id).localeCompare(numTail(b.id)));
}

// A bead's story is only what the tracker timestamps: opened, claimed, each comment, closed.
// gap is the time since the event before; comment events point into the bead's comments.
const STEP = { opened: 0, claimed: 1, comment: 2, closed: 3 };
export function storyOf(x, NOW) {
  const events = [];
  const add = (at, kind, extra = {}) => {
    const t = ms(at);
    if (t != null) events.push({ t, kind, ...extra });
  };
  add(x.b.created_at, 'opened');
  add(x.b.started_at, 'claimed', { by: splitModels(x.md['build.model']) });
  commentsOf(x).forEach((c, i) => add(c.created_at, 'comment', { i }));
  if (x.closed) add(x.b.closed_at, 'closed');
  events.sort((a, b) => a.t - b.t || STEP[a.kind] - STEP[b.kind] || (a.i ?? 0) - (b.i ?? 0));
  let prev = null;
  const out = events.map(({ t, ...e }) => {
    const r = { ...e, at: iso(t), gap: prev == null ? null : t - prev };
    prev = t;
    return r;
  });
  return {
    events: out,
    open: !x.closed,
    idle: !x.closed && prev != null ? Math.max(0, NOW - prev) : null,
    comments: x.commentsNotRead ? 'unread' : x.fullText ? 'kept' : 'outside',
  };
}

// since: a decision waits from when it was opened, a breakdown from its newest bead.
// impact: what is known to wait on the answer. beads and landings are null when a cycle or
// a missing bead makes the count unprovable, which is not the same as zero.
function askOf(y, D, kidsOf) {
  const x = D.get(y.id);
  let since = null;
  if (y.reasons.includes('breakdown')) since = Math.max(...(kidsOf.get(x.id) ?? []).map((id) => ms(D.get(id).b.created_at) ?? -Infinity));
  else if (x.decision) since = ms(x.b.created_at);
  let impact;
  if (y.reasons.includes('breakdown')) {
    const epicsAfter = x.dependents.filter((id) => D.get(id).epic && !D.get(id).closed);
    impact = { kind: 'plan', beads: (kidsOf.get(x.id) ?? []).filter((id) => !D.get(id).closed).length, landings: 0, gates: epicsAfter };
  } else {
    impact = { kind: x.stage === 'ready' ? 'landing' : 'work', beads: x.holdsUp ?? null, landings: x.holdsLandings ?? null, gates: x.gates ?? [] };
  }
  return { id: y.id, reasons: y.reasons, epic: x.epic ? x.id : x.slice ?? null, since: Number.isFinite(since) ? iso(since) : null, impact };
}

export function impactScore(i) {
  if (i.beads == null || i.landings == null) return null;
  return i.beads + i.landings + i.gates.length + (i.kind === 'landing' ? 1 : 0);
}

// Known impact first, largest first; then unknown; then nothing known to wait. Older asks
// break ties.
export function byImpact(a, b) {
  const rank = (s) => (s == null ? 1 : s > 0 ? 0 : 2);
  const A = impactScore(a.impact), B = impactScore(b.impact);
  return rank(A) - rank(B) || (B ?? 0) - (A ?? 0) || (ms(a.since) ?? Infinity) - (ms(b.since) ?? Infinity) || a.id.localeCompare(b.id, undefined, { numeric: true });
}

// The epic's acceptance criteria exactly as written: list items, with a checkbox's state only
// where the text itself carries one, and any other text as paragraphs. Nothing is inferred.
export function criteriaOf(text) {
  const out = [];
  let para = null, item = null;
  for (const raw of str(text).replace(/\r\n?/g, '\n').split('\n')) {
    const m = /^\s*(?:[-*+]|\d+[.)])\s+(?:\[([ xX])\]\s*)?(.*)$/.exec(raw);
    if (m) {
      para = null;
      item = { kind: 'item', text: m[2].trim(), checked: m[1] == null ? null : m[1] !== ' ' };
      out.push(item);
    } else if (!raw.trim()) {
      para = null;
      item = null;
    } else if (item && /^\s/.test(raw)) {
      item.text = `${item.text} ${raw.trim()}`.trim();
    } else {
      item = null;
      const line = raw.trim().replace(/^#+\s*/, '');
      if (para) para.text = `${para.text} ${line}`;
      else { para = { kind: 'text', text: line }; out.push(para); }
    }
  }
  return out.filter((c) => c.text);
}

// Where each of an epic's beads is in the factory right now.
export function flowOf(kids) {
  const f = { build: [], review: [], fix: [], ready: [], landing: [], unknown: [], landed: [] };
  for (const x of kids) {
    if (x.place === 'landed') f.landed.push(x.id);
    else if (x.place !== 'flight') continue;
    else if (x.landingUnfinished) f.landing.push(x.id);
    else (f[x.stage] ?? f.unknown).push(x.id);
  }
  return f;
}

function statusOf(d) {
  const L = d.lamps;
  return {
    mainBroken: L.mainBroken, ci: L.ci.state, seatsRead: L.seatsRead,
    vendor: { same: L.vendor.same, unknown: L.vendor.unknown, differ: L.vendor.differ.length },
    landingUnfinished: [...d.beads.values()].filter((x) => x.landingUnfinished).map((x) => x.id),
    commentsNotRead: L.coverage.notRead.length,
    warnings: d.hygiene.open.length + d.hygiene.graph.length,
  };
}

// land.sha confirms a landing, not when it happened. Only the closure is timestamped.
export function insightsOf(d, NOW) {
  const work = [...d.beads.values()].filter((x) => !x.epic);
  const landed = work.filter((x) => x.place === 'landed');
  const week = WEEK_DAYS * DAY;
  const closuresByWeek = Array.from({ length: WEEKS }, (_, i) => ({ from: iso(NOW - (WEEKS - i) * week), n: 0 }));
  const weekOf = (t) => { const k = t == null || t > NOW ? WEEKS : Math.floor((NOW - t) / week); return k < WEEKS ? WEEKS - 1 - k : null; };
  const spans = [];
  let undated = 0;
  for (const x of landed) {
    const closed = ms(x.b.closed_at);
    if (closed == null || closed > NOW) { undated++; continue; }
    const k = weekOf(closed);
    if (k != null) closuresByWeek[k].n++;
    const claimed = ms(x.b.started_at);
    if (claimed != null && claimed <= closed) spans.push(closed - claimed);
  }
  spans.sort((a, b) => a - b);
  const mid = spans.length >> 1;
  const median = !spans.length ? null : spans.length % 2 ? spans[mid] : (spans[mid - 1] + spans[mid]) / 2;
  const verdicts = { pass: 0, other: 0, second: 0 };
  for (const x of work) {
    for (const k of ['review.verdict', 'review2.verdict']) {
      const v = str(x.md[k]).toLowerCase();
      if (v) verdicts[v === 'pass' ? 'pass' : 'other']++;
    }
    if (str(x.md['review2.verdict'])) verdicts.second++;
  }
  return { landed: landed.length, undated, closuresByWeek, claimToClose: { median, n: spans.length }, verdicts, models: modelsOf(work, d.seats), usage: usageOf([...d.beads.values()], d.seats), usageByWeek: usageByWeek([...d.beads.values()], WEEKS, weekOf) };
}

const DECISION = ['decision', 'decision-later', 'missing-blocker'];
const ACTIVE = ['building', 'accept'];

// Where a decision belongs and whether leaving it open stops work now. The walk stops at an epic:
// what waits inside a gated epic is that epic's business. Anything else asked of the maintainer
// (a plan, a sign-off, a landing) always stops work.
export function placeAsks(asks, later, epics, D, kinds) {
  const byId = new Map(epics.map((e) => [e.id, e]));
  const order = (id) => epics.findIndex((e) => e.id === id);
  const agentWork = (e) => e.beads.some((id) => { const x = D.get(id); return !x.closed && !x.decision && kinds[id] !== 'you' && x.place !== 'deferred'; });
  const idle = !epics.some((e) => ACTIVE.includes(e.state) && agentWork(e));
  const next = epics.find((e) => !ACTIVE.includes(e.state) && e.state !== 'accepted')?.id;
  const place = (a, waits) => {
    const x = D.get(a.id);
    if (!a.reasons.some((r) => DECISION.includes(r))) return { ...a, target: a.epic, due: true };
    const beads = new Set(), gates = new Set(), todo = [x.id], seen = new Set(todo);
    while (todo.length) {
      for (const id of D.get(todo.pop()).dependents) {
        const y = D.get(id);
        if (!y || y.closed || seen.has(id)) continue;
        seen.add(id);
        if (y.epic) { gates.add(id); continue; }
        if (!y.decision) beads.add(id);
        todo.push(id);
      }
    }
    const slices = [...gates, ...[...beads].map((id) => D.get(id).slice).filter(Boolean)].filter((id) => byId.has(id)).sort((p, q) => order(p) - order(q));
    const target = x.slice ?? slices[0] ?? null, state = byId.get(target)?.state;
    const holdsActive = [...beads].some((id) => { const s = D.get(id).slice; return !s || ACTIVE.includes(byId.get(s)?.state); });
    const due = !waits && (x.holdsUp == null || holdsActive || (x.slice ? ACTIVE.includes(state) && !agentWork(byId.get(target)) : ACTIVE.includes(state) || (target != null && target === next && idle)));
    const holds = x.dependents.filter((id) => { const y = D.get(id); return y && !y.closed && !y.epic && !y.decision; });
    return { ...a, target, due, holds, impact: x.slice || x.holdsUp == null ? a.impact : { ...a.impact, beads: beads.size, gates: [...gates] } };
  };
  return { asks: asks.map((a) => place(a, false)), later: later.map((a) => place(a, true)) };
}

export function boardOf(d) {
  const NOW = d.now.getTime();
  const D = d.beads;
  const youNow = new Set(d.you.now.map((y) => y.id));
  const kinds = {};
  for (const x of D.values()) if (!x.epic) kinds[x.id] = beadKind(x, youNow);
  const kidsOf = new Map(d.slices.map((s) => [s.id, s.kids]));
  let asks = d.you.now.map((y) => askOf(y, D, kidsOf)).sort(byImpact);
  let later = d.you.later.map((y) => askOf(y, D, kidsOf)).sort(byImpact);
  const key = (x) => [KIND_ORDER.indexOf(kinds[x.id]), (x.closed ? ms(x.b.closed_at) : ms(x.b.started_at) ?? ms(x.b.created_at)) ?? Infinity, numTail(x.id)];
  const byKey = (a, b) => {
    const A = key(a), B = key(b);
    return A[0] - B[0] || A[1] - B[1] || A[2].localeCompare(B[2]);
  };
  const epics = d.slices.map((s) => {
    const e = D.get(s.id);
    const kids = s.kids.map((id) => D.get(id));
    const cal = calendarOf(e, kids, NOW);
    return {
      id: s.id, num: s.num, name: s.name, label: s.num != null ? `Epic ${s.num}` : s.name,
      title: epicTitle(e.b.title), summary: summaryOf(str(e.md['epic.summary']) || e.b.description), state: epicState(s),
      approved: s.approved, closedAt: s.closed ? iso(ms(e.b.closed_at)) : null,
      total: s.total, landed: s.landed, closedNoLanding: s.closedNoLanding, open: s.open, inFlight: s.inFlight,
      beads: kids.map((x) => x.id), span: cal.span, axis: cal.axis, bars: cal.bars,
      activity: activityOf(kids, cal.span, NOW),
      models: modelsOf(kids, d.seats), usage: usageOf([e, ...kids], d.seats), asks: asks.filter((a) => a.epic === s.id).map((a) => a.id),
      criteria: criteriaOf(doneWhen(e.b)), flow: flowOf(kids),
    };
  });
  ({ asks, later } = placeAsks(asks, later, epics, D, kinds));
  for (const e of epics) e.decisions = [...asks, ...later].filter((a) => a.target === e.id && D.get(a.id).decision).sort((a, b) => b.due - a.due).map((a) => a.id);
  const placed = new Set(epics.flatMap((e) => e.decisions));
  // Work an agent could claim now, most urgent first; the maintainer's own calls are in the asks.
  const mine = new Set([...asks, ...later].map((a) => a.id));
  const ready = d.claimable.map((id) => D.get(id)).filter((x) => !x.epic && !x.decision && !mine.has(x.id))
    .map((x) => ({ id: x.id, epic: x.slice ?? null, priority: x.b.priority ?? null, unblocks: x.dependents.filter((id) => D.has(id) && !D.get(id).closed && !D.get(id).epic).length }))
    .sort((a, b) => (a.priority ?? 9) - (b.priority ?? 9) || b.unblocks - a.unblocks || numTail(a.id).localeCompare(numTail(b.id)));
  // Only now is it known which decisions stop work and which beads are free, so settle the squares here.
  for (const a of asks) if (!a.due && kinds[a.id] === 'you') kinds[a.id] = 'notstarted';
  for (const r of ready) if (kinds[r.id] === 'notstarted') kinds[r.id] = 'ready';
  for (const e of epics) {
    e.counts = Object.fromEntries(KIND_ORDER.map((k) => [k, e.beads.filter((id) => kinds[id] === k).length]));
    e.beads = e.beads.map((id) => D.get(id)).sort(byKey).map((x) => x.id);
  }
  const counts = Object.fromEntries(EPIC_ORDER.map((k) => [k, 0]));
  for (const e of epics) counts[e.state]++;
  const stories = {};
  for (const x of D.values()) if (!x.epic) stories[x.id] = storyOf(x, NOW);
  const runs = {};
  for (const x of D.values()) { const r = runsOf(x.md); if (r.length) runs[x.id] = r; }
  const labels = {};
  const seatModels = d.seats?.models && typeof d.seats.models === 'object' ? d.seats.models : {};
  for (const [id, m] of Object.entries(seatModels)) if (str(m?.label)) labels[id] = str(m.label);
  return { epics, counts, kinds, asks, later, ready, now: nowOf([...D.values()], kinds, stories), stories, runs, labels, loose: d.loose.filter((id) => !placed.has(id)), status: statusOf(d), insights: insightsOf(d, NOW) };
}
