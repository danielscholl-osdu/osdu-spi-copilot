// Resolve "@github/copilot-app" to the fake host when running off-host.
const fake = new URL("./fake-app.mjs", import.meta.url).href;

export async function resolve(specifier, context, next) {
  if (specifier === "@github/copilot-app") return { url: fake, shortCircuit: true };
  return next(specifier, context);
}
