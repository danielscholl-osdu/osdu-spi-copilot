# Spike 2 run sheet

About 20 minutes. The probe log records most results by itself. Write down only what you **see**, in the "Observed" column. Afterwards, Claude Code reads `~/.copilot/extension-data/spi-watch-probe/probe.jsonl` and fills in the rest.

## Setup

```powershell
cd C:\Users\dascholl\source\osdu-spi-copilot\spike2
./install.ps1 -ClearLog
```

Then **quit the Copilot app completely and start it again.** App-tier packages are admitted at launch.

## Steps

| # | Do | Look for | Observed |
|---|---|---|---|
| 1 | Start the app and wait 10 s. Don't open anything | Any error or diagnostic about `local.spiwatch.probe`. (The log will show whether `activate()` ran at launch.) | |
| 2 | Look for a way to open **SPI Watch probe**: sidebar, Customize, command palette, Quick Open, a canvases list | Where it appears, if anywhere | |
| 3 | Open a conversation in any folder and ask: *"List the canvases you can open."* | Whether `spi-watch-probe` is listed | |
| 4 | Ask: *"Open the SPI Watch probe canvas."* | Whether it opens. Note the panel and the process ID shown | |
| 5 | With the canvas open, look at the sidebar's **Canvases** section | Whether "SPI Watch probe" is listed | |
| 6 | Wait about 20 s after the first open, then switch to another conversation or view so the canvas is hidden | Whether an unread dot appears on its sidebar row, and whether the tooltip says "SPI Watch probe: 2 items need attention" | |
| 7 | Show the canvas again | Whether the dot clears | |
| 8 | In the canvas, edit the label and click **Raise attention**, then hide the canvas | The dot and new label. The status line shows `accepted`, `throttled-or-false` or `rejected` | |
| 9 | Ask the agent: *"Invoke the probe-ping action on the SPI Watch probe canvas"*, then *"raise attention on it with the label 'Agent says look'"* | Whether the agent can call app-canvas actions | |
| 10 | Click **Check gh and glab** | Exit codes (0 means installed and signed in) | |
| 11 | Switch the app to dark mode, then click **Run self-check** | Whether the page turns dark and `knownResolved` stays above 0 | |
| 12 | Drag the panel as narrow as it goes, then click **Run self-check** | The narrowest `width` | |
| 13 | Open a **second** conversation and ask: *"Call spi_probe_app_state."* Then ask it to open the probe canvas too | Whether the tool reports the app-tier records, and whether the canvas shows the **same process ID** | |
| 14 | In the first conversation, run `/clear`, then ask for `spi_probe_app_state` again | Whether the app-tier process ID is unchanged | |
| 15 | Close the canvas | (The log records `onClose`.) | |
| 16 | Quit the app, start it again, and reopen the canvas | Whether the canvas is listed again before you reopen it; the new process ID | |

## When done

Tell Claude Code "spike 2 is done". It reads the log, fills in the results below and updates the design.

To remove the probe: `./install.ps1 -Uninstall`.

**If step 1 shows a manifest error mentioning the `^0.3.0` tier**, run `./install.ps1 -Tier02 -ClearLog`, restart the app and repeat. That retries at tier `^0.2.0` without attention. Record it as a finding.

## Results

| Probe | Result | Evidence |
|---|---|---|
| P01 admission and activation timing | **Blocked (3 Dec 2026).** The package was never scanned, so nothing could be activated. No probe log was written. | The app log has none of the app's own external-package diagnostics ("Ignoring invalid external app extension manifest", "…outside its discovery root", and others), so the scan never ran. `github.exe` lists `external_app_extensions` among its feature-flag names, next to `cloud_sessions` and `agent_factories`. No local override was found: no setting, environment variable or log line. The flag appears to be set by the server and is off for this account. Steps 2–16 were not run. |
| P02 host API surface | | |
| P03 how the canvas opens; open context | | |
| P04 sidebar attention | | |
| P05 agent access to the app canvas | | |
| P06 onClose | | |
| P07 theme and width | | |
| P08 process lifetime | | |
| P09 gh and glab | | |
| P10 session ↔ app-tier state; `@github/copilot-app` in a session | | |
| P11 node:sqlite | | |
