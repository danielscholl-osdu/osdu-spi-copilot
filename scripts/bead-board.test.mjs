// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { linkSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { request as httpRequest } from 'node:http';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { after, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { baselineOf, ciLamp, commentTargets, derive, shouldAdvanceBaseline, vendorCheck } from './bead-board/derive.mjs';
import { cachePaths, checkTarget, guardedWrite, outsideGit } from './bead-board/guard.mjs';
import { launch, openerFor } from './bead-board/launch.mjs';
import { cspFor, mainCheckout, renderOverview, serveOverview } from './bead-board/overview.mjs';
import { activityOf, boardOf, criteriaOf, doneWhen, modelsOf } from './bead-board/board.mjs';
import {
  BoardError, FIXTURE_DIR, assertMainCheckout, bdCommentsArgs, bdListArgs, bdReadyArgs, gitEnv, loadFixture, readLive, readOriginMain,
} from './bead-board/read.mjs';
import { embedJson, inert, renderPage } from './bead-board/render.mjs';

const HERE = fileURLToPath(new URL('.', import.meta.url));
const ENTRY = join(HERE, 'bead-board.mjs');
const SMALL = join(FIXTURE_DIR, 'small.json');
const NOW = '2026-12-04T12:00:00Z';
const hoursAgo = (h) => new Date(Date.parse(NOW) - h * 36e5).toISOString();
const POSIX = process.platform !== 'win32';

const temps = [];
const tmp = (name = 'bb') => { const d = mkdtempSync(join(tmpdir(), `${name}-`)); temps.push(d); return d; };
after(() => { for (const d of temps) rmSync(d, { recursive: true, force: true }); });

const SEATS = {
  models: { sol: { vendor: 'openai' }, opus: { vendor: 'anthropic' }, sonnet: { vendor: 'anthropic' }, mai: { vendor: 'microsoft' }, neon: { vendor: 'google' } },
  never: ['auto'],
};
const ORIGIN_OFF = { available: true, checkYml: false, checkMjs: false, seats: SEATS };

function bead(id, o = {}) {
  const b = { id, title: o.title ?? `Bead ${id}`, status: o.status ?? 'open', priority: 2, issue_type: o.type ?? 'task', labels: o.labels ?? [], created_at: hoursAgo(100), updated_at: hoursAgo(5) };
  if (o.parent !== undefined) b.parent = o.parent;
  b.dependencies = (o.after ?? []).map((d) => ({ issue_id: id, depends_on_id: d, type: 'blocks' }));
  if (o.status === 'closed') { b.closed_at = o.closed_at ?? hoursAgo(10); b.close_reason = o.reason ?? 'done'; }
  if (o.md) b.metadata = o.md;
  if (o.description) b.description = o.description;
  if (o.lease) b.lease_expires_at = o.lease;
  return b;
}
const epic = (id, approved = true, o = {}) => bead(id, { type: 'epic', labels: approved ? ['breakdown:approved'] : [], ...o });
const snap = (issues, o = {}) => ({ generated_at: NOW, project: 'T', issues, ready: o.ready ?? [], comments: o.comments ?? {}, commentsNotRead: o.commentsNotRead ?? [], originMain: o.originMain ?? ORIGIN_OFF });
const run = (issues, o = {}) => derive(snap(issues, o), { previous: o.previous ?? null });

// ---------------------------------------------------------------- derived states

describe('where a bead is', () => {
  test('each non-closed status lands in its own bucket', () => {
    const d = run([epic('e'),
      bead('e.1', { parent: 'e', status: 'in_progress', labels: ['stage:build'] }),
      bead('e.2', { parent: 'e', status: 'blocked' }),
      bead('e.3', { parent: 'e', status: 'deferred' }),
      bead('e.4', { parent: 'e', status: 'hooked' })]);
    assert.equal(d.beads.get('e.1').place, 'flight');
    assert.equal(d.beads.get('e.2').place, 'blocked');
    assert.equal(d.beads.get('e.3').place, 'deferred');
    assert.equal(d.beads.get('e.4').place, 'status-unknown');
    assert.deepEqual(d.blocked, ['e.2']);
    assert.deepEqual(d.deferred, ['e.3']);
    assert.ok(d.hygiene.open.some((h) => h.id === 'e.4'));
  });

  test('an unapproved epic holds its open beads at awaiting approval, even when bd ready lists them', () => {
    const d = run([epic('e', false), bead('e.1', { parent: 'e' })], { ready: ['e.1'] });
    assert.equal(d.beads.get('e.1').place, 'approval');
    assert.deepEqual(d.claimable, []);
  });

  test('a main-broken bead is exempt from approval', () => {
    const d = run([epic('e', false), bead('e.1', { parent: 'e', labels: ['main-broken'] })], { ready: ['e.1'] });
    assert.equal(d.beads.get('e.1').place, 'claimable');
    assert.equal(d.beads.get('e.1').st, 'broken');
  });

  test('claimable comes only from bd ready; unlisted open work is not claimable', () => {
    const d = run([epic('e'), bead('e.1', { parent: 'e' }), bead('e.2', { parent: 'e' }), bead('loose')], { ready: ['e.1', 'loose'] });
    assert.deepEqual(d.claimable.sort(), ['e.1', 'loose']);
    assert.equal(d.beads.get('e.2').place, 'unlisted');
  });

  test('ready-base needs at least one open blocker, all of them at stage:ready', () => {
    const ready = (id) => bead(id, { parent: 'e', status: 'in_progress', labels: ['stage:ready'] });
    const d = run([epic('e'), ready('e.1'), ready('e.2'),
      bead('e.3', { parent: 'e', status: 'in_progress', labels: ['stage:build'] }),
      bead('e.4', { parent: 'e', status: 'closed' }),
      bead('a', { parent: 'e', after: ['e.1', 'e.2'] }),
      bead('b', { parent: 'e', after: ['e.1', 'e.3'] }),
      bead('c', { parent: 'e', after: ['e.4', 'e.1'] }),
      bead('d', { parent: 'e', after: ['e.4'] })]);
    assert.equal(d.beads.get('a').place, 'readybase');
    assert.equal(d.beads.get('b').place, 'waiting');
    assert.equal(d.beads.get('c').place, 'readybase');
    assert.equal(d.beads.get('d').place, 'unlisted');
    assert.deepEqual(d.readyBase.sort(), ['a', 'c']);
  });

  test('ready-base still requires an approved epic', () => {
    const d = run([epic('e', false), bead('e.1', { parent: 'e', status: 'in_progress', labels: ['stage:ready'] }), bead('a', { parent: 'e', after: ['e.1'] })]);
    assert.equal(d.beads.get('a').place, 'approval');
  });

  test('a blocker missing from the tracker leaves the bead waiting', () => {
    const d = run([epic('e'), bead('a', { parent: 'e', after: ['gone'] })]);
    assert.equal(d.beads.get('a').place, 'waiting');
    assert.deepEqual(d.beads.get('a').missingBlockers, ['gone']);
  });

  test('in-flight stages, stage unknown, and landing unfinished', () => {
    const f = (id, labels, md) => bead(id, { parent: 'e', status: 'in_progress', labels, md });
    const d = run([epic('e'),
      f('b', ['stage:build']), f('r', ['stage:review']), f('x', ['stage:fix']), f('y', ['stage:ready']),
      f('none', []), f('two', ['stage:build', 'stage:review']),
      f('land', ['stage:ready'], { 'land.target': 'main' }), f('landed', ['stage:ready'], { 'land.target': 'main', 'land.sha': 'abc' })]);
    assert.deepEqual(d.inFlight.build, ['b']);
    assert.deepEqual(d.inFlight.review, ['r']);
    assert.deepEqual(d.inFlight.fix, ['x']);
    assert.deepEqual(d.inFlight.ready.sort(), ['landed', 'y']);
    assert.deepEqual(d.inFlight.unknown.sort(), ['none', 'two']);
    assert.deepEqual(d.inFlight.landing, ['land']);
    assert.equal(d.beads.get('land').st, 'landing');
  });

  test('a closed bead is a landing only with land.sha', () => {
    const d = run([epic('e'),
      bead('a', { parent: 'e', status: 'closed', md: { 'land.sha': 'abc' } }),
      bead('b', { parent: 'e', status: 'closed', type: 'spike', reason: 'Answered' }),
      bead('c', { parent: 'e', status: 'closed', md: { 'land.target': 'main' } })]);
    assert.equal(d.beads.get('a').place, 'landed');
    assert.equal(d.beads.get('b').place, 'closed');
    assert.equal(d.beads.get('c').place, 'closed');
    assert.deepEqual(d.landings.week, ['a']);
    assert.deepEqual(d.landings.weekNoLanding.sort(), ['b', 'c']);
  });

  test('slices are assigned by parent only; a dotted id without a parent is hygiene', () => {
    const d = run([epic('e'), bead('e.7')]);
    assert.equal(d.beads.get('e.7').slice, null);
    assert.ok(d.hygiene.open.some((h) => h.id === 'e.7' && /Dotted id/.test(h.text)));
  });

  test('metadata may arrive as a JSON string', () => {
    const b = bead('a', { status: 'closed' });
    b.metadata = JSON.stringify({ 'land.sha': 'abc' });
    assert.equal(run([b]).beads.get('a').place, 'landed');
    b.metadata = '{not json';
    const d = run([b]);
    assert.equal(d.beads.get('a').place, 'closed');
    assert.ok(d.hygiene.closed.some((h) => h.id === 'a'));
  });

  test('ephemeral wisps are left out and counted', () => {
    const d = run([bead('x-wisp-1'), { ...bead('w'), ephemeral: true }, bead('a')]);
    assert.deepEqual([...d.beads.keys()], ['a']);
    assert.equal(d.lamps.coverage.wisps, 2);
  });
});

// ---------------------------------------------------------------- holds up

describe('holds up and holds landings', () => {
  test('counts open beads in its own slice, directly and transitively, deduplicated', () => {
    const d = run([epic('e'), bead('a', { parent: 'e' }), bead('b', { parent: 'e', after: ['a'] }), bead('c', { parent: 'e', after: ['a', 'b'] }),
      bead('done', { parent: 'e', status: 'closed', after: ['a'] })]);
    assert.equal(d.beads.get('a').holdsUp, 2);
    assert.equal(d.beads.get('b').holdsUp, 1);
    assert.equal(d.beads.get('c').holdsUp, 0);
  });

  test('other slices are gates, not holds', () => {
    const d = run([epic('e'), epic('f'), bead('a', { parent: 'e' }), bead('f.1', { parent: 'f', after: ['a'] }), epic('g', true, { after: ['a'] })]);
    const a = d.beads.get('a');
    assert.equal(a.holdsUp, 0);
    assert.deepEqual(a.gates.sort(), ['f', 'g']);
  });

  test('a blocker at stage:ready holds nobody up, but holds their landings', () => {
    const d = run([epic('e'),
      bead('a', { parent: 'e', status: 'in_progress', labels: ['stage:build'] }),
      bead('b', { parent: 'e', status: 'in_progress', labels: ['stage:ready'], after: ['a'] }),
      bead('c', { parent: 'e', status: 'in_progress', labels: ['stage:ready'], after: ['b'] }),
      bead('d', { parent: 'e', after: ['c'] })]);
    assert.equal(d.beads.get('b').holdsUp, 0);
    assert.equal(d.beads.get('c').holdsUp, 0);
    assert.equal(d.beads.get('a').holdsUp, 1, 'b is held; nothing beyond a ready bead');
    assert.equal(d.beads.get('a').holdsLandings, 2);
    assert.equal(d.beads.get('b').holdsLandings, 1);
    assert.equal(d.beads.get('c').holdsLandings, 0);
  });

  test('a cycle on the reach makes the count unknown', () => {
    const d = run([epic('e'), bead('x', { parent: 'e', after: ['y'] }), bead('y', { parent: 'e', after: ['x'] }), bead('z', { parent: 'e' }), bead('w', { parent: 'e', after: ['z'] }),
      bead('x2', { parent: 'e', after: ['z'] })]);
    d.beads.get('x');
    assert.equal(d.beads.get('x').holdsUp, null);
    assert.equal(d.beads.get('x').holdsLandings, null);
    assert.equal(d.beads.get('z').holdsUp, 2, 'w and x2; no cycle on its reach');
    assert.ok(d.hygiene.graph.some((h) => /cycle/.test(h.text)));
    const d2 = run([epic('e'), bead('z', { parent: 'e' }), bead('x', { parent: 'e', after: ['y', 'z'] }), bead('y', { parent: 'e', after: ['x'] })]);
    assert.equal(d2.beads.get('z').holdsUp, null);
  });

  test('a missing endpoint on the reach makes the count unknown', () => {
    const d = run([epic('e'), bead('a', { parent: 'e' }), bead('b', { parent: 'e', after: ['a', 'gone'] }), bead('c', { parent: 'e' })]);
    assert.equal(d.beads.get('a').holdsUp, null);
    assert.equal(d.beads.get('c').holdsUp, 0);
    assert.ok(d.hygiene.graph.some((h) => /missing/.test(h.text)));
    const odd = bead('p');
    odd.dependencies = [{ issue_id: 'ghost', depends_on_id: 'p', type: 'blocks' }];
    assert.equal(run([odd]).beads.get('p').holdsUp, null);
  });

  test('parent-child edges never block', () => {
    const b = bead('a', { parent: 'e' });
    b.dependencies.push({ issue_id: 'a', depends_on_id: 'z', type: 'parent-child' });
    const d = run([epic('e'), bead('z', { parent: 'e' }), b], { ready: ['a'] });
    assert.equal(d.beads.get('a').place, 'claimable');
    assert.equal(d.beads.get('z').holdsUp, 0);
  });
});

// ---------------------------------------------------------------- waiting on you

describe('waiting on you', () => {
  const ids = (xs) => xs.map((y) => `${y.id}:${y.reasons.join('+')}`).sort();

  test('decisions: now with no open blocker, later behind work, later when a blocker is missing; closed ones never', () => {
    const d = run([epic('e'), bead('w', { parent: 'e' }),
      bead('d1', { parent: 'e', type: 'decision' }),
      bead('d2', { parent: 'e', type: 'decision', after: ['w'] }),
      bead('d3', { parent: 'e', type: 'decision', after: ['gone'] }),
      bead('d4', { parent: 'e', type: 'decision', status: 'closed' })]);
    assert.deepEqual(ids(d.you.now), ['d1:decision']);
    assert.deepEqual(ids(d.you.later), ['d2:decision-later', 'd3:missing-blocker']);
  });

  test('an epic with children and no approval waits on you; an approved or empty one does not', () => {
    const d = run([epic('a', false), bead('a.1', { parent: 'a' }), epic('b', true), bead('b.1', { parent: 'b' }), epic('c', false)]);
    assert.deepEqual(ids(d.you.now), ['a:breakdown']);
  });

  test('review:exempt at stage:ready without exempt.head waits on you', () => {
    const ex = (id, md) => bead(id, { parent: 'e', status: 'in_progress', labels: ['stage:ready', 'review:exempt'], md: { 'preci.head': 'p', ...md } });
    const d = run([epic('e'), ex('x1', {}), ex('x2', { 'exempt.head': 'h' })]);
    assert.deepEqual(ids(d.you.now), ['x1:exempt']);
  });

  test('pre-CI allowance: only while CI is not enabled, and ? when CI is unknown', () => {
    const issues = [epic('e'), bead('r', { parent: 'e', status: 'in_progress', labels: ['stage:ready'] }),
      bead('ok', { parent: 'e', status: 'in_progress', labels: ['stage:ready'], md: { 'preci.head': 'h' } })];
    assert.deepEqual(ids(run(issues).you.now), ['r:preci']);
    assert.deepEqual(ids(run(issues, { originMain: { available: true, checkYml: true, checkMjs: true, seats: SEATS } }).you.now), []);
    assert.deepEqual(ids(run(issues, { originMain: { available: false } }).you.now), ['r:preci-unknown']);
  });
});

// ---------------------------------------------------------------- lamps

describe('lamps', () => {
  test('main-broken lists open beads only', () => {
    const d = run([bead('a', { labels: ['main-broken'], status: 'in_progress' }), bead('b', { labels: ['main-broken'], status: 'closed' }), bead('c', { labels: ['main-broken'], status: 'deferred' })]);
    assert.deepEqual(d.lamps.mainBroken.sort(), ['a', 'c']);
    assert.deepEqual(run([bead('z')]).lamps.mainBroken, []);
  });

  test('CI states from origin/main', () => {
    assert.equal(ciLamp(null).state, 'unknown');
    assert.equal(ciLamp({ available: false }).state, 'unknown');
    assert.equal(ciLamp({ available: true, checkYml: true, checkMjs: true }).state, 'enabled');
    assert.equal(ciLamp({ available: true, checkYml: true, checkMjs: false }).state, 'off');
    assert.equal(ciLamp({ available: true, checkYml: false, checkMjs: null }).state, 'off');
    assert.equal(ciLamp({ available: true, checkYml: true, checkMjs: null }).state, 'unknown');
  });

  test('recorded vendor comparison', () => {
    const v = (md, o = {}) => vendorCheck({ issue_type: o.type ?? 'task', labels: o.labels ?? [] }, md, 'seats' in o ? o.seats : SEATS).state;
    assert.equal(v({ 'build.model': 'sol', 'review.model': 'opus' }), 'differ');
    assert.equal(v({ 'build.model': 'opus', 'review.model': 'sonnet' }), 'same');
    assert.equal(v({ 'build.model': 'sol', 'review.model': 'auto' }), 'unknown', 'never');
    assert.equal(v({ 'build.model': 'sol', 'review.model': 'mystery' }), 'unknown', 'unlisted');
    assert.equal(v({ 'build.model': 'sol', 'review.verdict': 'pass' }), 'unknown', 'missing reviewer');
    assert.equal(v({ 'review.model': 'opus' }), 'unknown', 'missing builder');
    assert.equal(v({ 'build.model': 'sol', 'review.model': 'opus' }, { seats: null }), 'unknown', 'seats not read');
    assert.equal(v({ 'build.model': 'sol' }), 'none');
    assert.equal(v({ 'build.model': 'opus', 'review.model': 'opus' }, { type: 'spike' }), 'na');
    assert.equal(v({ 'build.model': 'opus', 'review.model': 'opus' }, { labels: ['review:exempt'] }), 'na');
    assert.equal(v({ 'build.model': 'mai, sol', 'review.model': 'neon' }), 'differ', 'comma builders');
    assert.equal(v({ 'build.model': 'mai,opus', 'review.model': 'sonnet' }), 'same', 'every builder is compared');
    assert.equal(v({ 'build.model': 'sol', 'review.model': 'opus' }, { labels: ['risk:high'] }), 'unknown', 'risk:high needs review2');
    assert.equal(v({ 'build.model': 'sol', 'review.model': 'opus', 'review2.model': 'neon' }, { labels: ['risk:high'] }), 'differ');
    assert.equal(v({ 'build.model': 'sol', 'review.model': 'opus', 'review2.model': 'sonnet' }), 'same', 'review2 present compares reviewers');
    assert.equal(v({ 'build.model': 'sol', 'review.model': 'opus', 'review2.model': 'sol' }), 'same', 'review2 against builder');
  });

  test('lamp buckets come from every bead', () => {
    const d = run([bead('a', { md: { 'build.model': 'sol', 'review.model': 'opus' } }), bead('s', { type: 'spike', md: { 'build.model': 'opus' } }), bead('q', { md: { 'build.model': 'sol', 'review.model': 'auto' } })]);
    assert.deepEqual(d.lamps.vendor.differ, ['a']);
    assert.deepEqual(d.lamps.vendor.na, ['s']);
    assert.deepEqual(d.lamps.vendor.unknown, ['q']);
  });

  test('read coverage targets open beads, epics, and beads closed in the last 14 days', () => {
    const issues = [bead('o'), epic('e', true, { status: 'closed', closed_at: hoursAgo(2000) }), bead('c1', { status: 'closed', closed_at: hoursAgo(24) }), bead('c2', { status: 'closed', closed_at: hoursAgo(24 * 30) })];
    assert.deepEqual(commentTargets(issues, new Date(NOW)).sort(), ['c1', 'e', 'o']);
    const d = run(issues, { commentsNotRead: ['o'] });
    assert.equal(d.lamps.coverage.complete, false);
    assert.deepEqual(d.lamps.coverage.notRead, ['o']);
    assert.equal(d.beads.get('o').commentsNotRead, true);
    assert.equal(d.beads.get('c2').fullText, false);
    assert.equal(run(issues).lamps.coverage.complete, true);
  });
});

// ---------------------------------------------------------------- hygiene

describe('hygiene', () => {
  test('non-closed and closed checks', () => {
    const d = run([epic('e'),
      bead('s1', { parent: 'e', labels: ['stage:review'] }),
      bead('s2', { parent: 'e', status: 'in_progress', labels: ['stage:build', 'stage:fix'] }),
      bead('s3', { parent: 'e', status: 'in_progress', labels: ['stage:weird'] }),
      bead('c1', { parent: 'e', status: 'closed', labels: ['stage:ready'], md: { 'land.sha': 'abc' }, reason: 'Landed' }),
      bead('c2', { parent: 'e', status: 'closed', reason: 'Landed by hand' }),
      bead('c3', { parent: 'e', status: 'closed', reason: 'Folded into c1' }),
      bead('p', { parent: 'nowhere' })]);
    const open = d.hygiene.open.map((h) => h.id).sort();
    assert.deepEqual(open, ['s1', 's2', 's3']);
    assert.deepEqual(d.hygiene.closed.map((h) => h.id), ['c2']);
    assert.ok(d.hygiene.graph.some((h) => h.id === 'p'));
  });
});

// ---------------------------------------------------------------- baseline

describe('since the previous render', () => {
  test('the baseline advances only after a complete live read and a launched browser', () => {
    const rows = [
      [{ source: 'live', complete: true, noOpen: false, launched: true }, true],
      [{ source: 'live', complete: true, noOpen: true, launched: true }, false],
      [{ source: 'fixture', complete: true, noOpen: false, launched: true }, false],
      [{ source: 'live', complete: false, noOpen: false, launched: true }, false],
      [{ source: 'live', complete: true, noOpen: false, launched: false }, false],
    ];
    for (const [input, want] of rows) assert.equal(shouldAdvanceBaseline(input), want, JSON.stringify(input));
  });

  test('markers and landings compare against the previous render', () => {
    const issues = [epic('e'),
      bead('a', { parent: 'e', status: 'closed', md: { 'land.target': 'main', 'land.sha': 'abc' } }),
      bead('b', { parent: 'e', status: 'in_progress', labels: ['stage:review'] }),
      bead('c', { parent: 'e' }), bead('n', { parent: 'e' })];
    const prev = baselineOf(run(issues));
    prev.beads.a = { s: 'in_progress', sg: 'ready', lt: 'main', ls: '' };
    prev.beads.b = { s: 'in_progress', sg: 'build', lt: '', ls: '' };
    delete prev.beads.n;
    const d = run(issues, { previous: prev });
    assert.deepEqual(d.since.newIds, ['n']);
    assert.deepEqual(d.since.moved.sort(), ['a', 'b']);
    assert.deepEqual(d.landings.since, ['a']);
    assert.equal(d.beads.get('c').since, undefined);
    assert.equal(run(issues).since.has, false);
  });
});

// ---------------------------------------------------------------- reads

describe('reads', () => {
  test('every bd argument vector is read-only and sandboxed', () => {
    for (const argv of [bdListArgs(), bdReadyArgs(), bdCommentsArgs('x-1')]) {
      assert.deepEqual(argv.slice(0, 2), ['--readonly', '--sandbox']);
    }
    assert.deepEqual(bdListArgs(), ['--readonly', '--sandbox', 'list', '--all', '--include-gates', '--json', '--limit', '0']);
    assert.deepEqual(bdReadyArgs(), ['--readonly', '--sandbox', 'ready', '--json', '--limit', '0']);
  });

  const fakeBd = (issues, { failComments = [], failList = false } = {}) => {
    const calls = [];
    let inFlight = 0, peak = 0;
    const runner = async (file, args, opts) => {
      calls.push({ file, args, env: opts.env });
      if (file === 'git') return { code: 1, stdout: '', stderr: '' };
      if (args.includes('list')) return failList ? { code: 3, stdout: '', stderr: 'SECRET-OUTPUT' } : { code: 0, stdout: JSON.stringify(issues), stderr: '' };
      if (args.includes('ready')) return { code: 0, stdout: JSON.stringify([issues[0]]), stderr: '' };
      inFlight++; peak = Math.max(peak, inFlight);
      await new Promise((r) => setTimeout(r, 2));
      inFlight--;
      const id = args[3];
      return failComments.includes(id) ? { code: 1, stdout: '', stderr: '' } : { code: 0, stdout: '[]', stderr: '' };
    };
    return { runner, calls, peak: () => peak };
  };

  test('readLive sandboxes every call, reads comments for the right beads at most four at a time, and records failures as not read', async () => {
    const issues = [bead('o1'), bead('o2'), bead('o3'), bead('o4'), bead('o5'), bead('o6'), epic('e', true, { status: 'closed', closed_at: hoursAgo(5000) }),
      bead('old', { status: 'closed', closed_at: hoursAgo(24 * 40) }), bead('new', { status: 'closed', closed_at: hoursAgo(10) })];
    const f = fakeBd(issues, { failComments: ['o2'] });
    const s = await readLive({ cwd: '.', now: new Date(NOW), runner: f.runner });
    const bd = f.calls.filter((c) => c.file === 'bd');
    assert.ok(bd.length > 0);
    for (const c of bd) {
      assert.deepEqual(c.args.slice(0, 2), ['--readonly', '--sandbox']);
      assert.equal(c.env.BD_NO_REMOTE_ADOPT, '1');
    }
    const commented = bd.filter((c) => c.args[2] === 'comments').map((c) => c.args[3]).sort();
    assert.deepEqual(commented, ['e', 'new', 'o1', 'o2', 'o3', 'o4', 'o5', 'o6']);
    assert.ok(f.peak() <= 4);
    assert.deepEqual(s.commentsNotRead, ['o2']);
    assert.equal(s.originMain.available, false);
    assert.equal(derive(s).lamps.coverage.complete, false);
  });

  test('a failed bd call names the command and exit code, never its output', async () => {
    const f = fakeBd([bead('a')], { failList: true });
    await assert.rejects(readLive({ cwd: '.', now: new Date(NOW), runner: f.runner }), (e) => {
      assert.equal(e.message, 'bd list exited 3');
      assert.ok(!e.message.includes('SECRET'));
      return true;
    });
  });

  test('origin/main: unavailable gives ?, a present ref reads both files and seats', async () => {
    const off = await readOriginMain('.', async () => ({ code: 128, stdout: '', stderr: '' }));
    assert.deepEqual(off, { available: false, checkYml: null, checkMjs: null, seats: null });
    const calls = [];
    const on = await readOriginMain('.', async (file, args, opts) => {
      calls.push({ args, env: opts.env });
      if (args[0] === 'ls-tree') return { code: 0, stdout: '.github/workflows/check.yml\n', stderr: '' };
      if (args[0] === 'show') return { code: 0, stdout: JSON.stringify(SEATS), stderr: '' };
      return { code: 0, stdout: 'abc\n', stderr: '' };
    });
    assert.equal(on.checkYml, true);
    assert.equal(on.checkMjs, false);
    assert.deepEqual(on.seats, SEATS);
    assert.ok(calls.some((c) => c.args.join(' ') === 'show origin/main:.agents/seats.json'));
  });

  test('real reads only from the top level of a main checkout with .beads/', async () => {
    const root = tmp('main');
    mkdirSync(join(root, '.git'));
    mkdirSync(join(root, '.beads'));
    mkdirSync(join(root, 'sub'));
    const other = tmp('other');
    const git = (top, common) => async (file, args) => ({ code: 0, stdout: `${args.includes('--show-toplevel') ? top : common}\n`, stderr: '' });
    assert.ok(await assertMainCheckout(root, git(root, join(root, '.git'))));
    await assert.rejects(assertMainCheckout(join(root, 'sub'), git(root, join(root, '.git'))), /top level/);
    await assert.rejects(assertMainCheckout(root, git(root, other)), /linked worktree/);
    await assert.rejects(assertMainCheckout(root, async () => ({ code: 128, stdout: '', stderr: '' })), /exited 128/);
    rmSync(join(root, '.beads'), { recursive: true });
    await assert.rejects(assertMainCheckout(root, git(root, join(root, '.git'))), /\.beads/);
  });

  test('git calls run without inherited GIT_* variables', () => {
    const env = gitEnv({ GIT_DIR: '/x', GIT_WORK_TREE: '/y', git_ceiling_directories: '/z', PATH: '/bin' });
    assert.deepEqual(env, { PATH: '/bin' });
  });
});

// ---------------------------------------------------------------- --input

describe('--input', () => {
  test('accepts a synthetic file under scripts/fixtures/bead-board/', () => {
    const s = loadFixture(SMALL);
    assert.equal(s.synthetic, true);
    assert.ok(s.issues.length >= 30);
  });

  test('refuses everything else', () => {
    const dir = tmp('fx');
    const outside = tmp('out');
    const put = (where, name, v) => { const p = join(where, name); writeFileSync(p, typeof v === 'string' ? v : JSON.stringify(v)); return p; };
    const ok = put(dir, 'ok.json', { synthetic: true, issues: [] });
    assert.ok(loadFixture(ok, dir));
    const cases = {
      outside: put(outside, 'x.json', { synthetic: true, issues: [] }),
      notSynthetic: put(dir, 'real.json', { issues: [] }),
      syntheticFalse: put(dir, 'f.json', { synthetic: false, issues: [] }),
      syntheticString: put(dir, 's.json', { synthetic: 'true', issues: [] }),
      notJson: put(dir, 'bad.json', '{nope'),
      noIssues: put(dir, 'n.json', { synthetic: true }),
      missing: join(dir, 'absent.json'),
      dotdot: join(dir, '..', 'x.json'),
    };
    for (const [name, p] of Object.entries(cases)) {
      assert.throws(() => loadFixture(p, dir), (e) => e instanceof BoardError && e.exitCode === 2 && /refused --input/.test(e.message), name);
    }
    assert.throws(() => loadFixture(cases.outside), /refused --input/, 'the default directory too');
  });

  test('refuses a link inside the fixture directory', (t) => {
    const dir = tmp('fx');
    const target = join(tmp('out'), 't.json');
    writeFileSync(target, JSON.stringify({ synthetic: true, issues: [] }));
    try { symlinkSync(target, join(dir, 'link.json')); } catch { t.skip('symlinks unavailable'); return; }
    assert.throws(() => loadFixture(join(dir, 'link.json'), dir), /refused --input/);
  });
});

// ---------------------------------------------------------------- output guard

describe('output guard', () => {
  const okProbe = () => ({ status: 128, stderr: 'fatal: not a git repository (or any of the parent directories): .git', error: null });
  const write = (base, o = {}) => {
    const dir = join(base, 'spi-watch', 'bead-board', 'live');
    const file = join(dir, 'board.html');
    guardedWrite({ base, dir, writes: [{ path: file, content: o.content ?? 'x' }], probe: o.probe, platform: o.platform, env: o.env });
    return { dir, file };
  };

  test('a path outside any repository is written, private, and can be written again', () => {
    const base = tmp('cache');
    const { dir, file } = write(base);
    assert.equal(readFileSync(file, 'utf8'), 'x');
    if (POSIX) {
      assert.equal(statSync(file).mode & 0o777, 0o600);
      assert.equal(statSync(dir).mode & 0o777, 0o700);
    }
    write(base, { content: 'y' });
    assert.equal(readFileSync(file, 'utf8'), 'y');
  });

  test('a path inside a git work tree is refused', () => {
    const repo = tmp('repo');
    execFileSync('git', ['init', '-q', repo], { env: gitEnv() });
    assert.throws(() => write(join(repo, 'cache')), /inside a git work tree/);
    assert.equal(outsideGit(repo), false);
  });

  test('any git answer other than "not a git repository" is refused', () => {
    const base = tmp('cache');
    for (const probe of [
      () => ({ status: 1, stderr: '', error: null }),
      () => ({ status: 128, stderr: 'fatal: detected dubious ownership', error: null }),
      () => ({ status: null, stderr: '', error: new Error('spawn git ENOENT') }),
      () => { throw new Error('boom'); },
    ]) {
      assert.throws(() => write(base, { probe }), /could not prove/);
    }
    assert.doesNotThrow(() => write(base, { probe: okProbe }));
  });

  test('a symlinked component under the cache root is refused', (t) => {
    const base = tmp('cache');
    const real = tmp('real');
    try { symlinkSync(real, join(base, 'spi-watch'), POSIX ? 'dir' : 'junction'); } catch { t.skip('symlinks unavailable'); return; }
    assert.throws(() => write(base), /is a link/);
  });

  test('a target that is a link or has another hard link is refused', (t) => {
    const base = tmp('cache');
    const { file } = write(base);
    const twin = join(tmp('elsewhere'), 'twin.html');
    linkSync(file, twin);
    assert.throws(() => write(base), /hard link/);
    rmSync(twin);
    rmSync(file);
    try { symlinkSync(twin, file); } catch { t.skip('symlinks unavailable'); return; }
    assert.throws(() => write(base), /exists as a link/);
  });

  test('on Windows the cache must resolve under the user profile', () => {
    const profile = tmp('profile');
    const elsewhere = tmp('elsewhere');
    assert.throws(() => checkTarget({ base: elsewhere, dir: join(elsewhere, 'live'), files: [join(elsewhere, 'live', 'b.html')], platform: 'win32', env: { USERPROFILE: profile }, probe: okProbe }), /user profile/);
    assert.doesNotThrow(() => checkTarget({ base: profile, dir: join(profile, 'live'), files: [join(profile, 'live', 'b.html')], platform: 'win32', env: { USERPROFILE: profile }, probe: okProbe }));
  });

  test('cache locations', () => {
    assert.equal(cachePaths({ env: {}, platform: 'linux', home: '/h' }).root, resolve('/h/.cache/spi-watch/bead-board'));
    assert.equal(cachePaths({ env: { LOCALAPPDATA: 'C:\\Users\\u\\AppData\\Local' }, platform: 'win32', home: 'C:\\Users\\u' }).root, join(resolve('C:\\Users\\u\\AppData\\Local'), 'spi-watch', 'bead-board'));
    assert.throws(() => cachePaths({ env: { SPI_WATCH_BEAD_BOARD_CACHE: 'relative' } }), /absolute/);
    assert.throws(() => cachePaths({ env: {}, platform: 'win32' }), /LOCALAPPDATA/);
  });
});

// ---------------------------------------------------------------- browser launch

describe('launch', () => {
  test('one opener per platform, and explorer.exe exiting 1 still counts as launched', async () => {
    assert.deepEqual(openerFor('darwin', 'f'), ['open', ['f']]);
    assert.deepEqual(openerFor('win32', 'f'), ['explorer.exe', ['f']]);
    assert.deepEqual(openerFor('linux', 'f'), ['xdg-open', ['f']]);
    const exit = (code) => async () => ({ code, stdout: '', stderr: '' });
    assert.equal((await launch('f', { platform: 'win32', runner: exit(1) })).ok, true);
    assert.equal((await launch('f', { platform: 'linux', runner: exit(1) })).ok, false);
    assert.equal((await launch('f', { platform: 'darwin', runner: exit(0) })).ok, true);
    assert.equal((await launch('f', { platform: 'win32', runner: async () => ({ code: null, spawnError: 'ENOENT' }) })).ok, false);
  });
});

// ---------------------------------------------------------------- inert HTML

describe('rendering is inert', () => {
  const hostile = '<script>alert(1)</script> and </script><img src=x onerror=alert(1)> see https://example.invalid/x and mail a@example.com';

  test('tracker text renders as escaped paragraphs and code spans only', () => {
    const html = inert(`${hostile}\n\nsecond \`<b>code</b>\` para\n\n\`\`\`\n<div>fenced</div>\n\`\`\``);
    assert.ok(!/<script|<img|<a |<div/i.test(html));
    assert.ok(html.includes('&lt;script&gt;'));
    assert.ok(html.includes('<code>&lt;b&gt;code&lt;/b&gt;</code>'));
    assert.ok(html.includes('&lt;div&gt;fenced&lt;/div&gt;'));
    assert.equal((html.match(/<p/g) ?? []).length, 3);
    assert.ok(!html.includes('a@example.com'));
    assert.equal(embedJson({ t: '</script>' }), '{"t":"\\u003c/script>"}');
  });

  test('a hostile bead stays text in the page; CSP is set; no external URLs or inline style attributes', () => {
    const issues = [epic('e'), bead('e.1', { parent: 'e', title: hostile, description: hostile, type: 'decision' })];
    const html = renderPage(run(issues, { comments: { 'e.1': [{ author: '</script>', text: hostile, created_at: NOW }] } }), { source: 'fixture', nonce: 'TESTNONCE' });
    assert.equal((html.match(/<script\b/gi) ?? []).length, 2, 'only the data block and the page script');
    assert.ok(html.includes('<script id="data" type="application/json">'));
    assert.ok(html.includes('<script nonce="TESTNONCE">'));
    assert.ok(html.includes('<style nonce="TESTNONCE">'));
    assert.match(html, /<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-TESTNONCE'; style-src 'nonce-TESTNONCE'[^"]*">/);
    assert.ok(!/<img/i.test(html));
    assert.ok(!/(href|src)="https?:/i.test(html));
    assert.ok(!/\sstyle="/i.test(html), 'style attributes would be blocked by the CSP');
    const data = html.slice(html.indexOf('<script id="data"'), html.indexOf('</script>', html.indexOf('<script id="data"')));
    assert.ok(!data.slice(1).includes('<'), 'embedded JSON escapes every <');
  });

  test('the small fixture page has no http URLs and a fresh nonce each render', () => {
    const d = derive(loadFixture(SMALL));
    const a = renderPage(d, { source: 'fixture' });
    const b = renderPage(d, { source: 'fixture' });
    assert.ok(!/https?:/i.test(a));
    const nonce = (h) => /script-src 'nonce-([^']+)'/.exec(h)[1];
    assert.notEqual(nonce(a), nonce(b));
  });
});

// ---------------------------------------------------------------- epic board

describe('epic board', () => {
  const landed = (id, parent, o = {}) => bead(id, { parent, status: 'closed', md: { 'land.sha': 's' }, ...o });
  const at = (b, fields) => Object.assign(b, fields);

  test('a closed epic is accepted; every bead closed with the epic open awaits acceptance and is never counted accepted', () => {
    const B = boardOf(run([
      epic('a', true, { status: 'closed' }), landed('a.1', 'a'),
      at(epic('b'), { acceptance_criteria: '- lamps agree' }), landed('b.1', 'b'),
      epic('c'), bead('c.1', { parent: 'c', status: 'in_progress', labels: ['stage:build'] }),
      epic('d', false), bead('d.1', { parent: 'd' }),
      epic('f')]));
    assert.deepEqual(Object.fromEntries(B.epics.map((e) => [e.id, e.state])), { a: 'accepted', b: 'accept', c: 'building', d: 'approval', f: 'notstarted' });
    assert.equal(B.counts.accepted, 1);
    assert.equal(B.counts.accept, 1);
    const b = B.epics.find((e) => e.id === 'b');
    assert.equal(b.closedAt, null);
    assert.deepEqual(b.criteria, [{ kind: 'item', text: 'lamps agree', checked: null }], 'landing every bead verifies no criterion');
  });

  test('an epic shows its plain summary when it has one, and its first description line when it does not', () => {
    const B = boardOf(run([at(epic('a'), { title: 'Slice 1: first reading', description: 'Exec adapter.', metadata: { 'epic.summary': 'Reads real data.' } }), at(epic('b'), { description: 'Collector notes.\n\nMore.' })]));
    assert.deepEqual(B.epics.map((e) => e.summary).sort(), ['Collector notes.', 'Reads real data.']);
    assert.ok(B.epics.some((e) => e.title === 'First reading'));
  });

  test('acceptance falls back to the Done when paragraph, and never to other text', () => {
    assert.equal(doneWhen({ description: 'Intro\n\nDone when: it opens, and\nit reads.\n\nReview checks x' }), 'It opens, and\nit reads.');
    assert.equal(doneWhen({ description: 'Done when: y', acceptance_criteria: '- z' }), '- z');
    assert.equal(doneWhen({ description: 'We are not done when tired.' }), '');
    assert.equal(doneWhen({}), '');
  });

  test('ready work is what an agent can claim: no decisions, most urgent first, then what unblocks most', () => {
    const B = boardOf(run([epic('e'), at(bead('a', { parent: 'e' }), { priority: 2 }), at(bead('b', { parent: 'e' }), { priority: 2 }), at(bead('c', { parent: 'e' }), { priority: 1 }),
      at(bead('q', { parent: 'e' }), { issue_type: 'decision' }), bead('w', { parent: 'e', after: ['b'] })], { ready: ['a', 'b', 'c', 'q'] }));
    assert.deepEqual(B.ready.map((r) => [r.id, r.unblocks]), [['c', 0], ['b', 1], ['a', 0]]);
    assert.deepEqual(B.epics[0].beads.slice(0, 3).map((id) => B.kinds[id]), ['ready', 'ready', 'ready'], 'free beads come before the ones that must wait');
    assert.deepEqual([B.epics[0].counts.ready, B.epics[0].counts.notstarted], [3, 2]);
  });

  test('bead kinds and factory flow: a ready bead idles, an unfinished landing and an unknown stage still work', () => {
    const B = boardOf(run([epic('e'),
      landed('l', 'e'),
      bead('c', { parent: 'e', status: 'closed' }),
      bead('b', { parent: 'e', status: 'in_progress', labels: ['stage:build'] }),
      bead('r', { parent: 'e', status: 'in_progress', labels: ['stage:ready'], md: { 'preci.head': 'h' } }),
      bead('u', { parent: 'e', status: 'in_progress', labels: ['stage:ready'], md: { 'preci.head': 'h', 'land.target': 'main' } }),
      bead('x', { parent: 'e', status: 'in_progress' }),
      bead('q', { parent: 'e', type: 'decision' }),
      bead('k', { parent: 'e', status: 'blocked' }),
      bead('n', { parent: 'e' })]));
    assert.deepEqual(B.kinds, { l: 'landed', c: 'closed', b: 'working', r: 'idle', u: 'working', x: 'working', q: 'notstarted', k: 'idle', n: 'notstarted' }, 'a decision that stops nothing is not marked as needing the maintainer');
    assert.deepEqual(B.epics[0].flow, { build: ['b'], review: [], fix: [], ready: ['r'], landing: ['u'], unknown: ['x'], landed: ['l'] });
    assert.deepEqual(B.epics[0].beads.slice(0, 2), ['l', 'c'], 'landed, then closed, lead the strip');
  });

  test('asks rank by known impact; an unknown count stays unknown and sorts after known impact but before none', () => {
    const B = boardOf(run([
      epic('e'),
      bead('q0', { parent: 'e', type: 'decision' }),
      bead('q1', { parent: 'e', type: 'decision' }), bead('w1', { parent: 'e', after: ['q1'] }), bead('w2', { parent: 'e', after: ['q1'] }),
      bead('qx', { parent: 'e', type: 'decision' }), bead('cy', { parent: 'e', after: ['qx', 'cz'] }), bead('cz', { parent: 'e', after: ['cy'] }),
      epic('p', false), bead('p.1', { parent: 'p' }), bead('p.2', { parent: 'p' }),
      epic('g', true, { after: ['p'] })]));
    assert.deepEqual(B.asks.map((a) => a.id), ['p', 'q1', 'qx', 'q0']);
    const by = Object.fromEntries(B.asks.map((a) => [a.id, a.impact]));
    assert.deepEqual(by.p, { kind: 'plan', beads: 2, landings: 0, gates: ['g'] });
    assert.equal(by.q1.beads, 2);
    assert.equal(by.qx.beads, null);
    assert.equal(by.q0.beads, 0);
    assert.deepEqual(B.epics.find((e) => e.id === 'e').asks, ['q1', 'qx', 'q0']);
  });

  test('a decision is asked for now only when it stops work; otherwise it sits with its epic', () => {
    const place = (list) => Object.fromEntries([...list.asks, ...list.later].map((a) => [a.id, [a.target, a.due]]));
    const base = [epic('e', true), bead('w', { parent: 'e' }), bead('hold', { parent: 'e', after: ['blocks-w'] }), bead('blocks-w', { parent: 'e', type: 'decision' }),
      bead('quiet', { parent: 'e', type: 'decision' }), bead('end', { parent: 'e', type: 'decision', after: ['w'] }),
      bead('gate', { type: 'decision' }), epic('f', false, { after: ['gate'] }), bead('far', { type: 'decision' }), epic('g', false, { after: ['far', 'f'] }), bead('stray', { type: 'decision' })];
    const B = boardOf(run(base));
    assert.deepEqual(place(B), { 'blocks-w': ['e', true], quiet: ['e', false], end: ['e', false], gate: ['f', false], far: ['g', false], stray: [null, false] });
    assert.deepEqual(B.epics.map((e) => e.decisions.length), [3, 1, 1]);
    assert.equal(B.epics[0].decisions[0], 'blocks-w', 'the decision needed now leads its epic');
    assert.deepEqual(B.asks.find((a) => a.id === 'blocks-w').holds, ['hold']);
    assert.equal(B.kinds['blocks-w'], 'you');
    assert.deepEqual(B.loose, ['stray'], 'a decision placed on an epic is not also listed as outside every epic');
    const done = boardOf(run([epic('e', true), bead('w', { parent: 'e', status: 'closed', md: { 'land.sha': 's' } }), bead('end', { parent: 'e', type: 'decision', after: ['w'] }), ...base.slice(6)]));
    assert.deepEqual(place(done), { end: ['e', true], gate: ['f', true], far: ['g', false], stray: [null, false] }, 'with no agent work left, the last decision and the next epic\u2019s come forward');
  });

  test('acceptance criteria keep the text as written, with a checkbox state only where the text carries one', () => {
    assert.deepEqual(criteriaOf('## Done when\n- [x] lamps agree\n- [ ] sources marked\n  across two lines\n* plain item\n\nA closing paragraph\nthat wraps.'), [
      { kind: 'text', text: 'Done when' },
      { kind: 'item', text: 'lamps agree', checked: true },
      { kind: 'item', text: 'sources marked across two lines', checked: false },
      { kind: 'item', text: 'plain item', checked: null },
      { kind: 'text', text: 'A closing paragraph that wraps.' },
    ]);
    assert.deepEqual(criteriaOf(undefined), []);
  });

  test('a story is the recorded times in order, with the gap since the event before and where its comments stand', () => {
    const x = at(bead('e.1', { parent: 'e', status: 'in_progress', labels: ['stage:review'], md: { 'build.model': 'sol' } }), { created_at: hoursAgo(50), started_at: hoursAgo(20) });
    const B = boardOf(run([epic('e'), x, bead('e.2', { parent: 'e' }), at(bead('e.3', { parent: 'e', status: 'closed', closed_at: hoursAgo(24 * 30) }), { created_at: hoursAgo(24 * 40) })], {
      comments: { 'e.1': [{ author: 'a', text: 'later', created_at: hoursAgo(4) }, { author: 'b', text: 'earlier', created_at: hoursAgo(8) }] },
      commentsNotRead: ['e.2'],
    }));
    const s = B.stories['e.1'];
    assert.deepEqual(s.events.map((e) => [e.kind, e.i ?? null, e.gap == null ? null : e.gap / 36e5]),
      [['opened', null, null], ['claimed', null, 30], ['comment', 1, 12], ['comment', 0, 4]]);
    assert.deepEqual(s.events[1].by, ['sol']);
    assert.equal(s.idle, 4 * 36e5);
    assert.equal(s.comments, 'kept');
    assert.equal(B.stories['e.2'].comments, 'unread');
    assert.equal(B.stories['e.3'].comments, 'outside');
    assert.equal(B.stories['e.3'].events.at(-1).kind, 'closed');
  });

  test('the calendar spans from the first claim; bars are fractions of an axis from the first bead opened', () => {
    const a = at(landed('e.1', 'e', { closed_at: hoursAgo(40) }), { created_at: hoursAgo(100), started_at: hoursAgo(60) });
    const b = at(bead('e.2', { parent: 'e' }), { created_at: hoursAgo(50) });
    const E = boardOf(run([epic('e'), a, b])).epics[0];
    const now = new Date(NOW).toISOString();
    assert.deepEqual(E.span, { from: hoursAgo(60), to: now, ms: 60 * 36e5, open: true });
    assert.deepEqual(E.axis, { from: hoursAgo(100), to: now, open: true });
    assert.deepEqual(E.bars['e.1'], { wait: [0, 0.4], claimed: [0.4, 0.6], ticks: [], open: false });
    assert.deepEqual(E.bars['e.2'], { wait: [0.5, 1], claimed: null, ticks: [], open: true });
  });

  test('missing or inconsistent timestamps leave gaps, not bars stretching to another bead or the read', () => {
    const e = at(epic('e', true, { status: 'closed' }), { closed_at: null });
    const complete = at(landed('a', 'e', { closed_at: hoursAgo(20) }), { started_at: hoursAgo(60) });
    const missingOpen = at(landed('b', 'e'), { created_at: null, started_at: hoursAgo(35) });
    const missingClose = at(landed('c', 'e'), { closed_at: null, started_at: hoursAgo(40) });
    const invalidClose = at(landed('d', 'e'), { closed_at: 'invalid' });
    const reversed = at(landed('f', 'e'), { started_at: hoursAgo(5) });
    const noClaim = bead('g', { parent: 'e', status: 'in_progress' });
    const B = boardOf(run([e, complete, missingOpen, missingClose, invalidClose, reversed, noClaim]));
    const E = B.epics[0];
    assert.equal(E.span, null, 'a closed epic with no closure time does not run through today');
    assert.deepEqual(E.axis, { from: hoursAgo(100), to: hoursAgo(20), open: false });
    assert.deepEqual(Object.keys(E.bars), ['a']);
    assert.deepEqual(B.stories.b.events.map((ev) => ev.kind), ['claimed', 'closed']);
    assert.deepEqual(B.stories.c.events.map((ev) => ev.kind), ['opened', 'claimed']);
    const empty = boardOf(run([e, missingClose])).epics[0];
    assert.equal(empty.axis, null);
    assert.deepEqual(empty.bars, {});
  });

  test('activity marks each calendar day of the span: nothing claimed, claimed, or an event recorded', () => {
    const utcDay = (t) => Math.floor(t / 864e5) * 864e5;
    const a = at(landed('e.1', 'e', { closed_at: hoursAgo(80) }), { started_at: hoursAgo(84) });
    const b = at(bead('e.2', { parent: 'e', status: 'in_progress', labels: ['stage:build'] }), { started_at: hoursAgo(30) });
    const d = run([epic('e'), a, b], { comments: { 'e.2': [{ author: 'a', text: 'note', created_at: hoursAgo(4) }] } });
    const E = boardOf(d).epics[0];
    const act = activityOf(['e.1', 'e.2'].map((id) => d.beads.get(id)), E.span, Date.parse(NOW), utcDay);
    assert.deepEqual(act.days.map((x) => [x.at.slice(0, 10), x.level]), [['2026-12-01', 2], ['2026-12-02', 0], ['2026-12-03', 2], ['2026-12-04', 2]]);
    assert.equal(act.recorded, 3);
    const quiet = at(bead('q.1', { parent: 'q', status: 'in_progress', labels: ['stage:build'] }), { started_at: hoursAgo(60) });
    const dq = run([epic('q'), quiet]);
    assert.deepEqual(activityOf([dq.beads.get('q.1')], boardOf(dq).epics[0].span, Date.parse(NOW), utcDay).days.map((x) => x.level), [2, 1, 1], 'a held bead with no new record is claimed, not active');
    assert.ok(E.activity.days.length >= 4, 'the board carries it per epic');
    assert.equal(activityOf([], null, Date.parse(NOW)), null);
    assert.equal(boardOf(run([epic('n'), bead('n.1', { parent: 'n' })])).epics[0].activity, null, 'no claim, no span, no days');
  });

  test('right now lists held and blocked beads, stuck first, and leaves asks to the waiting list', () => {
    const B = boardOf(run([epic('e'),
      bead('b', { parent: 'e', status: 'in_progress', labels: ['stage:build'] }),
      bead('r', { parent: 'e', status: 'in_progress', labels: ['stage:ready'], md: { 'preci.head': 'h' } }),
      bead('q', { parent: 'e', type: 'decision' }),
      bead('k', { parent: 'e', status: 'blocked' }),
      bead('m', { parent: 'e', status: 'in_progress', labels: ['stage:fix', 'main-broken'] }),
      bead('d', { parent: 'e', status: 'deferred' }),
      bead('n', { parent: 'e' })], { comments: { b: [{ author: 'a', text: 'note', created_at: hoursAgo(2) }] } }));
    assert.deepEqual(B.now.map((n) => [n.id, n.kind]), [['m', 'broken'], ['k', 'idle'], ['r', 'idle'], ['b', 'working']]);
    assert.equal(B.now.at(-1).idle, 2 * 36e5);
    assert.equal(B.now[0].epic, 'e');
  });

  test('models count recorded builds and reviews, labelled from seats', () => {
    const md = (m) => ({ md: m });
    assert.deepEqual(modelsOf([md({ 'build.model': 'sol', 'review.model': 'opus' }), md({ 'build.model': 'sol', 'review2.model': 'neon' })], { models: { sol: { vendor: 'openai', label: 'Sol' } } }), [
      { id: 'sol', label: 'Sol', vendor: 'openai', built: 2, reviewed: 0 },
      { id: 'neon', label: 'neon', vendor: null, built: 0, reviewed: 1 },
      { id: 'opus', label: 'opus', vendor: null, built: 0, reviewed: 1 },
    ]);
  });

  test('insights group landed beads by closure and measure claim to close, not landing time', () => {
    const l = (id, claim, close, md = {}) => at(landed(id, 'e', { closed_at: hoursAgo(close), md: { 'land.sha': 's', ...md } }), { started_at: hoursAgo(claim) });
    const I = boardOf(run([epic('e'),
      l('a', 12, 10, { 'review.verdict': 'pass', 'review2.verdict': 'fail' }),
      l('b', 24 * 8 + 10, 24 * 8),
      l('c', 24 * 80 + 30, 24 * 80),
      bead('n', { parent: 'e', status: 'closed', closed_at: hoursAgo(5) })])).insights;
    assert.equal(I.landed, 3);
    assert.deepEqual(I.closuresByWeek.map((w) => w.n), [0, 0, 0, 0, 0, 0, 1, 1]);
    assert.deepEqual(I.claimToClose, { median: 10 * 36e5, n: 3 });
    assert.deepEqual(I.verdicts, { pass: 1, other: 1, second: 1 });
    assert.deepEqual(I.models, []);
  });

  test('a landing SHA is not a timestamp; undated closures still count as landed but not as elapsed time', () => {
    const dated = at(landed('b', 'e', { closed_at: hoursAgo(4) }), { started_at: hoursAgo(30) });
    const undated = at(landed('c', 'e'), { closed_at: null, started_at: hoursAgo(50) });
    const noClaim = landed('d', 'e', { closed_at: hoursAgo(9) });
    const B = boardOf(run([epic('e'), dated, undated, noClaim], {
      comments: { b: [{ text: 'Landing recorded earlier', created_at: hoursAgo(12) }] },
    }));
    assert.deepEqual(B.stories.b.events.slice(-2).map(({ kind, at }) => [kind, at]),
      [['comment', hoursAgo(12)], ['closed', hoursAgo(4)]]);
    assert.equal(B.kinds.b, 'landed');
    assert.equal(B.insights.landed, 3);
    assert.equal(B.insights.closuresByWeek.at(-1).n, 2);
    assert.equal(B.insights.undated, 1);
    assert.deepEqual(B.insights.claimToClose, { median: 26 * 36e5, n: 1 });
    assert.deepEqual(boardOf(run([epic('e'), undated, noClaim])).insights.claimToClose, { median: null, n: 0 });
  });
});

// ---------------------------------------------------------------- spi-beads canvas

describe('spi-beads overview', () => {
  const hostile = '</script><script>alert(1)</script> \u2028line\u2029para <!-- mail a@example.com /*__NONCE__*/ /*__CSP__*/';
  const hostileRun = () => run([epic('e', true, { title: `Slice 1: ${hostile}`, md: { note: hostile } }), bead('e.1', { parent: 'e', title: hostile, description: hostile })],
    { comments: { 'e.1': [{ author: '</script>', text: hostile, created_at: NOW }] } });

  test('renderOverview embeds hostile text as inert JSON with the nonce applied and no placeholders left', () => {
    const html = renderOverview(hostileRun(), { nonce: 'TESTNONCE' });
    const line = html.split('\n').find((l) => l.startsWith('const M = '));
    const json = line.slice('const M = '.length, -1);
    assert.ok(!json.includes('<'), 'embedded JSON escapes every <');
    assert.ok(!/[\u2028\u2029]/.test(json));
    assert.ok(json.includes('\\u2028') && json.includes('\\u2029'));
    assert.ok(!html.includes('a@example.com'));
    const m = JSON.parse(json);
    assert.equal(m.beads['e.1'].title, hostile.replace('a@example.com', '[email]'));
    assert.equal(m.beads['e.1'].comments[0].author, '</script>');
    assert.equal(m.beads.e.md.note, hostile.replace('a@example.com', '[email]'));
    assert.ok(m.slices[0].title.includes('[email]') && m.slices[0].name.length > 0, 'slice copies of the epic title are redacted too');
    assert.ok(m.board.epics[0].title.includes('[email]') && !m.board.epics[0].title.startsWith('Slice'), 'the board copy of the epic title is redacted');
    assert.ok(!html.replace(json, '').includes('/*__'), 'every template slot is filled');
    assert.ok(!json.includes('TESTNONCE'), 'tracker text never receives the nonce');
    assert.equal((html.match(/<script\b/gi) ?? []).length, 1);
    assert.ok(html.includes('<script nonce="TESTNONCE">') && html.includes('<style nonce="TESTNONCE">'));
    assert.ok(html.includes(`content="${cspFor('TESTNONCE')}"`));
  });

  const request = (url, { method = 'GET', headers = {} } = {}) => new Promise((ok, fail) => {
    const req = httpRequest(url, { method, headers }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (c) => { body += c; });
      res.on('end', () => ok({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on('error', fail);
    req.end();
  });

  test('serveOverview binds loopback under a random token and refuses everything else', async () => {
    const srv = await serveOverview(async () => hostileRun());
    try {
      const u = new URL(srv.url);
      assert.equal(u.hostname, '127.0.0.1');
      assert.equal(srv.address().address, '127.0.0.1', 'the socket itself listens on loopback only');
      assert.match(u.pathname, /^\/[0-9a-f]{32}\/$/);
      const ok = await request(srv.url);
      assert.equal(ok.status, 200);
      const csp = ok.headers['content-security-policy'];
      for (const directive of ["default-src 'none'", "base-uri 'none'", "form-action 'none'", "connect-src 'self'"]) assert.ok(csp.includes(directive), directive);
      assert.ok(!/unsafe-|\*|https?:/.test(csp), csp);
      const nonce = /script-src 'nonce-([^']+)'/.exec(csp)[1];
      assert.ok(ok.body.includes(`<script nonce="${nonce}">`));
      assert.equal(ok.headers['cache-control'], 'no-store');
      assert.notEqual(nonce, /script-src 'nonce-([^']+)'/.exec((await request(srv.url)).headers['content-security-policy'])[1]);
      for (const path of ['/', `/${'0'.repeat(32)}/`, `${u.pathname}x`, `${u.pathname}refresh`]) {
        assert.equal((await request(`${u.origin}${path}`)).status, 404, path);
      }
      assert.equal((await request(srv.url, { method: 'POST' })).status, 404);
      assert.equal((await request(srv.url, { headers: { host: 'evil.example' } })).status, 403);
      assert.equal((await request(srv.url, { headers: { host: `localhost:${u.port}` } })).status, 403);
      assert.equal((await request(srv.url, { headers: { origin: 'http://evil.example' } })).status, 403);
      assert.equal((await request(`${srv.url}refresh`, { method: 'POST', headers: { origin: 'null' } })).status, 403);
      assert.equal((await request(srv.url, { headers: { origin: u.origin } })).status, 200);
    } finally {
      await srv.close();
    }
  });

  test('a refresh returns counts only, re-reads, and tells open pages to reload', async () => {
    const seen = [];
    let fail = false;
    const srv = await serveOverview(async (opts) => {
      seen.push(opts);
      if (fail) throw new Error('SECRET-DETAIL');
      return hostileRun();
    });
    const events = await new Promise((ok, fail2) => {
      const req = httpRequest(`${srv.url}events`, (res) => {
        let buf = '';
        res.setEncoding('utf8');
        const reloaded = new Promise((r) => res.on('data', (c) => { buf += c; if (buf.includes('data: reload')) r(buf); }));
        res.once('data', () => ok({ req, reloaded }));
      });
      req.on('error', fail2);
      req.end();
    });
    try {
      const r = await request(`${srv.url}refresh`, { method: 'POST' });
      assert.equal(r.status, 200);
      const body = JSON.parse(r.body);
      assert.deepEqual(Object.keys(body).sort(), ['beads', 'commentsComplete', 'generatedAt']);
      assert.equal(body.beads, 2);
      assert.ok(!r.body.includes('script') && !r.body.includes('alert'));
      assert.match(await events.reloaded, /data: reload/);
      assert.equal(seen.length, 2);
      fail = true;
      const bad = await request(`${srv.url}refresh`, { method: 'POST' });
      assert.equal(bad.status, 500);
      assert.deepEqual(JSON.parse(bad.body), { error: 'refresh failed' });
    } finally {
      events.req.destroy();
      await srv.close();
    }
  });

  test('a pull asked for during a plain refresh waits and runs its own read', async () => {
    const seen = [];
    let release;
    const gate = new Promise((r) => { release = r; });
    const srv = await serveOverview(async (opts) => {
      seen.push(opts?.pull === true);
      if (seen.length === 2) await gate;
      return run([epic('e')]);
    });
    try {
      const plain = srv.refresh({});
      const joined = srv.refresh({});
      const pulled = srv.refresh({ pull: true });
      release();
      await Promise.all([plain, joined, pulled]);
      assert.deepEqual(seen, [false, false, true], 'initial read, one shared plain refresh, then the pull');
    } finally {
      await srv.close();
    }
  });

  test('a fixed page serves no refresh or events', async () => {
    const srv = await serveOverview(async () => run([epic('e')]), { refreshable: false });
    try {
      assert.equal((await request(`${srv.url}refresh`, { method: 'POST' })).status, 404);
      assert.equal((await request(`${srv.url}events`)).status, 404);
    } finally {
      await srv.close();
    }
  });

  const git = (cwd, ...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'init.defaultBranch=main', ...args], { cwd, env: gitEnv(), encoding: 'utf8' });

  test('mainCheckout resolves the main checkout from a linked worktree, and refuses one without .beads/', async () => {
    const main = join(tmp('main'), 'repo');
    mkdirSync(main);
    git(main, 'init', '-q');
    git(main, 'commit', '-q', '--allow-empty', '-m', 'base');
    const wt = join(tmp('wt'), 'linked');
    git(main, 'worktree', 'add', '-q', '-b', 'side', wt);
    mkdirSync(join(wt, '.beads'));
    await assert.rejects(mainCheckout(wt), /no \.beads/);
    mkdirSync(join(main, '.beads'));
    assert.equal(await mainCheckout(wt), realpathSync(main));
    assert.equal(await mainCheckout(main), realpathSync(main));
    await assert.rejects(mainCheckout(wt, async () => ({ code: 128, stdout: '', stderr: 'SECRET' })), (e) => e instanceof BoardError && /exited 128/.test(e.message) && !e.message.includes('SECRET'));
  });
});

// ---------------------------------------------------------------- end to end

describe('command line', () => {
  const runCli = (args, cwd, cache) => spawnSync(process.execPath, [ENTRY, ...args], { cwd, encoding: 'utf8', env: { ...process.env, SPI_WATCH_BEAD_BOARD_CACHE: cache } });

  test('--input --no-open prints only the output path, under fixture/', () => {
    const cache = tmp('cache');
    const r = runCli(['--input', SMALL, '--no-open'], tmp('cwd'), cache);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout, `${join(cache, 'fixture', 'board.html')}\n`);
    assert.equal(r.stderr, '');
    assert.ok(lstatSync(join(cache, 'fixture', 'board.html')).isFile());
  });

  test('refusals exit 2 and print nothing on stdout', () => {
    const cache = tmp('cache');
    const outside = join(tmp('out'), 'x.json');
    writeFileSync(outside, JSON.stringify({ synthetic: true, issues: [] }));
    const r1 = runCli(['--input', outside, '--no-open'], tmp('cwd'), cache);
    assert.equal(r1.status, 2);
    assert.equal(r1.stdout, '');
    const r2 = runCli(['--no-open'], tmp('cwd'), cache);
    assert.equal(r2.status, 2, 'a live read outside a main checkout is refused before bd runs');
    assert.equal(r2.stdout, '');
    assert.match(r2.stderr, /refused/);
    const r3 = runCli(['--bogus'], tmp('cwd'), cache);
    assert.equal(r3.status, 2);
  });
});
