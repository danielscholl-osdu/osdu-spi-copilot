// SPI Watch spike, probe P14: requestedEnvironmentVariables.
// Separate extension so that denying the prompt cannot stop the main spike loading.
// Reports presence only; never returns, logs or stores a value.
// Note: the host does not prompt for names that are unset in the app's environment.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { joinSession } from "@microsoft/copilot-sdk/extension";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(fs.readFileSync(path.join(HERE, "extension.json"), "utf8"));
const REQUESTED = ["GITHUB_TOKEN", "GH_TOKEN", "GITLAB_TOKEN"];
const startedAt = new Date().toISOString();

await joinSession({
  requestedEnvironmentVariables: REQUESTED,
  tools: {
    definitions: [
      {
        ...manifest.tools[0],
        handler: async () =>
          JSON.stringify({
            probe: "P14-env-request",
            startedAt,
            granted: Object.fromEntries(REQUESTED.map((k) => [k, Boolean(process.env[k])])),
            check: "Was a prompt shown? When (session start or first tool call)? What did it say?",
          }),
      },
    ],
  },
});
