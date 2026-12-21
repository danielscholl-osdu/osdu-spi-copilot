---
name: bead-board
description: Show the maintainer the bead board, a live read-only page of what waits on them, what is held or stuck, and how each epic is going, or report how the factory is working from the tracker's numbers. Use when the maintainer asks for the board, for what landed or is in flight, for what is waiting on them, or for feedback on the factory.
---

# Bead board

Two commands read the bead tracker and never write to it. The page is for the maintainer's eyes; the insights report is for you. Both are advisory: neither is a dispatch, review or landing gate.

## Show the board

Run it as a background command, because it serves until it is stopped:

```sh
node scripts/bead-board-live.mjs
```

It reads the main checkout's tracker, from any worktree, and opens the page in the default browser. It prints a count and the read time, never the address. Tell the maintainer it is open and pass on the count. The page has its own **Refresh**. Stop the command when they are done.

- `--pull` runs `bd dolt pull` first, to show what other machines pushed. Pass it when the maintainer asks for the latest.
- If it says the bead database could not be read, run `bd --readonly --sandbox list --limit 1` in the main checkout and report the error. A schema version mismatch is the maintainer's call: check whether the remote is already migrated before anyone runs `bd migrate`.

## Report on the factory

```sh
node scripts/bead-board-live.mjs --insights
```

This prints JSON with counts, times, bead ids and seat model ids, and no tracker text, so you may read it. Lead with what needs action:

1. `held` with `leaseExpired: true`: an agent claimed the bead and went quiet.
2. `waitingOnMaintainer`: entries with `stopsWork: true` first, by `beadsHeld`. The rest are decisions for a later point; name the `epic` each belongs to and don't call the wait a delay.
3. `landedWithoutRecord`: landed beads that never recorded who built or reviewed them. `recordsToCleanUp`: gaps in the tracker, such as a missing parent or a stage label that doesn't match the status. They stop no work and need nothing from the maintainer; read the bead with `bd show` and propose the fix.
4. `usage`: credits by kind of work and model, the costliest beads, `creditsPerLandedBead`, and `repeatRunsAndFixes`, the cost of rework. Sums leave out runs counted in the `unknown*` fields; say so when they are not zero. `byWeek` holds cost and rework for the last eight weeks, null where nothing was measured. `beadsWithoutUsage` were built or reviewed with no record.
5. Flow: `landedByWeekOfClosure`, `claimToCloseHours` (calendar time, not effort), `reviewVerdicts`, `models`.

Say how many beads a number rests on, and don't draw a trend from a handful. Usage exists only for runs recorded with `scripts/seat-usage.mjs`; time in each stage is not reported yet. Say so rather than estimate either. Credits are the runtime's own unit: don't convert them to money. To look into one bead, use `bd show <id>`.

## The static page

`node scripts/bead-board.mjs`, from the top level of the main checkout, writes one self-contained HTML file to the per-user cache and opens it. It also shows what changed since the last render. Use it when the maintainer wants a page that outlives the session. Stdout is its path; report that and stop.

## Privacy

The tracker is private and this repository is public (`AGENTS.md`, rule 6). The board is the one exception. Its pages and files, and anything copied from them, go nowhere else.

- Never read, open, preview, screenshot, quote or copy the live page, its address or the cache files, and never load them in an agent's browser or preview.
- Never put anything from them in a commit, push, bead, brief, handoff, review, upload or attachment. The insights report is for the conversation with the maintainer only.
- If the maintainer wants something on the page acted on, take the bead id from them and read that bead with `bd show`.

## Fixtures

Tests and captures use synthetic trackers only. `--fixture` serves `scripts/fixtures/bead-board/small.json` and prints its address, which an agent may open:

```sh
node scripts/bead-board-live.mjs --fixture --no-open
node --test scripts/bead-board.test.mjs scripts/bead-board-live.test.mjs scripts/seat-usage.test.mjs
```

The static page takes a fixture through `--input`, only from `scripts/fixtures/bead-board/`, and writes that render to a separate `fixture/` directory.
