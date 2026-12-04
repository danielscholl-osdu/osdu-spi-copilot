// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { chmodSync, closeSync, existsSync, lstatSync, mkdirSync, openSync, readFileSync, realpathSync, renameSync, rmSync, writeSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, parse, relative, resolve, sep } from 'node:path';
import { BoardError, gitEnv } from './read.mjs';

export const CACHE_ENV = 'SPI_WATCH_BEAD_BOARD_CACHE';

// The base is checked from itself down; the tool's own directories live beneath it.
export function cachePaths({ env = process.env, platform = process.platform, home = homedir() } = {}) {
  if (env[CACHE_ENV]) {
    if (!isAbsolute(env[CACHE_ENV])) throw new BoardError(`refused: ${CACHE_ENV} must be an absolute path`, 2);
    const root = resolve(env[CACHE_ENV]);
    return { base: root, root };
  }
  if (platform === 'win32') {
    if (!env.LOCALAPPDATA) throw new BoardError('refused: LOCALAPPDATA is not set', 2);
    const base = resolve(env.LOCALAPPDATA);
    return { base, root: join(base, 'spi-watch', 'bead-board') };
  }
  const base = resolve(env.XDG_CACHE_HOME && isAbsolute(env.XDG_CACHE_HOME) ? env.XDG_CACHE_HOME : join(home, '.cache'));
  return { base, root: join(base, 'spi-watch', 'bead-board') };
}

export function nearestExisting(p, { dirOnly = false } = {}) {
  let cur = resolve(p);
  for (;;) {
    try { if (!dirOnly || lstatSync(cur).isDirectory()) { lstatSync(cur); return cur; } } catch { /* keep climbing */ }
    const up = dirname(cur);
    if (up === cur) return cur;
    cur = up;
  }
}

export function defaultProbe(cwd) {
  // LC_ALL=C keeps git's "not a git repository" message in English so the match below holds.
  const r = spawnSync('git', ['rev-parse', '--git-dir'], { cwd, env: { ...gitEnv(), LC_ALL: 'C' }, encoding: 'utf8', windowsHide: true });
  return { status: r.status, stderr: r.stderr ?? '', error: r.error ?? null };
}

// Exit 128 with "not a git repository" is the only safe answer; everything else refuses.
export function outsideGit(cwd, probe = defaultProbe) {
  let r;
  try { r = probe(cwd); } catch { return false; }
  if (!r || r.error) return false;
  return r.status === 128 && /not a git repository/i.test(r.stderr ?? '');
}

function realResolve(p) {
  const anc = nearestExisting(p);
  let base;
  try { base = realpathSync.native(anc); } catch { return null; }
  return join(base, relative(anc, resolve(p)));
}

function under(child, parent, platform) {
  const c = platform === 'win32' ? child.toLowerCase() : child;
  const pr = (platform === 'win32' ? parent.toLowerCase() : parent).replace(/[\\/]+$/, '');
  return c === pr || c.startsWith(pr + sep);
}

function componentsBetween(base, target) {
  const rel = relative(base, target);
  if (rel.startsWith('..') || isAbsolute(rel)) return null;
  const out = [base];
  let cur = base;
  for (const part of rel.split(/[\\/]+/).filter(Boolean)) {
    cur = join(cur, part);
    out.push(cur);
  }
  return out;
}

export function checkTarget({ base, dir, files, platform = process.platform, env = process.env, probe = defaultProbe }) {
  if (platform === 'win32') {
    const profile = env.USERPROFILE || homedir();
    const rp = realResolve(dir), pp = realResolve(profile);
    if (!rp || !pp || !under(rp, pp, platform)) throw new BoardError('refused: the cache path resolves outside the user profile', 2);
  }
  for (const f of files) {
    const comps = componentsBetween(base, f);
    if (!comps) throw new BoardError('refused: target is outside the cache root', 2);
    for (const c of comps.slice(0, -1)) {
      let st;
      try { st = lstatSync(c); } catch { continue; }
      if (st.isSymbolicLink()) throw new BoardError('refused: a path component under the cache root is a link', 2);
      if (!st.isDirectory()) throw new BoardError('refused: a path component under the cache root is not a directory', 2);
    }
    let st = null;
    try { st = lstatSync(f); } catch { st = null; }
    if (st) {
      if (st.isSymbolicLink() || !st.isFile()) throw new BoardError('refused: the output file exists as a link or not a regular file', 2);
      if (st.nlink > 1) throw new BoardError('refused: the output file has more than one hard link', 2);
    }
  }
  const probes = new Set([dir, ...files].map((p) => nearestExisting(p, { dirOnly: true })));
  for (const p of probes) if (!outsideGit(p, probe)) throw new BoardError('refused: the output path is inside a git work tree, or git could not prove it is not', 2);
}

export function ensureDir({ base, dir, platform = process.platform }) {
  const comps = componentsBetween(base, dir);
  for (const c of comps) {
    if (existsSync(c)) continue;
    mkdirSync(c, { mode: 0o700 });
  }
  for (const c of comps) {
    const st = lstatSync(c);
    if (st.isSymbolicLink() || !st.isDirectory()) throw new BoardError('refused: a path component under the cache root is a link', 2);
  }
  if (platform !== 'win32') chmodSync(dir, 0o700);
}

function atomicWrite(file, content, platform) {
  const tmp = join(dirname(file), `.${parse(file).base}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`);
  const fd = openSync(tmp, 'wx', 0o600);
  try {
    writeSync(fd, content);
  } finally {
    closeSync(fd);
  }
  try {
    if (platform !== 'win32') chmodSync(tmp, 0o600);
    renameSync(tmp, file);
  } catch (e) {
    rmSync(tmp, { force: true });
    throw e;
  }
}

// Every write goes through here: guard, create, guard again, write.
export function guardedWrite({ base, dir, writes, platform = process.platform, env = process.env, probe = defaultProbe }) {
  const files = writes.map((w) => w.path);
  checkTarget({ base, dir, files, platform, env, probe });
  ensureDir({ base, dir, platform });
  checkTarget({ base, dir, files, platform, env, probe });
  for (const w of writes) atomicWrite(w.path, w.content, platform);
}

export function readBaseline(file) {
  try {
    const st = lstatSync(file);
    if (st.isSymbolicLink() || !st.isFile() || st.nlink > 1) return null;
    const v = JSON.parse(readFileSync(file, 'utf8'));
    return v && typeof v === 'object' && v.beads && typeof v.beads === 'object' ? v : null;
  } catch {
    return null;
  }
}
