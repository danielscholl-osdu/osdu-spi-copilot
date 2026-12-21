---
name: epic-breakdown
description: Break an SPI Watch slice epic into beads, get the plan attacked by the council, and get the maintainer's approval once. Use when starting a slice, when asked to "break down", "plan" or "start" an epic or slice (0 to 10), or to dispatch a ready wave.
---

# Epic breakdown

An epic is a slice in `docs/development-plan.md` section 5. It stays one bead until it starts. Breakdown turns it into beads that can be built in parallel, gets the plan attacked, and waits for the maintainer's approval once. `docs/sdlc.md` has the whole flow.

## 1. Read the slice

- `bd show <epic>`: what it delivers, where it's proven, its demonstration.
- The architecture sections and findings rows it rests on, and its open questions (architecture section 14).
- The code already on `main`. Don't plan what's done.
- The real history for any state you'd plan for: recorded sweeps, runs, diagnostics. Put the numbers on the bead.

## 2. Write the beads

Each bead is one behaviour: one worktree, one builder, one review, one landing. A `spike` is the exception.

- **Size:** 300–600 changed product lines is the sweet spot, 800 the cap; tests, fixtures and smoke don't count. Every bead pays about an hour of review and CI, so don't split below about 150 lines unless the risk tier demands it. Split by behaviour along a seam the code has, never by file.
- **Title:** what exists afterwards. "Loopback server refuses unauthorized calls", not "Work on loopback".
- **Description:** the plan and architecture sections it satisfies, what's in, what's out, the files or packages it owns, land order with neighbours.
- **Acceptance:** the test or observation that closes it. Most review bounces come from what acceptance left unsaid, so say:
  - the case the code cannot prove, and that it reports the quieter state;
  - where the design is silent, your ruling, or a question in the epic's `decision` bead;
  - for a gate (`scripts/land`, the allowlist, loopback authorization, leases, drafts): what it must never allow, and how far it must keep working after a kill, a flaky run or a neighbour's landing;
  - for `risk:high`: the attack surface, every input the caller, the host, the worktree or tool output controls, each closed by construction or by a filter. A filter's acceptance is a closed table both ways;
  - for how a place looks or reads: the L3 capture and the design section, not a test;
  - for a change meant to alter no behaviour: which tests pass unedited and which fixtures stay byte-identical;
  - what CI cannot prove and who proves it (an L5 or L6 run at a checkpoint). A gate CI cannot prove lands switched off; a later bead with the evidence turns it on.
- **Claims:** a bead that decides what is ready, counted, marked, alerted or offered carries the state table ("Before dispatch" in `.agents/orchestration/README.md`), attacked by one council seat before its build.
- **Check what you assume.** If acceptance says a fixture holds a case or a file is unused, look first.
- **Shared files:** name the owner; the others add files beside it, with dependencies so they land in turn. A bead that changes a fixture owns every test that pins it.
- **Labels:** one of `gate:logic` or `gate:rendered` (picks the seat), and `risk:high` if it touches the exec allowlist or credentials; store, lease, checkpoint or draft durability; Send or other Copilot session-boundary code; loopback authorization; diagnostics exposure; or a path in `highPaths` (`.agents/seats.json`). Otherwise `risk:std`. A bead that creates a `risk:high` area adds its paths to `highPaths`. `review:exempt` only for Markdown the maintainer approved.
- **Type:** `task` or `feature` for build work; `spike` for an answer that decides later beads (never lands; its note lands with the first bead that uses the answer); `decision` for the maintainer's calls.

```powershell
bd create "<title>" -t task -p 1 --parent <epic> -l risk:std,gate:logic `
  -d "<description>" --acceptance "<acceptance>" --actor <worker>
bd dep add <bead> <blocker>
bd swarm validate <epic>        # the graph and its waves
```

- The epic carries `epic.summary` metadata: one or two plain sentences, 220 characters at most, saying what the maintainer will have when it's done. No file names, section numbers or bead ids. The board shows it instead of the description. Check it still holds after breakdown: `bd update <epic> --set-metadata "epic.summary=<sentence>"`.
- Prefer a wide first wave. Scaffolding everything shares goes first and alone.
- Plan waves so at most two `risk:high` beads hand off together.
- One **sweep bead** per epic (`-t chore -p 3`, "<epic>: sweep", `gate:logic` unless it's mostly layout), blocked by the last build bead.
- One **decision bead** with every ruling that needs no new evidence, each with your recommendation.
- A **checkpoint** (a `decision` bead that blocks the next wave) only for what needs evidence the epic produces or the maintainer's eyes and machine: in-app runs, the stop rule, before anything irreversible, before the epic closes.
- Nothing the slice doesn't name. Findings for a later slice go under its epic.

Breakdown changes no files and needs no worktree. Put long batches of `bd dep add` in one command with a long timeout.

## 3. Council

Run both council seats by hand through the tracked seat invocation in `.agents/orchestration/README.md`, read-only, in a detached copy, given the epic id and `bd children <epic>`; deny them file writes, pushes, `gh`/`glab` and `bd` writes. They look for: what the slice delivers that no bead covers, beads too big or too small, wrong or missing dependencies, acceptance that cannot fail, the case the code cannot prove left unsaid, scope beyond the slice, and anything that would leak private data into this public repository. Fix what holds up; push back on what doesn't. Record a one-comment synthesis on the epic. To drop a bead, remove its dependencies first, then `bd close <bead> --actor <worker> --reason "dropped in breakdown review: <why>"`.

## 4. Approval

Give the maintainer, in one message: the waves, the `risk:high` beads, what CI cannot prove and who proves it, and every ruling on the decision bead with your recommendation. The approved plan freezes the scope: anything added after kickoff is a new bead or job, not an edit to a running one. Stop. When they approve, record the answers on the decision bead, close it, then:

```powershell
bd label add <epic> breakdown:approved
bd update <epic> --status in_progress
bd sync
```

## 5. Dispatch

`bd ready --parent <epic>`, then `.agents/orchestration/README.md` runs the epic: seats, stage labels, briefs, at most 4 agents. When a bead lands, `bd ready --parent <epic>` shows what it released. When every child is closed, follow "Closing an epic" there.
