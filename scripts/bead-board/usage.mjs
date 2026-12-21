// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

// The usage record a seat run leaves on its bead, and the sums the board draws from them.
// scripts/seat-usage.mjs writes the records; the field list lives here only.

export const ROLES = ['build', 'fix', 'review', 'review2', 'council1', 'council2', 'advisory'];
export const EXITS = ['ok', 'timeout', 'stopped', 'failed'];
export const UNKNOWN = 'unknown';
const KEY = /^usage\.([a-z0-9]+)\.([1-9]\d{0,3})$/;
const MODEL = /^[a-z0-9][a-z0-9.-]{0,63}$/;

const amount = (v) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null);
const when = (v) => { const t = typeof v === 'string' ? Date.parse(v) : NaN; return Number.isFinite(t) ? t : null; };

export function parseKey(key) {
  const m = KEY.exec(key);
  return m && ROLES.includes(m[1]) ? { role: m[1], n: Number(m[2]) } : null;
}

// Input tokens include the cached ones, as the runtime counts them. Missing is unknown, never zero.
export function recordOf(usage, { started = null, ended = null, exit }) {
  const ids = Object.keys(usage?.modelMetrics ?? {});
  const model = ids.length === 1 && MODEL.test(ids[0]) ? ids[0] : UNKNOWN;
  const sum = (k) => {
    const v = ids.map((id) => amount(usage.modelMetrics[id]?.usage?.[k]));
    return v.length && v.every((x) => x != null) ? v.reduce((a, b) => a + b, 0) : UNKNOWN;
  };
  const nano = usage?.aiCreditsStatus === 'complete' ? amount(usage.totalNanoAiu) : null;
  return {
    model, credits: nano == null ? UNKNOWN : Math.round(nano / 1e7) / 100,
    input: sum('inputTokens'), cached: sum('cacheReadTokens'), output: sum('outputTokens'),
    started: when(started) == null ? UNKNOWN : new Date(when(started)).toISOString(),
    ended: when(ended) == null ? UNKNOWN : new Date(when(ended)).toISOString(),
    exit: EXITS.includes(exit) ? exit : UNKNOWN,
  };
}

// The runs recorded on one bead, oldest first. A record that does not parse still counts as a run.
export function runsOf(md) {
  const out = [];
  for (const [key, raw] of Object.entries(md ?? {})) {
    const k = parseKey(key);
    if (!k) continue;
    let r = raw;
    if (typeof raw === 'string') { try { r = JSON.parse(raw); } catch { r = null; } }
    r = r && typeof r === 'object' ? r : {};
    const from = when(r.started), to = when(r.ended);
    out.push({
      role: k.role, n: k.n, model: typeof r.model === 'string' && MODEL.test(r.model) && r.model !== UNKNOWN ? r.model : null,
      credits: amount(r.credits), input: amount(r.input), cached: amount(r.cached), output: amount(r.output),
      started: from == null ? null : new Date(from).toISOString(), ms: from != null && to != null && to >= from ? to - from : null,
      exit: EXITS.includes(r.exit) ? r.exit : null,
    });
  }
  return out.sort((a, b) => (Date.parse(a.started) || Infinity) - (Date.parse(b.started) || Infinity) || ROLES.indexOf(a.role) - ROLES.indexOf(b.role) || a.n - b.n);
}

// A repeat is a fix, or any later run of a role on the same bead.
const isRepeat = (r) => r.role === 'fix' || r.n > 1;
const PART = { build: 'build', fix: 'fix', review: 'review', review2: 'review', council1: 'council', council2: 'council', advisory: 'council' };
export const PARTS = ['build', 'fix', 'review', 'council'];

function total(runs) {
  const add = (k) => runs.reduce((n, r) => n + (r[k] ?? 0), 0);
  return {
    runs: runs.length, credits: Math.round(add('credits') * 100) / 100, input: add('input'), cached: add('cached'), output: add('output'), ms: add('ms'),
    unknownCredits: runs.filter((r) => r.credits == null).length, unknownTokens: runs.filter((r) => r.input == null || r.output == null).length, unknownTime: runs.filter((r) => r.ms == null).length,
  };
}

// Sums over the given beads. Every sum carries how many runs it could not include. unrecorded
// lists beads that name a build or review model but hold no usage record.
export function usageOf(beads, seats) {
  const per = beads.map((x) => ({ x, runs: runsOf(x.md) }));
  const all = per.flatMap((p) => p.runs);
  const models = new Map();
  for (const r of all) {
    const id = r.model ?? UNKNOWN;
    if (!models.has(id)) models.set(id, []);
    models.get(id).push(r);
  }
  const seat = (id) => (seats?.models && Object.hasOwn(seats.models, id) ? seats.models[id] : null);
  const byCredits = (a, b) => b.credits - a.credits || b.runs - a.runs || a.id.localeCompare(b.id, undefined, { numeric: true });
  const landed = per.filter((p) => p.x.place === 'landed' && p.runs.length && p.runs.every((r) => r.credits != null));
  return {
    ...total(all),
    parts: PARTS.map((part) => ({ part, ...total(all.filter((r) => PART[r.role] === part)) })).filter((p) => p.runs),
    repeat: total(all.filter(isRepeat)),
    models: [...models].map(([id, runs]) => ({ id, label: String(seat(id)?.label ?? id), vendor: seat(id)?.vendor ?? null, ...total(runs) })).sort(byCredits),
    beads: per.filter((p) => p.runs.length).map((p) => ({ id: p.x.id, ...total(p.runs) })).sort(byCredits),
    perLanded: { credits: landed.length ? Math.round(landed.reduce((n, p) => n + total(p.runs).credits, 0) / landed.length * 100) / 100 : null, beads: landed.length },
    unrecorded: per.filter((p) => !p.runs.length && ['build.model', 'review.model', 'review2.model'].some((k) => String(p.x.md[k] ?? '').trim())).map((p) => p.x.id),
  };
}

// Cost and rework per week. weekOf turns a time into a week's index, or null outside the range.
// Landed beads count in the week they closed, runs in the week they started. A week with nothing
// to measure is null, never zero.
export function usageByWeek(beads, weeks, weekOf) {
  const cost = Array.from({ length: weeks }, () => []), runs = Array.from({ length: weeks }, () => []);
  for (const x of beads) {
    const own = runsOf(x.md), closed = x.place === 'landed' ? weekOf(when(x.b.closed_at)) : null;
    if (closed != null && own.length && own.every((r) => r.credits != null)) cost[closed].push(total(own).credits);
    for (const r of own) { const k = weekOf(when(r.started)); if (k != null && r.credits != null) runs[k].push(r); }
  }
  return cost.map((c, i) => {
    const all = total(runs[i]).credits, again = total(runs[i].filter(isRepeat)).credits;
    return { perLanded: c.length ? Math.round(c.reduce((a, b) => a + b, 0) / c.length * 100) / 100 : null, beads: c.length, rework: all ? again / all : null, runs: runs[i].length };
  });
}
