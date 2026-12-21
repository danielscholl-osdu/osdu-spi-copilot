---
name: bead-build
description: Build one SPI Watch bead from claim to a pushed branch with evidence, ready for review. Use when given a bead id to implement, when asked to "work", "build" or "take" a bead, or when dispatched as a builder seat.
---

# Build a bead

One bead, one worktree, one branch. You build it, a reviewer from another vendor checks it, and `scripts/land` puts it on `main`. Read `AGENTS.md` and `.agents/orchestration/rules.md` first.

## 1. Claim

Stop before claiming if:

- the bead's epic (`bd show <id>` names the parent) lacks `breakdown:approved`. A `main-broken` bead is the exception;
- a `main-broken` bead is in any non-closed status (open, in_progress, blocked or deferred) and this isn't it (`bead-land`, "Bootstrap hand landing", has the JSON query that checks every one);
- your model is not the builder the orchestrator's brief names. Run on the pinned model you were given, never `auto`.

Pick a worker name once (your model plus four hex characters, `sol-7f3a`) and pass it as `--actor` on every `bd` write. A repeat claim by the same actor succeeds, so never share a name.

```powershell
$env:BD_NO_REMOTE_ADOPT = '1'
bd sync
bd show <id>
bd update <id> --claim --actor <worker>
bd sync
```

The claim is yours to make: the runner leaves the bead unclaimed. Stop if the claim fails. Don't write `build.base`: the runner or `scripts/seat` records the full SHA your worktree was cut from when it makes the worktree, and nobody rewrites it after a rebase. Don't write `build.model`: the runner or `scripts/seat` records the model the runtime reported (the usage file's `modelMetrics` keys), never one inferred from a brief, and appends a second model when an alternate commits in a fix round. It is provenance for every commit kept on the branch: nobody clears it as stale reviewer state, and a builder session whose model cannot be verified from runtime evidence blocks advancement to review. `scripts/land` derives every vendor from `.agents/seats.json`.

## 2. Worktree

`scripts/seat` or the orchestrator usually made it already, and recorded `build.base`. If not, resolve the base to a full SHA once (`git rev-parse <base>`), cut the worktree from that SHA, and give the orchestrator the same SHA in your handoff, so `build.base` is recorded before a reviewer is sent. From the main checkout:

```powershell
git worktree add --no-track -b bead/<id> .worktrees/<id> <base the brief names, else main>
```

`--no-track` keeps the branch from tracking `main`, so a bare `git push` can never aim at it.

In the worktree:

```powershell
git status -sb                  # clean, on bead/<id>
git log --oneline <base>..HEAD  # nothing yet, unless this is a fix round
git config core.autocrlf false
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
```

Until `spiwatch-27d.3` there is no package manifest. Markdown-only bootstrap work skips `pnpm install` and `pnpm build` (`rules.md`, "Checks and load") and says so in its evidence.

Never edit files in the main checkout.

## 3. Build

- Read the acceptance against the architecture or plan section it names before you write code. If they disagree, or a line reads two ways, stop and ask the orchestrator. A ruling now costs minutes; the same question in review costs a round.
- Do what acceptance asks and nothing more. Something else you notice: `bd create "<title>" -t task --parent <epic> --deps discovered-from:<id> --actor <worker>`.
- About 800 changed product lines is the cap; tests, fixtures and smoke don't count.
- Write the test acceptance names first when you can. "What to test" in `rules.md` says which lines get a test and which a capture proves.
- Before step 4, go over every test and table row you added: what change to the code would make it fail, and does a case you are keeping already catch that? Delete a test no code change would fail, and one whose failure a kept case already catches unless acceptance names it. Delete with it any seam added only to hold it.
- Copying from spi-code: keep its header, add the line to `docs/provenance.md` (source path, commit). Copy, never import or reference a path outside this repository.
- What a later builder couldn't get from code and tests goes in `docs/notes/<area>.md`, a line or two.
- A `spike` bead's only output is an answer. Push its branch, write its findings on the bead (no raw output, no conversation text), and stop. It never lands.
- Commit with a conventional subject and the trailer:

  ```powershell
  git commit -m "<type>(<scope>): <what>" --trailer "Bead: <id>"
  ```

- For long work, keep the claim alive: `bd heartbeat <id> --actor <worker>`.

## 4. Check, push and write evidence

Run this as one script (`pwsh -NoProfile -File <scratch>/push-<id>.ps1`, or one `& { ... }` block), never as separate pasted lines: a failed line must stop everything after it, above all the push.

```powershell
$ErrorActionPreference = 'Stop'
function Run {
  $rest = @($args | Select-Object -Skip 1)
  $out = & $args[0] @rest
  if ($LASTEXITCODE -ne 0) { throw "$($args -join ' ') failed (exit $LASTEXITCODE)" }
  $out
}
$id = '<id>'
$base = 'origin/main'                                  # rebase base: or the dependent head your brief names
Run git fetch origin
Run git rebase $base
Run node scripts/check.mjs --quick                     # ten-minute timeout; spiwatch-27d.3 runs its own candidate's copy; only a bead with the pre-CI allowance omits this line
$head = Run git rev-parse HEAD
# Everything not yet on main is unpublished, a dependent base's commits included: scan from fetched origin/main.
$hits = Run git log "origin/main..$head" -i --grep='co-authored-by' --grep='generated with' --format=%h
if ($hits) { throw "attribution match in $hits" }
Run git push origin "${head}:refs/heads/bead/$id"
```

The scan covers every commit the push makes public that `main` does not have, from fetched `origin/main` to the pinned head, even when the rebase base is a dependent head: the rebase base and the unpublished range are different things. It fails closed on a `git` failure and on any match. If the rebase stops on a conflict, resolve it or `git rebase --abort`, and run the script again from the top.

Until `spiwatch-27d.3` adds `scripts/check` and CI, only a named Markdown-only bead with the maintainer's pre-CI allowance for its exact head (`.agents/skills/bead-land/SKILL.md`, "CI, the pre-CI allowance and review exemption"), and the non-landing spike, omit the check line, review their own candidate by hand for private content and attribution, and say so in the evidence: `CI: not yet enabled`. The allowance is not review exemption and waives no review. `spiwatch-27d.3` itself never takes it: its candidate supplies `.github/workflows/check.yml` and `scripts/check.mjs`, runs its own privacy and static checks before any branch push, and hands off the run id of the green `check.yml` push run on its exact SHA.

Don't hand off while `--quick` fails. Don't run the full `scripts/check`; CI runs it on your push. Once CI exists, find your run with `gh run list --branch bead/<id> --limit 1`; before then there is no run and none is invented. Don't wait for CI unless the bead touches the renderer or canvas: then wait for the run, because the reviewer judges its captures.

Write the evidence a reviewer will check. Put it in a single-quoted here-string and pass that as the one argument, so `$`, backticks and quotes in it survive:

```powershell
$note = @'
Built <sha> on <base sha: the base you last rebased onto, not build.base>. CI: <check.yml run id, or "not yet enabled" only under the pre-CI allowance>.
1. <acceptance line>: <test file:line, result>; for stores, state machines, parsing and gates: fails when <the break you made>.
2. ...
Not proven: <what no test shows, and why>.
'@
bd note <id> --actor <worker> $note
```

- **Break and restore** only for stores, state machines, parsing and gates: break the guarded code, run that test, see it fail, restore (`git checkout -- <file>`). When the test runs against a built package, rebuild after breaking and after restoring.
- **The case the code cannot prove** (an order, a read, a membership it cannot know) must report the quieter state, and a test shows it.
- **`risk:high`:** a fixture in a runtime's shape (SDK events, `gh` JSON, host RPC) comes from a recorded capture, redacted, not one written by hand. Every error path crosses the same boundary as the success path.
- **Looks and copy:** "reviewer's: <capture name in the CI run, and the design section>". No test.
- **A line only a command shows:** the command and its output, with nothing private in it.

## 5. Hand off

`bd sync`. Reply to the orchestrator with the worktree path, branch, head, CI (the `check.yml` run id, or `CI: not yet enabled` only under the pre-CI allowance) and the evidence note, and keep the claim. Stop. The orchestrator sends the reviewer.

## Fix rounds

A fix round is a new session in the bead's existing worktree, under your own `--actor`. The claim stays with the bead.

- Change only what the findings name; add no behaviour outside acceptance.
- Add a line per finding to the evidence note: the test and result (break and restore only for stores, state machines, parsing and gates).
- `risk:high`: the brief names each seat's probe file. Add every row the brief does not mark superseded by a ruling to the bead's tests; push only when all pass. If a ruling makes a row fail, stop and say so.
- Check, push and hand off as in steps 4 and 5. A reviewer seat reads every fix; you never record a pass. Never clear or rewrite `build.model`; the runner appends the model of the session that committed the fix.

If you stop early, leave `bd note <id> "<where you got to>"` and keep the claim.
