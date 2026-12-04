// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

const MARK_INNER =
  '<rect width="44" height="44" rx="11" fill="#0B1E2B"/>' +
  '<path d="M15 12V32" stroke="#007A63" stroke-width="4.2" stroke-linecap="round"/>' +
  '<path d="M15 27.5L27 21.5V15.5" stroke="#0099DC" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>' +
  '<circle cx="15" cy="12" r="3.4" fill="#2DD4BF"/>' +
  '<circle cx="27" cy="15.5" r="3.2" fill="#58C4F6"/>' +
  '<circle cx="15" cy="27.5" r="4.2" fill="#E6EDF3"/>' +
  '<path d="M33.5 7.5L34.7 10.8L38 12L34.7 13.2L33.5 16.5L32.3 13.2L29 12L32.3 10.8L33.5 7.5Z" fill="#C6A8FF"/>';

/** Standalone favicon SVG written by build.mjs so mark.svg and inline marks never drift. */
export const MARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44" fill="none">${MARK_INNER}</svg>\n`;

/** Inline SVG brand mark: OSDU emerald trunk, Azure SPI fork branch, Copilot sparkle. */
export function brandMark(size = 32) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 44 44" fill="none" class="ic-mark" aria-hidden="true">${MARK_INNER}</svg>`;
}

const PATHS = {
  sparkle: {
    fill: true,
    d: '<path d="M8 1l1.7 4.7L14.5 7.5l-4.8 1.8L8 14l-1.7-4.7L1.5 7.5l4.8-1.8L8 1z"/>',
  },
  github: {
    fill: true,
    d: '<path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>',
  },
  fork: {
    d: '<circle cx="4.5" cy="3.5" r="2"/><circle cx="11.5" cy="4.5" r="2"/><circle cx="4.5" cy="12.5" r="2"/><path d="M4.5 5.5v5M4.5 10.5l7-4"/>',
  },
  shield: {
    d: '<path d="M8 1.5l5.5 2.4v4c0 3.2-2.2 5.4-5.5 6.6C4.7 13.3 2.5 11.1 2.5 7.9v-4L8 1.5z"/><path d="M5.6 8.1l1.7 1.7 3.2-3.4"/>',
  },
  check: {
    d: '<circle cx="8" cy="8" r="6"/><path d="M5.5 8.2l1.8 1.8 3.2-3.6"/>',
  },
  alert: {
    d: '<path d="M8 2L14.5 13.5H1.5L8 2z"/><path d="M8 6.5v3M8 11.5h.01"/>',
  },
  stop: {
    d: '<circle cx="8" cy="8" r="6"/><path d="M5.6 5.6l4.8 4.8M10.4 5.6l-4.8 4.8"/>',
  },
  user: {
    d: '<circle cx="8" cy="5" r="2.8"/><path d="M2.6 13.8a5.4 5.4 0 0 1 10.8 0"/>',
  },
  database: {
    d: '<ellipse cx="8" cy="4" rx="5.2" ry="2"/><path d="M2.8 4v8c0 1.1 2.3 2 5.2 2s5.2-.9 5.2-2V4"/><path d="M2.8 8c0 1.1 2.3 2 5.2 2s5.2-.9 5.2-2"/>',
  },
  terminal: {
    d: '<rect x="1.8" y="2.8" width="12.4" height="10.4" rx="2"/><path d="M4.8 6.5L7 8.5 4.8 10.5M8.5 10.5h2.8"/>',
  },
  code: {
    d: '<path d="M5.2 4.2L1.8 8l3.4 3.8M10.8 4.2L14.2 8l-3.4 3.8"/>',
  },
  refresh: {
    d: '<path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 2.5v3h-3"/>',
  },
  layers: {
    d: '<path d="M8 2L14.2 5.2 8 8.4 1.8 5.2 8 2z"/><path d="M1.8 8.2L8 11.4l6.2-3.2"/><path d="M1.8 11.2L8 14.4l6.2-3.2"/>',
  },
  panel: {
    d: '<rect x="1.8" y="2.5" width="12.4" height="11" rx="2"/><path d="M7 2.5v11"/>',
  },
  lock: {
    d: '<rect x="3.2" y="7" width="9.6" height="6.8" rx="1.6"/><path d="M5.2 7V5a2.8 2.8 0 0 1 5.6 0v2"/>',
  },
  plus: {
    d: '<path d="M8 3v10M3 8h10"/>',
  },
  arrowUp: {
    d: '<path d="M8 13V3M3.8 7.2L8 3l4.2 4.2"/>',
  },
  mic: {
    d: '<rect x="5.6" y="1.8" width="4.8" height="8" rx="2.4"/><path d="M3.2 7.6a4.8 4.8 0 0 0 9.6 0M8 12.4v2"/>',
  },
  list: {
    d: '<path d="M2.5 4h1M2.5 8h1M2.5 12h1M6 4h7.5M6 8h7.5M6 12h7.5"/>',
  },
  book: {
    d: '<path d="M8 4.2C6.6 3 4.4 2.6 1.8 2.8v9.6c2.6-.2 4.8.2 6.2 1.4 1.4-1.2 3.6-1.6 6.2-1.4V2.8c-2.6-.2-4.8.2-6.2 1.4zM8 4.2v9.6"/>',
  },
  clock: {
    d: '<circle cx="8" cy="8" r="6"/><path d="M8 4.8V8l2.2 1.4"/>',
  },
  arrowRight: {
    d: '<path d="M3 8h10M8.8 3.8L13 8l-4.2 4.2"/>',
  },
};

/** Small 16px Octicons-style inline SVG icon. */
export function icon(name, size = 16, cls = '') {
  const def = PATHS[name];
  if (!def) return '';
  const attrs = def.fill
    ? 'fill="currentColor"'
    : 'fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"';
  return `<svg width="${size}" height="${size}" viewBox="0 0 16 16" ${attrs} class="ic${cls ? ` ${cls}` : ''}" aria-hidden="true">${def.d}</svg>`;
}
