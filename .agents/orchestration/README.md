# Orchestrating SPI Watch

One orchestrator breaks down epics, dispatches builders and reviewers, rules on disputes and lands. It writes no product code and records no verdict or model. `docs/sdlc.md` has the flow; `rules.md` beside this file has what every agent follows; `.agents/seats.json` has who builds and who reviews.

## Who orchestrates

Either harness works, because everything goes through the beads and through scripts:

| Harness | Model | Dispatches with |
|---|---|---|
| Claude Code (or T3 Code) | Claude Opus 5.5 | `scripts/seat`, run as a tracked background command you wait on |
| GitHub Copilot app | Copilot Fusion, or a pinned model | A factory runner session (below) |

Fusion is fine here because the orchestrator records no verdict and no model: every verdict comes from a pinned seat, written by that seat. Builders and reviewers start only through `scripts/seat` (before it lands, the tracked seat invocation below), so the model on the bead is the model the runtime reported, not the one a brief asked for.

In the Copilot app the orchestrator is a Project, which may only read the repository folder. It decides; a factory runner acts. The runner is an ordinary coding session started in the main checkout on `main`. It runs the `bd` writes, `git worktree` commands, seat commands and landings the orchestrator asks for, and reports back. Give it whole steps (dispatch this bead, land that one), not single commands. Start a fresh runner per epic, with the runner brief (below). The runner follows `rules.md` and records no verdict or model beyond the bootstrap exception (below).

The runner is pinned to one model and performs only the jobs its kickoff names. Its scope is frozen at kickoff: anything added later is a new job with its own kickoff. A more capable model is not greater authorization: it follows the same rules, checks and stops.

## The factory machine

Seats, the runner, landings and checkpoints run from one machine at a time, Windows or macOS. The land lock, the worktrees and `.seat/` are local to it, so two machines cannot see each other's work.

- The machine in use is `factory.os` on the epic in progress: `windows` or `macos`, never a host name. It covers every bead, one with no parent (a `main-broken` repair) included. Before a dispatch or a landing, check that it names the one you are on.
- Change it only when no bead is in flight, no landing is running or awaiting recovery, every pushed branch is fetched, and `bd sync` has finished on the machine being left. Then set `factory.os`, run "Machine readiness" on the new one and dispatch.
- The machine in use needs the same `bd` version as every other machine that syncs, PowerShell 7 and the Copilot app.
- A host behaviour measured on one system is not evidence for the other. Every findings row and checkpoint step records the OS and app version.

## State lives on the beads

A fresh orchestrator recovers everything from `bd`. Keep no private log.

- `bd sync` before you read what's in flight, and after each handoff's writes (one sync per handoff, not per write).
- Every bead in flight has exactly one stage label, swapped in one write when you act. This table is the whole graph: a move it does not list is not made.

| Label | Means | Set when | Recorded before it leaves | Next |
|---|---|---|---|---|
| `stage:build` | A builder has it, or reported and no reviewer is on it yet | You dispatch the builder | For `stage:review` or `stage:ready`: `build.model`, `build.base`, and the handoff note with head and CI. For `stage:fix`: your ruling comment | `stage:review`. `stage:fix` when you rule on a builder's conflict. `stage:ready` only when the bead requires no review seat at all: it carries `review:exempt` and not `risk:high`, its `exempt.head` is its head, and its diff is Markdown that governs nothing and is outside `highPaths` |
| `stage:review` | A review, fix-only read or recheck is running, or a `ruling` verdict waits on you | You dispatch it | For `stage:ready`, or `stage:fix` on a finding: a verdict at the head under review from every required seat; your ruling comment for each `needs ruling` finding; on a two-seat review, the synthesis comment. For `stage:fix` on a rebase after a superseded `land.target`: the supersede comment the landing script wrote. For `stage:fix` on a maintainer's change to acceptance that needs an edit: the answered `decision` bead | `stage:ready` when every required seat has `pass` at that head. `stage:fix` when any blocking finding stands, a rebase is owed after a superseded `land.target`, or the maintainer changed acceptance and an edit is needed. Stays `stage:review` while a ruling is open or a seat is sent again |
| `stage:fix` | Something must change before a pass | A blocking finding stands after the verdicts and your rulings, you rule on a builder's conflict, a landing refusal needs a change, or a reverted bead is reopened | A new head, `build.base` as first recorded, `build.model` with the committing session's model recorded or appended, an evidence line per finding, ruling, landing refusal or revert cause, and CI on the new head | `stage:review`. `stage:ready` only under the same no-review-seat condition as `stage:build`, with `exempt.head` at the new head |
| `stage:ready` | Passed, waiting to land | The last required `pass` is recorded, or the exemption above holds | For landing: no commit after the passed head | Landed and closed. `stage:review` whenever a pass is void and no further edit is owed: a commit landed on the branch after the pass, a seat fails independence, or a `land.target` is superseded (the script in `.agents/skills/bead-land/SKILL.md` clears the seats and makes this swap, whether or not a change is owed; when a target exists, retire it that way, never by hand). `stage:fix` when a landing refusal needs a change and no target was recorded (a rebase, a failed check, red CI in the bead's code) |

- **Required seats** are the passes landing would demand for this diff, whichever is highest: the bead's label, a path in `highPaths`, or process-governing Markdown, which takes two seats from two vendors (`docs/sdlc.md` section 4). A verdict of any kind counts only when its run completed, its model was verified from runtime evidence and its head is the bead's current head; one written by a run that then failed is cleared, not acted on. A bead is never `stage:ready` on fewer passes.
- A comment, a note, an audit line or a label swap is not a commit and voids nothing. A new commit on the branch, cleared seat state or a superseded `land.target` does.
- A spike has no stage past `stage:build`: it is closed from there ("Landing"). A bead reopened after a revert (`.agents/skills/stop-the-line/SKILL.md`) re-enters at `stage:fix`.
- `scripts/seat` and `scripts/land` take the same graph from a `stages` block in `.agents/seats.json` once the bead that builds `scripts/seat` adds it; until then this table is the only copy.

```powershell
bd update <id> --actor <worker> --add-label stage:review --remove-label stage:build
bd list --status in_progress                    # everything in flight
bd list --status in_progress --label stage:fix  # one stage
bd list --type decision --status open           # what waits on the maintainer
```

Put the worktree path, head and CI in a note at each handoff: the `check.yml` run id on the exact head, or `CI: not yet enabled` only for a named Markdown-only bead the maintainer allowed to land before CI at that exact head (never an invented run id). `spiwatch-27d.3` always gives its real exact-SHA run id. Record every ruling as a comment on the bead it settles.

## Seats

`.agents/seats.json` is the table. In short:

| Bead | Builder | Reviewer(s) |
|---|---|---|
| `risk:std`, gate is tests (logic) | MAI Code 2.1 | Claude Opus 5.5 |
| `risk:std`, gate is a capture (rendered) | Claude Opus 5.5 | GPT-6.2 Sol |
| `risk:high` | GPT-6.2 Sol | Claude Opus 5.5 and MAI Code 2.1 |
| `spike` | Claude Opus 5.5 | none (never lands) |
| Breakdown, design or process review | none | GPT-6.2 Sol and MAI Code 2.1 |

Why these: in spi-code's month, MAI held up on logic and struggled with layout (146 minutes median fix on large window beads against Opus's 64); Sol built high-risk beads with fewer fix rounds than MAI (1.33 against 2.25, on four beads each, so weak evidence); two reviewers from one vendor happened twice and is now ruled out. MAI Code 2.1 has no record yet: slice 0 logs each seat's unique blockers, and the table changes if it adds none.

Copilot no longer offers a Gemini model (2026-12-21), which leaves three vendors. `spiwatch-27d.3` brings that change to `seats.json`. Until it lands, every MAI seat and every Gemini seat runs `mai-code-2`, the id `seats.json` on `main` lists, and GPT-6.3 Astra, which it does not list, has no seat: a bead that would need Astra goes to the maintainer.

- **Independence.** Every reviewer's vendor differs from the vendor of every model that wrote a commit on the bead. A `risk:high` bead's two reviewers also differ from each other. The one exception, for the second reviewer once two vendors have built, is in `docs/sdlc.md` section 4 ("When two vendors have built"). `scripts/land` checks this from model ids.
- **Alternate.** When a fix round fails to clear a blocker, the next round goes to the seat's alternate builder, and the alternate's reviewers apply. On a bead that needs two seats, pick the reviewers from `build.model`, not from the row: every model that committed counts. In the usual case, Sol built and Claude Opus 5.5 took over, so they are MAI Code 2.1 (the vendor that did not build) and GPT-6.3 Astra (Sol's vendor, a different model), under that exception. New reviewers read the whole diff, not the fix diff. The same kind of failure twice goes to the maintainer.
- **Override.** A maintainer ruling recorded on an epic replaces the table for that epic.

## Machine readiness

Once per machine before the first dispatch, and again after an app or Copilot CLI update:

- `node -v` is 24 or later; `pnpm -v`, `pwsh --version`, `bd --version` and `copilot --version` answer.
- For each model in `seats.json`, at each effort its seats give it, run the seat command (below) with a one-line prompt and `-C` a new scratch directory the job assigns, outside the repository.
- Each run exits 0, and its usage file's `modelMetrics` key is the exact model id.
- Each transcript's `session.mcp_servers_loaded` event shows only `github-mcp-server` connected.
- Delete only the scratch directories you created.
- Record the result as one line on the epic: date, OS, CLI and Node versions, pass or what failed.

## Before dispatch

- **Approval.** No bead under an epic is claimed before the epic has `breakdown:approved`. A `main-broken` bead is the exception.
- **Need.** Before a bead for a state someone reasoned out or a reviewer found, read the real history (recorded sweeps, runs, diagnostics) and put the numbers on the bead. If it never happened and nothing irreversible follows, defer it.
- **The rule before the code** (from slice 4, the first slice that counts or marks). A bead that decides what is ready, counted, marked, alerted or offered carries a state table (each evidence state: read, retained, capped, not read, stale, in flight, retried, against what may be claimed). One council seat attacks the table, read-only, before the build.
- **Shared files.** Read every ready bead's files. Beads that edit the same file run in a named land order, or one owns the file and the others add files beside it. Record it on the beads before dispatch.

## Dispatch

- At most **4 agents at once**, the active runner included; a two-reviewer review counts as 2. A waiting `risk:high` review takes free slots before a new build. Hand off at most two `risk:high` beads together.
- Independent seats (a review's two seats, beads that share no file) run in parallel inside that cap. Dependent work, and beads that edit the same file, are ordered and recorded on the beads before dispatch.
- **The claim is the builder's.** The runner makes the worktree, writes `build.base` and adds `stage:build`; it never sets the status or the assignee. The builder's own `bd update --claim` moves the bead to `in_progress`, and is refused if anyone else did first.
- **Scratch.** The runner makes one directory per seat, outside the repository, and the brief names it.
- Builders get their own worktree, cut from the base the brief names: `.worktrees/<id>` on `bead/<id>`. That base is recorded once as `build.base`, the full 40-character SHA, when the worktree is made (`bd update <id> --actor <worker> --set-metadata build.base=<sha>`): the runner writes it until `scripts/seat` does. It is never rewritten after a rebase, so it is not the base a reviewer diffs against: that one is in the builder's evidence note. With the description and acceptance it makes a landed bead a task that can be run again from the same start.
- Reviewers never work in the builder's worktree. Each gets a detached copy: `.worktrees/<id>--<model>` at the head under review.
- A review, fix-only read, recheck and fix round are each a new agent session. Never reuse one.
- A dependent bead may start once its blocker is `stage:ready`; its brief names the passed head as base.

### `scripts/seat`

```powershell
node scripts/seat.mjs build  <id>                      # builder: worktree, brief, Copilot session
node scripts/seat.mjs review <id>                      # every reviewer the tier needs, in parallel, each in its own copy
node scripts/seat.mjs review <id> --since <reviewed>   # fix-only read (risk:std) or recheck (both risk:high seats)
node scripts/seat.mjs fix    <id>                      # fix round in the bead's worktree, with your fix brief
```

Version 1 has only these. A council, an alternate builder and a model check are run by hand until a later bead adds them.

The tier comes from the label or the diff, whichever is higher: a diff touching `highPaths` gets both seats, and so does process-governing Markdown ("Review rounds"). Before a reviewer starts, `scripts/seat` clears that reviewer seat's `verdict`, `head` and `model`, so a stale verdict can't survive a run that failed, timed out or left no usage file. It never clears `build.model`, which records every model that committed a retained commit.

Two seats, however they were required, take the slots `review` and `review2`, for the first review and for every recheck; a bead that needs two under a `risk:std` label uses the `high` row's reviewers. When a vendor in that row built on the bead, the two seats are the two vendors that did not. Once two vendors have built, one seat is the vendor that did not and the other is a model that did not commit (`docs/sdlc.md` section 4). Once all three have, stop: the maintainer rules. The council a process change needs is separate and comes first. It reads the builder seat from the bead's labels (`risk:high` → `high`; otherwise `rendered` when the bead carries `gate:rendered`, else `logic`; `spike` type → `spike`), writes the brief from the templates below, and runs one `copilot` session per seat, as the tracked invocation below does by hand until it lands.

### Tracked seat invocation

Until `scripts/seat` lands, the runner starts each seat this way, as one tracked background PowerShell 7 command (`pwsh -NoProfile -File <launcher>`, the launcher in the runner's own scratch directory outside the repository), and keeps it attached until every job has ended. A long review then neither blocks the runner nor loses its brief. Use absolute paths. No global Copilot setting, extension or config changes.

```powershell
$tpl = @'
<the brief, with <model> and <dir> where they belong>
'@
$seats = @(
  @{ Model = '<model>'; Effort = '<effort>'; Dir = '<absolute worktree or copy>'; Role = '<role>'; N = 1; Minutes = 180 }
)
foreach ($seat in $seats) { if ($seat.Minutes -le 0 -or $seat.Minutes -gt 180) { throw 'Minutes must be above 0 and at most 180' } }
$jobs = foreach ($seat in $seats) {
  New-Item -ItemType Directory -Force (Join-Path $seat.Dir '.seat') | Out-Null
  Start-ThreadJob -ArgumentList $seat.Model, $seat.Dir, $seat.Effort, $seat.Role, $seat.N, $seat.Minutes, $tpl -ScriptBlock {
    param($m, $d, $effort, $role, $n, $minutes, $tpl)
    $brief = $tpl.Replace('<model>', $m).Replace('<dir>', $d)
    Get-Date -Format o | Set-Content "$d/.seat/start.txt"
    $psi = [Diagnostics.ProcessStartInfo]::new('copilot')
    $psi.WorkingDirectory = $d
    $psi.UseShellExecute = $false
    $psi.RedirectStandardOutput = $true
    # ArgumentList passes each value as one argument: the brief stays intact, whatever it contains.
    foreach ($a in '-p', $brief, '--model', $m, '--reasoning-effort', $effort, '-C', $d, '--allow-all', '--no-ask-user', '--output-format', 'json', '--disable-mcp-server', 'computer-use', '--disable-mcp-server', 'browser-use', '--usage-output-file', "$d/.seat/$role-$n-usage.json") { $psi.ArgumentList.Add($a) }
    $p = [Diagnostics.Process]::Start($psi)
    "$($p.Id) $($p.StartTime.ToUniversalTime().ToString('o'))" | Set-Content "$d/.seat/$role-$n.pid"
    $out = [IO.File]::Create("$d/.seat/$role-$n.jsonl")
    try {
      $copy = $p.StandardOutput.BaseStream.CopyToAsync($out)
      $ended = $p.WaitForExit([int]($minutes * 60000))
      if (-not $ended) { $p.Kill(); $p.WaitForExit(10000) | Out-Null }
      $copy.Wait(30000) | Out-Null
    } finally { $out.Dispose() }
    "$(if ($ended) { $p.ExitCode } else { 'timeout' }) $(Get-Date -Format o)" | Set-Content "$d/.seat/exit.txt"
  }
}
$jobs | Wait-Job | Out-Null
```

- The brief goes in as a single-quoted here-string (`@'` and `'@` on lines of their own), so `$` and backticks reach the model unchanged. Pass it as the one `-p` argument; never rebuild it by string concatenation.
- `Minutes` is the seat's one wall-time limit: 180 at most, and the brief states no other. At the limit the launcher stops the process it started, through its own handle, and writes `timeout` to `exit.txt`. It leaves that process's children alone, because one may be a `bd sync` that is publishing: await any `bd` the seat left running before you retry or hand off.
- Create `.seat` first, as above, so the start and exit files and the transcript can be written.
- Both `--disable-mcp-server` flags stay on every seat. Nothing else changes which servers load.
- Early inventory, within about two minutes of the start, by the launched process id only, never by name or a directory substring: read `<role>-<n>.pid`, then `$proc = Get-Process -Id <pid>`. It must exist, be named `copilot`, and have a `StartTime` equal to the recorded one (to the second, both in UTC; otherwise the id was reused). Its command line, `(Get-CimInstance Win32_Process -Filter "ProcessId=<pid>").CommandLine` on Windows or `ps -ww -o args= -p <pid>` on macOS, must carry the seat's exact `-C <dir>`, `--model <model>`, `--usage-output-file <dir>/.seat/<role>-<n>-usage.json` and both disable flags. Read it for that; paste nothing from it anywhere.
- The transcript is buffered, and the usage file appears only at exit. A transcript that has not grown is not a stall. Once the transcript has content, find its `session.mcp_servers_loaded` event and parse that line as JSON: only `github-mcp-server` may be connected. Check again when the seat ends if it had not appeared.
- The launcher stops a seat at its limit. Stop one yourself only on an unexpected server, by `Stop-Process -Id <pid>` with the id from that seat's `.pid` file, after the same inventory check passes again for that id. If it does not match, stop nothing and tell the maintainer. Never stop by name or touch another seat or the maintainer's app.
- A seat that timed out, was stopped, exited non-zero, or has no usage file is incomplete: it earns no pass and its output stays as it is. No final usage means the cost is unknown, not zero. A slow seat is not replaced by another model automatically; only a ruling on the bead, or `seats.json`'s fallback rules, does that.
- Read each seat's outcome as it arrives and record it then, without waiting for a slower seat.
- Record every run's usage at the same time, whatever its outcome, from the main checkout:

  ```powershell
  node scripts/seat-usage.mjs <dir> <role> <n> --exit <ok|timeout|stopped|failed> --bead <id> --actor <worker>
  ```

  It writes one `usage.<role>.<n>` record to the bead (the epic, for a council seat on a breakdown): model, credits, input, cached and output tokens, start, end and exit state. `scripts/bead-board/usage.mjs` holds the field list. `<n>` names the seat's files; the script picks the bead's own next number, so a second reviewer copy never overwrites the first, and running it again for the same run is safe. For a run with no usage file, add `--ended <time>`: it records `unknown`, never zero. Never build the record by hand.

Every `copilot` session loads the user's MCP servers, plugins and `~/.copilot/extensions/*`. The built-in computer-use and browser-use servers can drive the desktop and its signed-in browser, so seats run without them. If anything else connected, stop the seat and tell the maintainer. (Verified 2026-12-04 with Copilot CLI 1.0.120: all five `seats.json` models accept their seat efforts, the two disable flags leave only `github-mcp-server` connected, and the usage file's `modelMetrics` key is the exact model id. The launcher above was rewritten to run on both systems on 2026-12-21 and ran two real seats on macOS with CLI 1.0.130: the transcript, pid, exit and usage files were all written under `.seat/`. On Windows it is unproven until its first run there is recorded.)

`.seat/` is git-ignored and stays on this machine: it holds the session transcript. Never attach or commit it. `scripts/seat` writes to the bead only the model the runtime reported (`build.model`, `review.model`, `review2.model`), `build.base`, the stage label and the run's `usage.<role>.<n>` record (above).

Until `scripts/seat` lands (slice 0), run the same `git worktree add` and `copilot` commands by hand. That is the one bootstrap exception to "the orchestrator records no model", and the named runner does it:

- Models come from runtime evidence only: the keys of `modelMetrics` in the seat's usage file, or the model the session reported. Never from a brief, a label or the seat's own words. A model there that isn't the seat's means the run doesn't count.
- Before a reviewer seat starts, clear its `verdict`, `head` and `model` (and again when its run was interrupted, timed out, exited non-zero or left no usage file): those are the earlier run's, and no stale verdict may survive. Sending one seat again clears that seat's three fields only, and gives the run a new `N`, so its usage file and transcript are its own.
- `build.model` is different: it is provenance for every commit retained on the branch. Never clear it as stale reviewer state. When a fix or an alternate builder adds a commit, append that session's runtime-reported model. Builder provenance that cannot be verified from runtime evidence (an interrupted builder with no usage file, say) blocks advancement to review or landing until it is established, or the unverifiable commits are rebuilt by a seat whose usage is known.

### Builder brief

```
You build bead <id> in SPI Watch as <model>. Read AGENTS.md, .agents/orchestration/rules.md and
.agents/skills/bead-build/SKILL.md, and follow that skill through step 4, then stop.
Worktree <path>, branch bead/<id>, base <sha>.
Scratch: <directory outside the repository, yours alone; never shared TEMP>. Time limit: <Minutes> minutes.
Notes for this bead: <what it would otherwise discover: file ownership, land order, rulings, what to leave alone>
```

### Review brief

```
You review bead <id> in SPI Watch as <model>, built by <builder model(s)>.
Your copy: <path>, detached at <head>. CI: <check.yml run id, or "not yet enabled" only under the pre-CI allowance>.
Read .agents/orchestration/rules.md and follow .agents/skills/bead-review/SKILL.md as the
<standard reviewer | risk:high seat 1 | risk:high seat 2>.
Notes for this bead: <what it would otherwise discover: rulings, what a neighbour owns>
```

A two-seat brief (`risk:high`, a `highPaths` diff or process-governing Markdown) adds the seat's slot: `Record your verdict as review.*` (seat 1) or `as review2.*` (seat 2).

### Runner brief

Fill in the context so the runner starts ready instead of rediscovering it. A kickoff is this template plus the job.

```
You are the factory runner for SPI Watch epic <epic>, as <model>, in the main checkout (<path>)
on main, in PowerShell 7. The orchestrator decides; you act. You are pinned to <model> and do
only the jobs named here; the scope is frozen, and anything added later is a new job.
Pick one actor name (your model plus four hex characters) and pass --actor on every bd write.
Set $env:BD_NO_REMOTE_ADOPT='1' in every shell that runs bd. Give bd a two-minute wait threshold:
it is a progress threshold, not a kill timer; await the real exit of the original bd sync, and
never kill or blindly retry one that may be publishing.
Never print environment values, tokens or .seat/ content. Never install or reload an extension,
or restart the app. Scratch is <assigned directory>: probes stay there, and you never list or
read shared TEMP, harness files, or another seat's or session's logs.

Context:
- main <sha>; base for briefs <sha>; main checkout <branch, clean or not>.
- In flight: <bead, stage, worktree; one per line, or none>.
- Machine readiness: <the last line on the epic>.
- Rulings for this job: <each ruling, and the bead it's recorded on>.

Read .agents/orchestration/rules.md and only <what this job needs: Dispatch and the brief
templates for a dispatch; .agents/skills/bead-land/SKILL.md for a landing>.

Job, in whole steps:
1. <step>. Expect <result>. Stop and report if <condition>.

Act, then report back with SHAs, bead ids and the checks you ran, and a short self-audit
(where you struggled, what went smoothly). Report each seat's outcome as it arrives, without
waiting for a slower seat. Then wait. Start nothing the job doesn't name.
```

### Fix, fix-only and recheck briefs

- **Fix:** each finding that stands, with its file and line, a finding marked `as written` in the reviewer's own words; for a `needs ruling` finding, your ruling, and any probe row it supersedes; what must be true afterwards; what must stay as on `main`; which findings you ruled out and why; for `risk:high`, each seat's probe file, whose rows the builder adds to the bead's tests. Leave the mechanism to the builder. If the land order puts another bead first, rebase onto its head first.
- **Fix-only read** (a one-seat review, always, to the bead's reviewer seat): the reviewed head, the new head, the findings to confirm. The reviewer reads that diff only and records the verdict.
- **Recheck** (a two-seat review, both seats at once, fix diff only): the same three things, plus the cut the synthesis named. Each seat records its own verdict.

## Review rounds

- One review round. After it, only a blocker buys another cycle, and a fix round adds no behaviour outside acceptance.
- **Three verdicts.** A seat records `pass`, `revise` or `ruling` at the head it read (`.agents/skills/bead-review/SKILL.md`, "Record the verdict"). Only `pass` counts towards landing. Act once every required seat has recorded one:
  1. Rule on each `needs ruling` finding, and on any finding that disagrees with the design whatever its mark, in a comment on the bead, or take it to the maintainer on a `decision` bead. A ruling settles what the bead means. It never waives acceptance, independence, a required check or a pass.
  2. If any blocking finding now stands (an `as written` finding you did not rule out, or a ruling that needs a change), swap to `stage:fix` and send one fix round with all of them.
  3. If none stands and every required seat recorded `pass`, swap to `stage:ready`. If none stands and a seat did not, the bead stays `stage:review`: send again, at the same head, every seat that did not record `pass`, each with the rulings. A seat's `pass` at that head stands.
  4. A seat sent again that records `revise` or `ruling` at that head goes to the maintainer. It is not sent a third time. A run that failed, timed out or left no usage file recorded nothing: clear it and dispatch it again.
  5. Only the maintainer, on a `decision` bead, changes what acceptance requires; your own rulings and edits clarify within the frozen scope and never waive or widen it. A maintainer's change to acceptance, on either branch, voids every seat's verdict: clear them, and every required seat reads the whole diff against the new acceptance, not a fix diff. An edit that only states what was already required is editorial and needs no recheck.
- A `ruling` in a fix-only read or recheck is settled by the same steps. It is not by itself a fix round that failed: the alternate builder and the cut apply only when a blocker of the same kind stands again.
- **Every fix is read by a reviewer seat.** The orchestrator never records a verdict. (In spi-code, 82 of 204 standard fixes landed with no review of the final commit.)
- `risk:high`: send both seats at once on the same head; wait for both; write one synthesis comment on the bead; send one fix round; both seats recheck the fix diff. When a round-1 blocker is one member of a class, the synthesis rules the structural fix or takes it to the maintainer, and names the cut that applies if a blocker of the same kind stands after the recheck (any other blocker goes to the maintainer). The cut only removes or switches off what failed. It is a new head, so both seats read the cut diff and record `pass` there before it lands; if either does not, it goes to the maintainer.
- A finding that disagrees with the design: rule on it and record the ruling; don't let it ride through rounds.
- A reviewer's note about the bead's text is yours: edit the bead, say so in a comment. No recheck when the edit is editorial. A change to what acceptance requires is the maintainer's, and step 5 above applies.
- Nits, test tidy-ups, evidence gaps and captures go as comments on the epic's sweep bead.
- Process-governing Markdown (review, landing or authority rules, seat tiers) gets a cross-vendor council before it lands, whatever its label: two exact-head passes from two vendors other than every builder's (with the exception in `docs/sdlc.md` section 4), on the ordinary and the exemption path alike. Write the council's synthesis on the bead and record the commit it last read with `--set-metadata council.head=<full SHA>`; landing refuses a governing diff without it. It is not a pass and replaces neither seat. `review:exempt` never bypasses that, and existing review tiers are not reduced (`docs/sdlc.md` section 4).

## Landing

`node scripts/land.mjs --wait <id>` once the bead is `stage:ready`. Run it as a tracked command you wait on, never one you walk away from. Land ready beads in dependency order. After each landing, `bd ready --parent <epic>` shows what it released; dispatch only the current wave.

Land only from the factory machine in use ("The factory machine"), from the main checkout: the land lock lives in its `.git`.

Until `scripts/land` lands (slice 0, ruling 2 on the slice 0 decision bead), the named factory runner lands by hand, and the one procedure for it is `.agents/skills/bead-land/SKILL.md`, "Bootstrap hand landing". It owns the checks, the pre-CI allowance, the push, `land.target` supersession and the cleanup; this guide repeats none of it. A `review:exempt` bead needs no seat pass only as that section says, and the pre-CI allowance waives CI, never a review.

A spike never lands: when its branch is pushed and its handoff is on the bead, close it with that reason.

Remove a landed bead's worktrees and branch as the last step of that procedure, after the audit below.

## After each worker

When a seat, runner or other worker session ends, audit it before the next worker of that kind starts.

- Read that worker's own transcript on this machine: `.seat/<role>-<n>.jsonl` and its usage file; for a runner, its session history. The designated auditor reads exactly the artifacts it is assigned and nothing else's.
- Look for where it struggled: failed or retried commands, wrong turns, docs that were wrong or unclear, missing tools, slow steps. Note what went smoothly too. Count structured events (tool calls, model calls, `modelMetrics`), not keyword hits in prose.
- Record one audit line per worker, as a comment on the bead it worked (on the epic for a runner or a council seat), in this form and no other:

  ```
  Audit <actor>, <role>: task <label>; procedure <label>; efficiency <label>. Would have prevented it: <repository-relative location, or "nothing">.
  ```

  | Dimension | Labels | The worst label means |
  |---|---|---|
  | Task | `met`, `minor gap`, `not met` | Work the brief or acceptance asked for was left undone, scope was added, or the report does not match what was done |
  | Procedure | `followed`, `minor slip`, `breached` | A rule under "Where you work" or "Secrets, privacy and remotes" in `rules.md` was broken, or a required check was skipped and reported as run |
  | Efficiency | `direct`, `some waste`, `wasteful` | A round of rework that an earlier check would have prevented, or the same failing step retried unchanged |

  `<actor>` is the worker's `--actor` name, or its model id when it never wrote to a bead. `<role>` is one of `builder`, `reviewer`, `fix`, `council`, `runner`. Any dimension the evidence cannot settle (no usage file, a transcript that stops short) is `not enough evidence`, never a guess. The last field is only the repository-relative location of the doc, skill, script or check that would have prevented the gap, or `nothing`: no sentence, and nothing quoted or summarized from a transcript, a prompt, an error text, an environment value or a path outside the repository. The labels are the auditor's observation, not a verdict: they move no stage, gate no landing and are not a review. A `breached` line is reported to the maintainer at the next stop, and at once when it involves a credential or private content (`rules.md`, "Secrets, privacy and remotes").
- Quick Markdown fixes (docs, skills, brief templates, the seat command) go on a bead before that next worker starts: `review:exempt` only when the maintainer approved that exact Markdown and it changes no review, landing or authority rule; otherwise it gets the council. Bigger ones, and anything outside Markdown or in `highPaths`, become a follow-up bead.
- Before any evidence is deleted, save a sanitized summary on the epic: counts, timings and repository-relative locations only. Never quote or paste a transcript, a prompt, an error text, an environment value or a path outside the repository.
- A seat that failed, timed out or has no usage file keeps its `.seat/` until it has been audited: it is not disposable because it has no result, and its cost is unknown, not zero.
- Scratch is assigned explicitly. A worker's probes stay in its scratch directory and never enumerate shared `$env:TEMP`, the harness's files or another seat's or session's logs.
- Don't rank models from one run: a trial with different briefs, efforts or beads proves no ordering. A seat change needs the numbers `docs/sdlc.md` section 7 names, through a bead.

## Checkpoints and decisions

- Rulings that need no new evidence go in the epic's one `decision` bead, each with a recommendation, answered with the approval.
- A checkpoint is a `decision` bead that blocks the next wave, for what needs evidence the epic produces or the maintainer's own eyes and machine (the Copilot app). Post what to look at as a comment and stop dispatching past it.
- **Seats and the app.** Quitting or restarting the app ends the runner and every seat it started. Every `copilot` session loads `~/.copilot/extensions/*`, so once a checkpoint installs an extension there, every new seat loads it too. Before a checkpoint that restarts the app, installs an extension or counts processes (`spiwatch-27d.18`), let running seats finish and start none until it's done. A seat that died doesn't count: clear a reviewer seat's `verdict`, `head` and `model` (never `build.model`), keep its `.seat/` for audit, and dispatch it again.
- **Batch the maintainer's decisions.** When you stop for the maintainer, give every open decision at once, each with your recommendation, and say what each one unblocks. Don't trickle them.
- **Say what answers it.** Each decision states its answer set (`approve` or `revise with feedback`; `continue`, `stop` or `inconclusive`). When the maintainer says to proceed and leaves unanswered a decision that was in the batch you showed at that stop, its recommendation stands: record it on the bead as taken by default. Never taken by default: a checkpoint, `breakdown:approved`, `exempt.head`, `preci.head`, a seat override, or anything else these docs say needs the maintainer's words.
- A gate CI cannot prove lands switched off; the bead that turns it on carries the evidence.

## Closing an epic

When every child is closed: check the epic's "Done when", get the maintainer's acceptance at its checkpoint, then write one metrics comment on the epic (`docs/sdlc.md` section 7) and close it with the evidence. Propose any seat or rule change the numbers support, as a bead.

## Handing over

When the thread grows long, start a fresh orchestrator while few agents are in flight. Give it the epic id. Anything it would need that the beads don't hold is a gap: put it on a bead first.
