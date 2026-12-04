// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

/**
 * Makes a server-rendered demo live. A demo module exports `initial`, `render(state, props)`
 * and `actions`; controls name an action with data-act and pass data-arg.
 */
export function mount(root, ui) {
  const props = root.dataset.props ? JSON.parse(root.dataset.props) : undefined;
  let state = ui.initial;

  root.addEventListener('click', (event) => {
    const control = event.target.closest('[data-act]');
    if (!control || !root.contains(control)) return;
    const { act, arg } = control.dataset;
    const next = ui.actions[act]?.(state, arg, props);
    if (!next) return;
    state = next;
    root.innerHTML = ui.render(state, props);
    const same = `[data-act="${act}"]` + (arg === undefined ? '' : `[data-arg="${CSS.escape(arg)}"]`);
    root.querySelector(same)?.focus({ preventScroll: true });
    ui.after?.(act, root);
  });

  // Text the reader types is kept in state without repainting, so the caret stays put.
  root.addEventListener('input', (event) => {
    const key = event.target.dataset.model;
    if (key) state = { ...state, [key]: event.target.value };
  });
}
