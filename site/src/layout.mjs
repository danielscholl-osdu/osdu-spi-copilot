// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { e } from './ui/html.mjs';
import { brandMark, icon } from './ui/icons.mjs';

export const REPO = 'https://github.com/danielscholl-osdu/osdu-spi-copilot';

/** Single source of truth for where the project is on its roadmap: the top bar, the home page and the factory's build plan read it. `state` is 'done', 'now' or absent (not yet). */
export const ROADMAP = [
  { name: 'Plan & design', tag: 'Before the build', state: 'now', detail: 'Define the product and plan the build. Our experiment: this site for people, specs for agents.' },
  { name: 'Test the platform', tag: 'Phase 1 · Slice 0', detail: 'Test whether a sweep-length job can resume after clearing or switching chats, then build the factory scripts.' },
  { name: 'Build the foundation', tag: 'Phase 2 · Slices 1–3', detail: 'Bring over the evidence model and take the first live reading.' },
  { name: 'Build the experience', tag: 'Phase 3 · Slices 4–8', detail: 'Today, Evidence, Service, Environment, Upstream, and the Copilot handoff.' },
  { name: 'Evaluate & publish', tag: 'Phase 4 · Slices 9–10', detail: "Try the remaining host features and publish what the app can and can't do." },
];
export const ROADMAP_NOTE = 'No product code yet';
const NOW = ROADMAP.find((p) => p.state === 'now');

function stageBar() {
  const steps = ROADMAP.map((p) => p === NOW
    ? `<li class="is-now"><span class="stage-dot" aria-hidden="true"></span>${e(p.name)}<span class="stage-now">now</span></li>`
    : `<li${p.state === 'done' ? ' class="is-done"' : ''}>${e(p.name)}</li>`).join('');
  const label = `Roadmap: now ${NOW.name}, ${NOW.tag.toLowerCase()}. ${ROADMAP_NOTE}.`;
  return `<div class="stage"><a class="stage-in" href="index.html#roadmap" aria-label="${e(label)}"><span class="stage-label">Roadmap</span><ol class="stage-steps">${steps}</ol><span class="stage-note">${e(ROADMAP_NOTE)}</span></a></div>`;
}

export const TRACKS = [
  { name: 'Overview', pages: [['index', 'Home']] },
  { name: 'Product & design', pages: [['honest-counts', 'Honest counts'], ['canvas-study', 'Canvas study']] },
  { name: 'Architecture & platform', pages: [['platform', 'Capabilities'], ['findings', 'Findings'], ['design', 'Architecture']] },
  { name: 'Engineering & delivery', pages: [['planning', 'How we plan'], ['factory', 'How we build it']] },
];

function nav(current) {
  return TRACKS.map(
    (track) => `<div class="nav-track"><div class="nav-label">${e(track.name)}</div><div class="nav-links">${track.pages
      .map(([slug, label]) => `<a href="${slug}.html"${slug === current ? ' aria-current="page"' : ''}>${e(label)}</a>`)
      .join('')}</div></div>`,
  ).join('\n');
}

// Stamped onto asset URLs so a browser never pairs new HTML with a cached older stylesheet or script.
let version = '';
export function setAssetVersion(v) { version = v ? `?v=${v}` : ''; }

function demoScripts(names) {
  if (!names?.length) return '';
  const lines = names.map(
    (name, i) => `import * as ui${i} from './assets/ui/${name}.mjs${version}';\nmount(document.querySelector('[data-ui="${name}"]'), ui${i});`,
  );
  return `<script type="module">\nimport { mount } from './assets/ui/mount.mjs${version}';\n${lines.join('\n')}\n</script>`;
}

/**
 * Wraps a page body in the shared shell.
 * `page` is { slug, title, description, source (HTML for the footer's left side), demos }.
 */
export function layout(page, body) {
  const title = page.slug === 'index' ? page.title : `${page.title} · SPI Watch`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}</title>
<meta name="description" content="${e(page.description)}">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(page.description)}">
<meta property="og:type" content="website">
<link rel="icon" href="assets/favicon-32.png" type="image/png" sizes="32x32">
<link rel="icon" href="assets/mark.svg" type="image/svg+xml" sizes="any">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&amp;family=IBM+Plex+Sans:wght@400;500;600;700&amp;display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/site.css${version}">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${stageBar()}
<header class="site-head">
<div class="site-head-in">
<a class="brand" href="index.html">${brandMark(34)}<span class="brand-text"><span class="brand-name">SPI Watch</span><span class="brand-sub">Azure OSDU · Copilot Extension</span></span></a>
<nav class="site-nav" aria-label="Site">
${nav(page.slug)}
</nav>
<a class="gh-pill" href="${REPO}">${icon('github', 15)}GitHub</a>
</div>
</header>
<main id="main">
${body}
</main>
<footer class="site-foot">
<div class="site-foot-row">
<span>${page.source}</span>
</div>
<div class="site-foot-row site-foot-fine">
<span>MIT · Copyright 2026, Daniel Scholl · <a href="${REPO}">Source on GitHub</a></span>
</div>
</footer>
${demoScripts(page.demos)}
</body>
</html>
`;
}
