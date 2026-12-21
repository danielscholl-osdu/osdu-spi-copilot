# SPI Watch

An experiment: the OSDU SPI program's views and evidence model rebuilt as a GitHub Copilot app canvas extension, to learn how far a Copilot canvas extension can be pushed. Start with [README.md](README.md) for the product and [docs/architecture.md](docs/architecture.md) for the design.

This repository is built by a software factory: one orchestrator, builder and reviewer agents on Copilot models, a bead database as the shared record, and a script that lands only reviewed, CI-passed commits. One person, the maintainer, decides intent, approves plans and accepts outcomes.

## Start here, by role

| You are | Read, in order |
|---|---|
| **Orchestrator** (you were given an epic, or asked to run, dispatch or land work) | [docs/sdlc.md](docs/sdlc.md), [.agents/orchestration/README.md](.agents/orchestration/README.md), [.agents/orchestration/rules.md](.agents/orchestration/rules.md), [.agents/seats.json](.agents/seats.json) |
| **Builder** (you were given a bead id to build) | [.agents/orchestration/rules.md](.agents/orchestration/rules.md), [.agents/skills/bead-build/SKILL.md](.agents/skills/bead-build/SKILL.md), then the bead (`bd show <id>`) |
| **Reviewer** (you were given a bead id to review) | [.agents/orchestration/rules.md](.agents/orchestration/rules.md), [.agents/skills/bead-review/SKILL.md](.agents/skills/bead-review/SKILL.md), then the bead |
| **Planner** (an epic is starting) | [.agents/skills/epic-breakdown/SKILL.md](.agents/skills/epic-breakdown/SKILL.md) |
| **Anyone, when `main` is broken** | [.agents/skills/stop-the-line/SKILL.md](.agents/skills/stop-the-line/SKILL.md) |
| **Anyone asked to show the board** (what's done, moving, waiting on the maintainer) | [.agents/skills/bead-board/SKILL.md](.agents/skills/bead-board/SKILL.md) |
| **Anyone asked a quick question** | Answer it. The factory is for changes to the repository |

If you were not given a role and are asked to change anything outside a site-only commit (rule 1), you are a builder without a bead: stop and ask for one. Product code changes only through a bead.

## Rules that never bend

1. **Work on a claimed bead, in its own worktree, on `bead/<id>`.** Never edit, commit or check out branches in the main checkout: it stays on `main`, and only landing fast-forwards it. Docs and process changes the maintainer asks for go on a `review:exempt` bead (Markdown only) and land the same way; Markdown that governs review, landing or authority rules (`AGENTS.md`, `CLAUDE.md`, `.agents/**`, `docs/sdlc.md`) still gets the council and two exact-head passes from two other vendors (one exception: `docs/sdlc.md` section 4, "When two vendors have built"), and `review:exempt` never bypasses that. There are two exceptions. One is the base commit in the slice 0 rulings. The other is a **site-only commit**: it changes only `site/**` and `.github/workflows/pages.yml`, and is made by the maintainer or by an agent session the maintainer asked directly for a site change. The Pages workflow counts only while it, before and after the change, just builds and publishes the site. A site-only commit goes straight to `main` as a fast-forward with no bead and no review seat, and every commit the push adds to `main` must itself be site-only. Never push one while a `main-broken` bead is open or a landing is running or awaiting recovery, and leave the main checkout clean afterwards ([site/README.md](site/README.md)). Once `scripts/check.mjs` exists, run `node scripts/check.mjs --static` on the commit before you push it, and don't push on a failure: CI sees a site-only commit only after it is public. Factory seats (orchestrator, factory runner, builders, reviewers, council) never make one. A commit outside these exceptions follows the factory rules, and rules 5 to 8 always apply.
2. **A model from a vendor that built none of it reviews every change** except a site-only commit (rule 1) and Markdown that governs nothing and that the maintainer exempted at its exact head (`review:exempt`). Vendors come from `.agents/seats.json`, not from what anyone writes about themselves.
3. **Only `scripts/land` moves `main`.** Nobody else merges or pushes to `main`, except for site-only commits (rule 1). Until `scripts/land` exists, only the orchestrator (in the Copilot app, its factory runner, pinned to one model and a named job) lands, by hand, with the procedure in [.agents/skills/bead-land/SKILL.md](.agents/skills/bead-land/SKILL.md) (slice 0 ruling 2). Every agent shares the maintainer's account, so pinning, named jobs and frozen scope are working agreements, not a sandbox.
4. **A broken `main` comes first.** While a bead labelled `main-broken` is open, nothing else lands.
5. **Isolation from spi-code.** SPI Watch copies code and ideas from spi-code (MIT, same author) and owns the copies. It has no runtime, build or data link to spi-code: no import, path, script, submodule or package reference outside this repository. Copied files keep their header, and `docs/provenance.md` records the source commit.
6. **This repository is public.** Never put credentials, tokens, email addresses, private-repository content, raw sweep output, runtime logs or conversation text in a commit message, a file, a bead or a review. Branches, CI logs and CI artifacts are public too. Beads live in a private repository, but treat them as if they might not. The one exception is the bead board: on an authorized maintainer machine, `scripts/bead-board.mjs`, run from the main checkout, may write bead content into its own page and baseline files under the per-user cache, outside every git work tree, and `scripts/bead-board-live.mjs` may serve bead content from memory, on loopback, to the maintainer's browser. Those pages and files, and anything copied from them, go nowhere else: never into a commit, push, bead, brief, review, upload or attachment, and never into an agent's browser, preview or capture ([.agents/skills/bead-board/SKILL.md](.agents/skills/bead-board/SKILL.md)).
7. **Read-only towards programs.** Nothing here may write to GitHub or GitLab programs. Never run `gh` or `glab` auth subcommands in tests; use fixture scripts on a test `PATH`.
8. **No AI attribution** in commits: no `Co-authored-by` naming an agent, no "Generated with" line.

## Where things are

| Path | What |
|---|---|
| `docs/` | Product description, Copilot app research, architecture, visual design, development plan, findings log, sdlc |
| `.agents/` | Orchestration guide, rules every agent follows, seats, skills |
| `.beads/` | The bead database's local copy (git-ignored). Synced with `bd sync` to a separate private beads repository |
| `packages/` | `domain`, `collect`, `store`, `extension`, `renderer`, `testkit` (from slice 0) |
| `site/` | The public site, built outside the factory and published by `.github/workflows/pages.yml` |
| `scripts/` | `check`, `land`, `seat` and build scripts (from slice 0), and `bead-board`; run as `node scripts/<name>.mjs` |

## License headers

SPI Watch is MIT. Every new source file starts with:

```ts
// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
```

Code copied from spi-code already carries this header; keep it and record the copy in `docs/provenance.md`.
