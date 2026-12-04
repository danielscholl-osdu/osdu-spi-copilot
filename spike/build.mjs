// Bundles the spike into dist/ as plain .mjs (the host does not load TypeScript).
// Reuses @spi-code/contracts straight from a sibling spi-code checkout (probe P4);
// nothing from spi-code is copied into this repository.
//
//   node build.mjs            -> dist/spi-watch-spike, dist/spi-watch-spike-env
//   SPI_CODE_DIR=... node build.mjs

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url));
const spiCode = path.resolve(process.env.SPI_CODE_DIR ?? path.join(here, "..", "..", "spi-code"));
const snapshotSchema = path.join(spiCode, "packages", "contracts", "src", "watch", "snapshot.ts");
const fixture = path.join(spiCode, "fixtures", "watch", "snapshot-1106.json");
for (const required of [snapshotSchema, fixture]) {
  if (!fs.existsSync(required)) throw new Error(`Missing ${required}. Set SPI_CODE_DIR to the spi-code checkout.`);
}

const dist = path.join(here, "dist");
fs.rmSync(dist, { recursive: true, force: true });

const common = {
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node22",
  // Injected by the Copilot runtime; must not be bundled.
  external: ["@microsoft/copilot-sdk", "@microsoft/copilot-sdk/*"],
  logLevel: "info",
  legalComments: "none",
};

const main = path.join(dist, "spi-watch-spike");
await build({
  ...common,
  entryPoints: [path.join(here, "src", "extension.mjs")],
  outfile: path.join(main, "extension.mjs"),
  alias: { "@spi-code/contracts-snapshot": snapshotSchema },
  metafile: true,
}).then((r) => {
  const bytes = Object.values(r.metafile.outputs).reduce((n, o) => n + o.bytes, 0);
  console.log(`extension.mjs: ${(bytes / 1024).toFixed(0)} KiB bundled`);
});
fs.copyFileSync(path.join(here, "src", "extension.json"), path.join(main, "extension.json"));
fs.cpSync(path.join(here, "src", "public"), path.join(main, "public"), { recursive: true });
fs.mkdirSync(path.join(main, "fixtures"));
fs.copyFileSync(fixture, path.join(main, "fixtures", "snapshot-1106.json"));

const env = path.join(dist, "spi-watch-spike-env");
await build({ ...common, entryPoints: [path.join(here, "src-env", "extension.mjs")], outfile: path.join(env, "extension.mjs") });
fs.copyFileSync(path.join(here, "src-env", "extension.json"), path.join(env, "extension.json"));

// Same check the runtime applies: the manifest must parse and declare contributions.
for (const dir of [main, env]) {
  const m = JSON.parse(fs.readFileSync(path.join(dir, "extension.json"), "utf8"));
  if (m.schemaVersion !== 1 || m.initialization !== "module") throw new Error(`${dir}: bad manifest`);
}
console.log(`Built ${path.relative(here, main)} and ${path.relative(here, env)}`);
