// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { e } from './ui/html.mjs';
import { brandMark, icon } from './ui/icons.mjs';

export const REPO = 'https://github.com/danielscholl-osdu/osdu-spi-copilot';

/** Single source of truth for where the project is on its roadmap: the top bar, the home page, How we plan and the factory's build plan read it. `state` is 'done', 'now' or absent (not yet); the 'now' entry names the active `slice`. */
export const ROADMAP = [
  { name: 'Plan & design', tag: 'Before the build', state: 'done', link: ['planning.html', 'How we plan'], detail: 'Define the product and plan the build. Our experiment: this site for people, specs for agents.' },
  { name: 'Test the platform', tag: 'Phase 1 · Slice 0', state: 'now', slice: 0, link: ['factory.html', 'How we build'], detail: 'A test job kept running across a chat switch. After a clear, another process resumed it. Next we test the chat handoff and build the factory scripts.' },
  { name: 'Build the foundation', tag: 'Phase 2 · Slices 1–3', detail: 'Bring over the evidence model and take the first live reading.' },
  { name: 'Build the experience', tag: 'Phase 3 · Slices 4–8', detail: 'The rail and Inbox, Forks and Activity, Upstream, and the Copilot handoff.' },
  { name: 'Evaluate & publish', tag: 'Phase 4 · Slices 9–10', detail: "Try the remaining host features and publish what the app can and can't do." },
];
const PAGES = 'https://danielscholl-osdu.github.io/osdu-spi-copilot/';
const NOW = ROADMAP.find((p) => p.state === 'now');

function stageBar() {
  const steps = ROADMAP.map((p) => {
    if (p === NOW) return `<li class="is-now" aria-current="step"><span class="stage-dot" aria-hidden="true"></span>${e(p.name)}<span class="stage-now">now</span></li>`;
    if (p.state === 'done') return `<li class="is-done">${icon('check', 14, 'stage-check')}${e(p.name)}<span class="sr-only"> (done)</span></li>`;
    return `<li>${e(p.name)}</li>`;
  }).join('');
  return `<div class="stage"><div class="stage-in"><span class="stage-label" id="stage-label">Roadmap</span><ol class="stage-steps" aria-labelledby="stage-label">${steps}</ol>
<a class="stage-study" href="study.html" aria-label="Study of human judgment in an AI software factory">${icon('book', 16)}Study</a></div></div>`;
}

export const TRACKS = [
  { name: 'Product & design', pages: [['index', 'Overview'], ['honest-counts', 'Honest counts'], ['canvas-study', 'Canvas study']] },
  { name: 'Architecture & platform', pages: [['platform', 'Capabilities'], ['findings', 'Findings'], ['design', 'Architecture']] },
  { name: 'Engineering & delivery', pages: [['planning', 'How we plan'], ['factory', 'How we build']] },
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

// A paper shares the site's metadata and icons but has its own typography and navigation.
export function layout(page, body) {
  const title = page.slug === 'index' ? page.title : `${page.title} · SPI Watch`;
  const { article } = page;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}</title>
<meta name="description" content="${e(page.description)}">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(page.description)}">
<meta property="og:type" content="${article ? 'article' : 'website'}">
<meta property="og:url" content="${PAGES}${page.slug}.html">
<meta property="og:image" content="${PAGES}assets/${article ? 'study' : 'spi-watch'}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${article ? e(title) : 'SPI Watch with a sample pipeline and two blocked decisions in the Inbox'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/favicon-32.png" type="image/png" sizes="32x32">
<link rel="icon" href="assets/mark.svg" type="image/svg+xml" sizes="any">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
${article ? `<meta name="author" content="${e(article.author)}">
<meta property="article:published_time" content="${e(article.date)}">
<link rel="stylesheet" href="assets/study.css${version}">` : `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&amp;family=IBM+Plex+Sans:wght@400;500;600;700&amp;display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/site.css${version}">`}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${article ? body : siteShell(page, body)}
</body>
</html>
`;
}

function siteShell(page, body) {
  return `${stageBar()}
<header class="site-head">
<div class="site-head-in">
<a class="brand" href="index.html">${brandMark(34)}<span class="brand-text"><span class="brand-name">SPI Watch</span><span class="brand-sub">Azure OSDU · Copilot Extension</span></span></a>
<nav class="site-nav" aria-label="Site">${nav(page.slug)}</nav>
<details class="site-menu">
<summary>Menu</summary>
<nav class="site-nav" aria-label="Site">${nav(page.slug)}</nav>
</details>
<a class="gh-pill" href="${REPO}">${icon('github', 15)}GitHub</a>
</div>
</header>
<main id="main">
${body}
</main>
<footer class="site-foot">
<div class="site-foot-row site-foot-fine">
<span>MIT · Copyright 2026, Daniel Scholl</span>
</div>
</footer>
${demoScripts(page.demos)}`;
}
