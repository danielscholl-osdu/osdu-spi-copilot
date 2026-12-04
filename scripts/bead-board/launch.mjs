// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

import { run } from './read.mjs';

export function openerFor(platform, file) {
  if (platform === 'darwin') return ['open', [file]];
  if (platform === 'win32') return ['explorer.exe', [file]];
  return ['xdg-open', [file]];
}

// explorer.exe exits 1 even when it hands the file to the browser.
export async function launch(file, { platform = process.platform, runner = run } = {}) {
  const [cmd, args] = openerFor(platform, file);
  const r = await runner(cmd, args, {});
  const ok = r.code === 0 || (platform === 'win32' && r.code === 1 && !r.spawnError);
  return { ok, cmd, result: r };
}
