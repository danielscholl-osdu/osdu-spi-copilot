#!/usr/bin/env node
// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { baselineOf, derive, shouldAdvanceBaseline } from './bead-board/derive.mjs';
import { cachePaths, checkTarget, guardedWrite, readBaseline } from './bead-board/guard.mjs';
import { launch } from './bead-board/launch.mjs';
import { BoardError, assertMainCheckout, describeExit, loadFixture, readLive } from './bead-board/read.mjs';
import { renderPage } from './bead-board/render.mjs';

const USAGE = 'usage: node scripts/bead-board.mjs [--no-open] [--input <scripts/fixtures/bead-board/file.json>]';

export function parseArgs(argv) {
  const opts = { noOpen: false, input: null, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--no-open') opts.noOpen = true;
    else if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--input') {
      if (i + 1 >= argv.length || argv[i + 1].startsWith('--')) throw new BoardError(`--input needs a file\n${USAGE}`, 2);
      opts.input = argv[++i];
    } else if (a.startsWith('--input=')) opts.input = a.slice(8);
    else throw new BoardError(`unknown argument\n${USAGE}`, 2);
  }
  return opts;
}

async function openPage(file) {
  const r = await launch(file);
  if (r.ok) process.stderr.write(`bead-board: launched the default browser (${r.cmd})\n`);
  else process.stderr.write(`bead-board: ${r.cmd} ${describeExit(r.result)}; the page is written but was not launched\n`);
  return r.ok;
}

export async function main(argv = process.argv.slice(2)) {
  const opts = parseArgs(argv);
  if (opts.help) { process.stderr.write(`${USAGE}\n`); return 0; }
  const { base, root } = cachePaths();

  if (opts.input) {
    const snap = loadFixture(opts.input);
    const d = derive(snap, { previous: snap.previousRender });
    const dir = join(root, 'fixture');
    const file = join(dir, 'board.html');
    guardedWrite({ base, dir, writes: [{ path: file, content: renderPage(d, { source: 'fixture', inputName: basename(opts.input) }) }] });
    process.stdout.write(`${file}\n`);
    if (!opts.noOpen) await openPage(file);
    return 0;
  }

  const cwd = process.cwd();
  await assertMainCheckout(cwd);
  const dir = join(root, 'live');
  const file = join(dir, 'board.html');
  const baselineFile = join(dir, 'baseline.json');
  checkTarget({ base, dir, files: [file, baselineFile] });
  const snap = await readLive({ cwd });
  const d = derive(snap, { previous: readBaseline(baselineFile) });
  guardedWrite({ base, dir, writes: [{ path: file, content: renderPage(d, { source: 'live' }) }] });
  process.stdout.write(`${file}\n`);
  if (opts.noOpen) return 0;
  const launched = await openPage(file);
  if (shouldAdvanceBaseline({ source: 'live', complete: d.lamps.coverage.complete, noOpen: opts.noOpen, launched })) {
    guardedWrite({ base, dir, writes: [{ path: baselineFile, content: `${JSON.stringify(baselineOf(d))}\n` }] });
  }
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().then((code) => { process.exitCode = code; }, (e) => {
    if (e instanceof BoardError) {
      process.stderr.write(`bead-board: ${e.message}\n`);
      process.exitCode = e.exitCode;
    } else {
      process.stderr.write(`bead-board: failed (${e?.code ?? e?.name ?? 'error'})\n`);
      process.exitCode = 1;
    }
  });
}
