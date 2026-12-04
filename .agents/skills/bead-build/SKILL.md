---
name: bead-build
description: Build one SPI Watch bead from claim to a pushed branch with evidence, ready for review. Use when given a bead id to implement, when asked to "work", "build" or "take" a bead, or when dispatched as a builder seat.
---

# Build a bead

One bead, one worktree, one branch. You build it, a reviewer from another vendor checks it, and `scripts/land` puts it on `main`. Read `AGENTS.md` and `.agents/orchestration/rules.md` first.

## 1. Claim

Stop before claiming if:

- the bead's epic (`bd show <id>` names the parent) lacks `breakdown:approved`. A `main-broken` bead is the exception;
- a `main-broken` bead is open and this isn't it;
- your model is not the builder the orchestrator's brief names. Run on the pinned model you were given, never `auto`.

Pick a worker name once (your model plus four hex characters, `sol-7f3a`) and pass it as `--actor` on every `bd` write. A repeat claim by the same actor succeeds, so never share a name.

```bash
bd sync
bd show <id>
bd update <id> --claim --actor <worker>
bd sync
```

Stop if the claim fails. Don't write `build.model`: `scripts/seat` records the model the runtime reported, and appends a second model when an alternate commits in a fix round. `scripts/land` derives every vendor from `.agents/seats.json`.

## 2. Worktree

`scripts/seat` or the orchestrator usually made it already. If not, from the main checkout:

```bash
git worktree add .worktrees/<id> -b bead/<id> <base the brief names, else main>
```

In the worktree:

```bash
git status -sb                 # clean, on bead/<id>
git log --oneline <base>..HEAD # nothing yet, unless this is a fix round
git config core.autocrlf false
pnpm install --frozen-lockfile
pnpm build
```

Never edit files in the main checkout.

## 3. Build

- Read the acceptance against the architecture or plan section it names before you write code. If they disagree, or a line reads two ways, stop and ask the orchestrator. A ruling now costs minutes; the same question in review costs a round.
- Do what acceptance asks and nothing more. Something else you notice: `bd create "<title>" -t task --parent <epic> --deps discovered-from:<id> --actor <worker>`.
- About 800 changed product lines is the cap; tests, fixtures and smoke don't count.
- Write the test acceptance names first when you can. "What to test" in `rules.md` says which lines get a test and which a capture proves.
- Copying from spi-code: keep its header, add the line to `docs/provenance.md` (source path, commit). Copy, never import or reference a path outside this repository.
- What a later builder couldn't get from code and tests goes in `docs/notes/<area>.md`, a line or two.
- A `spike` bead's only output is an answer. Push its branch, write its findings on the bead (no raw output, no conversation text), and stop. It never lands.
- Commit with a conventional subject and the trailer:

  ```bash
  git commit -m "<type>(<scope>): <what>" --trailer "Bead: <id>"
  ```

- For long work, keep the claim alive: `bd heartbeat <id> --actor <worker>`.

## 4. Check, push and write evidence

```powershell
git fetch origin && git rebase <base>   # origin/main, or the base your brief names
scripts/check --quick                   # ten-minute timeout
git log origin/main..HEAD -i --grep=co-authored-by --grep="generated with" --format=%h   # prints nothing
git push origin bead/<id>
```

Until `spiwatch-27d.3` adds `scripts/check` and CI, skip `--quick` and say so in the evidence note.

Don't hand off while `--quick` fails. Don't run the full `scripts/check`; CI runs it on your push (`gh run list --branch bead/<id> --limit 1` gives the run id). Don't wait for CI unless the bead touches the renderer or canvas: then wait for the run, because the reviewer judges its captures.

Write the evidence a reviewer will check:

```bash
bd note <id> --actor <worker> "Built <sha> on <base sha>. CI run <run id>.
1. <acceptance line>: <test file:line, result>; for stores, state machines, parsing and gates: fails when <the break you made>.
2. ...
Not proven: <what no test shows, and why>."
```

- **Break and restore** only for stores, state machines, parsing and gates: break the guarded code, run that test, see it fail, restore (`git checkout -- <file>`). When the test runs against a built package, rebuild after breaking and after restoring.
- **The case the code cannot prove** (an order, a read, a membership it cannot know) must report the quieter state, and a test shows it.
- **`risk:high`:** a fixture in a runtime's shape (SDK events, `gh` JSON, host RPC) comes from a recorded capture, redacted, not one written by hand. Every error path crosses the same boundary as the success path.
- **Looks and copy:** "reviewer's: <capture name in the CI run, and the design section>". No test.
- **A line only a command shows:** the command and its output, with nothing private in it.

## 5. Hand off

`bd sync`. Reply to the orchestrator with the worktree path, branch, head, CI run id and the evidence note, and keep the claim. Stop. The orchestrator sends the reviewer.

## Fix rounds

A fix round is a new session in the bead's existing worktree, under your own `--actor`. The claim stays with the bead.

- Change only what the findings name; add no behaviour outside acceptance.
- Add a line per finding to the evidence note: the test and result (break and restore only for stores, state machines, parsing and gates).
- `risk:high`: the brief names each seat's probe file. Add every row to the bead's tests; push only when all pass. If a ruling makes a row fail, stop and say so.
- `scripts/check --quick`, push, hand off as in step 5. A reviewer seat reads every fix; you never record a pass.

If you stop early, leave `bd note <id> "<where you got to>"` and keep the claim.
