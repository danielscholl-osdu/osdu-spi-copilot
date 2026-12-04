// SPI Watch spike 2: app-tier probe. Throwaway. Read-only. See ../README.md.
//
// Loaded by the Copilot app as an external app-scoped package from
// $COPILOT_HOME/extensions/spi-watch-probe-app/. Every observation is appended
// to <copilot-home>/extension-data/spi-watch-probe/probe.jsonl, which the
// session half of the spike (../session) reads back for the agent.

import { getHost } from "@github/copilot-app";
import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { appendFileSync, mkdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SOURCE = "app";
const STARTED_AT = new Date().toISOString();
const HERE = path.dirname(fileURLToPath(import.meta.url));
const MAX_BODY = 16 * 1024;
const MAX_HEARTBEATS = 240; // four hours at one a minute
const AUTO_ATTENTION_MS = 20_000;
const CSP =
  "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; frame-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'";

// ---------- probe log ----------

const copilotHome = process.env.COPILOT_HOME || path.join(os.homedir(), ".copilot");
const dataDir = path.join(copilotHome, "extension-data", "spi-watch-probe");
const logFile = path.join(dataDir, "probe.jsonl");
let logWritable = true;

function record(probe, data = {}) {
  const line = JSON.stringify({ at: new Date().toISOString(), source: SOURCE, pid: process.pid, probe, ...data });
  try {
    appendFileSync(logFile, `${line}\n`, "utf8");
  } catch {
    logWritable = false;
  }
}

try {
  mkdirSync(dataDir, { recursive: true });
} catch {
  logWritable = false;
}

// ---------- helpers ----------

/** Describes an object's shape without calling or serializing anything sensitive. */
function shape(value, depth = 2) {
  if (value === null || value === undefined) return String(value);
  if (typeof value === "function") return "function";
  if (typeof value !== "object") return typeof value;
  if (depth === 0) return Array.isArray(value) ? "array" : "object";
  const out = {};
  for (const key of Object.keys(value).sort()) {
    try {
      out[key] = shape(value[key], depth - 1);
    } catch {
      out[key] = "unreadable";
    }
  }
  return out;
}

/** Context keys and safe identity values from an open or action context. */
function describeContext(ctx) {
  const keys = {};
  for (const key of Object.keys(ctx ?? {}).sort()) {
    const value = ctx[key];
    if (typeof value === "string" && /id$/i.test(key) && value.length <= 200) keys[key] = value;
    else keys[key] = typeof value === "object" && value !== null ? shape(value, 1) : typeof value;
  }
  return keys;
}

function errorText(error) {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}

function run(command, args) {
  const started = performance.now();
  return new Promise((resolve) => {
    execFile(command, args, { timeout: 15_000, windowsHide: true }, (error) => {
      resolve({
        command: `${command} ${args.join(" ")}`,
        exitCode: error ? (typeof error.code === "number" ? error.code : null) : 0,
        errorCode: error && typeof error.code === "string" ? error.code : null,
        timedOut: Boolean(error?.killed),
        ms: Math.round(performance.now() - started),
      });
    });
  });
}

async function probeCli() {
  const results = [];
  for (const [command, args] of [
    ["gh", ["--version"]],
    ["gh", ["auth", "status"]],
    ["glab", ["--version"]],
    ["glab", ["auth", "status"]],
  ]) {
    results.push(await run(command, args));
  }
  record("P09-cli", { results });
  return results;
}

async function probeSqlite() {
  try {
    const { DatabaseSync } = await import("node:sqlite");
    const db = new DatabaseSync(":memory:");
    const row = db.prepare("select sqlite_version() as v").get();
    db.close();
    record("P11-sqlite", { ok: true, version: row?.v ?? null });
  } catch (error) {
    record("P11-sqlite", { ok: false, error: errorText(error) });
  }
}

// ---------- state ----------

const instances = new Map(); // instanceId -> { opens, openedAt, setAttention, attention: [] }
const state = { activatedAt: null, opens: 0, attention: [], selfChecks: [], cli: null };

function instanceState(instanceId) {
  const entry = instances.get(instanceId);
  if (!entry) return null;
  return {
    pid: process.pid,
    startedAt: STARTED_AT,
    activatedAt: state.activatedAt,
    uptimeSeconds: Math.round(process.uptime()),
    instanceId,
    instanceOpens: entry.opens,
    totalOpens: state.opens,
    openInstances: instances.size,
    attention: entry.attention.slice(-10),
    cli: state.cli,
    logWritable,
    logFile,
  };
}

async function setAttention(instanceId, setter, value, via) {
  const result = { at: new Date().toISOString(), instanceId, via, value };
  if (typeof setter !== "function") {
    result.outcome = "no-callback";
  } else {
    try {
      result.outcome = (await setter(value)) === true ? "accepted" : "throttled-or-false";
    } catch (error) {
      result.outcome = "rejected";
      result.error = errorText(error);
    }
  }
  instances.get(instanceId)?.attention.push(result);
  record("P04-attention", result);
  return result;
}

// ---------- loopback server ----------

const page = readFileSync(path.join(HERE, "page.html"));
const script = readFileSync(path.join(HERE, "page.js"));
let origin = "";
let host = "";

function send(response, status, type, body) {
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Referrer-Policy", "no-referrer");
  response.setHeader("Content-Security-Policy", CSP);
  response.writeHead(status, { "Content-Type": type });
  response.end(body);
}

const json = (response, status, value) => send(response, status, "application/json", JSON.stringify(value));

async function readBody(request) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > MAX_BODY) throw new Error("too large");
    chunks.push(chunk);
  }
  const value = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("not an object");
  return value;
}

async function handle(request, response) {
  if (request.headers.host !== host) return json(response, 421, { error: "host" });
  const url = new URL(request.url ?? "/", origin);
  const match = /^\/canvases\/([0-9a-f-]{36})(\/[a-z-]+)?$/.exec(url.pathname);
  if (request.method === "GET" && url.pathname === "/page.js") return send(response, 200, "text/javascript", script);
  if (!match || !instances.has(match[1])) return json(response, 404, { error: "not found" });
  const [, instanceId, route = ""] = match;
  const entry = instances.get(instanceId);

  if (request.method === "GET" && route === "") return send(response, 200, "text/html; charset=utf-8", page);
  if (request.method === "GET" && route === "/state") return json(response, 200, instanceState(instanceId));

  if (request.method !== "POST" || request.headers.origin !== origin || request.headers["content-type"] !== "application/json")
    return json(response, 403, { error: "forbidden" });
  let body;
  try {
    body = await readBody(request);
  } catch (error) {
    return json(response, 400, { error: errorText(error) });
  }
  if (route === "/self-check") {
    const report = { instanceId, ...body };
    state.selfChecks.push(report);
    record("P07-self-check", report);
    return json(response, 200, { ok: true });
  }
  if (route === "/attention") {
    const label = typeof body.label === "string" && body.label.trim() ? body.label.trim().slice(0, 80) : "SPI Watch probe: page button";
    return json(response, 200, await setAttention(instanceId, entry.setAttention, { key: `page-${randomUUID()}`, label }, "page-button"));
  }
  if (route === "/attention-clear") return json(response, 200, await setAttention(instanceId, entry.setAttention, null, "page-button"));
  if (route === "/cli") {
    state.cli = await probeCli();
    return json(response, 200, state.cli);
  }
  return json(response, 404, { error: "not found" });
}

function startServer() {
  return new Promise((resolve, reject) => {
    const server = createServer((request, response) => {
      handle(request, response).catch((error) => {
        record("server-error", { error: errorText(error) });
        if (!response.headersSent) json(response, 500, { error: "internal" });
      });
    });
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      origin = `http://127.0.0.1:${port}`;
      host = `127.0.0.1:${port}`;
      resolve(server);
    });
  });
}

// ---------- canvas ----------

function actionContext(name, ctx) {
  record("P05-action", { action: name, context: describeContext(ctx) });
  const entry = instances.get(ctx?.instanceId);
  if (entry && typeof ctx.setAttention === "function") entry.setAttention = ctx.setAttention;
  return entry;
}

const canvas = {
  async open(ctx) {
    const { instanceId } = ctx;
    record("P03-open", { context: describeContext(ctx), hasSetAttention: typeof ctx.setAttention === "function" });
    let entry = instances.get(instanceId);
    if (!entry) {
      entry = { opens: 0, openedAt: new Date().toISOString(), setAttention: null, attention: [], timer: null };
      instances.set(instanceId, entry);
    }
    entry.opens += 1;
    state.opens += 1;
    if (typeof ctx.setAttention === "function") entry.setAttention = ctx.setAttention;
    if (entry.opens === 1) {
      entry.timer = setTimeout(() => {
        setAttention(
          instanceId,
          entry.setAttention,
          { key: `auto-${instanceId.slice(0, 8)}`, label: "SPI Watch probe: 2 items need attention" },
          "timer-20s-after-open",
        );
      }, AUTO_ATTENTION_MS);
      entry.timer.unref?.();
    }
    return { title: "SPI Watch probe", url: `${origin}/canvases/${instanceId}` };
  },
  actions: [
    {
      name: "probe-ping",
      handler: (ctx) => {
        actionContext("probe-ping", ctx);
        return instanceState(ctx.instanceId) ?? { error: "unknown instance" };
      },
    },
    {
      name: "raise-attention",
      handler: async (ctx) => {
        const entry = actionContext("raise-attention", ctx);
        if (!entry) return { error: "unknown instance" };
        const label = typeof ctx.input?.label === "string" ? ctx.input.label.slice(0, 80) : "SPI Watch probe: raised by the agent";
        return setAttention(ctx.instanceId, ctx.setAttention ?? entry.setAttention, { key: `agent-${randomUUID()}`, label }, "agent-action");
      },
    },
    {
      name: "clear-attention",
      handler: async (ctx) => {
        const entry = actionContext("clear-attention", ctx);
        if (!entry) return { error: "unknown instance" };
        return setAttention(ctx.instanceId, ctx.setAttention ?? entry.setAttention, null, "agent-action");
      },
    },
    {
      name: "probe-cli",
      handler: async (ctx) => {
        actionContext("probe-cli", ctx);
        state.cli = await probeCli();
        return state.cli;
      },
    },
  ],
  async onClose(ctx) {
    record("P06-close", { context: describeContext(ctx) });
    const entry = instances.get(ctx?.instanceId);
    if (entry?.timer) clearTimeout(entry.timer);
    instances.delete(ctx?.instanceId);
  },
};

// ---------- activation ----------

export default async function activate(...args) {
  state.activatedAt = new Date().toISOString();
  record("P01-activate", {
    startedAt: STARTED_AT,
    activateArgs: args.map((arg) => shape(arg, 1)),
    process: {
      ppid: process.ppid,
      execPath: path.basename(process.execPath),
      node: process.version,
      platform: process.platform,
      arch: process.arch,
      cwd: process.cwd(),
      copilotHomeFromEnv: Boolean(process.env.COPILOT_HOME),
      envNames: Object.keys(process.env)
        .filter((name) => /^(COPILOT|GITHUB|ELECTRON|NODE|GH_|GLAB)/i.test(name))
        .sort(),
    },
  });

  let hostApi;
  try {
    hostApi = getHost();
    record("P02-host", { available: Boolean(hostApi), shape: shape(hostApi, 2), hasAuthentication: Boolean(hostApi?.authentication) });
  } catch (error) {
    record("P02-host", { available: false, error: errorText(error) });
    throw error;
  }

  const server = await startServer();
  record("P01-server", { origin });

  let release;
  try {
    release = await hostApi.registerCanvas("spi-watch-probe", canvas);
    record("P01-register", { ok: true, releaseType: typeof release });
  } catch (error) {
    record("P01-register", { ok: false, error: errorText(error) });
    server.close();
    throw error;
  }

  void probeSqlite();

  let beats = 0;
  const heartbeat = setInterval(() => {
    beats += 1;
    record("P08-heartbeat", { uptimeSeconds: Math.round(process.uptime()), openInstances: instances.size });
    if (beats >= MAX_HEARTBEATS) clearInterval(heartbeat);
  }, 60_000);
  heartbeat.unref?.();

  return async () => {
    record("P08-dispose", { uptimeSeconds: Math.round(process.uptime()) });
    clearInterval(heartbeat);
    for (const entry of instances.values()) if (entry.timer) clearTimeout(entry.timer);
    if (typeof release === "function") release();
    await new Promise((resolve) => server.close(() => resolve()));
  };
}
