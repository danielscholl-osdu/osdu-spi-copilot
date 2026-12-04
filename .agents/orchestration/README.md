# Orchestrating SPI Watch

One orchestrator breaks down epics, dispatches builders and reviewers, rules on disputes and lands. It writes no product code and records no verdict or model. `docs/sdlc.md` has the flow; `rules.md` beside this file has what every agent follows; `.agents/seats.json` has who builds and who reviews.

## Who orchestrates

Either harness works, because everything goes through the beads and through scripts:

| Harness | Model | Dispatches with |
|---|---|---|
| Claude Code (or T3 Code) | Claude Opus 5.5 | `scripts/seat`, run as a tracked background command you wait on |
| GitHub Copilot app | Copilot Fusion, or a pinned model | A factory runner session (below) |

Fusion is fine here because the orchestrator records no verdict and no model: every verdict comes from a pinned seat, written by that seat. Builders and reviewers start only through `scripts/seat` (before it lands, the same `copilot` command by hand), so the model on the bead is the model the runtime reported, not the one a brief asked for.

In the Copilot app the orchestrator is a Project, which may only read the repository folder. It decides; a factory runner acts. The runner is an ordinary coding session started in the main checkout on `main`. It runs the `bd` writes, `git worktree` commands, seat commands and landings the orchestrator asks for, and reports back. Give it whole steps (dispatch this bead, land that one), not single commands. Start a fresh runner per epic, with the runner brief (below). The runner follows `rules.md` and records no verdict or model beyond the bootstrap exception (below).

## State lives on the beads

A fresh orchestrator recovers everything from `bd`. Keep no private log.

- `bd sync` before you read what's in flight, and after each handoff's writes (one sync per handoff, not per write).
- Every bead in flight has exactly one stage label, swapped in one write when you act:

| Label | Means | Set when |
|---|---|---|
| `stage:build` | A builder has it, or reported and no reviewer is on it yet | You dispatch the builder |
| `stage:review` | A review, fix-only read or recheck is running | You dispatch it |
| `stage:fix` | Something must change before a pass | A verdict with blockers arrives, or you rule on a builder's conflict |
| `stage:ready` | Passed, waiting to land | The pass is recorded |

```bash
bd update <id> --add-label stage:review --remove-label stage:build
bd list --status in_progress                    # everything in flight
bd list --status in_progress --label stage:fix  # one stage
bd list --type decision --status open           # what waits on the maintainer
```

Put the worktree path, head and CI run id in a note at each handoff. Record every ruling as a comment on the bead it settles.

## Seats

`.agents/seats.json` is the table. In short:

| Bead | Builder | Reviewer(s) |
|---|---|---|
| `risk:std`, gate is tests (logic) | MAI Code 2 | Claude Opus 5.5 |
| `risk:std`, gate is a capture (rendered) | Claude Opus 5.5 | GPT-6.2 Sol |
| `risk:high` | GPT-6.2 Sol | Claude Opus 5.5 and Gemini 4 Neon (MAI Code 2 if Neon is unavailable) |
| `spike` | Claude Opus 5.5 | none (never lands) |
| Breakdown, design or process review | none | GPT-6.2 Sol and Gemini 4 Neon |

Why these: in spi-code's month, MAI held up on logic and struggled with layout (146 minutes median fix on large window beads against Opus's 64); Sol built high-risk beads with fewer fix rounds than MAI (1.33 against 2.25, on four beads each, so weak evidence); two reviewers from one vendor happened twice and is now ruled out. Gemini 4 Neon has no review record there: slice 0 logs each seat's unique blockers, and the table changes if Neon adds none.

- **Independence.** Every reviewer's vendor differs from the vendor of every model that wrote a commit on the bead. A `risk:high` bead's two reviewers also differ from each other. `scripts/land` checks this from model ids.
- **Alternate.** When a fix round fails to clear a blocker, the next round goes to the seat's alternate builder, and the alternate's reviewers apply. The same kind of failure twice goes to the maintainer.
- **Override.** A maintainer ruling recorded on an epic replaces the table for that epic.

## Machine readiness

Once per machine before the first dispatch, and again after an app or Copilot CLI update:

- `node -v` is 24 or later; `pnpm -v`, `bd --version` and `copilot --version` answer.
- For each model in `seats.json`, at each effort its seats give it, run the seat command (below) with a one-line prompt and `-C` a new directory under `$env:TEMP`, outside the repository.
- Each run exits 0, and its usage file's `modelMetrics` key is the exact model id.
- Each transcript's `session.mcp_servers_loaded` event shows only `github-mcp-server` connected.
- Delete the temp directories.
- Record the result as one line on the epic: date, CLI and Node versions, pass or what failed.

## Before dispatch

- **Approval.** No bead under an epic is claimed before the epic has `breakdown:approved`. A `main-broken` bead is the exception.
- **Need.** Before a bead for a state someone reasoned out or a reviewer found, read the real history (recorded sweeps, runs, diagnostics) and put the numbers on the bead. If it never happened and nothing irreversible follows, defer it.
- **The rule before the code** (from slice 4, the first slice that counts or marks). A bead that decides what is ready, counted, marked, alerted or offered carries a state table (each evidence state: read, retained, capped, not read, stale, in flight, retried, against what may be claimed). One council seat attacks the table, read-only, before the build.
- **Shared files.** Read every ready bead's files. Beads that edit the same file run in a named land order, or one owns the file and the others add files beside it. Record it on the beads before dispatch.

## Dispatch

- At most **4 agents at once**; a two-reviewer review counts as 2. A waiting `risk:high` review takes free slots before a new build. Hand off at most two `risk:high` beads together.
- Builders get their own worktree, cut from the base the brief names: `.worktrees/<id>` on `bead/<id>`.
- Reviewers never work in the builder's worktree. Each gets a detached copy: `.worktrees/<id>--<model>` at the head under review.
- A review, fix-only read, recheck and fix round are each a new agent session. Never reuse one.
- A dependent bead may start once its blocker is `stage:ready`; its brief names the passed head as base.

### `scripts/seat`

```bash
scripts/seat build  <id>                      # builder: worktree, brief, Copilot session
scripts/seat review <id>                      # every reviewer the tier needs, in parallel, each in its own copy
scripts/seat review <id> --since <reviewed>   # fix-only read (risk:std) or recheck (both risk:high seats)
scripts/seat fix    <id>                      # fix round in the bead's worktree, with your fix brief
```

Version 1 has only these. A council, an alternate builder and a model check are run by hand until a later bead adds them.

The tier comes from the label or the diff, whichever is higher: a diff touching `highPaths` gets both seats. Before a reviewer starts, `scripts/seat` clears that seat's `verdict`, `head` and `model`, so a stale pass can't survive a failed run.

It reads the seat from the bead's labels (`risk:high` → `high`; otherwise `rendered` when the bead carries `gate:rendered`, else `logic`; `spike` type → `spike`), writes the brief from the templates below, and runs, per seat (by hand in PowerShell 7 until it lands):

```powershell
New-Item -ItemType Directory -Force <dir>\.seat | Out-Null
copilot -p $brief --model <model> --reasoning-effort <effort> -C <dir> `
  --allow-all --no-ask-user --output-format json `
  --disable-mcp-server computer-use --disable-mcp-server browser-use `
  --usage-output-file <dir>\.seat\<role>-<n>-usage.json > <dir>\.seat\<role>-<n>.jsonl
```

`$brief` holds the brief, set from a single-quoted here-string (`@'` and `'@` on lines of their own), so `$` and backticks in it reach the model unchanged.

Every `copilot` session loads the user's MCP servers, plugins and `~/.copilot/extensions/*`. The built-in computer-use and browser-use servers can drive this desktop and its signed-in browser, so seats run without them. After a seat starts, its transcript's `session.mcp_servers_loaded` event shows only `github-mcp-server` connected. If anything else connected, stop the seat and tell the maintainer. (Verified 2026-12-04 with Copilot CLI 1.0.120: all five `seats.json` models accept their seat efforts, the two disable flags leave only `github-mcp-server` connected, and the usage file's `modelMetrics` key is the exact model id.)

`.seat/` is git-ignored and stays on this machine: it holds the session transcript. Never attach or commit it. `scripts/seat` writes to the bead only the model the runtime reported (`build.model`, `review.model`, `review2.model`), the stage label and a usage summary (credits, tokens, duration).

Until `scripts/seat` lands (slice 0), run the same `git worktree add` and `copilot` commands by hand. That is the one bootstrap exception to "the orchestrator records no model": clear the seat's fields before it starts, then copy each model from the session's usage file (the keys of `modelMetrics`), never from the brief. A model there that isn't the seat's means the run doesn't count.

### Builder brief

```
You build bead <id> in SPI Watch as <model>. Read AGENTS.md, .agents/orchestration/rules.md and
.agents/skills/bead-build/SKILL.md, and follow that skill through step 4, then stop.
Worktree <path>, branch bead/<id>, base <sha>.
Notes for this bead: <what it would otherwise discover: file ownership, land order, rulings, what to leave alone>
```

### Review brief

```
You review bead <id> in SPI Watch as <model>, built by <builder model(s)>.
Your copy: <path>, detached at <head>. CI run <run id>.
Read .agents/orchestration/rules.md and follow .agents/skills/bead-review/SKILL.md as the
<standard reviewer | risk:high seat 1 | risk:high seat 2>.
Notes for this bead: <what it would otherwise discover: rulings, what a neighbour owns>
```

A `risk:high` brief adds the seat's slot: `Record your verdict as review.*` (seat 1) or `as review2.*` (seat 2).

### Runner brief

Fill in the context so the runner starts ready instead of rediscovering it. A kickoff is this template plus the job.

```
You are the factory runner for SPI Watch epic <epic>, as <model>, in the main checkout (<path>)
on main, in PowerShell 7. The orchestrator decides; you act.
Pick one actor name (your model plus four hex characters) and pass --actor on every bd write.
Set $env:BD_NO_REMOTE_ADOPT='1' in every shell that runs bd; give bd a two-minute timeout.
Never print environment values, tokens or .seat/ content. Never install or reload an extension,
or restart the app.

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
(where you struggled, what went smoothly). Then wait. Start nothing the job doesn't name.
```

### Fix, fix-only and recheck briefs

- **Fix:** each finding that stands, with its file and line; what must be true afterwards; what must stay as on `main`; which findings you ruled out and why; for `risk:high`, each seat's probe file, whose rows the builder adds to the bead's tests. Leave the mechanism to the builder. If the land order puts another bead first, rebase onto its head first.
- **Fix-only read** (`risk:std`, always, to the bead's reviewer seat): the reviewed head, the new head, the findings to confirm. The reviewer reads that diff only and records the verdict.
- **Recheck** (`risk:high`, both seats at once, fix diff only): the same three things, plus the cut the synthesis named. Each seat records its own verdict.

## Review rounds

- One review round. After it, only a blocker buys another cycle, and a fix round adds no behaviour outside acceptance.
- **Every fix is read by a reviewer seat.** The orchestrator never records a verdict. (In spi-code, 82 of 204 standard fixes landed with no review of the final commit.)
- `risk:high`: send both seats at once on the same head; wait for both; write one synthesis comment on the bead; send one fix round; both seats recheck the fix diff. When a round-1 blocker is one member of a class, the synthesis rules the structural fix or takes it to the maintainer, and names the cut that lands with no further round if the recheck fails.
- A finding that disagrees with the design: rule on it and record the ruling; don't let it ride through rounds.
- A reviewer's note about the bead's text is yours: edit the bead, say so in a comment. No recheck.
- Nits, test tidy-ups, evidence gaps and captures go as comments on the epic's sweep bead.

## Landing

`scripts/land --wait <id>` once the bead is `stage:ready`. Run it as a tracked command you wait on, never one you walk away from. Land ready beads in dependency order. After each landing, `bd ready --parent <epic>` shows what it released; dispatch only the current wave.

Land only from this Windows machine, from the main checkout: the land lock lives in its `.git`.

Until `scripts/land` lands (slice 0, ruling 2 on the slice 0 decision bead), the orchestrator lands by hand; in the Copilot app, its runner does. Do `bead-land` steps 3 to 6 yourself, in order, and write on the bead which checks you ran. Push with `git push origin <sha>:main`, a fast-forward, never forced, then run `git merge --ff-only origin/main` in the main checkout. Until `spiwatch-27d.3` adds `scripts/check` and CI, neither runs: write "no scripts/check yet, no CI yet" on the bead. A `review:exempt` bead (Markdown only, nothing in `highPaths`) needs no seat pass.

A spike never lands: when its branch is pushed and its handoff is on the bead, close it with that reason.

Remove a landed bead's worktrees and branch after `git status --ignored` shows nothing but rebuildable output (`node_modules/`, `dist/`, `.seat/` once its usage summary is on the bead).

## After each worker

When a seat, runner or other worker session ends, audit it before the next worker of that kind starts.

- Read its transcript on this machine: `.seat/<role>-<n>.jsonl` and its usage file; for a runner, its session history.
- Look for where it struggled: failed or retried commands, wrong turns, docs that were wrong or unclear, missing tools, slow steps. Note what went smoothly too.
- Quick Markdown fixes (docs, skills, brief templates, the seat command) go on a `review:exempt` bead before that next worker starts. Bigger ones, and anything outside Markdown or in `highPaths`, become a follow-up bead.
- Record a few summary lines on the epic. Never quote a transcript; summarize.

## Checkpoints and decisions

- Rulings that need no new evidence go in the epic's one `decision` bead, each with a recommendation, answered with the approval.
- A checkpoint is a `decision` bead that blocks the next wave, for what needs evidence the epic produces or the maintainer's own eyes and machine (the Copilot app). Post what to look at as a comment and stop dispatching past it.
- **Seats and the app.** Quitting or restarting the app ends the runner and every seat it started. Every `copilot` session loads `~/.copilot/extensions/*`, so once a checkpoint installs an extension there, every new seat loads it too. Before a checkpoint that restarts the app, installs an extension or counts processes (`spiwatch-27d.18`), let running seats finish and start none until it's done. A seat that died doesn't count: clear its fields and dispatch it again.
- **Batch the maintainer's decisions.** When you stop for the maintainer, give every open decision at once, each with your recommendation, and say what each one unblocks. Don't trickle them.
- A gate CI cannot prove lands switched off; the bead that turns it on carries the evidence.

## Closing an epic

When every child is closed: check the epic's "Done when", get the maintainer's acceptance at its checkpoint, then write one metrics comment on the epic (`docs/sdlc.md` section 7) and close it with the evidence. Propose any seat or rule change the numbers support, as a bead.

## Handing over

When the thread grows long, start a fresh orchestrator while few agents are in flight. Give it the epic id. Anything it would need that the beads don't hold is a gap: put it on a bead first.
