// Off-host smoke test: run the built spike against a fake SDK, open the canvas and exercise
// its routes, actions and tools. Proves only that the spike's own code works; it says
// nothing about host behavior.
//   node build.mjs && node dev/smoke.mjs

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const built = path.join(here, "..", "dist", "spi-watch-spike");
if (!fs.existsSync(built)) throw new Error("Run node build.mjs first.");

// Copy the built extension and point its SDK import at the shared fake module instance.
const out = fs.mkdtempSync(path.join(os.tmpdir(), "spi-spike-smoke-"));
fs.cpSync(built, out, { recursive: true });
const fakeUrl = pathToFileURL(path.join(here, "fake-sdk.mjs")).href;
const entry = path.join(out, "extension.mjs");
const code = fs.readFileSync(entry, "utf8");
assert.ok(code.includes('"@microsoft/copilot-sdk/extension"'), "SDK import must stay external");
fs.writeFileSync(entry, code.replaceAll('"@microsoft/copilot-sdk/extension"', JSON.stringify(fakeUrl)));
process.env.COPILOT_HOME = path.join(out, "copilot-home"); // keep probe data out of the real home

const sdk = await import(fakeUrl);
await import(pathToFileURL(entry).href);
const { registered } = sdk;

const passed = [];
async function check(name, fn) {
  await fn();
  passed.push(name);
}

const [canvas] = registered.canvases;
await check("registers canvas and two tools", () => {
  assert.equal(canvas.declaration.id, "spi-watch-spike");
  assert.deepEqual(registered.tools.map((t) => t.name).sort(), ["spike_probe_report", "spike_snapshot"]);
});

const ctx = { sessionId: "fake-session", extensionId: "user:spi-watch-spike", canvasId: "spi-watch-spike", instanceId: "i-1" };
const opened = await canvas.open(ctx);
const url = new URL(opened.url);
const token = new URLSearchParams(url.hash.slice(1)).get("t");
const base = `${url.origin}${url.pathname}`;
const auth = { Authorization: `Bearer ${token}` };

await check("loopback URL with fragment token", () => {
  assert.equal(url.hostname, "127.0.0.1");
  assert.match(token, /^[a-f0-9]{48}$/);
});
await check("reopen same instance reuses URL", async () => {
  assert.equal((await canvas.open(ctx)).url, opened.url);
});

const page = await fetch(base);
await check("page served with CSP and scoped cookie", () => {
  assert.equal(page.status, 200);
  assert.match(page.headers.get("content-security-policy"), /default-src 'none'/);
  assert.match(page.headers.get("set-cookie"), /HttpOnly; SameSite=Strict; Path=\/c\//);
});
await check("api rejects missing auth", async () => assert.equal((await fetch(`${base}api/state`)).status, 401));
await check("api rejects foreign Host", async () => {
  // fetch() ignores a Host override, so use node:http directly (DNS-rebinding shape).
  const { request } = await import("node:http");
  const status = await new Promise((resolve, reject) => {
    const req = request({ host: "127.0.0.1", port: url.port, path: `${url.pathname}api/state`, headers: { ...auth, Host: "evil.example" } }, (res) => {
      res.resume();
      resolve(res.statusCode);
    });
    req.on("error", reject);
    req.end();
  });
  assert.equal(status, 421);
});

const state = await (await fetch(`${base}api/state`, { headers: auth })).json();
await check("state carries snapshot key and services", () => {
  assert.equal(state.snapshotKey.fixture, "snapshot-1106");
  assert.ok(state.summary.stations.length > 0);
});

const post = (route, body, extra = {}) =>
  fetch(`${base}api/${route}`, { method: "POST", headers: { ...auth, "Content-Type": "application/json", ...extra }, body: JSON.stringify(body) });
await check("POST rejects foreign Origin", async () => assert.equal((await post("probe", {}, { Origin: "http://evil.example" })).status, 403));

const service = state.summary.stations[0].service;
await check("operator prepare + send variants", async () => {
  assert.equal((await (await post("prepare", { service })).json()).ok, true);
  for (const variant of ["default", "system", "attachment"]) {
    assert.equal((await (await post("send", { variant })).json()).ok, true);
  }
  assert.equal(registered.sent[1].source, "system");
  assert.equal(registered.sent[2].attachments[0].type, "blob");
});

const action = (name, input) => canvas.actions.find((a) => a.name === name).handler({ ...ctx, actionName: name, input });
await check("canvas actions", async () => {
  assert.equal((await action("highlight_service", { service })).ok, true);
  assert.equal((await action("get_canvas_state", {})).selectedService, service);
  assert.equal((await action("prepare_question", { service: "no-such-service" })).error, "subject_absent");
  assert.equal((await action("slow_action", { seconds: 0 })).ok, true);
});

await check("tools return snapshot key and report", async () => {
  const snap = JSON.parse(await registered.tools.find((t) => t.name === "spike_snapshot").handler({}, {}));
  assert.deepEqual(snap.snapshotKey, state.snapshotKey);
  const report = JSON.parse(await registered.tools.find((t) => t.name === "spike_probe_report").handler({}, {}));
  const ids = report.probes.map((p) => p.id);
  for (const id of ["P01-canvas-open", "P04-reuse-contracts", "P05-data-dir", "P06-canvas-action", "P07-lifecycle", "P09-sqlite", "P15-lazy-start"]) {
    assert.ok(ids.includes(id), `missing ${id}`);
  }
  const statuses = Object.fromEntries(report.probes.map((p) => [p.id, p.status]));
  console.log("Probe statuses (off-host):", statuses);
});

console.log(`\nSmoke passed (${passed.length}):\n - ${passed.join("\n - ")}`);
process.exit(0);
