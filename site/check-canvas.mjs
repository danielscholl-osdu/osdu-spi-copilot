// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

// Cross-check the sample readings before publishing an interactive study or a still.
import assert from 'node:assert/strict';
import { AREA_COUNT, FORKS, READING, UPSTREAM_STAGES } from './src/ui/canvas-data.mjs';
import { actions, initial } from './src/ui/canvas-study.mjs';
import { askSubject, canvasBody, countItems, forkRows } from './src/ui/canvas-views.mjs';

for (const d of Object.values(READING)) {
  const cards = [...d.blocked, ...d.todo, ...d.later];
  for (const [i, stage] of UPSTREAM_STAGES.entries()) {
    const groups = d.upstream[stage];
    const rows = groups?.flatMap(([, items]) => items);
    assert.equal(d.readout.up.cells[i][1], rows ? String(countItems(rows)) : '?', `${d.label} ${stage}`);
    if (rows) cards.push(...rows);
  }

  const forks = forkRows(d);
  assert.equal(forks.length, FORKS.length);
  for (const member of d.later.find((c) => c.id === 'alr').members) {
    const row = forks.find((r) => r.fork === member.where);
    assert.equal(row.cells.al[1], 'warn');
    assert.ok(row.rank > 0);
  }

  for (const item of cards.filter((c) => c.members)) {
    const group = askSubject(d, item.id);
    assert.equal(askSubject(d, `${item.id}:missing`), null);
    for (const member of item.members) {
      assert.ok(group.evidence.some(([fork]) => fork === member.where));
      const single = askSubject(d, `${item.id}:${member.where}`);
      assert.ok(single.question.includes(member.where));
      assert.deepEqual(single.evidence[0], [member.where, member.detail]);
      for (const other of item.members.filter((m) => m !== member)) {
        assert.ok(!JSON.stringify(single).includes(other.where), `${item.id} leaked ${other.where}`);
      }
    }
  }
}

const { busy, partial } = READING;
assert.deepEqual(busy.upstream.queued.map(([, items]) => countItems(items)), [12, 3]);
assert.ok(forkRows(partial).every(({ cells }) => cells.up[1] === 'miss'));
const matrix = canvasBody({ ...initial, tab: 'forks', fold: { rest: true } }, partial);
assert.doesNotMatch(matrix, /forks clear|in step|Upstream: clear/);
assert.match(matrix, /Upstream unknown/);
const sources = canvasBody({ ...initial, sources: true }, partial);
for (const area of partial.missed) assert.ok(sources.includes(`last read ${partial.lastGood[area]}`));

let state = actions.refresh(actions.scenario(initial, 'partial'));
for (let i = 0; i < AREA_COUNT; i++) {
  assert.equal(state.scenario, 'partial');
  state = actions.tick(state);
}
assert.equal(state.scenario, 'calm');
assert.equal(state.progress, null);
