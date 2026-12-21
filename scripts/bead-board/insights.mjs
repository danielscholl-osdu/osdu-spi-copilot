// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

// The factory report an agent may read: counts, times, bead ids and seat model ids. Titles,
// comments, assignees and any metadata value outside the seat list stay out.

import { boardOf } from './board.mjs';

const HOUR = 36e5;
const hours = (v) => (v == null ? null : Math.round(v / HOUR * 10) / 10);
const SAFE_ID = /^[a-z][a-z0-9]*-[a-z0-9]+(?:\.\d+)*$/;
const idOf = (id) => (SAFE_ID.test(id) ? id : 'unlisted');

export function insightsReport(d) {
  const b = boardOf(d), I = b.insights, NOW = d.now.getTime();
  const known = d.seats?.models ?? {};
  const work = [...d.beads.values()].filter((x) => !x.epic);
  const models = { unlisted: { built: 0, reviewed: 0 } };
  for (const m of I.models) {
    const k = Object.hasOwn(known, m.id) ? m.id : 'unlisted';
    models[k] ??= { built: 0, reviewed: 0 };
    models[k].built += m.built;
    models[k].reviewed += m.reviewed;
  }
  const landed = work.filter((x) => x.place === 'landed');
  const missing = (key) => landed.filter((x) => !String(x.md[key] ?? '').trim()).map((x) => idOf(x.id));
  const u = I.usage;
  const sums = ({ runs, credits, input, cached, output, ms, unknownCredits, unknownTokens, unknownTime }) => ({ runs, credits, inputTokens: input, cachedTokens: cached, outputTokens: output, agentHours: hours(ms), unknownCredits, unknownTokens, unknownTime });
  const usageModels = {};
  for (const m of u.models) {
    const k = Object.hasOwn(known, m.id) ? m.id : 'unlisted', t = usageModels[k] ??= { runs: 0, credits: 0 };
    t.runs += m.runs;
    t.credits = Math.round((t.credits + m.credits) * 100) / 100;
  }
  return {
    readAt: d.now.toISOString(), synthetic: d.synthetic === true, commentsComplete: d.lamps.coverage.complete,
    beads: { total: work.length, open: work.filter((x) => !x.closed).length, landed: I.landed, closedWithoutLanding: work.filter((x) => x.closed && x.place !== 'landed').length },
    epics: b.counts,
    waitingOnMaintainer: b.asks.map((a) => ({ id: idOf(a.id), stopsWork: a.due, epic: a.target ? idOf(a.target) : null, waitingHours: a.since ? hours(NOW - Date.parse(a.since)) : null, beadsHeld: a.impact.beads })),
    held: b.now.map((n) => ({ id: idOf(n.id), state: n.kind, idleHours: hours(n.idle), leaseExpired: d.beads.get(n.id).leaseExpired === true })),
    claimable: d.claimable.map(idOf),
    landedByWeekOfClosure: I.closuresByWeek.map((w) => ({ from: w.from.slice(0, 10), beads: w.n })),
    claimToCloseHours: { median: hours(I.claimToClose.median), beads: I.claimToClose.n },
    reviewVerdicts: I.verdicts,
    models,
    usage: {
      ...sums(u), repeatRunsAndFixes: sums(u.repeat), byWork: Object.fromEntries(u.parts.map((p) => [p.part, sums(p)])), byModel: usageModels,
      costliestBeads: u.beads.slice(0, 10).map((b) => ({ id: idOf(b.id), runs: b.runs, credits: b.credits, unknownCredits: b.unknownCredits })),
      creditsPerLandedBead: u.perLanded,
      byWeek: I.usageByWeek.map((w, i) => ({ from: I.closuresByWeek[i].from.slice(0, 10), creditsPerLandedBead: w.perLanded, landedBeads: w.beads, reworkShare: w.rework == null ? null : Math.round(w.rework * 100) / 100, runs: w.runs })),
      beadsWithoutUsage: u.unrecorded.map(idOf),
    },
    landedWithoutRecord: { buildModel: missing('build.model'), reviewModel: missing('review.model') },
    recordsToCleanUp: {
      tracker: [...new Set([...d.hygiene.open, ...d.hygiene.graph].map((w) => idOf(w.id)))],
      reviewVendorUnknown: b.status.vendor.unknown.map(idOf),
      closedWithSameVendorReview: b.status.vendor.same.filter((id) => d.beads.get(id)?.closed).map(idOf),
    },
  };
}
