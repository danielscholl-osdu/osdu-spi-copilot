// SPI Watch host-fit spike.
//
// Purpose: find out what the GitHub Copilot app actually allows a session
// extension to do. Each "probe" records an observation; it does not assume a
// pass. Nothing here talks to a forge or performs an operation; the only
// outbound actions are explicit, operator-clicked probes (send to chat,
// `gh`/`glab auth status`, a detached child process).
//
// Never write to stdout: it is the JSON-RPC channel to the host.

import { createServer } from "node:http";
import { createHash, randomBytes } from "node:crypto";
import { execFile, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createCanvas, joinSession } from "@microsoft/copilot-sdk/extension";
// Bundled at build time from ../spi-code (see build.mjs). Probe P4.
import { ViewSnapshotSchema } from "@spi-code/contracts-snapshot";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(fs.readFileSync(path.join(HERE, "extension.json"), "utf8"));
const STARTED_AT = new Date().toISOString();
const PID = process.pid;

// ---------------------------------------------------------------- probes ---

const probes = new Map();
const listeners = new Set();
let dataDir = null;

function record(id, status, title, detail) {
  const entry = { id, status, title, detail, at: new Date().toISOString(), pid: PID };
  probes.set(id, entry);
  if (dataDir) {
    try {
      fs.appendFileSync(path.join(dataDir, "probes.jsonl"), `${JSON.stringify(entry)}\n`);
    } catch {
      /* recorded in memory only */
    }
  }
  notify("probe");
  return entry;
}

function notify(kind) {
  for (const send of listeners) send(kind);
}

let session = null;
function log(message, level) {
  session?.log(`[spi-watch-spike] ${message}`, level ? { level } : undefined).catch(() => {});
}

// ------------------------------------------------- P5: data directory ---

function resolveDataDir() {
  const copilotHome = process.env.COPILOT_HOME || path.join(os.homedir(), ".copilot");
  const preferred = path.join(copilotHome, "extension-data", "spi-watch-spike");
  try {
    fs.mkdirSync(preferred, { recursive: true });
    fs.writeFileSync(path.join(preferred, ".write-test"), STARTED_AT);
    dataDir = preferred;
    record("P05-data-dir", "pass", "Write to <copilot-home>/extension-data", {
      path: preferred,
      copilotHomeFromEnv: Boolean(process.env.COPILOT_HOME),
    });
  } catch (error) {
    const fallback = path.join(os.tmpdir(), "spi-watch-spike");
    fs.mkdirSync(fallback, { recursive: true });
    dataDir = fallback;
    record("P05-data-dir", "fail", "Write to <copilot-home>/extension-data", {
      tried: preferred,
      error: String(error?.code ?? error),
      fallback,
    });
  }
}

// ------------------------------------------------ P7: process lifecycle ---

function isAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error?.code === "EPERM";
  }
}

function writeAtomic(file, value) {
  const tmp = `${file}.${PID}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value));
  fs.renameSync(tmp, file);
}

const lifecycle = { pid: PID, startedAt: STARTED_AT, lastBeat: STARTED_AT, cleanExit: null, firstDemandAt: null };
let procDir = null;

function startLifecycle() {
  procDir = path.join(dataDir, "procs");
  fs.mkdirSync(procDir, { recursive: true });
  const previous = [];
  for (const name of fs.readdirSync(procDir)) {
    if (!name.endsWith(".json")) continue;
    try {
      const prior = JSON.parse(fs.readFileSync(path.join(procDir, name), "utf8"));
      const alive = isAlive(prior.pid);
      previous.push({
        pid: prior.pid,
        startedAt: prior.startedAt,
        lastBeat: prior.lastBeat,
        cleanExit: prior.cleanExit,
        stillAlive: alive,
        sessionId: prior.sessionId ?? null,
      });
      if (!alive) {
        fs.appendFileSync(path.join(dataDir, "proc-history.jsonl"), `${JSON.stringify(prior)}\n`);
        fs.rmSync(path.join(procDir, name), { force: true });
      }
    } catch {
      /* ignore unreadable entries */
    }
  }
  const ended = previous.filter((p) => !p.stillAlive);
  record("P07-lifecycle", ended.some((p) => !p.cleanExit) ? "info" : "pending", "Previous extension processes", {
    thisPid: PID,
    execPath: process.execPath,
    node: process.version,
    platform: process.platform,
    previous,
    endedWithoutCleanExit: ended.filter((p) => !p.cleanExit).length,
    endedCleanly: ended.filter((p) => p.cleanExit).length,
    concurrentlyAlive: previous.filter((p) => p.stillAlive).length,
    howTo: "Run /clear, switch conversations, restart the app; reopen the canvas each time.",
  });

  const beat = () => {
    lifecycle.lastBeat = new Date().toISOString();
    try {
      writeAtomic(path.join(procDir, `${PID}.json`), lifecycle);
    } catch {
      /* best effort */
    }
  };
  beat();
  setInterval(beat, 1000).unref();

  const markClean = (reason) => {
    if (lifecycle.cleanExit) return;
    lifecycle.cleanExit = reason;
    try {
      fs.writeFileSync(path.join(procDir, `${PID}.json`), JSON.stringify(lifecycle));
    } catch {
      /* nothing else we can do while exiting */
    }
  };
  process.on("SIGTERM", () => {
    markClean("SIGTERM");
    process.exit(0);
  });
  process.on("SIGINT", () => {
    markClean("SIGINT");
    process.exit(0);
  });
  process.on("exit", () => markClean("exit"));
  process.stdin.on("end", () => markClean("stdin-end"));
}

function markDemand(kind) {
  if (lifecycle.firstDemandAt) return;
  lifecycle.firstDemandAt = new Date().toISOString();
  const lag = Date.parse(lifecycle.firstDemandAt) - Date.parse(STARTED_AT);
  record("P15-lazy-start", lag < 5000 ? "pass" : "info", "Process started on demand (extension.json)", {
    firstDemand: kind,
    msFromProcessStartToFirstDemand: lag,
    note: "Small lag suggests request-driven start; a large lag suggests eager start at session load.",
  });
}

// --------------------------------------------------------- P9: SQLite ---

async function probeSqlite() {
  try {
    const { DatabaseSync } = await import("node:sqlite");
    const db = new DatabaseSync(path.join(dataDir, "spike.db"));
    db.exec("CREATE TABLE IF NOT EXISTS starts (pid INTEGER, at TEXT)");
    db.prepare("INSERT INTO starts (pid, at) VALUES (?, ?)").run(PID, STARTED_AT);
    const { n } = db.prepare("SELECT count(*) AS n FROM starts").get();
    db.close();
    record("P09-sqlite", "pass", "node:sqlite usable in extension runtime", { node: process.version, startsRecorded: n });
  } catch (error) {
    record("P09-sqlite", "fail", "node:sqlite usable in extension runtime", {
      node: process.version,
      error: String(error?.message ?? error),
    });
  }
}

// --------------------------------------- P4: reuse spi-code contracts ---

let snapshot = null;
let snapshotKey = null;
let summary = null;

function loadSnapshot() {
  const file = path.join(HERE, "fixtures", "snapshot-1106.json");
  const raw = fs.readFileSync(file);
  const sha = createHash("sha256").update(raw).digest("hex");
  const json = JSON.parse(raw.toString("utf8"));
  const t0 = performance.now();
  const parsed = ViewSnapshotSchema.safeParse(json);
  const ms = Math.round(performance.now() - t0);
  snapshot = parsed.success ? parsed.data : json;
  snapshotKey = {
    fixture: "snapshot-1106",
    sha256: sha.slice(0, 16),
    cursor: json.cursor ?? null,
    sweptAt: json.sweptAt ?? null,
    mode: "recorded",
  };
  record("P04-reuse-contracts", parsed.success ? "pass" : "fail", "Bundled @spi-code/contracts validates a recorded snapshot", {
    validateMs: ms,
    bytes: raw.length,
    issues: parsed.success ? 0 : parsed.error.issues.length,
    firstIssue: parsed.success ? null : parsed.error.issues[0],
  });
  summary = summarize(snapshot);
}

function summarize(s) {
  const program = (s.readings ?? []).find((r) => r?.anchor?.kind === "program");
  const tiles = (program?.content?.tiles ?? []).slice(0, 8).map((t) => ({ label: String(t.label ?? ""), value: String(t.value ?? "") }));
  const stations = (s.stations ?? []).map((row) => ({
    service: String(row.service),
    stations: (row.stations ?? []).map((st) => ({ id: String(st.id), state: String(st.state ?? ""), text: String(st.text ?? "") })),
  }));
  const completeness = {};
  for (const r of s.reads ?? []) {
    const kind = r?.completeness?.kind ?? "unknown";
    completeness[kind] = (completeness[kind] ?? 0) + 1;
  }
  return {
    headline: String(s.briefing?.headline ?? ""),
    programHeadline: String(program?.content?.headline ?? ""),
    tiles,
    stations,
    readsByCompleteness: completeness,
    serviceCount: (s.services ?? []).length,
  };
}

// ----------------------------------------------- canvas instance state ---

const instances = new Map(); // slug -> { instanceId, token, sessionId, opens }
const bySlugForInstance = new Map(); // instanceId -> slug
const ui = { selectedService: null, draft: null, highlight: null, lastReport: null };

function evidenceFor(service) {
  const row = summary.stations.find((r) => r.service === service);
  if (!row) return null;
  return [
    `Subject: service ${service}`,
    `Snapshot: ${snapshotKey.fixture} sha256:${snapshotKey.sha256} cursor ${snapshotKey.cursor} (recorded, swept ${snapshotKey.sweptAt})`,
    "Stations (as recorded; not a live reading):",
    ...row.stations.map((st) => `  - ${st.id}: ${st.state}${st.text ? ` - ${st.text}` : ""}`),
  ].join("\n");
}

function setDraft(service, question, origin) {
  const evidence = evidenceFor(service);
  if (!evidence) return { ok: false, error: "subject_absent", service };
  if (ui.draft && ui.draft.service !== service && ui.draft.edited) {
    return { ok: false, error: "draft_occupied", existing: ui.draft.service };
  }
  ui.draft = {
    service,
    question: question ?? `What is blocking ${service}, and where would a fix belong?`,
    evidence,
    origin,
    edited: false,
    snapshotKey,
    preparedAt: new Date().toISOString(),
  };
  ui.selectedService = service;
  notify("ui");
  return { ok: true, draft: { service, question: ui.draft.question, origin } };
}

// ------------------------------------------------------- HTTP / canvas ---

const PUBLIC = path.join(HERE, "public");
const STATIC = {
  "index.html": "text/html; charset=utf-8",
  "app.js": "text/javascript; charset=utf-8",
  "style.css": "text/css; charset=utf-8",
};
// style-src allows inline styles: the host appears to inject theme tokens as an inline <style>,
// and first-party app canvases (Azure DevOps) use the same policy. Scripts stay 'self' only.
const CSP = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors *";
let port = 0;
const observedOrigins = new Set();

function cookieToken(req, slug) {
  const header = req.headers.cookie ?? "";
  const m = header.match(new RegExp(`(?:^|;\\s*)spike_${slug}=([a-f0-9]+)`));
  return m?.[1] ?? null;
}

function authorize(req, inst, slug) {
  const auth = req.headers.authorization ?? "";
  if (auth === `Bearer ${inst.token}`) return "bearer";
  if (cookieToken(req, slug) === inst.token) return "cookie";
  return null;
}

async function readJson(req) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 64 * 1024) throw Object.assign(new Error("too_large"), { status: 413 });
    chunks.push(chunk);
  }
  if (!(req.headers["content-type"] ?? "").startsWith("application/json")) {
    throw Object.assign(new Error("content_type"), { status: 415 });
  }
  return chunks.length ? JSON.parse(Buffer.concat(chunks).toString("utf8")) : {};
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers });
  res.end(JSON.stringify(body));
}

const authPathsSeen = new Set();

async function handle(req, res) {
  const host = req.headers.host;
  if (host !== `127.0.0.1:${port}`) return send(res, 421, { error: "host" });
  if (req.headers.origin) observedOrigins.add(req.headers.origin);

  const url = new URL(req.url, `http://${host}`);
  const m = url.pathname.match(/^\/c\/([a-f0-9]{16})\/(.*)$/);
  const inst = m && instances.get(m[1]);
  if (!inst) return send(res, 404, { error: "no_instance" });
  const [, slug, rest] = m;

  if (req.method === "GET" && (rest === "" || STATIC[rest])) {
    const file = rest === "" ? "index.html" : rest;
    const headers = { "Content-Type": STATIC[file], "Content-Security-Policy": CSP, "Cache-Control": "no-store" };
    if (file === "index.html") {
      headers["Set-Cookie"] = `spike_${slug}=${inst.token}; HttpOnly; SameSite=Strict; Path=/c/${slug}/`;
    }
    res.writeHead(200, headers);
    return res.end(fs.readFileSync(path.join(PUBLIC, file)));
  }

  if (!rest.startsWith("api/")) return send(res, 404, { error: "not_found" });
  const via = authorize(req, inst, slug);
  if (!via) return send(res, 401, { error: "unauthorized" });
  authPathsSeen.add(`${rest.split("/")[1]}:${via}`);
  if (req.method === "POST") {
    const origin = req.headers.origin;
    if (origin && origin !== `http://127.0.0.1:${port}`) return send(res, 403, { error: "origin" });
  }
  const route = rest.slice(4);

  try {
    if (req.method === "GET" && route === "state") {
      return send(res, 200, {
        snapshotKey,
        summary,
        ui,
        instance: { instanceId: inst.instanceId, sessionId: inst.sessionId, opens: inst.opens },
        joinedSessionId: session?.sessionId ?? null,
        process: { pid: PID, startedAt: STARTED_AT, node: process.version },
        probes: [...probes.values()].sort((a, b) => a.id.localeCompare(b.id)),
        events: eventCounts,
        authPathsSeen: [...authPathsSeen],
        observedOrigins: [...observedOrigins],
      });
    }
    if (req.method === "GET" && route === "events") {
      res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store", Connection: "keep-alive" });
      const push = (kind) => res.write(`event: changed\ndata: ${JSON.stringify({ kind, at: Date.now() })}\n\n`);
      push("hello");
      listeners.add(push);
      const keepAlive = setInterval(() => res.write(": ka\n\n"), 15000);
      req.on("close", () => {
        listeners.delete(push);
        clearInterval(keepAlive);
      });
      authPathsSeen.add(`events:${via}`);
      return;
    }
    if (req.method !== "POST") return send(res, 405, { error: "method" });
    const body = await readJson(req);

    if (route === "probe") {
      const id = String(body.id ?? "");
      if (!/^P\d\d-[a-z0-9-]+$/.test(id)) return send(res, 400, { error: "probe_id" });
      record(id, String(body.status ?? "info"), String(body.title ?? id), body.detail ?? null);
      return send(res, 200, { ok: true });
    }
    if (route === "ui") {
      ui.selectedService = typeof body.selectedService === "string" ? body.selectedService : ui.selectedService;
      if (ui.draft && typeof body.question === "string") {
        ui.draft.question = body.question.slice(0, 4000);
        ui.draft.edited = true;
      }
      if (body.discard === true) ui.draft = null;
      return send(res, 200, { ok: true });
    }
    if (route === "prepare") {
      return send(res, 200, setDraft(String(body.service ?? ""), undefined, "operator"));
    }
    if (route === "send") return send(res, 200, await probeSend(String(body.variant ?? "")));
    if (route === "spawn-child") return send(res, 200, probeDetachedChild());
    if (route === "cli-check") return send(res, 200, await probeCli());
    return send(res, 404, { error: "route" });
  } catch (error) {
    return send(res, error?.status ?? 500, { error: String(error?.message ?? error) });
  }
}

async function startServer() {
  const server = createServer((req, res) => {
    handle(req, res).catch(() => {
      if (!res.headersSent) send(res, 500, { error: "internal" });
    });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  port = server.address().port;
}

// -------------------------------------------- P11: native message send ---

async function probeSend(variant) {
  if (!ui.draft) return { ok: false, error: "no_draft" };
  const prompt = `${ui.draft.question}\n\n--- SPI evidence (recorded; application-supplied) ---\n${ui.draft.evidence}\n--- end evidence ---`;
  const options = { prompt, mode: "enqueue" };
  if (variant === "system") options.source = "system";
  if (variant === "attachment") {
    options.prompt = ui.draft.question;
    options.source = "system";
    options.attachments = [
      {
        type: "blob",
        data: Buffer.from(ui.draft.evidence, "utf8").toString("base64"),
        mimeType: "text/plain",
        displayName: `SPI evidence - ${ui.draft.service}`,
      },
    ];
  }
  const id = `P11-send-${variant || "default"}`;
  try {
    const messageId = await session.send(options);
    record(id, "info", `session.send (${variant || "default"}) admitted`, {
      messageId,
      joinedSessionId: session.sessionId,
      canvasSessionIds: [...new Set([...instances.values()].map((i) => i.sessionId))],
      check: "Which conversation shows it? How is it labelled? Is the attachment visible/openable?",
    });
    return { ok: true, messageId };
  } catch (error) {
    record(id, "fail", `session.send (${variant || "default"})`, { error: String(error?.message ?? error) });
    return { ok: false, error: String(error?.message ?? error) };
  }
}

// ------------------------------------- P8: detached child survival (G2) ---

function probeDetachedChild() {
  const script = path.join(dataDir, "child.mjs");
  fs.writeFileSync(
    script,
    `import fs from "node:fs";
const file = process.argv[2];
const end = Date.now() + 15 * 60 * 1000;
const beat = () => fs.writeFileSync(file, JSON.stringify({ pid: process.pid, beat: new Date().toISOString(), parent: ${PID} }));
beat();
const t = setInterval(() => { beat(); if (Date.now() > end) { clearInterval(t); process.exit(0); } }, 2000);
`,
  );
  const beatFile = path.join(dataDir, "child-beat.json");
  fs.rmSync(beatFile, { force: true });
  // process.execPath is the Copilot CLI single executable (copilot.exe), which cannot run a
  // script (first host run: no heartbeat). Use a system Node from PATH and record that choice.
  const interpreter = process.platform === "win32" ? "node.exe" : "node";
  const log = fs.openSync(path.join(dataDir, "child.log"), "w");
  try {
    const child = spawn(interpreter, [script, beatFile], { detached: true, stdio: ["ignore", log, log], windowsHide: true, env: process.env });
    child.on("error", (error) =>
      record("P08-detached-child", "fail", "Spawn a detached child", { interpreter, error: String(error?.code ?? error), note: "No system Node on PATH?" }),
    );
    child.unref();
    record("P08-detached-child", "pending", "Detached child outlives extension reload", {
      childPid: child.pid,
      parentPid: PID,
      interpreter,
      hostExecPath: process.execPath,
      howTo: "Wait for P08a (running) to pass, then /clear or restart the app, reopen the canvas, and read P08 again.",
    });
    // P08a: is the child actually running before any reload? Removes doubt from the survival test.
    setTimeout(() => {
      let beat = null;
      try {
        beat = JSON.parse(fs.readFileSync(beatFile, "utf8"));
      } catch {
        /* no beat yet */
      }
      const fresh = beat && Date.now() - Date.parse(beat.beat) < 5000;
      let childLog = "";
      try {
        childLog = fs.readFileSync(path.join(dataDir, "child.log"), "utf8").slice(0, 400);
      } catch {
        /* none */
      }
      record("P08a-child-running", fresh ? "pass" : "fail", "Detached child is running before any reload", {
        childPid: child.pid,
        alive: isAlive(child.pid),
        heartbeat: beat?.beat ?? null,
        childLog,
      });
    }, 5000).unref();
    return { ok: true, childPid: child.pid };
  } catch (error) {
    record("P08-detached-child", "fail", "Spawn a detached child", { error: String(error?.message ?? error) });
    return { ok: false };
  }
}

function checkPriorChild() {
  const beatFile = path.join(dataDir, "child-beat.json");
  if (!fs.existsSync(beatFile)) return;
  try {
    const beat = JSON.parse(fs.readFileSync(beatFile, "utf8"));
    if (beat.parent === PID) return;
    const ageMs = Date.now() - Date.parse(beat.beat);
    const alive = isAlive(beat.pid);
    record("P08-detached-child", alive && ageMs < 6000 ? "pass" : "fail", "Detached child outlives extension reload", {
      childPid: beat.pid,
      spawnedByPid: beat.parent,
      nowPid: PID,
      childAlive: alive,
      lastBeatAgeMs: ageMs,
    });
  } catch {
    /* ignore */
  }
}

// -------------------------------------- P13: CLI auth reuse, env presence ---

function run(cmd, args) {
  return new Promise((resolve) => {
    execFile(cmd, args, { timeout: 15000, windowsHide: true }, (error, stdout, stderr) => {
      const text = `${stdout}\n${stderr}`;
      resolve({
        found: error?.code !== "ENOENT",
        exitCode: error ? (typeof error.code === "number" ? error.code : String(error.code)) : 0,
        mentionsLoggedIn: /logged in/i.test(text),
      });
    });
  });
}

async function probeCli() {
  const [gh, glab] = await Promise.all([run("gh", ["auth", "status"]), run("glab", ["auth", "status"])]);
  const env = Object.fromEntries(["GITHUB_TOKEN", "GH_TOKEN", "GITLAB_TOKEN", "GLAB_TOKEN"].map((k) => [k, Boolean(process.env[k])]));
  const detail = { gh, glab, sensitiveEnvPresent: env, note: "Only exit codes and booleans are recorded; no CLI output or token values." };
  record("P13-cli-auth", gh.exitCode === 0 || glab.exitCode === 0 ? "pass" : "info", "Existing gh/glab sign-in reachable from extension", detail);
  return detail;
}

// ------------------------------------------- P12: observable session events ---

const eventCounts = {};
function observeEvents() {
  session.on((event) => {
    const type = String(event?.type ?? "unknown");
    const entry = (eventCounts[type] ??= { count: 0, dataKeys: [] });
    entry.count += 1;
    if (entry.dataKeys.length === 0 && event?.data && typeof event.data === "object") {
      entry.dataKeys = Object.keys(event.data).slice(0, 12); // keys only; content is never stored
    }
  });
  setInterval(() => {
    record("P12-events", "info", "Session event types visible to the extension", {
      types: eventCounts,
      note: "Counts and data field names only. Shows whether an extension can observe user and assistant messages.",
    });
  }, 10000).unref();
}

// -------------------------------------------------------------- wiring ---

const actionHandlers = {
  highlight_service: async (ctx) => {
    markDemand("action");
    const service = String(ctx.input?.service ?? "");
    const found = summary.stations.some((r) => r.service === service);
    ui.highlight = { service, at: Date.now() };
    if (found) ui.selectedService = service;
    notify("ui");
    record("P06-canvas-action", found ? "pass" : "info", "Agent drives the canvas via invoke_canvas_action", {
      service,
      found,
      instanceId: ctx.instanceId,
      sessionId: ctx.sessionId,
    });
    return { ok: found, service, snapshotKey };
  },
  prepare_question: async (ctx) => {
    markDemand("action");
    const result = setDraft(String(ctx.input?.service ?? ""), ctx.input?.question, "agent");
    record("P06b-agent-prepare", result.ok ? "pass" : "info", "Agent prepares (not sends) a draft", result);
    return result;
  },
  get_canvas_state: async () => {
    markDemand("action");
    return {
      selectedService: ui.selectedService,
      draft: ui.draft && { service: ui.draft.service, question: ui.draft.question, edited: ui.draft.edited },
      snapshotKey,
    };
  },
  slow_action: async (ctx) => {
    markDemand("action");
    const seconds = Math.max(0, Math.min(60, Number(ctx.input?.seconds ?? 0)));
    const started = Date.now();
    await new Promise((r) => setTimeout(r, seconds * 1000));
    record(`P16-deadline-${seconds}s`, "info", `Canvas action that takes ${seconds}s`, {
      handlerReturnedAfterMs: Date.now() - started,
      check: "Did the agent receive this result or a timeout error?",
    });
    return { ok: true, waitedSeconds: seconds };
  },
};

const [canvasDecl] = manifest.canvases;
const canvas = createCanvas({
  ...canvasDecl,
  actions: canvasDecl.actions.map((a) => {
    const handler = actionHandlers[a.name];
    if (typeof handler !== "function") throw new Error(`No handler for action ${a.name}`);
    return { ...a, handler };
  }),
  open: async (ctx) => {
    markDemand("canvas.open");
    let slug = bySlugForInstance.get(ctx.instanceId);
    let inst = slug && instances.get(slug);
    if (!inst) {
      slug = randomBytes(8).toString("hex");
      inst = { instanceId: ctx.instanceId, token: randomBytes(24).toString("hex"), sessionId: ctx.sessionId, opens: 0 };
      instances.set(slug, inst);
      bySlugForInstance.set(ctx.instanceId, slug);
    }
    inst.opens += 1;
    record("P01-canvas-open", "pass", "Canvas open callback", {
      instanceId: ctx.instanceId,
      sessionId: ctx.sessionId,
      joinedSessionId: session?.sessionId ?? null,
      reopenOfSameInstance: inst.opens > 1,
      opens: inst.opens,
      host: ctx.host ?? null,
      workingDirectoryKnown: Boolean(ctx.session?.workingDirectory),
      instancesInProcess: instances.size,
    });
    return {
      title: "SPI Watch spike",
      status: `Recorded ${snapshotKey.sweptAt?.slice(0, 10) ?? ""}`,
      url: `http://127.0.0.1:${port}/c/${slug}/#t=${inst.token}`,
    };
  },
  onClose: async (ctx) => {
    record("P01b-canvas-close", "info", "Canvas onClose callback", { instanceId: ctx.instanceId });
  },
});

const tools = [
  {
    ...manifest.tools.find((t) => t.name === "spike_snapshot"),
    handler: async () => {
      markDemand("tool");
      record("P10-tool-parity", "info", "Tool returned the snapshot key", {
        snapshotKey,
        check: "Compare with the key shown in the canvas header.",
      });
      return JSON.stringify({ snapshotKey, headline: summary.headline, programHeadline: summary.programHeadline, tiles: summary.tiles });
    },
  },
  {
    ...manifest.tools.find((t) => t.name === "spike_probe_report"),
    handler: async () => {
      markDemand("tool");
      return JSON.stringify(
        { pid: PID, startedAt: STARTED_AT, snapshotKey, probes: [...probes.values()].sort((a, b) => a.id.localeCompare(b.id)) },
        null,
        1,
      );
    },
  },
];

// Order matters: finish joinSession promptly so the first demand is not held up.
resolveDataDir();
startLifecycle();
await startServer();
loadSnapshot();

session = await joinSession({
  canvases: { definitions: [canvas] },
  tools: { definitions: tools },
});
lifecycle.sessionId = session.sessionId;
log(`started pid ${PID} on 127.0.0.1:${port}`);

observeEvents();
checkPriorChild();
await probeSqlite();
