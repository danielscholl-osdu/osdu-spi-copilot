// Minimal stand-in for @microsoft/copilot-sdk/extension so the spike can run outside the host.
// It records what the extension registers; it does not emulate host behavior or limits.

export const registered = { canvases: [], tools: [], sent: [], logs: [], options: null };
let listener = null;

export function createCanvas(options) {
  return { declaration: { ...options }, open: options.open, onClose: options.onClose, actions: options.actions };
}

export async function joinSession(options) {
  registered.options = options;
  registered.canvases = options.canvases?.definitions ?? [];
  registered.tools = options.tools?.definitions ?? [];
  return {
    sessionId: "fake-session",
    log: async (message) => registered.logs.push(message),
    send: async (opts) => {
      registered.sent.push(opts);
      return `fake-message-${registered.sent.length}`;
    },
    on: (handler) => {
      listener = handler;
      return () => {};
    },
  };
}

export function emit(event) {
  listener?.(event);
}
