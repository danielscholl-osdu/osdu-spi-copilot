#!/usr/bin/env node
// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

// Records what one seat run cost on its bead, as metadata usage.<role>.<n>. It takes numbers,
// times and the model id from the run's .seat files and nothing else: no prompt, path or text.

import { execFile } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { EXITS, ROLES, parseKey, recordOf, runsOf } from './bead-board/usage.mjs';

const USAGE = `usage: node scripts/seat-usage.mjs <seat directory> <role> <n> --exit <${EXITS.join('|')}> [--started <time>] [--ended <time>] [--bead <id> --actor <worker>]
  <seat directory> is the worktree or copy the seat ran in; the files read are .seat/<role>-<n>-usage.json and .pid
  roles: ${ROLES.join(', ')} (builder is build)
  without --bead it prints the record and writes nothing`;
const BEAD = /^[a-z][a-z0-9]*-[a-z0-9]+(?:\.\d+)*$/;

export class UsageError extends Error {}

export function parseArgs(argv) {
  const pos = [], o = {};
  for (let i = 0; i < argv.length; i++) {
    const m = /^--(exit|started|ended|bead|actor)$/.exec(argv[i]);
    if (m) {
      if (i + 1 >= argv.length || argv[i + 1].startsWith('--')) throw new UsageError(`${argv[i]} needs a value\n${USAGE}`);
      o[m[1]] = argv[++i];
    } else if (argv[i].startsWith('--')) throw new UsageError(`unknown argument\n${USAGE}`);
    else pos.push(argv[i]);
  }
  const [dir, file, n] = pos;
  const role = file === 'builder' ? 'build' : file;
  if (pos.length !== 3 || !ROLES.includes(role) || !/^[1-9]\d{0,3}$/.test(n)) throw new UsageError(USAGE);
  if (!EXITS.includes(o.exit)) throw new UsageError(`--exit must be one of ${EXITS.join(', ')}\n${USAGE}`);
  for (const k of ['started', 'ended']) if (o[k] != null && !Number.isFinite(Date.parse(o[k]))) throw new UsageError(`--${k} is not a time`);
  if (o.bead != null && !BEAD.test(o.bead)) throw new UsageError('--bead is not a bead id');
  if ((o.bead == null) !== (o.actor == null)) throw new UsageError('--bead and --actor go together');
  return { dir, file, role, n: Number(n), ...o };
}

const attempt = (fn) => { try { return fn(); } catch { return null; } };

// The runtime writes the usage file as it exits, so the file's time is when the run ended.
export function readRun(o) {
  const base = join(o.dir, '.seat', `${o.file}-${o.n}`);
  const usage = attempt(() => JSON.parse(readFileSync(`${base}-usage.json`, 'utf8')));
  const started = o.started ?? attempt(() => readFileSync(`${base}.pid`, 'utf8').trim().split(/\s+/)[1]) ?? usage?.sessionStartTime;
  const ended = o.ended ?? attempt(() => statSync(`${base}-usage.json`).mtime.toISOString());
  return recordOf(usage, { started, ended, exit: o.exit });
}

// Reviewer copies each number their files from 1, so the bead's own numbering decides: the same
// run (same role and start) keeps its key, another takes the next free one.
export function keyFor(md, role, record) {
  const mine = Object.keys(md ?? {}).map((key) => ({ key, ...parseKey(key) })).filter((k) => k.role === role);
  const start = Date.parse(record.started);
  const same = Number.isFinite(start) && mine.find((k) => Date.parse(runsOf({ [k.key]: md[k.key] })[0].started) === start);
  return same ? same.key : `usage.${role}.${Math.max(0, ...mine.map((k) => k.n)) + 1}`;
}

const bd = (args) => new Promise((ok, fail) => {
  execFile('bd', args, { env: { ...process.env, BD_NO_REMOTE_ADOPT: '1' }, encoding: 'utf8', maxBuffer: 1 << 26, windowsHide: true },
    (e, out) => (e ? fail(new UsageError(`bd ${args.includes('update') ? 'update' : 'show'} failed (${e.code})`)) : ok(out)));
});

export async function main(argv = process.argv.slice(2), { run = bd, out = (s) => process.stdout.write(`${s}\n`) } = {}) {
  const o = parseArgs(argv);
  const record = readRun(o);
  if (!o.bead) { out(JSON.stringify(record)); return; }
  const shown = JSON.parse(await run(['--readonly', '--sandbox', 'show', o.bead, '--json']));
  const key = keyFor((Array.isArray(shown) ? shown[0] : shown)?.metadata, o.role, record);
  await run(['update', o.bead, '--set-metadata', `${key}=${JSON.stringify(record)}`, '--actor', o.actor]);
  out(`${o.bead} ${key} ${JSON.stringify(record)}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => {
    process.stderr.write(`seat-usage: ${e instanceof UsageError ? e.message : `failed (${e?.code ?? e?.name ?? 'error'})`}\n`);
    process.exitCode = 1;
  });
}
