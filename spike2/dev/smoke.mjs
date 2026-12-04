// Off-host smoke test for the app-tier probe: node spike2/dev/smoke.mjs
// Uses a temporary COPILOT_HOME, so the real probe log is never touched.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { register } from "node:module";
import os from "node:os";
import path from "node:path";

const home = mkdtempSync(path.join(os.tmpdir(), "spi-probe-"));
process.env.COPILOT_HOME = home;
register("./hooks.mjs", import.meta.url);

const { registered } = await import("./fake-app.mjs");
const { default: activate } = await import("../app/app.mjs");

const dispose = await activate();
const canvas = registered.get("spi-watch-probe");
assert.ok(canvas, "canvas registered");

const attention = [];
const instanceId = randomUUID();
const opened = await canvas.open({ instanceId, input: {}, setAttention: async (value) => (attention.push(value), true) });
assert.match(opened.url, /^http:\/\/127\.0\.0\.1:\d+\/canvases\/[0-9a-f-]{36}$/);
const origin = new URL(opened.url).origin;

const page = await fetch(opened.url);
assert.equal(page.status, 200);
assert.match(page.headers.get("content-security-policy"), /script-src 'self'/);
assert.match(await page.text(), /<script src="\/page.js"><\/script>/);

assert.equal((await fetch(`${origin}/page.js`)).status, 200);
assert.equal((await fetch(`${origin}/canvases/${randomUUID()}`)).status, 404, "unknown instance refused");

const state = await (await fetch(`${opened.url}/state`)).json();
assert.equal(state.pid, process.pid);
assert.equal(state.instanceOpens, 1);

const post = (route, body, headers = {}) =>
  fetch(`${opened.url}${route}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin, ...headers },
    body: JSON.stringify(body),
  });

assert.equal((await post("/attention", {}, { Origin: "http://evil.example" })).status, 403, "foreign origin refused");
const raised = await (await post("/attention", { label: "Smoke" })).json();
assert.equal(raised.outcome, "accepted");
assert.equal(attention.at(-1).label, "Smoke");
const cleared = await (await post("/attention-clear", {})).json();
assert.equal(cleared.outcome, "accepted");
assert.equal(attention.at(-1), null);
assert.equal((await post("/self-check", { reason: "smoke", knownResolved: 0 })).status, 200);

const ping = await canvas.actions.find((a) => a.name === "probe-ping").handler({ instanceId, input: {} });
assert.equal(ping.instanceId, instanceId);
const agentRaise = await canvas.actions
  .find((a) => a.name === "raise-attention")
  .handler({ instanceId, input: { label: "From agent" }, setAttention: async (value) => (attention.push(value), true) });
assert.equal(agentRaise.outcome, "accepted");

await canvas.onClose({ instanceId });
await dispose();

const log = readFileSync(path.join(home, "extension-data", "spi-watch-probe", "probe.jsonl"), "utf8")
  .trim()
  .split("\n")
  .map((line) => JSON.parse(line));
const probes = new Set(log.map((e) => e.probe));
for (const probe of ["P01-activate", "P02-host", "P01-server", "P01-register", "P03-open", "P04-attention", "P05-action", "P06-close", "P07-self-check", "P08-dispose"])
  assert.ok(probes.has(probe), `log has ${probe}`);

rmSync(home, { recursive: true, force: true });
console.log(`smoke ok: ${log.length} probe records, ${attention.length} attention calls`);
