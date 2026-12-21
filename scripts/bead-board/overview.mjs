// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

// The interactive bead overview behind the spi-beads canvas. It renders in memory
// and serves only on loopback, under a random token path; it never writes to disk.

import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { boardOf } from './board.mjs';
import { COMMENT_WINDOW_DAYS, derive } from './derive.mjs';
import { cachePaths, readBaseline } from './guard.mjs';
import { BoardError, FIXTURE_DIR, assertMainCheckout, bdEnv, describeExit, gitEnv, loadFixture, readLive, run } from './read.mjs';
import { STATE, redact } from './render.mjs';

const TEMPLATE = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'overview.html'), 'utf8');
const SLOT = '/*__MODEL__*/null';
export const FIXTURE = join(FIXTURE_DIR, 'small.json');
export const cspFor = (nonce) => `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; img-src data:; connect-src 'self'; base-uri 'none'; form-action 'none'`;

const s = (v) => (v == null ? '' : redact(String(v)));

// Every string the page receives is redacted, including copies derive keeps outside the
// beads (slice titles and names, hygiene text).
const isPlain = (v) => v !== null && typeof v === 'object' && [Object.prototype, null].includes(Object.getPrototypeOf(v));
const redactAll = (v) => (typeof v === 'string' ? redact(v)
  : Array.isArray(v) ? v.map(redactAll)
    : isPlain(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, redactAll(x)]))
      : v);

function mdOut(md) {
  const o = {};
  for (const [k, v] of Object.entries(md ?? {})) if (v != null && typeof v !== 'object') o[k] = s(v);
  return o;
}

export function buildModel(d, { refreshable = false } = {}) {
  const beads = {};
  for (const x of d.beads.values()) {
    const b = x.b;
    beads[x.id] = {
      id: x.id, title: s(b.title), type: s(b.issue_type), status: s(b.status), priority: b.priority ?? null,
      st: x.st, place: x.place, stage: x.stage, slice: x.slice, labels: x.labels, epic: x.epic, decision: x.decision,
      mainBroken: x.mainBroken, assignee: s(b.assignee), parent: s(b.parent),
      description: s(b.description), acceptance: s(b.acceptance_criteria), design: s(b.design), notes: s(b.notes),
      created: b.created_at ?? null, updated: b.updated_at ?? null, started: b.started_at ?? null, closed: b.closed_at ?? null,
      closeReason: s(b.close_reason), lease: b.lease_expires_at ?? null, leaseExpired: x.leaseExpired,
      md: mdOut(x.md), blockers: x.blockers, openBlockers: x.openBlockers ?? [], dependents: x.dependents,
      missingBlockers: x.missingBlockers, holdsUp: x.holdsUp, heldIds: x.heldIds ?? [], holdsLandings: x.holdsLandings,
      gates: x.gates ?? [], landingUnfinished: x.landingUnfinished, vendor: x.vendor?.state ?? 'none',
      since: x.since?.kind ?? null,
      comments: (x.comments ?? []).filter((c) => c && typeof c === 'object').map((c) => ({ author: s(c.author), at: c.created_at ?? null, text: s(c.text) })),
      commentsNotRead: x.commentsNotRead,
    };
  }
  return redactAll({
    generatedAt: d.now.toISOString(), project: d.project, synthetic: d.synthetic, refreshable, stateNames: STATE,
    beads, slices: d.slices, loose: d.loose, activeSlice: d.activeSlice, you: d.you, holdsTop: d.holdsTop,
    inFlight: d.inFlight, landings: d.landings, claimable: d.claimable, readyBase: d.readyBase, approval: d.approval,
    waiting: d.waiting, unlisted: d.unlisted, blocked: d.blocked, deferred: d.deferred, waves: d.waves,
    since: d.since, ci: d.lamps.ci.state, coverage: d.lamps.coverage, mainBroken: d.lamps.mainBroken,
    hygiene: d.hygiene, windowDays: COMMENT_WINDOW_DAYS, board: boardOf(d),
  });
}

// JSON inside a <script>: escape "<" so no string can close the element, and the two
// line separators older parsers treat as newlines.
export const scriptJson = (v) => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

export function renderOverview(d, { nonce = randomBytes(16).toString('base64'), ...opts } = {}) {
  // Fill the template's own slots before the model goes in, so tracker text that
  // happens to contain a placeholder is never rewritten.
  return TEMPLATE.replace('/*__CSP__*/', () => cspFor(nonce))
    .replaceAll('/*__NONCE__*/', () => nonce)
    .replace(SLOT, () => scriptJson(buildModel(d, opts)));
}

// The first worktree git lists is the main checkout, and only it holds the bead database.
export async function mainCheckout(cwd, runner = run) {
  const r = await runner('git', ['worktree', 'list', '--porcelain'], { cwd, env: gitEnv() });
  if (r.code !== 0) throw new BoardError(`refused: git worktree list ${describeExit(r)}`, 2);
  const first = r.stdout.split(/\r?\n/).find((l) => l.startsWith('worktree '));
  if (!first) throw new BoardError('refused: git listed no worktrees', 2);
  return assertMainCheckout(first.slice('worktree '.length), runner);
}

// Reads beads and derives the view. Live reads use the main checkout's bead database
// and the board's baseline for "since", read-only: the canvas never advances it.
export async function loadOverview({ source = 'live', cwd, pull = false, now } = {}) {
  if (source === 'fixture') {
    const snap = loadFixture(FIXTURE);
    return derive(snap, { previous: snap.previousRender });
  }
  const main = await mainCheckout(cwd);
  let pulled = null;
  if (pull) {
    const r = await run('bd', ['dolt', 'pull'], { cwd: main, env: bdEnv() });
    pulled = r.code === 0 ? 'ok' : `bd dolt pull ${describeExit(r)}`;
  }
  const snap = await readLive({ cwd: main, ...(now ? { now } : {}) });
  const d = derive(snap, { previous: readBaseline(join(cachePaths().root, 'live', 'baseline.json')) });
  d.pulled = pulled;
  return d;
}

// Counts only: callers outside the panel never see bead text.
export const summary = (d) => ({
  beads: d.beads.size,
  generatedAt: d.now.toISOString(),
  commentsComplete: d.lamps.coverage.complete,
  ...(d.pulled ? { pull: d.pulled } : {}),
});

// Serves one rendered page at http://127.0.0.1:<port>/<token>/, a POST <token>/refresh
// that re-reads, and <token>/events, which tells the page to reload after any refresh.
// Anything else is a 404; a foreign Host or Origin is a 403.
export async function serveOverview(load, { refreshable = true } = {}) {
  const token = randomBytes(16).toString('hex');
  const prefix = `/${token}/`;
  let d = await load();
  let busy = null;
  let busyPulls = false;
  const clients = new Set();
  // One read at a time. A caller joins the read in flight unless it wants a pull that
  // read is not doing; then it waits and starts its own.
  const refresh = async (opts = {}) => {
    while (busy && opts.pull && !busyPulls) await busy.catch(() => {});
    if (busy) return busy;
    busyPulls = Boolean(opts.pull);
    busy = (async () => {
      try {
        d = await load(opts);
        for (const c of clients) c.write('data: reload\n\n');
        return summary(d);
      } finally { busy = null; busyPulls = false; }
    })();
    return busy;
  };
  let origin = '';
  const server = createServer((req, res) => {
    const deny = (code) => { res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(code === 403 ? 'Forbidden' : 'Not found'); };
    if (req.headers.host !== origin.slice('http://'.length)) return deny(403);
    if (req.headers.origin && req.headers.origin !== origin) return deny(403);
    const path = (req.url ?? '').split('?')[0];
    if (req.method === 'GET' && path === prefix) {
      const nonce = randomBytes(16).toString('base64');
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Security-Policy': cspFor(nonce),
        'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
      });
      return res.end(renderOverview(d, { refreshable, nonce }));
    }
    if (refreshable && req.method === 'GET' && path === `${prefix}events`) {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
      res.write(': ok\n\n');
      clients.add(res);
      req.on('close', () => clients.delete(res));
      return undefined;
    }
    if (refreshable && req.method === 'POST' && path === `${prefix}refresh`) {
      req.resume();
      refresh().then(
        (r) => { res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(r)); },
        (e) => { res.writeHead(500, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify({ error: e instanceof BoardError ? e.message : 'refresh failed' })); },
      );
      return undefined;
    }
    return deny(404);
  });
  await new Promise((ok, fail) => { server.once('error', fail); server.listen(0, '127.0.0.1', ok); });
  origin = `http://127.0.0.1:${server.address().port}`;
  return {
    url: `${origin}${prefix}`,
    address: () => server.address(),
    summary: () => summary(d),
    refresh,
    close: () => new Promise((ok) => { server.close(() => ok()); server.closeAllConnections?.(); }),
  };
}
