# SPI Watch spike 2: app tier

A throwaway probe of the Copilot app's **app-scoped extension tier** (the tier the bundled Azure DevOps extension uses), run from an external package. It is not the start of the product codebase.

## Why

SPI Watch is an experiment in how far a Copilot canvas extension can go. Spike 1 proved the session tier. The design ruled out the app tier because it seemed bundled-only, but the app's own extension README says:

> External packages may live in immediate `$COPILOT_HOME/extensions/` subdirectories, but receive no app authentication or action-telemetry grants.

If an external app-tier package works, SPI Watch could have:

- **One process for the whole app.** "One private no-turn runtime belongs to each `(packageId, activationId)`… not a project or conversation."
- **Sidebar attention.** `setAttention({key, label})` puts an unread dot and label on the canvas's sidebar row.
- **A listed canvas.** An open canvas is listed in the sidebar's Canvases section.

Those claims come from the README alone. This spike tests them.

## What it is

| Part | Installed to | What it does |
|---|---|---|
| `app/` | `~/.copilot/extensions/spi-watch-probe-app/` | App-tier package (`manifest.json`, `engines.github-app: ^0.3.0`, `owner: "app"`). `activate()` calls `getHost().registerCanvas("spi-watch-probe", …)` with `attention: true`. It serves a loopback page, raises attention 20 s after the first open, and offers agent actions `probe-ping`, `raise-attention`, `clear-attention` and `probe-cli`. |
| `session/` | `~/.copilot/extensions/spi-watch-probe-session/` | Plain session extension (spike 1's tier). One tool, `spi_probe_app_state`, reports what the app tier recorded. It also checks whether a session extension can import `@github/copilot-app`. |
| `dev/` | not installed | Fake host and smoke test: `node spike2/dev/smoke.mjs`. |

There are two packages because the app rejects a `^0.3.0` manifest that also declares a session activation, and attention needs `^0.3.0`.

Both packages append to `~/.copilot/extension-data/spi-watch-probe/probe.jsonl`, one JSON object per line.

## Probes

| ID | Question |
|---|---|
| P01 | Is an external app-tier package admitted, and does `activate()` run? When: at app start or on first use? |
| P02 | What does `getHost()` expose to an external package? Is `authentication` absent, as documented? |
| P03 | Can the operator open the canvas, and from where? What does the open context contain (any session or workspace identity)? |
| P04 | Does `setAttention` work from an external package: from a timer, a page button and an agent action? Does a sidebar marker appear? |
| P05 | Can the agent list, open and invoke actions on an app-tier canvas? |
| P06 | When does the host call `onClose`? |
| P07 | Does the app canvas get host theme variables, in light and dark? What width? |
| P08 | Process lifetime: is there one app-tier process across conversations and `/clear`? Does it survive window close, and what happens on app restart? |
| P09 | Can the app-tier process start `gh` and `glab`, and are they signed in? Records exit codes only. |
| P10 | Can a session extension read state the app tier wrote, and can it import `@github/copilot-app`? |
| P11 | Is `node:sqlite` available in the app-tier runtime? |

## Boundaries

- **Read-only.** No forge calls apart from `gh auth status` and `glab auth status`, run only when clicked or asked. Exit codes only, never output.
- **No secrets recorded.** Environment variable *names* matching `COPILOT|GITHUB|ELECTRON|NODE|GH_|GLAB` are logged; values never are.
- **No helper processes.** The heartbeat stops after four hours.
- `./install.ps1 -Uninstall` removes both packages and keeps the log.
