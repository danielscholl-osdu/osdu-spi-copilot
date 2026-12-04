# SPI Watch host-fit spike

A throwaway, user-scoped Copilot app canvas extension that tests the boundaries the architecture depends on. It is **not** the start of the product codebase. Its findings feed the final architecture review.

- What to run and where to record results: [docs/spike-results.md](../docs/spike-results.md)
- Why each probe exists: [docs/host-fit-research.md](../docs/host-fit-research.md)

## What it is

| Part | What it does |
|---|---|
| `src/extension.mjs` | `joinSession` with one canvas (four actions) and two read-only tools. It runs a loopback HTTP server per process, renders one recorded `spi-code` snapshot, and records each probe. |
| `src/extension.json` | Request-driven activation manifest. |
| `src/public/` | The canvas page: plain DOM, CSP `default-src 'none'`, and every data value rendered as text. |
| `src-env/` | A separate extension for probe P14 (`requestedEnvironmentVariables`), so that denying its prompt cannot stop the main spike loading. |
| `build.mjs` | Uses esbuild to produce plain `.mjs` files in `dist/`. It bundles `@spi-code/contracts` from a sibling `../spi-code` checkout (override with `SPI_CODE_DIR`) and copies `fixtures/watch/snapshot-1106.json` into the build output only. |
| `install.ps1` | Builds, then copies the output to `~/.copilot/extensions/` (or `$COPILOT_HOME`). Accepts `-WithEnvProbe` and `-Uninstall`. |
| `dev/` | A fake SDK and an off-host smoke test: `node build.mjs && node dev/smoke.mjs`. |

## Boundaries the spike keeps

- **No forge or network calls.** The one exception is operator-clicked `gh auth status` / `glab auth status`, which records exit codes and booleans only.
- **No writes outside the probe data folder.** Probe data goes to `<copilot-home>/extension-data/spi-watch-spike/`.
- **No secrets recorded.** Credential probes record presence as `true`/`false` only.
- **Explicit send only.** `session.send` happens only on an explicit button click. Agent-callable actions can prepare a draft but never send it.
- **Self-terminating child.** The detached-child probe stops itself after 15 minutes.

`-Uninstall` removes the extensions but keeps the recorded probe data. Delete `~/.copilot/extension-data/spi-watch-spike` to clear it.
