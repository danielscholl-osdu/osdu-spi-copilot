// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

// Builds the public site into site/dist. No dependencies: `node site/build.mjs`.
import './check-findings.mjs';
import './check-canvas.mjs';
import { createHash } from 'node:crypto';
import { access, cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { layout, setAssetVersion } from './src/layout.mjs';
import { MARK_SVG } from './src/ui/icons.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, 'src');
const dist = join(here, 'dist');

const PAGES = ['index', 'honest-counts', 'canvas-study', 'platform', 'findings', 'design', 'planning', 'factory', 'study'];

// Facts the site renders rather than restates come from the repository's own files.
const context = {
  seats: JSON.parse(await readFile(join(here, '..', '.agents', 'seats.json'), 'utf8')),
};

await rm(dist, { recursive: true, force: true });
await mkdir(join(dist, 'assets'), { recursive: true });
await cp(join(src, 'assets'), join(dist, 'assets'), { recursive: true });
await writeFile(join(dist, 'assets', 'mark.svg'), MARK_SVG);
// Demos run the same modules in the browser that render them here.
await cp(join(src, 'ui'), join(dist, 'assets', 'ui'), { recursive: true });
await cp(join(src, 'data'), join(dist, 'assets', 'data'), { recursive: true });

// One version for the stylesheet and every browser module, from their contents. Module imports
// inside dist are stamped too, so a changed helper is never served from an older cache.
const hash = createHash('sha256');
const versioned = ['site.css', 'study.css'].map(name => join(dist, 'assets', name));
for (const dir of ['ui', 'data']) {
  for (const name of (await readdir(join(dist, 'assets', dir))).sort()) versioned.push(join(dist, 'assets', dir, name));
}
for (const file of versioned) hash.update(await readFile(file));
const version = hash.digest('hex').slice(0, 10);
setAssetVersion(version);
for (const file of versioned.filter((f) => f.endsWith('.mjs'))) {
  const code = await readFile(file, 'utf8');
  await writeFile(file, code.replace(/(from\s+'\.{1,2}\/[^']+\.mjs)'/g, `$1?v=${version}'`));
}

const built = new Map();
for (const slug of PAGES) {
  const { page, body } = await import(`./src/pages/${slug}.mjs`);
  if (page.slug !== slug) throw new Error(`${slug}.mjs declares slug "${page.slug}"`);
  const html = layout(page, body(context));
  built.set(`${slug}.html`, html);
  await writeFile(join(dist, `${slug}.html`), html);
}
await writeFile(join(dist, '.nojekyll'), '');

// A broken internal link fails the build.
const broken = [];
for (const [file, html] of built) {
  for (const [, asset] of html.matchAll(/(?:href|src|poster)="(assets\/[^"?]+)(?:\?[^"]*)?"/g)) {
    await access(join(dist, asset));
  }
  for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
    if (/^(https?:|mailto:|assets\/)/.test(href)) continue;
    const [target, anchor] = href.split('#');
    const page = built.get(target || file);
    if (!page) broken.push(`${file}: ${href} (no such page)`);
    else if (anchor && !page.includes(`id="${anchor}"`)) broken.push(`${file}: ${href} (no such anchor)`);
  }
}
if (broken.length) {
  console.error(`Broken links:\n  ${broken.join('\n  ')}`);
  process.exit(1);
}
console.log(`Built ${built.size} pages into ${dist}`);
