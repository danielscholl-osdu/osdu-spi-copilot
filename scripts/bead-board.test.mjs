// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { linkSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { after, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { baselineOf, ciLamp, commentTargets, derive, shouldAdvanceBaseline, vendorCheck } from './bead-board/derive.mjs';
import { cachePaths, checkTarget, guardedWrite, outsideGit } from './bead-board/guard.mjs';
import { launch, openerFor } from './bead-board/launch.mjs';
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
