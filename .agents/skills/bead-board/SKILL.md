---
name: bead-board
description: Show the maintainer the bead board, a read-only page of what is done, what is moving, what waits on them and what is stuck. Use when the maintainer asks for the board, for what landed or is in flight, or for what is waiting on them.
---

# Bead board

`scripts/bead-board.mjs` reads the bead tracker, works out every signal once, and writes one self-contained HTML page to the per-user cache, outside every git work tree. Then it launches the default browser on it. The page is for the maintainer's eyes. It is advisory: nothing reads it, and it is never a dispatch, review or landing gate.

## Run it

From the main checkout (the first entry of `git worktree list`), not from a bead worktree:

```powershell
$env:BD_NO_REMOTE_ADOPT = '1'
node scripts\bead-board.mjs
if ($LASTEXITCODE -ne 0) { throw 'bead-board refused or failed' }
```

Stdout is the path of the page and nothing else. Report that path to the maintainer and stop. Add `--no-open` only if the maintainer asks for the path without a browser.

The tool refuses to read the tracker anywhere but the top level of the main checkout, so in a bead worktree it exits 2. Report the refusal as it is; don't work around it.

`bd sync` is the factory's normal refresh and not this skill's job. The board reads the local copy as it is. The page says when it read it, and that acting on anything in it needs a `bd sync` first.

## Privacy

The tracker is private and this repository is public (`AGENTS.md`, rule 6). The board is the one exception: it may write bead content into its own page and baseline files under the per-user cache. Those files, and anything copied from them, go nowhere else.

- Run the command and report the path. Never read, open, preview, screenshot, quote or copy the live page or its baseline, and never load it in an agent's browser or preview.
- Never put anything from them in a commit, push, bead, brief, handoff, review, upload or attachment.
- If the maintainer wants something on the page acted on, take the bead id from them and read that bead with `bd show`, as you would anyway.

## Fixtures

Tests and captures of the board use synthetic trackers only, through `--input`. The tool accepts only a file under `scripts/fixtures/bead-board/` whose JSON has `"synthetic": true`, and it writes that render to a separate `fixture/` directory. It never mixes it with the live page.

```powershell
node scripts\bead-board.mjs --input scripts\fixtures\bead-board\small.json --no-open
node --test scripts\bead-board.test.mjs
```
