// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escapes a value for use in HTML text or a quoted attribute. */
export function e(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ESCAPES[ch]);
}
