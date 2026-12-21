---
name: stop-the-line
description: Handle a broken main in SPI Watch. Use when CI on main goes red, a landed bead caused a regression, the extension stops loading in the Copilot app after a landing, or a bead labelled main-broken exists.
---

# Stop the line

A broken `main` comes before every other bead. While a `main-broken` bead is open, in any status but closed (`open`, `in_progress`, `blocked` or `deferred`), landing refuses everything but its fix. `node scripts/land.mjs` enforces it once it exists; until then the hand landing in `.agents/skills/bead-land/SKILL.md` (Bootstrap hand landing) checks it at entry and again just before the push.

## 0. Broken, or a flake?

`main` only moves to a commit CI passed, so a red `check.yml` run on `main` is usually the same commit failing a second time, or a site-only commit, which gets its first run there. If the failing test is in code the last landing didn't touch, rerun the failed job once (`gh run rerun <run id> --failed`) and wait. Passes: not broken; file the test as a bug with both run ids and carry on. Fails again, or the failure is in what just landed: step 1.

A `main-broken` bead blocks every landing; don't open one to find out. While no workflow or `scripts/check.mjs` exists (before `spiwatch-27d.3`), there is no CI on `main` to go red: the broken cases are a landed regression you can show with a command, or an extension that no longer loads.

## 1. Open it

```powershell
$env:BD_NO_REMOTE_ADOPT = '1'
$worker = '<model>-<4 hex>'                            # your worker name, as on every bd write
bd create "main broken: <what fails>" -t bug -p 0 -l main-broken,risk:std,gate:logic `
  -d "<failing command and a summary of the failure; the commit that introduced it, if known>" --actor $worker
if ($LASTEXITCODE -ne 0) { throw 'bd create failed' }
```

No raw logs or captured output on the bead: summarize. Find the commit with `git log --oneline` and `git bisect`; note its `Bead:` trailer.

## 2. Revert or fix forward

- **Revert** if the cause isn't clear within about 30 minutes, or the fix is bigger than the break. Revert on `bead/<main-broken id>`. Only after the revert has landed, reopen the original bead and retire its old landing: record the old `land.target` and `land.sha` and the revert's landed SHA in a comment, then clear `land.target`, `land.sha` and every review seat's state, and swap its stage label to `stage:fix`. Keep `build.model`: it is provenance, not landing state. Run it as one script so a failed write stops the rest:

  ```powershell
  $ErrorActionPreference = 'Stop'
  $env:BD_NO_REMOTE_ADOPT = '1'
  $worker = '<model>-<4 hex>'
  $note = @'
  Reverted by <main-broken id> (landed <revert sha>). Retired land.target <old target> and land.sha <old sha>; build.model kept. Needs a new build or fix, new exact-head reviews and a new landing.
  '@
  bd reopen <original> --actor $worker
  if ($LASTEXITCODE -ne 0) { throw 'bd reopen failed' }
  bd comment <original> --actor $worker $note
  if ($LASTEXITCODE -ne 0) { throw 'bd comment failed' }
  bd update <original> --actor $worker --unset-metadata land.target --unset-metadata land.sha --unset-metadata review.verdict --unset-metadata review.head --unset-metadata review.model --unset-metadata review2.verdict --unset-metadata review2.head --unset-metadata review2.model --remove-label stage:ready --add-label stage:fix
  if ($LASTEXITCODE -ne 0) { throw 'bd update failed' }
  bd sync
  if ($LASTEXITCODE -ne 0) { throw 'bd sync failed' }
  ```
- **Fix forward** if the cause is clear and the fix is small.

Either way it follows `bead-build` (exempt from epic approval), gets a `risk:std` review from the logic seat, or two seats when its diff needs them (`docs/sdlc.md` section 4; a revert touches the same paths as the change it undoes), and lands with `node scripts/land.mjs <main-broken id>` (before it exists, the bead-land bootstrap procedure), which closes it and reopens the line. If nothing was broken, close it saying so.

Before `spiwatch-27d.3` lands, the hand landing refuses any repair that isn't Markdown, because no CI can prove it. Ask the maintainer to approve carrying the repair in `spiwatch-27d.3`, whose scope is otherwise frozen. Once they have, and it is recorded there, add `main-broken` to that bead, put the fix in its scope, and close the separate repair bead as superseded by it. It then lands as the repair, on its own green run, with both its seats.

## 3. Learn from it

Add the check that would have caught it in the same fix, or file a bead for it. Say in the closing note what let it through.
