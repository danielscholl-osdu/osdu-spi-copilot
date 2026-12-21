// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { main, parseArgs } from './bead-board-live.mjs';
import { derive } from './bead-board/derive.mjs';
import { insightsReport } from './bead-board/insights.mjs';
import { BoardError } from './bead-board/read.mjs';

const NOW = '2026-12-04T12:00:00Z';
const hoursAgo = (h) => new Date(Date.parse(NOW) - h * 36e5).toISOString();
const S = 'SENTINEL';

const text = (o) => ({
  title: S, description: S, acceptance_criteria: S, design: S, notes: S, assignee: S, close_reason: S, priority: 2,
  labels: [], created_at: hoursAgo(100), updated_at: hoursAgo(5), ...o, metadata: { free: S, ...o.metadata },
});
const snap = (issues, comments = {}) => ({
  generated_at: NOW, project: S, issues, ready: ['t-e.5'], comments, commentsNotRead: [],
  originMain: { available: true, checkYml: false, checkMjs: false, seats: { models: { sol: { vendor: 'openai', label: S }, opus: { vendor: 'anthropic', label: S } }, never: [] } },
});
const issues = () => [
  text({ id: 't-e', issue_type: 'epic', status: 'in_progress', labels: ['breakdown:approved', S] }),
  text({ id: 't-e.1', parent: 't-e', issue_type: 'task', status: 'closed', started_at: hoursAgo(20), closed_at: hoursAgo(10), metadata: { 'land.sha': 'abc', 'build.model': 'sol', 'review.model': 'opus', 'review.verdict': 'pass' } }),
  text({ id: 't-e.2', parent: 't-e', issue_type: 'task', status: 'closed', closed_at: hoursAgo(10), metadata: { 'land.sha': 'def', 'build.model': `${S}-model` } }),
  text({ id: 't-e.3', parent: 't-e', issue_type: 'task', status: 'in_progress', labels: ['stage:build'], started_at: hoursAgo(30), lease_expires_at: hoursAgo(29) }),
  text({ id: 't-e.4', parent: 't-e', issue_type: 'decision', status: 'open' }),
  text({ id: 't-e.5', parent: 't-e', issue_type: 'task', status: 'open', labels: ['stage:build', S] }),
  text({ id: `t-${S}`, issue_type: 'task', status: 'blocked' }),
];

describe('insights report', () => {
  const r = insightsReport(derive(snap(issues(), { 't-e.3': [{ author: S, text: S, created_at: hoursAgo(28) }] })));

  test('carries no tracker text, whatever field it was planted in', () => {
    assert.ok(!JSON.stringify(r).includes(S), JSON.stringify(r));
  });

  test('reports expired holds, asks, model counts and gaps in the record', () => {
    assert.deepEqual(r.held.find((h) => h.id === 't-e.3'), { id: 't-e.3', state: 'working', idleHours: 28, leaseExpired: true });
    assert.ok(r.held.some((h) => h.id === 'unlisted'), 'an id that could carry text is withheld, not dropped');
    assert.deepEqual(r.waitingOnMaintainer.map((a) => [a.id, a.waitingHours]), [['t-e.4', 100]]);
    assert.deepEqual(r.models, { unlisted: { built: 1, reviewed: 0 }, sol: { built: 1, reviewed: 0 }, opus: { built: 0, reviewed: 1 } });
    assert.deepEqual(r.claimToCloseHours, { median: 10, beads: 1 });
    assert.deepEqual(r.landedWithoutRecord, { buildModel: [], reviewModel: ['t-e.2'] });
    assert.deepEqual(r.recordsToCleanUp, { tracker: ['t-e.5'], reviewVendorUnknown: [], closedWithSameVendorReview: [] });
    assert.deepEqual(r.beads, { total: 6, open: 4, landed: 2, closedWithoutLanding: 0 });
  });
});

describe('command line', () => {
  test('refuses unknown flags, and hiding the browser on live data', () => {
    for (const argv of [['--bogus'], ['--no-open'], ['--insights', '--no-open'], ['--pull', '--fixture'], ['constructor']]) {
      assert.throws(() => parseArgs(argv), (e) => e instanceof BoardError && e.exitCode === 2, argv.join(' '));
    }
  });

  test('opens the served page and prints its URL only for the fixture', async () => {
    const lines = [], opened = [];
    const srv = await main(['--fixture'], { open: async (u) => { opened.push(u); return { ok: true }; }, out: (s) => lines.push(s) });
    try {
      assert.deepEqual(opened, [srv.url]);
      assert.match(lines[0], /^bead-board-live: \d+ beads read at /);
      assert.ok(!lines[0].includes('http'));
      assert.deepEqual(lines.slice(1), [`FIXTURE_URL=${srv.url}`]);
      assert.equal((await fetch(srv.url)).status, 200);
    } finally { await srv.close(); }
  });

  test('a browser that will not start closes the server and does not print the URL', async () => {
    const lines = [];
    let url;
    await assert.rejects(main(['--fixture'], { open: async (u) => { url = u; return { ok: false, cmd: 'open', result: { code: 1 } }; }, out: (s) => lines.push(s) }),
      (e) => e instanceof BoardError && !e.message.includes('http'));
    assert.deepEqual(lines, []);
    await assert.rejects(fetch(url));
  });
});
