// Off-host stand-in for the app's host API. It records registrations only and
// is not evidence about the real host.
export const registered = new Map();

const host = {
  async registerCanvas(id, canvas) {
    registered.set(id, canvas);
    return () => registered.delete(id);
  },
};

export function getHost() {
  return host;
}
