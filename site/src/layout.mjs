// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { e } from './ui/html.mjs';

export const REPO = 'https://github.com/danielscholl-osdu/osdu-spi-copilot';

/** The one place the project's stage is stated. Every page shows it. */
const STAGE = {
  headline: 'Design stage. No product code yet.',
  detail:
    'Pages, and the claims on them that need it, are marked with how far they have got: designed, documented, observed or unproven.',
};

export const TRACKS = [
  { name: 'Start', pages: [['index', 'Overview']] },
  { name: 'The extension', pages: [['honest-counts', 'Honest counts'], ['canvas-study', 'Canvas study']] },
  { name: 'The platform', pages: [['platform', 'What you can build'], ['findings', 'Findings'], ['design', 'The design']] },
  { name: 'The factory', pages: [['factory', 'How we build it']] },
];

function nav(current) {
  return TRACKS.map(
    (track) => `<div class="nav-track"><div class="nav-label">${e(track.name)}</div><div class="nav-links">${track.pages
      .map(([slug, label]) => `<a href="${slug}.html"${slug === current ? ' aria-current="page"' : ''}>${e(label)}</a>`)
      .join('')}</div></div>`,
  ).join('\n');
}

function demoScripts(names) {
  if (!names?.length) return '';
  const lines = names.map(
    (name, i) => `import * as ui${i} from './assets/ui/${name}.mjs';\nmount(document.querySelector('[data-ui="${name}"]'), ui${i});`,
  );
  return `<script type="module">\nimport { mount } from './assets/ui/mount.mjs';\n${lines.join('\n')}\n</script>`;
}

/**
 * Wraps a page body in the shared shell.
 * `page` is { slug, title, description, source (HTML for the footer's left side), next: [href, label], demos }.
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
<link rel="icon" href="assets/mark.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&amp;family=IBM+Plex+Sans:wght@400;500;600;700&amp;display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/site.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="stage"><div class="stage-in"><b>${e(STAGE.headline)}</b> ${e(STAGE.detail)}</div></div>
<header class="site-head">
<div class="site-head-in">
<a class="brand" href="index.html"><span class="brand-mark">2+</span>SPI Watch</a>
<nav class="site-nav" aria-label="Site">
${nav(page.slug)}
</nav>
</div>
</header>
<main id="main">
${body}
</main>
<footer class="site-foot">
<div class="site-foot-row">
<span>${page.source}</span>
<a href="${page.next[0]}">${e(page.next[1])}</a>
</div>
<div class="site-foot-row site-foot-fine">
<span>The specification lives in the repository. This site explains it, and is made outside the factory.</span>
<span>MIT · Copyright 2026, Daniel Scholl · <a href="${REPO}">Source on GitHub</a></span>
</div>
</footer>
${demoScripts(page.demos)}
</body>
</html>
`;
}
