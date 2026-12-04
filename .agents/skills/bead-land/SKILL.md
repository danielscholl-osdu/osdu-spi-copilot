---
name: bead-land
description: Land a reviewed SPI Watch bead on main with scripts/land. Use when a bead is stage:ready with a recorded review pass, or when asked to land, merge or ship a bead.
---

# Land a bead

`scripts/land` is the only way onto `main`. Never commit, merge or push to `main` by hand; the exceptions are the base commit in the slice 0 rulings and, until `scripts/land` exists, the orchestrator's hand landing below.

```bash
bd sync
scripts/land --wait <id>     # tracked command, 30-minute timeout; stay with it
bd sync
```

Land from the Windows machine only, from the main checkout (`node scripts/land.mjs`), so the copy on `main` runs: the lock and the `main-broken` check read this machine's state.

It:

1. refuses if a `main-broken` bead is open, unless this bead is its fix;
2. takes the land lock (`.git/spiwatch-land.lock`, holding its process id; `--wait` queues instead of refusing; a lock whose process is gone is taken over);
3. fetches, rebases the bead in its own worktree (`.worktrees/<id>`), runs `scripts/check --static` (lint, typecheck, headers, source scans);
4. checks the review against `.agents/seats.json` read from `origin/main`: every vendor derived from model ids, never from text on the bead; `review.model` (and, for `risk:high` or a diff touching `highPaths`, `review2.model`) from a vendor other than every model in `build.model`, the two seats different from each other; each seat's own `verdict=pass` at its `head`; no model in `never`, no `unknown`, and `build.model` not empty; the head before the rebase equal to every seat's `head`, **and** either the rebase changed nothing or no file the bead touches changed on `main` since its base; `review:exempt` only with a Markdown-only diff outside `highPaths`;
5. waits for CI green on the exact commit: reuses the branch run when the rebase changed nothing, otherwise pushes `land/<id>--<short sha>` and waits, rerunning failed jobs once;
6. checks again for `main-broken`, records `land.target`, fast-forwards `main`, pushes, sets `land.sha`, deletes its `land/` branches, closes the bead "Landed <sha>". A rerun after a crash finds `origin/main` at `land.target` and only finishes the bead;
7. removes `.worktrees/<id>` and its reviewer copies once `git status --ignored` shows only rebuildable output, and deletes `bead/<id>`.

Until `scripts/land` exists, the orchestrator does steps 3 to 6 by hand and writes on the bead which checks it ran.

## When it refuses

| Message | Do |
|---|---|
| main is broken | Wait, or help fix it (`stop-the-line`) |
| land lock held | Another landing runs. Use `--wait`. A lock whose process is gone is taken over automatically |
| does not rebase cleanly | Rebase in the worktree and resolve. A resolution is new work: back to the reviewer seat |
| differs from the reviewed head | Something was written after the pass. The message names the diff; back to the reviewer seat |
| review independence | A reviewer shares a vendor with a builder, the two seats share one, a model is unknown or `auto`, or the diff touches `highPaths` with one seat. Get a review from a seat that qualifies |
| `scripts/check --static` failed | Fix it in the worktree; back to the reviewer seat |
| CI failed twice | Read the failed job (`gh run view <run id> --log-failed`). Your bead's code: fix, back to the reviewer. A test your bead doesn't touch: file a bug with the run id, then land again |
| CI did not finish | Run it again; it picks up the same run |
| uncommitted changes | Commit or discard. Never land a dirty tree |
| moved while checks ran | Something committed during the checks. Make sure the work is finished, run it again |
| the push failed | The commit is on local `main`; the bead stays open. Fix the remote, rerun `scripts/land <id>`. Don't push by hand |

After landing, `bd ready --parent <epic>` and say which beads this one released.
