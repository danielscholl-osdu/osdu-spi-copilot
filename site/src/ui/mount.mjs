// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

/**
 * Makes a server-rendered demo live. A demo module exports `initial`, `render(state, props, prev)`
 * and `actions`; controls name an action with data-act and pass data-arg. A demo may also export
 * `start({ root, dispatch, getState })` to drive itself, for example on a timer.
 */
export function mount(root, ui) {
  const props = root.dataset.props ? JSON.parse(root.dataset.props) : undefined;
  let state = ui.initial;

  const selector = (act, arg) => `[data-act="${act}"]` + (arg === undefined ? '' : `[data-arg="${CSS.escape(arg)}"]`);

  function dispatch(act, arg, fromUser = false) {
    const next = ui.actions[act]?.(state, arg, props);
    if (!next) return;
    const focused = root.contains(document.activeElement) ? document.activeElement.closest('[data-act]') : null;
    const target = fromUser ? selector(act, arg) : focused && selector(focused.dataset.act, focused.dataset.arg);
    // Two controls can share an action and argument; remember which one had focus.
    const nth = target && focused ? [...root.querySelectorAll(target)].indexOf(focused) : -1;
    const prev = state;
    state = next;
    // A scroll box keeps its place across a repaint while it shows the same view.
    const scrolled = new Map([...root.querySelectorAll('[data-scroll]')].map((el) => [el.dataset.scroll, el.scrollTop]));
    root.innerHTML = ui.render(state, props, prev);
    for (const el of root.querySelectorAll('[data-scroll]')) if (scrolled.has(el.dataset.scroll)) el.scrollTop = scrolled.get(el.dataset.scroll);
    // A repaint must not strand keyboard focus: return it to the control that had it.
    if (target) {
      const all = root.querySelectorAll(target);
      (all[nth] || all[0])?.focus({ preventScroll: true });
    }
    ui.after?.(act, root, arg, state);
  }

  root.addEventListener('click', (event) => {
    const control = event.target.closest('[data-act]');
    if (!control || !root.contains(control)) return;
    dispatch(control.dataset.act, control.dataset.arg, true);
  });

  // Text the reader types is kept in state without repainting, so the caret stays put.
  root.addEventListener('input', (event) => {
    const key = event.target.dataset.model;
    if (key) state = { ...state, [key]: event.target.value };
  });

  ui.start?.({ root, dispatch, getState: () => state });
}
