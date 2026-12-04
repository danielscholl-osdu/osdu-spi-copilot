// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { e } from './ui/html.mjs';
import { brandMark, icon } from './ui/icons.mjs';

export const REPO = 'https://github.com/danielscholl-osdu/osdu-spi-copilot';

/** Single source of truth for the project's current phase. Shown once in the top bar. */
const STAGE = {
  headline: 'Design stage',
  detail: 'Next: test whether the GitHub Copilot app can host SPI Watch. No product code yet.',
};

export const TRACKS = [
  { name: 'Overview', pages: [['index', 'Home']] },
  { name: 'Product & design', pages: [['honest-counts', 'Honest counts'], ['canvas-study', 'Canvas study']] },
  { name: 'Architecture & platform', pages: [['platform', 'Capabilities'], ['findings', 'Findings'], ['design', 'Architecture']] },
  { name: 'Engineering & delivery', pages: [['factory', 'How we build it']] },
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
<link rel="icon" href="assets/favicon-32.png" type="image/png" sizes="32x32">
<link rel="icon" href="assets/mark.svg" type="image/svg+xml" sizes="any">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&amp;family=IBM+Plex+Sans:wght@400;500;600;700&amp;display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/site.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="stage"><div class="stage-in"><div class="stage-lead"><span class="stage-dot" aria-hidden="true"></span><span><b>${e(STAGE.headline)}</b> · ${e(STAGE.detail)}</span></div><a class="stage-link" href="factory.html#plan">View the build plan ${icon('arrowRight', 13)}</a></div></div>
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
<a class="d-iflex ai-center gap-6 fw-600 td-none" href="${page.next[0]}">${e(page.next[1])} ${icon('arrowRight', 14)}</a>
</div>
<div class="site-foot-row site-foot-fine">
<span>The full specification lives in the repository. This site gives engineers and stakeholders the high-level view, and is maintained outside the factory.</span>
<span>MIT · Copyright 2026, Daniel Scholl · <a href="${REPO}">Source on GitHub</a></span>
</div>
</footer>
${demoScripts(page.demos)}
</body>
</html>
`;
}
