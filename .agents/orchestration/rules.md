# Rules for every agent in SPI Watch

Builders, reviewers, council seats and orchestrators all follow these. A brief can add to them; it cannot relax them.

## Where you work

- The main checkout is the first entry of `git worktree list`. It stays on `main`, clean. Only `scripts/land` changes it, by fast-forwarding after a landing; until `scripts/land` exists, the named factory runner does, landing by hand by the one procedure in `.agents/skills/bead-land/SKILL.md` ("Bootstrap hand landing"). Nobody else edits, commits or checks out there, except for site-only commits (`AGENTS.md`, rule 1), which factory seats never make.
- A builder works only in its own worktree, on `bead/<id>`. If you were not given one, stop and say so. Never rename or reset a branch someone else is on.
- A reviewer changes nothing in the builder's worktree. It works in its own detached copy (`.worktrees/<id>--<model>`), which the orchestrator gives it, and removes nothing it didn't create.
- Before removing any worktree, run `git status --ignored` in it. `node_modules/`, `dist/`, `*.tsbuildinfo` and `.seat/` (once it has been audited and its sanitized summary saved, `orchestration/README.md`, "After each worker") are safe to lose; anything else ignored is data: move it out first. A `.seat/` from a seat that failed or has no usage file is not disposable until audited. Never `git worktree remove --force` without that check.

## Secrets, privacy and remotes

- This repository is public, and so are its branches, CI logs and CI artifacts. Never write credentials, tokens, email addresses, private-repository content, raw sweep or `gh`/`glab` output, runtime logs or conversation text into a file, commit message, bead, note or comment. (Commit author metadata is the maintainer's call and is left as configured.) Synthetic values only in tests and probes; L3 screenshots render fixtures only. The one exception is the bead board (`AGENTS.md`, rule 6): `scripts/bead-board.mjs`, run from the main checkout, writes bead content to its own files in the per-user cache, `scripts/bead-board-live.mjs` serves it from memory on loopback to the maintainer's browser, and nothing reads, opens, previews, captures or copies either but the maintainer. Like every rule here, that is a working agreement, not a sandbox. `scripts/check` scans every change for tokens, email addresses and private hostnames, and a hit fails the check before anything is pushed.
- Never run `gh` or `glab` with an auth subcommand (`auth token`, `auth status`, `auth login`, `api user`), even with a fake config directory. Test sign-in behaviour only with fixture `gh` and `glab` scripts on a test `PATH`. Reading runs (`gh run list`, `gh run view`) is fine.
- If a real credential appears in your output, stop, don't repeat it, and say so first in your reply.
- Copilot debug logs and `.seat/` transcripts contain conversation content. Never attach, paste or commit them. A builder or reviewer reads only its own worktree and the files its brief names: never another seat's or session's logs or transcripts, and never shared TEMP, the harness's files or anything else outside the scratch directory its job assigns. A designated auditor reads exactly the worker artifacts it is assigned (`orchestration/README.md`, "After each worker").
- A summary of a private transcript or a worker audit, wherever it is posted (bead, epic comment, review, commit), reports counts, timings and repository-relative locations only, plus the fixed-form audit line (`orchestration/README.md`, "After each worker"), whose labels come from a closed list. Ordinary sanitized task evidence (a test result, a command and its output with nothing private in it) and review findings are not covered by that limit and stay as the skills describe.
- Push only your own `bead/<id>` branch. Never push `main`, never add or change a git remote. Only `scripts/land` moves `main`; until it exists, the named factory runner lands by hand by `.agents/skills/bead-land/SKILL.md` ("Bootstrap hand landing", `AGENTS.md`, rule 3). No factory seat makes a site-only commit (`AGENTS.md`, rule 1).
- SPI Watch writes nothing to the programs it watches. No `gh`/`glab` write command, in code or in your own shell.

## Beads

- The bead database is the main checkout's `.beads/`, git-ignored; every worktree finds it through git's common directory. It syncs with `bd sync` to a separate private beads repository.
- Before you claim: `bd sync`, `bd show <id>` (still free?), claim, `bd sync`.
- After a handoff's writes (evidence note, verdict, ruling, stage, new bead): `bd sync`, once.
- Give `bd` commands a two-minute wait threshold: it is a non-terminating progress threshold, not a kill timer. A sync makes the others wait silently, so await the original `bd sync` process's real exit, and never kill or blindly retry a sync that may be publishing. Exit 0 is published; exit 3 is a lost race, run it again; exit 2 (conflict) or 4 (stuck working set): stop and tell the orchestrator.
- Never run `bd dolt push --force`, and never add, change or remove the Dolt remote.
- In PowerShell, run `$env:BD_NO_REMOTE_ADOPT = '1'` in every shell that runs `bd`. Without a Dolt remote, `bd sync` adopts the git origin, which is this public repository. A second machine is set up only as `docs/sdlc.md` section 3 says.
- `bd prime` prints generic advice, in some harnesses at every session start. Where it differs, these rules win: a build bead is closed only by its landing, never by its builder at the end of a session.
- Use a worker name of your own on every write: your model plus four hex characters (`sol-7f3a`), as `--actor`.
- Put code, `$`, backticks or quotes in a note or comment only through a single-quoted here-string (`@'` and `'@` on lines of their own) passed as the one argument, never an interpolated double-quoted string.

## Commits

- Conventional-commit subject, a body when the why isn't obvious, and the trailer `Bead: <id>`. No empty subject line.
- No AI attribution: no `Co-authored-by` naming an agent, no "Generated with" line. Before you push, scan the exact revision you are about to push, failing closed on a `git` failure and on any match (`.agents/skills/bead-build/SKILL.md`, step 4, has the command). Never push after a scan that did not run cleanly.
- New source files start with the MIT header in `AGENTS.md`. Code copied from spi-code keeps its header and gets a line in `docs/provenance.md` (source path and commit). No comments that narrate the change.

## Checks and load

`scripts/<name>` in these docs means `node scripts/<name>.mjs` (also `pnpm <name>`); in an executable PowerShell example it is written that way. `scripts/land` and `scripts/seat` run from the main checkout, so they run the copy on `main`, never a branch's.

One machine, Windows or macOS, is shared by up to four agents and the Copilot app.

- **Bootstrap, before `spiwatch-27d.3`.** There is no package manifest, `scripts/check` or CI yet. A Markdown-only builder or reviewer skips `pnpm install`, `pnpm build` and the tests, says so in its evidence, and writes `CI: not yet enabled`: it never invents a run id or a check result. Only a named Markdown-only bead with the maintainer's pre-CI allowance for its exact head (`preci.head`, `.agents/skills/bead-land/SKILL.md`), and the non-landing spike, may land or run without CI; the allowance is not `review:exempt` and waives no review. `spiwatch-27d.3` itself and everything after it follow the lines below: `spiwatch-27d.3` supplies `.github/workflows/check.yml` and `scripts/check.mjs`, runs its own candidate's privacy and static checks before any branch push, and hands off its real exact-SHA run id, never `CI: not yet enabled`.
- A builder runs `node scripts/check.mjs --quick` (lint, typecheck, license headers, the tests the diff reaches). Give it a ten-minute timeout. It pushes its branch; CI runs the full check.
- A reviewer runs only the bead's own test files and its probes (`pnpm vitest run <path>`, after `pnpm build`), and pushes nothing.
- Nobody runs the full `scripts/check` locally. CI on Windows runs it on every `bead/**`, `land/**` and `main` push, and `scripts/land` lands only a commit CI passed.
- A test outside your diff that fails on a timeout is load: rerun that file alone and report both results. Never rerun everything for it.
- Never end your turn while a command you need is still running.

## The factory machine

- Windows 11 or macOS (`orchestration/README.md`, "The factory machine"). Seats and the runner use PowerShell 7 (`pwsh`) on both, so commands in these docs avoid `$(...)`, `\` line ends and `| grep` (one line, or a backtick line end). Scripts in `scripts/` run under Node (`node scripts/<name>.mjs`) or PowerShell; don't assume a POSIX shell or a Windows one in product scripts. Write paths with forward slashes: PowerShell on macOS hands a backslash to a program unchanged.
- Node 24 or later (a newer local version is fine). The Copilot app embeds Node 24, so product code uses only Node 24 APIs and CI runs Node 24. Also pnpm, and `core.autocrlf false` in every worktree.
- A machine's global npm config may point at a corporate package proxy. The repository's `.npmrc` pins the public registry; never install with another registry or commit a lockfile that names one. The privacy scan fails on it.
- A fresh worktree has no `node_modules` and no built packages: `pnpm install --frozen-lockfile --ignore-scripts && pnpm build` before anything else, except for Markdown-only bootstrap work as above, where there is nothing to install or build.
- The Copilot app and its extensions run here too. Never install, reload or uninstall an extension under `~/.copilot/extensions/` unless your bead says so; the maintainer may be using the app.
- Every `copilot` session, seats included, loads the user's MCP servers, plugins and `~/.copilot/extensions/*`, and no flag skips extensions. Seats disable computer-use and browser-use; private-data servers stay disabled in the maintainer's settings.

## Scope

- Build or review exactly the bead's description and acceptance. Scope freezes at kickoff: something else you notice, or anything added after it, is a follow-up or a new job (`bead-review`, "Follow-ups"), not an addition.
- About 800 changed product lines is the cap; tests, fixtures and smoke don't count.
- When code cannot prove something (an order, a read, a membership), it reports the quieter, honest state: not read, unknown, `?`. Never a zero, green or "No action needed" it can't prove. Test that case.
- Don't edit a package's `index.ts` or `package.json`, root config, `vitest.config.ts` or `pnpm-lock.yaml` unless your bead owns it. Don't add a dependency unless the bead can't be done without it.
- Only wrong behaviour against acceptance, a broken gate or red CI blocks a pass. Nits, test tidy-ups, evidence gaps and captures go as comments to the epic's sweep bead.

## What to test

A test is code the next redesign has to rewrite. Write the ones that guard behaviour.

- Test what can break: the domain model and count rules, projections, parsing of `gh`/`glab` output, the store, leases and checkpoints, drafts, the allowlist, loopback authorization, diagnostics privacy, and the logic a bug fix changed.
- Don't test what the types guarantee, copy text, static markup, class names, layout or callback wiring. A capture proves how a place looks.
- Extend before you add: when a table test covers the behaviour, add a row.
- Break-and-restore evidence only for stores, state machines, parsing and gates.
- Test at the lowest layer that fails without the change (`docs/development-plan.md`, section 2).
