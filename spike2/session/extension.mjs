// SPI Watch spike 2: session half. Throwaway. Read-only. See ../README.md.
//
// A plain session extension (the tier spike 1 proved). It reads the probe log
// the app-tier package writes, so the agent can report app-tier results, and
// it records its own identity so several conversations can be told apart.

import { joinSession } from "@microsoft/copilot-sdk/extension";
import { appendFileSync, mkdirSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SOURCE = "session";
const STARTED_AT = new Date().toISOString();
const HERE = path.dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(readFileSync(path.join(HERE, "extension.json"), "utf8"));
const copilotHome = process.env.COPILOT_HOME || path.join(os.homedir(), ".copilot");
const dataDir = path.join(copilotHome, "extension-data", "spi-watch-probe");
const logFile = path.join(dataDir, "probe.jsonl");
let sessionId = null;

function record(probe, data = {}) {
  try {
    mkdirSync(dataDir, { recursive: true });
    appendFileSync(
      logFile,
      `${JSON.stringify({ at: new Date().toISOString(), source: SOURCE, pid: process.pid, sessionId, probe, ...data })}\n`,
      "utf8",
    );
  } catch {
    // The tool result reports an unreadable log; nothing else depends on this write.
  }
}

function readLog() {
  try {
    return readFileSync(logFile, "utf8")
      .split("\n")
      .filter(Boolean)
      .map((line) => {
        try {
          return JSON.parse(line);
        } catch {
          return null;
        }
      })
      .filter(Boolean);
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}

function summarize(entries) {
  if (!Array.isArray(entries)) return entries;
  const app = entries.filter((e) => e.source === "app");
  const session = entries.filter((e) => e.source === "session");
  const last = (probe) => app.filter((e) => e.probe === probe).at(-1) ?? null;
  const heartbeats = app.filter((e) => e.probe === "P08-heartbeat");
  return {
    logFile,
    entries: entries.length,
    app: {
      pids: [...new Set(app.map((e) => e.pid))],
      activations: app.filter((e) => e.probe === "P01-activate").map((e) => ({ at: e.at, pid: e.pid, process: e.process, activateArgs: e.activateArgs })),
      host: last("P02-host"),
      register: last("P01-register"),
      sqlite: last("P11-sqlite"),
      opens: app.filter((e) => e.probe === "P03-open").map((e) => ({ at: e.at, pid: e.pid, context: e.context, hasSetAttention: e.hasSetAttention })),
      actions: app.filter((e) => e.probe === "P05-action").slice(-10).map((e) => ({ at: e.at, action: e.action, context: e.context })),
      closes: app.filter((e) => e.probe === "P06-close").map((e) => ({ at: e.at, context: e.context })),
      attention: app.filter((e) => e.probe === "P04-attention").slice(-20),
      selfChecks: app.filter((e) => e.probe === "P07-self-check").slice(-6),
      cli: last("P09-cli"),
      lastHeartbeat: heartbeats.at(-1) ?? null,
      heartbeats: heartbeats.length,
      disposals: app.filter((e) => e.probe === "P08-dispose").map((e) => ({ at: e.at, pid: e.pid })),
      errors: app.filter((e) => /error/.test(e.probe)).slice(-10),
    },
    sessions: session
      .filter((e) => e.probe === "S01-start")
      .map((e) => ({ at: e.at, pid: e.pid, sessionId: e.sessionId, copilotApp: e.copilotApp })),
  };
}

// Does a plain session extension get the app host API too? Probed after joinSession.
let copilotApp = { probed: false };
async function probeCopilotApp() {
  try {
    const module = await import("@github/copilot-app");
    const hostApi = typeof module.getHost === "function" ? module.getHost() : undefined;
    copilotApp = {
      probed: true,
      importable: true,
      getHost: typeof module.getHost,
      hostAvailable: Boolean(hostApi),
      hostKeys: hostApi ? Object.keys(hostApi).sort() : [],
    };
  } catch (error) {
    copilotApp = { probed: true, importable: false, error: error instanceof Error ? error.message : String(error) };
  }
}

const tools = [
  {
    ...manifest.tools.find((t) => t.name === "spi_probe_app_state"),
    handler: async () =>
      JSON.stringify(
        {
          self: { pid: process.pid, startedAt: STARTED_AT, sessionId, copilotApp },
          recorded: summarize(readLog()),
        },
        null,
        1,
      ),
  },
];

const session = await joinSession({ tools: { definitions: tools } });
sessionId = session.sessionId;
await probeCopilotApp();
record("S01-start", { startedAt: STARTED_AT, copilotApp });
