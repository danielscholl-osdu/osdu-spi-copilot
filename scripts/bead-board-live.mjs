#!/usr/bin/env node
// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

// Serves the epic board on loopback and opens it in the maintainer's browser. Runs until stopped.
// A live run never prints the page's URL: the token in it is what keeps other readers out.

import { pathToFileURL } from 'node:url';
import { insightsReport } from './bead-board/insights.mjs';
import { launch } from './bead-board/launch.mjs';
import { loadOverview, serveOverview } from './bead-board/overview.mjs';
import { BoardError, REPO_ROOT, describeExit } from './bead-board/read.mjs';

const USAGE = 'usage: node scripts/bead-board-live.mjs [--pull] [--fixture [--no-open]] | --insights [--pull] [--fixture]';

export function parseArgs(argv) {
  const o = { pull: false, fixture: false, noOpen: false, insights: false, help: false };
  const flags = { '--pull': 'pull', '--fixture': 'fixture', '--no-open': 'noOpen', '--insights': 'insights', '--help': 'help', '-h': 'help' };
  for (const a of argv) {
    if (!Object.hasOwn(flags, a)) throw new BoardError(`unknown argument\n${USAGE}`, 2);
    o[flags[a]] = true;
  }
  if (o.noOpen && !o.fixture) throw new BoardError(`--no-open works only with --fixture\n${USAGE}`, 2);
  if (o.pull && o.fixture) throw new BoardError(`--pull needs the live tracker\n${USAGE}`, 2);
  return o;
}

export async function main(argv = process.argv.slice(2), { cwd = REPO_ROOT, open = launch, out = (s) => process.stdout.write(`${s}\n`) } = {}) {
  const o = parseArgs(argv);
  if (o.help) { out(USAGE); return null; }
  const load = (opts = {}) => loadOverview({ source: o.fixture ? 'fixture' : 'live', cwd, ...opts });
  const pullFailed = (pulled) => { if (pulled && pulled !== 'ok') process.stderr.write(`bead-board-live: ${pulled}; showing the local copy\n`); };

  if (o.insights) {
    const d = await load({ pull: o.pull });
    pullFailed(d.pulled);
    out(JSON.stringify(insightsReport(d), null, 2));
    return null;
  }

  let first = o.pull;
  const srv = await serveOverview((opts = {}) => { const pull = first || opts.pull === true; first = false; return load({ pull }); });
  const s = srv.summary();
  pullFailed(s.pull);
  if (!o.noOpen) {
    const r = await open(srv.url);
    if (!r.ok) {
      await srv.close();
      throw new BoardError(`could not open the browser: ${r.cmd} ${describeExit(r.result)}`);
    }
  }
  out(`bead-board-live: ${s.beads} beads read at ${s.generatedAt}${s.commentsComplete ? '' : ', some comments not read'}; serving until stopped`);
  if (o.fixture) out(`FIXTURE_URL=${srv.url}`);
  return srv;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().then((srv) => {
    if (srv) for (const sig of ['SIGINT', 'SIGTERM']) process.once(sig, () => { srv.close().then(() => process.exit(0)); });
  }, (e) => {
    process.stderr.write(`bead-board-live: ${e instanceof BoardError ? e.message : `failed (${e?.code ?? e?.name ?? 'error'})`}\n`);
    process.exitCode = e instanceof BoardError ? e.exitCode : 1;
  });
}
