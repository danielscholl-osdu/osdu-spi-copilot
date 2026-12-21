// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, describe, test } from 'node:test';
import { runsOf, usageByWeek, usageOf } from './bead-board/usage.mjs';
import { UsageError, keyFor, main, parseArgs } from './seat-usage.mjs';

const S = 'SENTINEL';
const START = '2026-12-04T10:00:00.000Z', END = '2026-12-04T10:30:00.000Z';
const temps = [];
after(() => { for (const d of temps) rmSync(d, { recursive: true, force: true }); });

// The shape of a real usage file, with every free-text field replaced.
const metrics = (o = {}) => ({ requests: { count: 3, cost: 1 }, usage: { inputTokens: 1000, outputTokens: 50, cacheReadTokens: 900, cacheWriteTokens: 90, reasoningTokens: 10, ...o }, totalNanoAiu: 1 });
const usage = (o = {}) => ({
  totalNanoAiu: 147082730000, aiCreditsStatus: 'complete', sessionStartTime: START, totalApiDurationMs: 5,
  codeChanges: { filesModified: [`/Users/${S}/x`] }, modelMetrics: { 'gpt-6.2-sol': metrics() }, providerModelMetrics: [{ provider: { label: S } }], currentModel: S, ...o,
});
function seat(files = {}, { role = 'review', n = 1 } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'seat-'));
  temps.push(dir);
  mkdirSync(join(dir, '.seat'));
  const base = join(dir, '.seat', `${role}-${n}`);
  writeFileSync(`${base}.jsonl`, S);
  if (files.pid !== null) writeFileSync(`${base}.pid`, files.pid ?? `4242 ${START}\n`);
  if (files.usage !== undefined) {
    writeFileSync(`${base}-usage.json`, typeof files.usage === 'string' ? files.usage : JSON.stringify(files.usage));
    utimesSync(`${base}-usage.json`, new Date(END), new Date(END));
  }
  return dir;
}
async function record(dir, argv = ['review', '1', '--exit', 'ok']) {
  const out = [];
  await main([dir, ...argv], { run: () => assert.fail('no bd without --bead'), out: (l) => out.push(l) });
  assert.ok(!out.join('').includes(S), out.join(''));
  return JSON.parse(out[0]);
}

describe('the record', () => {
  test('one model: credits, tokens and times, and no text from the file', async () => {
    assert.deepEqual(await record(seat({ usage: usage() })),
      { model: 'gpt-6.2-sol', credits: 147.08, input: 1000, cached: 900, output: 50, started: START, ended: END, exit: 'ok' });
  });

  test('what the file does not settle is unknown, never zero', async () => {
    const none = { model: 'unknown', credits: 'unknown', input: 'unknown', cached: 'unknown', output: 'unknown' };
    assert.deepEqual(await record(seat({}), ['review', '1', '--exit', 'timeout', '--ended', END]), { ...none, started: START, ended: END, exit: 'timeout' });
    assert.deepEqual(await record(seat({ usage: '{not json' }), ['review', '1', '--exit', 'failed']), { ...none, started: START, ended: END, exit: 'failed' });
    assert.equal((await record(seat({ usage: usage({ aiCreditsStatus: 'partial' }) }))).credits, 'unknown');
    assert.equal((await record(seat({ usage: usage({ totalNanoAiu: undefined }) }))).credits, 'unknown');
    const two = await record(seat({ usage: usage({ modelMetrics: { a: metrics(), b: metrics({ outputTokens: undefined }) } }) }));
    assert.deepEqual([two.model, two.credits, two.input, two.output], ['unknown', 147.08, 2000, 'unknown']);
    assert.equal((await record(seat({ usage: usage({ modelMetrics: { [`${S} text`]: metrics() } }) }))).model, 'unknown');
  });

  test('refuses a bad role, run, exit, time or bead before reading anything', () => {
    for (const a of [['d', 'runner', '1', '--exit', 'ok'], ['d', 'review', '0', '--exit', 'ok'], ['d', '../review', '1', '--exit', 'ok'], ['d', 'review', '1'], ['d', 'review', '1', '--exit', 'fine'],
      ['d', 'review', '1', '--exit', 'ok', '--ended', 'soon'], ['d', 'review', '1', '--exit', 'ok', '--bead', '--help', '--actor', 'x'], ['d', 'review', '1', '--exit', 'ok', '--bead', 't-1']]) {
      assert.throws(() => parseArgs(a), UsageError, a.join(' '));
    }
  });
});

describe('writing to the bead', () => {
  const write = async (md, dir, role = 'review') => {
    const calls = [];
    await main([dir, role, '1', '--exit', 'ok', '--bead', 't-1.2', '--actor', 'w'], { run: async (a) => { calls.push(a); return JSON.stringify([{ id: 't-1.2', metadata: md }]); }, out: () => {} });
    const [key, ...v] = calls.at(-1)[3].split('=');
    assert.deepEqual(calls.at(-1).toSpliced(3, 1), ['update', 't-1.2', '--set-metadata', '--actor', 'w']);
    return { key, value: JSON.parse(v.join('=')) };
  };

  test('a second copy that also numbered its run 1 takes the next key; the same run keeps its own', async () => {
    const first = await write({}, seat({ usage: usage() }));
    assert.equal(first.key, 'usage.review.1');
    const md = { [first.key]: JSON.stringify(first.value), 'usage.review2.7': '{}' };
    assert.equal((await write(md, seat({ usage: usage() }))).key, 'usage.review.1');
    assert.equal((await write(md, seat({ usage: usage(), pid: '1 2026-12-04T11:00:00.000Z' }))).key, 'usage.review.2');
    assert.equal(keyFor({ 'usage.review.1': 'not json' }, 'review', first.value), 'usage.review.2', 'an unreadable record is never overwritten');
  });

  test('builder files are recorded as build', async () => {
    assert.equal((await write({}, seat({ usage: usage() }, { role: 'builder' }), 'builder')).key, 'usage.build.1');
  });
});

describe('sums', () => {
  const rec = (o) => JSON.stringify({ model: 'sol', credits: 10, input: 100, cached: 80, output: 5, started: START, ended: END, exit: 'ok', ...o });
  const bead = (id, place, md) => ({ id, place, md });

  test('unknown runs are counted as missing, and rework is fixes plus later runs of a role', () => {
    const u = usageOf([
      bead('a', 'landed', { 'usage.build.1': rec(), 'usage.review.1': rec({ model: 'opus', credits: 30 }), 'usage.review.2': rec({ model: 'opus', credits: 20 }), 'usage.fix.1': rec({ credits: 5 }) }),
      bead('b', 'landed', { 'usage.build.1': rec({ credits: 'unknown', ended: 'unknown' }) }),
      bead('c', 'flight', { 'build.model': 'sol' }),
      bead('d', 'flight', { 'usage.other.1': rec(), 'usage.build.x': rec() }),
    ], { models: { sol: { label: 'Sol', vendor: 'openai' } } });
    assert.deepEqual([u.runs, u.credits, u.unknownCredits, u.unknownTime, u.ms], [5, 65, 1, 1, 4 * 18e5]);
    assert.deepEqual([u.repeat.runs, u.repeat.credits], [2, 25]);
    assert.deepEqual(u.parts.map((p) => [p.part, p.credits, p.runs]), [['build', 10, 2], ['fix', 5, 1], ['review', 50, 2]]);
    assert.deepEqual(u.models.map((m) => [m.label, m.vendor, m.credits]), [['opus', null, 50], ['Sol', 'openai', 15]]);
    assert.deepEqual(u.perLanded, { credits: 65, beads: 1 }, 'a landed bead with an unknown run is left out of the average');
    assert.deepEqual(u.unrecorded, ['c']);
  });

  test('by week: a landed bead counts where it closed, a run where it started, and an empty week is null', () => {
    const weekOf = (t) => ({ '2026-11-27': 0, '2026-12-04': 1 })[t == null ? '' : new Date(t).toISOString().slice(0, 10)] ?? null;
    const at = (day, o) => rec({ started: `${day}T10:00:00.000Z`, ended: 'unknown', ...o });
    const closed = (id, day, md) => ({ ...bead(id, 'landed', md), b: { closed_at: `${day}T12:00:00Z` } });
    const w = usageByWeek([
      closed('a', '2026-12-04', { 'usage.build.1': at('2026-11-27'), 'usage.fix.1': at('2026-12-04', { credits: 30 }) }),
      closed('b', '2026-12-04', { 'usage.build.1': at('2026-12-04', { credits: 'unknown' }) }),
      { ...bead('c', 'flight', { 'usage.build.1': at('2026-12-04') }), b: {} },
    ], 3, weekOf);
    assert.deepEqual(w, [{ perLanded: null, beads: 0, rework: 0, runs: 1 }, { perLanded: 40, beads: 1, rework: 0.75, runs: 2 }, { perLanded: null, beads: 0, rework: null, runs: 0 }]);
  });

  test('a damaged record is still a run, with nothing known', () => {
    assert.deepEqual(runsOf({ 'usage.build.1': '{', 'usage.fix.1': rec({ credits: -1, model: '<b>' }) }).map((r) => [r.role, r.model, r.credits]), [['fix', null, null], ['build', null, null]]);
  });
});
