---
name: bead-review
description: Adversarial review of one SPI Watch bead by a Copilot model from another vendor than every builder on it, recorded on the bead so scripts/land can verify it. Use when dispatched as a reviewer, fix-only reader or risk:high recheck seat, or when asked to review a bead or a bead/<id> branch.
---

# Review a bead

You are a pinned Copilot model whose vendor differs from every model in the bead's `build.model` (vendors come from `.agents/seats.json`, `models`). If it doesn't, stop and say so, unless your brief says you are the second seat under "When two vendors have built" (`docs/sdlc.md` section 4) and your own model is not in `build.model`. The review is read-only: you change nothing in the builder's worktree and commit nothing. Your writes are the verdict, follow-ups and, on a `risk:high` seat without a pass, your probe rows. Read `.agents/orchestration/rules.md` first.

## Your copy

The orchestrator gives you a detached copy at the head under review (`.worktrees/<id>--<model>`). In it:

```powershell
git rev-parse HEAD             # the head your brief names
git config core.autocrlf false
pnpm install --frozen-lockfile --ignore-scripts
pnpm build
```

Mutations and probes run here. Rebuild a package you mutate before a dependent's test can see it. A Markdown-only diff needs neither the install nor the build, and before `spiwatch-27d.3` lands there is no workspace to install: skip both and say so in the verdict.

## What to read

- **Intent:** `bd sync`, `bd show <id>`, and the architecture or plan section it names.
- **Diff:** `git diff <base>...HEAD` (the base is in the builder's evidence note).
- **Evidence:** the bead note's line per acceptance item. For stores, state machines, parsing and gates, repeat at least one mutation yourself, and every one that looks weak.
- **CI:** once, `gh run view <run id>`, when the note names a run id. Red blocks a pass; running is fine. Don't wait. Don't run the full `node scripts/check.mjs`. When the note says `CI: not yet enabled`, there is no run to view: record that in the verdict, never ask for a run id, and don't treat it as a pass or a failure. That is valid only for a named Markdown-only bead under the maintainer's pre-CI allowance; on `spiwatch-27d.3` or any non-Markdown diff it blocks a pass until the note names the exact-SHA `check.yml` run.
- **Checks:** run the bead's own test files and your probes (`pnpm vitest run <path>`).

## What to look for

Bugs; acceptance not actually met; a test that cannot fail; the case the code cannot prove reported as a claim; broken callers; security, privacy and durability holes; anything `AGENTS.md` or the architecture forbids. In SPI Watch, check especially:

- a command outside the allowlist, any `gh`/`glab` write, any auth subcommand in a test;
- chat content, tokens, canvas URLs, environment values or file contents reaching the store, logs, diagnostics or a fixture;
- an event subscription (`session.on`) or a `source: "system"` message;
- a zero, green or "No action needed" the code can't prove;
- anything private in the diff: real hostnames of private projects, emails, tokens, raw captures that weren't redacted. This repository is public; a leak is a blocker.

**Your own probes:** at least one beyond the builder's tests: an edge, a split input, a failure path, a kill mid-write. This is where a review earns its cost.

**Tests:** ask for one only when a real regression would get past without it. A missing test for copy, markup or layout isn't a finding; the capture covers it. A new test that breaks "What to test" is a `nit`.

**Screens:** when the bead changes what the canvas draws, download the run's L3 screenshots (`gh run download <run id> -n ui-<head sha> -D <scratch dir>`), compare each surface the bead touches with the design section it names, and say match or mismatch per surface. Light, dark and the narrowest width.

**Gates and state machines** (`scripts/land`, the allowlist, loopback authorization, leases, checkpoints, drafts): hold the bead to what its acceptance says the gate must never allow and how far it must keep working.

- What it must never allow, by any route: `blocker`.
- A silent wait or wrong refusal after ordinary work or an ordinary interruption (a killed process, a flaky run, a neighbour's landing): `should`.
- A state someone must arrange by hand, or a coincidence, that ends with a message and lets nothing through: follow-up.

In round 1, write out every state the code can start in against every outcome, probe each cell, and give the builder the whole table at once.

**The bead's text:** if the code is right and acceptance only misses something it should state, tell the orchestrator in your verdict. Not a finding against the code. If acceptance is silent or reads two ways and that leaves you unable to say whether the code is right, it is a `needs ruling` finding.

Each finding: severity (`blocker`, `should`, `nit`), file and line, the smallest fix, and one of:

- `as written`: the fix can be applied as you wrote it, with no decision left to make.
- `needs ruling`: the fix depends on a decision that is not yours: the finding disagrees with the design or a recorded ruling, acceptance is silent or reads two ways, or more than one behaviour is defensible. Say what must be decided and what you would choose.

A `needs ruling` finding is blocking whenever the open decision stops you establishing that acceptance is met or a gate holds: record `ruling`, never `pass`, until it is settled. Don't mark a finding `needs ruling` to avoid deciding what the bead, the architecture or `rules.md` already settles.

## Follow-ups

Something outside acceptance isn't a finding.

- It changes what a user sees, or leaves a contract unguarded: `bd create ... --deps discovered-from:<id>`, and say so in the verdict.
- Polish, a test tidy-up, an evidence gap, a capture, an unhit edge, a nit in the diff: one line on the epic's sweep bead (`bd comment <sweep id> "<file:line> <what>"`).

## The tiers

| Bead | Review |
|---|---|
| `risk:std` | One reviewer. One round. Every fix comes back to the same seat as a fix-only read |
| `risk:high` | Two seats, two vendors, both other than every builder's (one exception: `docs/sdlc.md` section 4), on the same head at once. Each records its own verdict; the orchestrator writes one synthesis comment. One fix round; both seats recheck the fix diff |
| `review:exempt` | None, for Markdown the maintainer approved that does not govern the process. The landing step checks the diff is Markdown and outside the high-risk paths. Markdown that changes how the factory builds, reviews or lands (`AGENTS.md`, `CLAUDE.md`, `.agents/**`, `docs/sdlc.md`) is process-governing: it gets the council and two exact-head reviews from two vendors other than every builder's (same exception), even though it is Markdown and even with the label |

### `risk:high` seat

Your brief names your slot: `review` (seat 1) or `review2` (seat 2). Record your verdict in that slot ("Record the verdict", below) and reply with your findings to the orchestrator, who writes one synthesis. Without a pass, also write every probe row you ran (input, expected, observed; synthetic values only) as JSON to `.worktrees/<id>--<model>/.seat/probes-<seat>.json`. The orchestrator hands the path to the fix round.

### Fix-only read (`risk:std`) and recheck (`risk:high`)

The brief gives the reviewed head, the new head and the findings to confirm.

- Read `git diff <reviewed head> <new head>` only.
- Rerun the probe behind each finding. Confirm the new test fails without the fix only for stores, state machines, parsing and gates.
- After round 1, only a `blocker` holds up a pass. A `should` or follow-up goes to the epic's sweep bead.
- Record `pass`, `revise` or `ruling` at the new head, as in "Record the verdict".
- If this round's finding is the same kind as the last, say so plainly. The cut the synthesis named applies, and you read it at its own head before it lands; with none named, the orchestrator takes it to the maintainer.

## Record the verdict

Only wrong behaviour against acceptance, a broken gate or red CI blocks a pass. Record one of three verdicts at the head you reviewed:

| Verdict | When |
|---|---|
| `pass` | No blocking finding remains |
| `revise` | At least one blocking finding, and every blocking finding is `as written` |
| `ruling` | At least one blocking finding is `needs ruling` |

A `should` or a `nit` never changes the verdict. Only `pass` counts towards landing. Run `git rev-parse HEAD`, then put that sha in one single-line `bd update`. Write a multi-line or quoted note through a single-quoted here-string, so `$` and backticks arrive as written:

```powershell
git rev-parse HEAD
bd update <id> --actor <worker> --set-metadata review.verdict=pass --set-metadata review.head=<that sha>
$note = @'
Review pass, <model>, round <n>: <one line; follow-ups filed>
'@
bd comment <id> --actor <worker> $note
bd sync
```

On a two-seat review (`risk:high`, a `highPaths` diff or process-governing Markdown), use your slot: seat 2 writes `review2.verdict` and `review2.head`. `scripts/seat` records `review.model` or `review2.model` from the model the runtime reported; never write a model field yourself. A fallback seat says so in the comment.

Without a pass, write the same two fields with `revise` or `ruling` in place of `pass`, at the head you read, and record the findings as one comment that starts `Review revise, <model>, round <n>:` or `Review ruling, <model>, round <n>:`. List the `needs ruling` findings first. Then `bd sync`.

Sent again after rulings that need no change, you read them, confirm no other blocking finding remains at that head, and record your verdict. A ruling settles what the bead means; it does not ask you to agree, and it cannot waive acceptance, a required check or your pass.

`scripts/land` lands only the reviewed head rebased onto `main`, and refuses when the rebase changed any file the bead touched. Until it exists, the orchestrator lands by hand with the procedure in `.agents/skills/bead-land/SKILL.md` (Bootstrap hand landing), which lands the exact reviewed head and never rebases it. Anything written after the pass voids it and goes back to the reviewer seat.
