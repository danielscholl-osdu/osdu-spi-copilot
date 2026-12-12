// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { e } from './html.mjs';

// How a claim is known. Unverified is a validation status, so a claim can carry it beside another tag.
export const EV = {
  measure: ['Measured', 'Timed or counted in an experiment. The finding says where.'],
  obs: ['Observed', 'Shown in a live experiment, in the desktop app or the Copilot CLI'],
  insp: ['Inspected', 'Found in the installed app, its bundled extensions, or SDK source'],
  doc: ['Documented', 'Stated in public docs, including the SDK docs'],
  unv: ['Unverified', 'Not yet shown in the desktop app'],
};

export const tag = (k) => `<span class="ev ev-${k}" title="${e(EV[k][1])}">${EV[k][0]}</span>`;
// A short qualifier beside the tags, such as where a measurement was taken.
export const note = (text) => `<span class="ev ev-note">${e(text)}</span>`;
export const f = (id) => `<a class="ev-f" href="findings.html#${id.toLowerCase()}" aria-label="Finding ${id}">${id}</a>`;
export const cite = (...ids) => ids.map(f).join(' ');
