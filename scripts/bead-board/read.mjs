// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

import { execFile } from 'node:child_process';
import { lstatSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { commentTargets } from './derive.mjs';

export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const FIXTURE_DIR = join(REPO_ROOT, 'scripts', 'fixtures', 'bead-board');
export const COMMENT_CONCURRENCY = 4;

export class BoardError extends Error {
  constructor(message, exitCode = 1) {
    super(message);
    this.exitCode = exitCode;
  }
}

export const bdListArgs = () => ['--readonly', '--sandbox', 'list', '--all', '--include-gates', '--json', '--limit', '0'];
export const bdReadyArgs = () => ['--readonly', '--sandbox', 'ready', '--json', '--limit', '0'];
export const bdCommentsArgs = (id) => ['--readonly', '--sandbox', 'comments', id, '--json'];

export const bdEnv = (env = process.env) => ({ ...env, BD_NO_REMOTE_ADOPT: '1' });
export function gitEnv(env = process.env) {
  const out = {};
  for (const [k, v] of Object.entries(env)) if (!/^GIT_/i.test(k)) out[k] = v;
  return out;
}

// Never rejects; no kill timeout (bd waits are thresholds, not timers).
export function run(file, args, { cwd, env } = {}) {
  return new Promise((done) => {
    execFile(file, args, { cwd, env, maxBuffer: 1 << 30, windowsHide: true, encoding: 'utf8' }, (error, stdout, stderr) => {
      if (!error) return done({ code: 0, stdout, stderr });
      done({
        code: typeof error.code === 'number' ? error.code : null,
        spawnError: typeof error.code === 'string' ? error.code : null,
        signal: error.signal ?? null,
        stdout: stdout ?? '', stderr: stderr ?? '',
      });
    });
  });
}

export const describeExit = (r) => (r.spawnError ? `could not start (${r.spawnError})` : r.signal ? `stopped by ${r.signal}` : `exited ${r.code}`);

function parseArray(text, what) {
  let v;
  try { v = JSON.parse(text); } catch { throw new BoardError(`${what} did not return JSON`); }
  if (v == null) return [];
  if (!Array.isArray(v)) throw new BoardError(`${what} did not return a JSON array`);
  return v;
}

const SAFE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]*$/;
const samePath = (a, b) => (process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b);
const real = (p) => { try { return realpathSync.native(p); } catch { return null; } };

// Real reads only from the top level of the main (not linked) worktree that holds .beads/.
export async function assertMainCheckout(cwd, runner = run) {
  const env = gitEnv();
  const top = await runner('git', ['rev-parse', '--show-toplevel'], { cwd, env });
  if (top.code !== 0) throw new BoardError(`refused: git rev-parse --show-toplevel ${describeExit(top)}; run from the main checkout`, 2);
  const common = await runner('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd, env });
  if (common.code !== 0) throw new BoardError(`refused: git rev-parse --git-common-dir ${describeExit(common)}`, 2);
  const topReal = real(top.stdout.trim()), cwdReal = real(cwd);
  if (!topReal || !cwdReal || !samePath(topReal, cwdReal)) throw new BoardError('refused: run from the top level of the main checkout', 2);
  const commonReal = real(common.stdout.trim()), expected = real(join(topReal, '.git'));
  if (!commonReal || !expected || !samePath(commonReal, expected)) throw new BoardError('refused: this is a linked worktree; run from the main checkout', 2);
  let beads = false;
  try { beads = statSync(join(topReal, '.beads')).isDirectory(); } catch { beads = false; }
  if (!beads) throw new BoardError('refused: no .beads/ in this checkout', 2);
  return topReal;
}

export async function readOriginMain(cwd, runner = run) {
  const env = gitEnv();
  const ref = await runner('git', ['rev-parse', '--verify', '--quiet', 'origin/main^{commit}'], { cwd, env });
  if (ref.code !== 0) return { available: false, checkYml: null, checkMjs: null, seats: null };
  const want = ['.github/workflows/check.yml', 'scripts/check.mjs'];
  const ls = await runner('git', ['ls-tree', '-r', '--name-only', 'origin/main', '--', ...want], { cwd, env });
  let checkYml = null, checkMjs = null;
  if (ls.code === 0) {
    const names = new Set(ls.stdout.split(/\r?\n/).map((s) => s.trim()).filter(Boolean));
    checkYml = names.has(want[0]);
    checkMjs = names.has(want[1]);
  }
  let seats = null;
  const show = await runner('git', ['show', 'origin/main:.agents/seats.json'], { cwd, env });
  if (show.code === 0) {
    try {
      const v = JSON.parse(show.stdout);
      seats = v && typeof v === 'object' && !Array.isArray(v) ? v : null;
    } catch { seats = null; }
  }
  return { available: true, checkYml, checkMjs, seats };
}

export async function pool(items, limit, fn) {
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      await fn(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
}

export async function readLive({ cwd, now = new Date(), runner = run, project = 'SPI Watch' }) {
  const env = bdEnv();
  const list = await runner('bd', bdListArgs(), { cwd, env });
  if (list.code !== 0) throw new BoardError(`bd list ${describeExit(list)}`);
  const issues = parseArray(list.stdout, 'bd list');
  const ready = await runner('bd', bdReadyArgs(), { cwd, env });
  if (ready.code !== 0) throw new BoardError(`bd ready ${describeExit(ready)}`);
  const readyIds = parseArray(ready.stdout, 'bd ready').map((b) => b?.id).filter((id) => typeof id === 'string');

  const comments = {};
  const commentsNotRead = [];
  await pool(commentTargets(issues, now), COMMENT_CONCURRENCY, async (id) => {
    if (!SAFE_ID.test(id)) { commentsNotRead.push(id); return; }
    const r = await runner('bd', bdCommentsArgs(id), { cwd, env });
    if (r.code !== 0) { commentsNotRead.push(id); return; }
    try {
      const v = JSON.parse(r.stdout);
      if (v == null) comments[id] = [];
      else if (Array.isArray(v)) comments[id] = v;
      else commentsNotRead.push(id);
    } catch { commentsNotRead.push(id); }
  });

  const originMain = await readOriginMain(cwd, runner);
  return { generated_at: now.toISOString(), project, issues, ready: readyIds, comments, commentsNotRead: commentsNotRead.sort(), originMain };
}

// --input: only a synthetic file under scripts/fixtures/bead-board/.
export function loadFixture(file, fixtureDir = FIXTURE_DIR) {
  const refuse = (why) => { throw new BoardError(`refused --input: ${why}`, 2); };
  if (typeof file !== 'string' || !file) refuse('no file given');
  const dirReal = real(fixtureDir);
  if (!dirReal) refuse('the fixture directory does not exist');
  const abs = resolve(file);
  let st;
  try { st = lstatSync(abs); } catch { refuse('file not found'); }
  if (st.isSymbolicLink() || !st.isFile()) refuse('not a regular file');
  const fileReal = real(abs);
  const inside = fileReal && (process.platform === 'win32' ? fileReal.toLowerCase().startsWith(dirReal.toLowerCase() + sep) : fileReal.startsWith(dirReal + sep));
  if (!inside) refuse('only files under scripts/fixtures/bead-board/ are accepted');
  let v;
  try { v = JSON.parse(readFileSync(fileReal, 'utf8')); } catch { refuse('not JSON'); }
  if (!v || typeof v !== 'object' || Array.isArray(v) || v.synthetic !== true) refuse('the file is not marked "synthetic": true');
  if (!Array.isArray(v.issues)) refuse('no issues array');
  return {
    synthetic: true,
    generated_at: typeof v.generated_at === 'string' ? v.generated_at : new Date().toISOString(),
    project: typeof v.project === 'string' ? v.project : 'Synthetic tracker',
    issues: v.issues,
    ready: Array.isArray(v.ready) ? v.ready : [],
    comments: v.comments && typeof v.comments === 'object' ? v.comments : {},
    commentsNotRead: Array.isArray(v.commentsNotRead) ? v.commentsNotRead : [],
    originMain: v.originMain ?? { available: false },
    previousRender: v.previousRender ?? null,
  };
}
