// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

export const DAY = 864e5;
export const STAGES = ['build', 'review', 'fix', 'ready'];
export const NON_CLOSED = new Set(['open', 'in_progress', 'blocked', 'deferred']);
export const COMMENT_WINDOW_DAYS = 14;
export const WEEK_DAYS = 7;

const REVIEW_KEYS = ['review.model', 'review.verdict', 'review.head'];
const REVIEW2_KEYS = ['review2.model', 'review2.verdict', 'review2.head'];

const ms = (d) => {
  const t = Date.parse(d ?? '');
  return Number.isFinite(t) ? t : null;
};
const str = (v) => (v == null ? '' : String(v).trim());

export function parseMetadata(m) {
  if (m == null) return { ok: true, md: {} };
  let v = m;
  if (typeof m === 'string') {
    if (!m.trim()) return { ok: true, md: {} };
    try { v = JSON.parse(m); } catch { return { ok: false, md: {} }; }
  }
  if (v && typeof v === 'object' && !Array.isArray(v)) return { ok: true, md: v };
  return { ok: false, md: {} };
}

export const splitModels = (v) => str(v).split(',').map((s) => s.trim()).filter(Boolean);

const isWisp = (b) => b.ephemeral === true || b.wisp === true || /-wisp-/.test(b.id);

// Beads whose comments are read: every non-closed bead, every epic, and beads closed in the window.
export function commentTargets(issues, now) {
  const cut = now.getTime() - COMMENT_WINDOW_DAYS * DAY;
  return issues
    .filter((b) => b && typeof b.id === 'string' && !isWisp(b))
    .filter((b) => b.status !== 'closed' || b.issue_type === 'epic' || (ms(b.closed_at) ?? -Infinity) >= cut)
    .map((b) => b.id);
}

export function vendorCheck(b, md, seats) {
  const labels = Array.isArray(b.labels) ? b.labels : [];
  if (b.issue_type === 'spike' || labels.includes('review:exempt')) return { state: 'na' };
  const has = (k) => str(md[k]) !== '';
  if (![...REVIEW_KEYS, ...REVIEW2_KEYS].some(has)) return { state: 'none' };
  const never = new Set(Array.isArray(seats?.never) ? seats.never : []);
  const vendorOf = (m) => {
    const id = str(m);
    if (!id || never.has(id) || !seats?.models) return null;
    return seats.models[id]?.vendor ?? null;
  };
  const builders = splitModels(md['build.model']);
  const reviewers = [md['review.model']];
  if (labels.includes('risk:high') || REVIEW2_KEYS.some(has)) reviewers.push(md['review2.model']);
  const bv = builders.length ? builders.map(vendorOf) : [null];
  const rv = reviewers.map(vendorOf);
  let unknown = false;
  const clashes = [];
  for (const x of bv) for (const [i, y] of rv.entries()) {
    if (x == null || y == null) unknown = true;
    else if (x === y) clashes.push(i === 0 ? 'builder and first reviewer' : 'builder and second reviewer');
  }
  if (rv.length === 2) {
    if (rv[0] == null || rv[1] == null) unknown = true;
    else if (rv[0] === rv[1]) clashes.push('the two reviewers');
  }
  const state = clashes.length ? 'same' : unknown ? 'unknown' : 'differ';
  return { state, clashes: [...new Set(clashes)], builders, reviewers: reviewers.map(str), seats: rv.length };
}

function sliceNumber(title) {
  const m = /^\s*slice\s+(\d+)\b/i.exec(title ?? '');
  return m ? Number(m[1]) : null;
}
export function sliceName(epic) {
  if (!epic) return 'Outside any slice';
  const t = str(epic.title).replace(/^\[epic\]\s*/i, '');
  const n = sliceNumber(t);
  if (n != null) return `Slice ${n}`;
  const i = t.indexOf(':');
  if (i > 0 && i <= 28) return t.slice(0, i);
  return t.length <= 40 ? t : `${t.slice(0, 38).replace(/\s+\S*$/, '')}…`;
}

// Tarjan's strongly connected components over the given adjacency.
function cyclicNodes(nodes, next) {
  const index = new Map(), low = new Map(), onStack = new Set(), stack = [], out = new Set(), groups = [];
  let i = 0;
  const visit = (root) => {
    const work = [[root, 0]];
    index.set(root, i); low.set(root, i); i++; stack.push(root); onStack.add(root);
    while (work.length) {
      const top = work[work.length - 1];
      const [v, k] = top;
      const succ = next(v);
      if (k < succ.length) {
        top[1]++;
        const w = succ[k];
        if (!index.has(w)) {
          index.set(w, i); low.set(w, i); i++; stack.push(w); onStack.add(w);
          work.push([w, 0]);
        } else if (onStack.has(w)) low.set(v, Math.min(low.get(v), index.get(w)));
        continue;
      }
      work.pop();
      if (work.length) {
        const u = work[work.length - 1][0];
        low.set(u, Math.min(low.get(u), low.get(v)));
      }
      if (low.get(v) === index.get(v)) {
        const comp = [];
        let w;
        do { w = stack.pop(); onStack.delete(w); comp.push(w); } while (w !== v);
        if (comp.length > 1 || next(v).includes(v)) {
          for (const c of comp) out.add(c);
          groups.push(comp.sort());
        }
      }
    }
  };
  for (const n of nodes) if (!index.has(n)) visit(n);
  return { cyclic: out, groups };
}

export function derive(snap, { previous = null } = {}) {
  const now = new Date(snap.generated_at);
  const NOW = now.getTime();
  const all = (Array.isArray(snap.issues) ? snap.issues : []).filter((b) => b && typeof b.id === 'string');
  const wisps = all.filter(isWisp).length;
  const issues = [];
  const byId = new Map();
  for (const b of all) if (!isWisp(b) && !byId.has(b.id)) { byId.set(b.id, b); issues.push(b); }

  const readySet = new Set(Array.isArray(snap.ready) ? snap.ready : []);
  const om = snap.originMain ?? null;
  const seats = om?.available && om.seats && typeof om.seats === 'object' ? om.seats : null;
  const notRead = new Set(Array.isArray(snap.commentsNotRead) ? snap.commentsNotRead : []);
  const targets = new Set(commentTargets(issues, now));
  const comments = snap.comments && typeof snap.comments === 'object' ? snap.comments : {};

  const hygieneOpen = [], hygieneClosed = [], hygieneGraph = [];
  const D = new Map();

  for (const b of issues) {
    const { ok, md } = parseMetadata(b.metadata);
    const labels = Array.isArray(b.labels) ? b.labels.map(String) : [];
    const closed = b.status === 'closed';
    const stageLabels = labels.filter((l) => l.startsWith('stage:'));
    let stage = null;
    if (b.status === 'in_progress' && b.issue_type !== 'epic') {
      const s = stageLabels.length === 1 ? stageLabels[0].slice(6) : '';
      stage = STAGES.includes(s) ? s : 'unknown';
    }
    D.set(b.id, {
      id: b.id, b, md, labels, closed, stage,
      epic: b.issue_type === 'epic',
      decision: b.issue_type === 'decision',
      mainBroken: !closed && labels.includes('main-broken'),
      blockers: [], dependents: [], missingBlockers: [],
    });
    if (!ok) (closed ? hygieneClosed : hygieneOpen).push({ id: b.id, text: 'Metadata is not readable JSON' });
    if (!closed) {
      if (!NON_CLOSED.has(b.status)) hygieneOpen.push({ id: b.id, text: `Status "${str(b.status) || 'none'}" is not one the board knows` });
      if (stageLabels.length && b.status !== 'in_progress') hygieneOpen.push({ id: b.id, text: `Carries ${stageLabels.join(', ')} but is ${str(b.status)}, not in_progress` });
      if (stageLabels.length > 1) hygieneOpen.push({ id: b.id, text: `Carries ${stageLabels.length} stage labels` });
      else if (stageLabels.length === 1 && !STAGES.includes(stageLabels[0].slice(6))) hygieneOpen.push({ id: b.id, text: `Unknown stage label ${stageLabels[0]}` });
      const dot = /^(.+)\.\d+$/.exec(b.id);
      if (!b.parent && dot && byId.has(dot[1])) hygieneOpen.push({ id: b.id, text: `Dotted id under ${dot[1]} but no parent recorded` });
    } else if (/^landed\b/i.test(str(b.close_reason)) && !str(md['land.sha'])) {
      hygieneClosed.push({ id: b.id, text: 'Close reason says Landed, but no land.sha is recorded' });
    }
    if (b.parent && !byId.has(b.parent)) hygieneGraph.push({ id: b.id, text: `Parent ${b.parent} is not in the tracker` });
  }

  // Blocking edges; parent-child and other types are structure only.
  const edgeSeen = new Set();
  for (const b of issues) {
    for (const dep of Array.isArray(b.dependencies) ? b.dependencies : []) {
      if (!dep || (dep.type ?? 'blocks') !== 'blocks') continue;
      const from = str(dep.depends_on_id), to = str(dep.issue_id) || b.id;
      const key = `${from}>${to}`;
      if (!from || edgeSeen.has(key)) continue;
      edgeSeen.add(key);
      const f = D.get(from), t = D.get(to);
      if (!f || !t) {
        if (t) t.missingBlockers.push(from);
        if (f) f.missingDependent = true;
        hygieneGraph.push({ id: t ? to : b.id, text: `Blocking edge ${from} to ${to} has an end missing from the tracker` });
        continue;
      }
      t.blockers.push(from);
      f.dependents.push(to);
    }
  }

  const openIds = [...D.values()].filter((x) => !x.closed).map((x) => x.id);
  const { cyclic, groups: cycles } = cyclicNodes(openIds, (v) => D.get(v).dependents.filter((w) => !D.get(w).closed));
  for (const g of cycles) hygieneGraph.push({ id: g[0], ids: g, text: `Blocking cycle among open beads: ${g.join(', ')}` });

  // Slice by parent chain only.
  const sliceOf = (x) => {
    const seen = new Set();
    let p = x.b.parent;
    while (p && !seen.has(p)) {
      seen.add(p);
      const y = D.get(p);
      if (!y) return null;
      if (y.epic) return y.id;
      p = y.b.parent;
    }
    return null;
  };
  for (const x of D.values()) x.slice = x.epic ? x.id : sliceOf(x);
  const approved = (sid) => sid != null && D.get(sid)?.labels.includes('breakdown:approved');
  const atReady = (id) => D.get(id)?.stage === 'ready' && !D.get(id).closed;

  for (const x of D.values()) {
    x.openBlockers = x.blockers.filter((id) => !D.get(id).closed);
    x.landingUnfinished = !x.closed && str(x.md['land.target']) !== '' && str(x.md['land.sha']) === '';
    const lease = ms(x.b.lease_expires_at);
    x.leaseExpired = !x.closed && lease != null && lease < NOW;
    if (x.closed) x.place = x.epic ? 'done' : str(x.md['land.sha']) ? 'landed' : 'closed';
    else if (x.epic) x.place = 'epic';
    else if (!NON_CLOSED.has(x.b.status)) x.place = 'status-unknown';
    else if (x.b.status === 'in_progress') x.place = 'flight';
    else if (x.b.status === 'blocked') x.place = 'blocked';
    else if (x.b.status === 'deferred') x.place = 'deferred';
    else if (x.slice && !approved(x.slice) && !x.mainBroken) x.place = 'approval';
    else if (readySet.has(x.id)) x.place = 'claimable';
    else if (x.missingBlockers.length) x.place = 'waiting';
    else if (!x.openBlockers.length) x.place = 'unlisted';
    else if (x.openBlockers.every(atReady)) x.place = 'readybase';
    else x.place = 'waiting';

    let st = x.place;
    if (x.mainBroken) st = 'broken';
    else if (x.decision && !x.closed) st = x.openBlockers.length || x.missingBlockers.length ? 'later' : 'you';
    else if (x.place === 'flight') st = x.landingUnfinished ? 'landing' : x.stage === 'ready' ? 'readyland' : x.stage === 'unknown' ? 'unknown' : 'flight';
    x.st = st;
    x.vendor = vendorCheck(x.b, x.md, seats);
    x.fullText = targets.has(x.id);
    x.commentsNotRead = notRead.has(x.id);
    x.comments = x.fullText && !x.commentsNotRead && Array.isArray(comments[x.id]) ? comments[x.id] : [];
  }

  // Reach over open dependents; a missing end or a cycle anywhere on the reach makes the count unprovable.
  const reach = (start, expand) => {
    const seen = new Set([start]);
    const queue = [start];
    let unknown = cyclic.has(start) || D.get(start).missingDependent === true;
    while (queue.length) {
      const v = queue.shift();
      if (!expand(v)) continue;
      for (const w of D.get(v).dependents) {
        const y = D.get(w);
        if (y.closed || seen.has(w)) continue;
        seen.add(w);
        queue.push(w);
        if (cyclic.has(w) || y.missingBlockers.length || y.missingDependent) unknown = true;
      }
    }
    seen.delete(start);
    return { ids: [...seen], unknown };
  };
  for (const x of D.values()) {
    if (x.closed || x.epic) { x.holdsUp = null; x.holdsLandings = null; x.gates = []; x.heldIds = []; continue; }
    if (x.stage === 'ready') {
      x.holdsUp = cyclic.has(x.id) ? null : 0;
      x.heldIds = [];
      x.gates = [];
    } else {
      const r = reach(x.id, (v) => v === x.id || D.get(v).stage !== 'ready');
      const same = r.ids.filter((id) => !D.get(id).epic && D.get(id).slice === x.slice);
      x.holdsUp = r.unknown ? null : same.length;
      x.heldIds = same;
      const gates = new Set();
      for (const id of r.ids) {
        const y = D.get(id);
        const s = y.epic ? y.id : y.slice;
        if (s && s !== x.slice) gates.add(s);
      }
      x.gates = [...gates];
    }
    const rl = reach(x.id, () => true);
    const landings = rl.ids.filter((id) => D.get(id).stage === 'ready');
    x.holdsLandings = rl.unknown ? null : landings.length;
    x.heldLandingIds = landings;
  }

  // Slices.
  const kidsOf = new Map();
  for (const x of D.values()) if (!x.epic && x.slice) (kidsOf.get(x.slice) ?? kidsOf.set(x.slice, []).get(x.slice)).push(x.id);
  const slices = [...D.values()].filter((x) => x.epic).map((e) => {
    const kids = kidsOf.get(e.id) ?? [];
    const k = kids.map((id) => D.get(id));
    return {
      id: e.id, title: str(e.b.title), name: sliceName(e.b), num: sliceNumber(e.b.title),
      closed: e.closed, approved: approved(e.id), kids,
      total: kids.length,
      landed: k.filter((y) => y.place === 'landed').length,
      closedNoLanding: k.filter((y) => y.place === 'closed').length,
      open: k.filter((y) => !y.closed).length,
      inFlight: k.filter((y) => y.place === 'flight').length,
    };
  }).sort((a, b) => (a.num ?? 1e9) - (b.num ?? 1e9) || a.title.localeCompare(b.title, undefined, { numeric: true }));
  const loose = [...D.values()].filter((x) => !x.epic && !x.slice).map((x) => x.id);

  const lastLand = (s) => Math.max(0, ...s.kids.map((id) => D.get(id)).filter((y) => y.place === 'landed').map((y) => ms(y.b.closed_at) ?? 0));
  const live = slices.filter((s) => !s.closed && s.open > 0);
  const active = [...live].sort((a, b) => (b.approved - a.approved) || (b.inFlight - a.inFlight) || (lastLand(b) - lastLand(a)) || 0)[0]
    ?? slices.find((s) => !s.closed) ?? slices[0] ?? null;

  // Waiting on you.
  const ci = ciLamp(om);
  const you = new Map();
  const addYou = (id, when, reason) => {
    const cur = you.get(id) ?? { id, when, reasons: [] };
    if (when === 'now') cur.when = 'now';
    cur.reasons.push(reason);
    you.set(id, cur);
  };
  for (const x of D.values()) {
    if (x.closed) continue;
    if (x.decision) {
      if (x.missingBlockers.length) addYou(x.id, 'later', 'missing-blocker');
      else if (x.openBlockers.length) addYou(x.id, 'later', 'decision-later');
      else addYou(x.id, 'now', 'decision');
    }
    if (x.epic && (kidsOf.get(x.id) ?? []).length && !x.labels.includes('breakdown:approved')) addYou(x.id, 'now', 'breakdown');
    if (x.stage === 'ready' && x.labels.includes('review:exempt') && !str(x.md['exempt.head'])) addYou(x.id, 'now', 'exempt');
    if (x.stage === 'ready' && ci.state !== 'enabled' && !str(x.md['preci.head'])) addYou(x.id, 'now', ci.state === 'unknown' ? 'preci-unknown' : 'preci');
  }
  const rankYou = (a, b) => (D.get(b).holdsUp ?? 0) - (D.get(a).holdsUp ?? 0) || (D.get(a).b.priority ?? 9) - (D.get(b).b.priority ?? 9) || (ms(D.get(a).b.created_at) ?? 0) - (ms(D.get(b).b.created_at) ?? 0);
  const youNow = [...you.values()].filter((y) => y.when === 'now').sort((a, b) => rankYou(a.id, b.id));
  const youLater = [...you.values()].filter((y) => y.when === 'later').sort((a, b) => rankYou(a.id, b.id));

  // Lists for Today.
  const work = [...D.values()].filter((x) => !x.epic);
  const byPlace = (p) => work.filter((x) => x.place === p).map((x) => x.id);
  const flight = work.filter((x) => x.place === 'flight');
  const inFlight = {
    build: flight.filter((x) => !x.landingUnfinished && x.stage === 'build').map((x) => x.id),
    review: flight.filter((x) => !x.landingUnfinished && x.stage === 'review').map((x) => x.id),
    fix: flight.filter((x) => !x.landingUnfinished && x.stage === 'fix').map((x) => x.id),
    ready: flight.filter((x) => !x.landingUnfinished && x.stage === 'ready').map((x) => x.id),
    landing: flight.filter((x) => x.landingUnfinished).map((x) => x.id),
    unknown: flight.filter((x) => !x.landingUnfinished && x.stage === 'unknown').map((x) => x.id),
  };
  const holdsTop = work
    .filter((x) => !x.closed && !x.decision && (x.holdsUp == null || x.holdsUp > 0 || x.holdsLandings > 0 || x.gates.length))
    .sort((a, b) => (b.holdsUp ?? -1) - (a.holdsUp ?? -1) || (b.holdsLandings ?? 0) - (a.holdsLandings ?? 0) || (a.b.priority ?? 9) - (b.b.priority ?? 9))
    .map((x) => x.id);

  const weekCut = NOW - WEEK_DAYS * DAY;
  const closedRecently = work.filter((x) => x.closed && (ms(x.b.closed_at) ?? -Infinity) >= weekCut)
    .sort((a, b) => (ms(b.b.closed_at) ?? 0) - (ms(a.b.closed_at) ?? 0));

  // Since the previous render on this machine.
  const prev = previous && typeof previous === 'object' && previous.beads && typeof previous.beads === 'object' ? previous : null;
  const since = { has: Boolean(prev), at: prev?.at ?? null, newIds: [], moved: [], landed: [] };
  if (prev) {
    for (const x of D.values()) {
      const p = prev.beads[x.id];
      const cur = snapOf(x);
      if (!p) { x.since = { kind: 'new' }; since.newIds.push(x.id); }
      else if (p.s !== cur.s || p.sg !== cur.sg || p.lt !== cur.lt || p.ls !== cur.ls) {
        x.since = { kind: 'moved', from: p, to: cur };
        since.moved.push(x.id);
      }
      if (cur.ls && !(p && p.ls)) since.landed.push(x.id);
    }
  }

  const landings = {
    week: closedRecently.filter((x) => x.place === 'landed').map((x) => x.id),
    weekNoLanding: closedRecently.filter((x) => x.place === 'closed').map((x) => x.id),
    since: since.landed.filter((id) => !D.get(id).epic),
  };

  // Lamps.
  const vendor = { differ: [], same: [], unknown: [], na: [] };
  for (const x of D.values()) if (vendor[x.vendor.state]) vendor[x.vendor.state].push(x.id);
  const wanted = [...targets];
  const coverage = {
    beads: issues.length, wisps,
    wanted: wanted.length,
    notRead: wanted.filter((id) => notRead.has(id)),
  };
  coverage.complete = coverage.notRead.length === 0;
  const lamps = {
    mainBroken: work.filter((x) => x.mainBroken).map((x) => x.id),
    ci, vendor, seatsRead: Boolean(seats), coverage,
  };

  const waves = {};
  for (const s of slices) waves[s.id] = wavesOf(s, D);

  return {
    now, project: str(snap.project) || 'SPI Watch', synthetic: snap.synthetic === true,
    beads: D, slices, loose, activeSlice: active?.id ?? null,
    you: { now: youNow, later: youLater },
    holdsTop, inFlight, landings,
    claimable: byPlace('claimable'), readyBase: byPlace('readybase'),
    approval: byPlace('approval'), waiting: byPlace('waiting'), unlisted: byPlace('unlisted'),
    blocked: byPlace('blocked'), deferred: byPlace('deferred'), statusUnknown: byPlace('status-unknown'),
    lamps, since, waves, seats,
    hygiene: { open: hygieneOpen, closed: hygieneClosed, graph: hygieneGraph },
  };
}

function snapOf(x) {
  return { s: str(x.b.status), sg: x.stage ?? '', lt: str(x.md['land.target']), ls: str(x.md['land.sha']) };
}

export function baselineOf(d) {
  const beads = {};
  for (const x of d.beads.values()) beads[x.id] = snapOf(x);
  return { at: d.now.toISOString(), beads };
}

export function shouldAdvanceBaseline({ source, complete, noOpen, launched }) {
  return source === 'live' && complete === true && noOpen !== true && launched === true;
}

export function ciLamp(om) {
  if (!om || om.available !== true) return { state: 'unknown' };
  if (om.checkYml === true && om.checkMjs === true) return { state: 'enabled' };
  if (om.checkYml === false || om.checkMjs === false) return { state: 'off' };
  return { state: 'unknown' };
}

// A bead sits one wave after its latest open, not-yet-ready blocker inside the slice.
export function wavesOf(slice, D) {
  const inSlice = (id) => {
    const y = D.get(id);
    return y && !y.epic && y.slice === slice.id;
  };
  const open = slice.kids.filter((id) => !D.get(id).closed);
  const openSet = new Set(open);
  const pushes = (id) => D.get(id).blockers.filter((b) => openSet.has(b) && D.get(b).stage !== 'ready');
  const wave = new Map();
  const loopy = new Set();
  const calc = (id, stack) => {
    if (wave.has(id)) return wave.get(id);
    if (stack.has(id)) { loopy.add(id); return -1; }
    stack.add(id);
    const p = pushes(id);
    const v = p.length ? 1 + Math.max(...p.map((b) => calc(b, stack))) : 0;
    stack.delete(id);
    wave.set(id, Math.max(0, v));
    return wave.get(id);
  };
  for (const id of open) calc(id, new Set());

  const entries = new Set();
  for (const id of open) for (const b of D.get(id).blockers) {
    const y = D.get(b);
    if (!y.closed && !inSlice(b)) entries.add(b);
  }
  const nWaves = open.length ? Math.max(...open.map((id) => wave.get(id))) + 1 : 0;
  const cols = Array.from({ length: nWaves }, () => []);
  for (const id of open) cols[wave.get(id)].push(id);
  const RANK = ['broken', 'you', 'landing', 'readyland', 'flight', 'unknown', 'claimable', 'readybase', 'later', 'waiting', 'unlisted', 'blocked', 'approval', 'deferred', 'status-unknown'];
  const numTail = (id) => id.split(/[.-]/).map((p) => (/^\d+$/.test(p) ? p.padStart(6, '0') : p)).join('.');
  for (const c of cols) c.sort((a, b) => RANK.indexOf(D.get(a).st) - RANK.indexOf(D.get(b).st) || numTail(a).localeCompare(numTail(b)));

  const height = new Map();
  const below = (id) => D.get(id).dependents.filter((d) => openSet.has(d) && pushes(d).includes(id));
  const calcH = (id, stack) => {
    if (height.has(id)) return height.get(id);
    if (stack.has(id)) return 0;
    stack.add(id);
    const s = below(id);
    const v = s.length ? 1 + Math.max(...s.map((d) => calcH(d, stack))) : 0;
    stack.delete(id);
    height.set(id, v);
    return v;
  };
  for (const id of open) calcH(id, new Set());
  const maxWave = nWaves - 1;
  const crit = new Set();
  if (maxWave >= 1) for (const id of open) if (wave.get(id) + height.get(id) === maxWave && !loopy.has(id)) crit.add(id);
  const critEdges = [];
  for (const id of crit) for (const b of pushes(id)) if (crit.has(b) && wave.get(b) + 1 === wave.get(id)) critEdges.push([b, id]);
  const linked = (id) => (crit.has(id) ? 0 : below(id).length || pushes(id).length ? 1 : 2);
  for (const c of cols) c.sort((a, b) => linked(a) - linked(b));

  const closedKids = slice.kids.filter((id) => D.get(id).closed)
    .sort((a, b) => (ms(D.get(b).b.closed_at) ?? 0) - (ms(D.get(a).b.closed_at) ?? 0));
  return {
    cols, entries: [...entries], done: closedKids, chain: open.length ? maxWave + 1 : 0,
    crit: [...crit], critEdges, loopy: [...loopy], wave: Object.fromEntries(wave),
  };
}
