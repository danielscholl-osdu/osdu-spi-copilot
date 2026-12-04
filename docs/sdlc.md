# How work moves in SPI Watch

SPI Watch is built by a small software factory: the maintainer decides, an orchestrator runs the work, builder and reviewer agents on Copilot models do it, beads hold the record, and a script decides what reaches `main`. The process is copied from spi-code's, which built a 100,000-line app in a month, and tuned with what that month measured. It is owned here; change it through a bead.

```
define ─▶ design ─▶ VALIDATE ─▶ plan ─▶ APPROVE ─▶ build · review · land ─▶ ACCEPT
                    maintainer          maintainer      (per bead)           maintainer
```

## 1. Roles

| Role | Who | Does | Decides |
|---|---|---|---|
| **Maintainer** | The human | Defines intent, validates designs, approves each epic's plan once, accepts at checkpoints, rules on questions | What is built, and whether it is done |
| **Orchestrator** | Claude Code (Claude Opus 5.5), or a GitHub Copilot app Project (Copilot Fusion), whose factory runner session acts in the main checkout | Breaks down epics, dispatches seats, rules on disputes, records stages and syntheses, lands. Writes no product code and records no verdict or model | Who does what, and when |
| **Builder** | A Copilot model from `.agents/seats.json`, pinned, never Fusion | Builds one bead in its own worktree with evidence for each acceptance line | How to implement the bead |
| **Reviewer** | A Copilot model from another vendor than every builder on the bead | Checks the evidence, runs its own probes, records its own verdict | Pass, or blocking findings |
| **Council** | Two Copilot models from two vendors | Attacks a breakdown, a design or a process change before it is approved | Nothing; it advises |
| **CI and `scripts/land`** | GitHub Actions on Windows; the land script | Run every check on the exact commit; serialize landings | Whether a commit may reach `main` |
| **Beads** | `bd`, prefix `spiwatch` | Hold claims, stages, evidence, rulings, verdicts and landed commits | Nothing; it is the shared memory |

Builders and reviewers always run on a **pinned** Copilot model, started by `scripts/seat`, which records the model the runtime reported. Independence is judged by the model's vendor, and Copilot Fusion (`auto`) hides which model ran, so it may orchestrate but never build or review.

Independence holds against honest mistakes (a wrong seat, a wrong model, a reviewer from the builder's vendor), not against a dishonest agent: every agent runs under the maintainer's account and could write any bead field. That is accepted for a one-person experiment.

One bootstrap exception: until `scripts/seat` lands, the orchestrator dispatches by hand through the tracked seat invocation in `.agents/orchestration/README.md`, and copies each seat's model from the session's usage file to the bead's seat metadata after the seat ends, including `build.model` for the builder. A seat that wrote no usage file records nothing and is not disposable. Nothing else about recording changes.

Every agent shares one maintainer account, and a runner started with `--allow-all` can write any bead field and push any branch. The pinned model, the named job and the frozen scope are working agreements, not a sandbox; a more capable model is not greater authorization.

## 2. Lifecycle

| Stage | What happens | Who |
|---|---|---|
| 1 Define | The problem and the outcome wanted, from the running app or the design | Maintainer and orchestrator |
| 2 Design | Alternatives, critique, and for anything a user sees a throwaway prototype (a `spike` or prototype bead, never landed) | Orchestrator, council, a builder |
| 3 **Validate** | Run the prototype on real data. Accept or redraw | Maintainer |
| 4 Plan | Break the epic into beads (`epic-breakdown`); a council attacks the plan | Orchestrator, council |
| 5 **Approve** | Approve the breakdown and its decision bead, once per epic. The epic gets `breakdown:approved` | Maintainer |
| 6 Build, review, land | Per bead: build → review → one fix round → land | Seats, CI, `scripts/land` |
| 7 **Accept** | At the epic's checkpoint bead: judge the result in the Copilot app against the outcome | Maintainer |

The maintainer approves plans and outcomes, not individual changes. Questions outside an agent's authority come back as `decision` beads, batched by the orchestrator.

## 3. Beads

A bead is one behaviour that one reviewer can hold: about 300–600 changed product lines is the sweet spot, 800 the cap (tests, fixtures and smoke don't count). In spi-code, beads under 150 lines cost 8.8 fix rounds per 1,000 lines and paid the fixed review-and-CI cost over and over; beads over 800 needed a fix 92% of the time.

| Field | Holds |
|---|---|
| Title | What exists afterwards ("Loopback server refuses unauthorized calls"), not the activity |
| Description | Scope, what is out, the files or packages it owns, land order with neighbours |
| Acceptance | What the builder proves and the reviewer tests, including the case the code cannot prove |
| Labels | `risk:std` or `risk:high`; `gate:logic` or `gate:rendered` (picks the seat; none means logic); exactly one `stage:*` while in flight; `review:exempt` for approved Markdown only |
| Metadata | `build.model` (every model that committed, comma-separated); `review.model`, `review.verdict`, `review.head` for the first or only seat; `review2.*` for a `risk:high` bead's second seat; `land.sha` |
| Notes | The handoff: worktree, head, CI run, evidence per acceptance line |
| Comments | Verdicts, rulings, syntheses, maintainer decisions |

Special beads: **epic** (one slice or design), **decision** (stops work until the maintainer answers), **checkpoint** (a decision bead that needs the maintainer's eyes or machine), **spike** (answer only, never lands), **sweep** (one per epic, collects polish), **main-broken** (stops every landing).

Where the database lives: the main checkout's `.beads/`, git-ignored, found by every worktree through git's common directory. `bd sync` shares it through the private repository `danielscholl-osdu/osdu-spi-copilot-beads` (`refs/dolt/data`). This code repository is public; the beads stay private.

A second machine: the same `bd` version; in the main checkout create `.beads/config.yaml` with `sync.remote` set to the private repository's URL (copy the line from the first machine); then `$env:BD_NO_REMOTE_ADOPT = '1'; bd bootstrap`, which clones from that remote; check `bd show spiwatch-27d` before any write. Never run `bd init` or a plain `bd sync` first: with no remote configured, both adopt the git origin, which is the public code repository. Only the Windows machine lands.

## 4. Risk and review

| Tier | Applies to | Review |
|---|---|---|
| `risk:std` | Everything else | One reviewer from another vendor. One round. A fix is read by that same reviewer seat, fix diff only |
| `risk:high` | Exec allowlist and credentials; store, lease, checkpoints and drafts durability; the Send boundary and other Copilot session-boundary code; loopback authorization; diagnostics exposure; `scripts/land`, `scripts/seat`, `scripts/check`, `.github/` and `.agents/seats.json` | Two reviewers, from two vendors, both other than every builder's, on the same head at once, each recording its own verdict. One synthesis comment by the orchestrator, one fix round, both seats recheck the fix diff. The synthesis names the cut that lands if the recheck fails |
| `review:exempt` | Markdown only, already approved by the maintainer, that does not govern the process | None; the landing step checks the diff is Markdown and outside `highPaths` |
| Process-governing Markdown | `AGENTS.md`, `docs/sdlc.md`, `.agents/**`: review, landing, authority and recording rules | The council attacks the change before it lands, and two reviewers from two vendors, both other than every builder's, each record a pass on the exact head, whether or not the bead is `review:exempt`. Files are counted at both ends of a rename. `review:exempt` never bypasses this, and no tier above is reduced |

Only wrong behaviour against acceptance, a broken gate or red CI blocks a pass. Everything else goes to the epic's sweep bead. After round 1, only a blocker buys another cycle.

The tier follows the diff, not only the label: `scripts/land` requires the `risk:high` review for any diff that touches a path in `highPaths` in `.agents/seats.json`, read from `origin/main`.

## 5. Integration

`scripts/land` is the only way onto `main`; until it exists, the orchestrator lands by hand with the procedure in `.agents/skills/bead-land/SKILL.md` (Bootstrap hand landing): one named runner, one landing at a time, the exact reviewed head, no rebase, a quoted fast-forward push and crash recovery (slice 0 ruling 2). Before `spiwatch-27d.3` there is no workflow or check script, so no CI exists: only a named Markdown-only bead the maintainer allowed, at its exact head, to land before CI (the pre-CI allowance, separate from `review:exempt` and waiving no review) lands by hand without it, and nothing claims a CI pass. `spiwatch-27d.3` cannot use that allowance: its candidate brings `.github/workflows/check.yml` and `scripts/check.mjs`, runs its own candidate checks before any branch push, and lands only on a green `check.yml` push run, required job `check`, on its exact SHA. The script, once it exists, runs from the main checkout, so it runs the copy on `main`, and reads `.agents/seats.json` from `origin/main`. It takes a lock file, rebases, runs the static check, verifies the review (vendors derived from model ids, independence, the reviewed head, the tier the diff requires), waits for CI green on the exact commit, fast-forwards `main` and closes the bead.

Once the repository is public (rulesets need a paid plan on a private one), a GitHub ruleset on `main` requires the `check` status and blocks force pushes and deletion, with no bypass: every agent pushes under the maintainer's account, so a maintainer bypass would be an agent bypass. Until then, `scripts/land` is the only guard.

CI runs on Windows for `bead/**` and `land/**` pushes. Builders run `scripts/check --quick`; reviewers run the bead's tests and their probes; nobody runs the full suite locally. spi-code moved full checks off the laptop after agents drove its load past 100, and failed runs on `main` fell from 13.6% to 1.3% once landings required CI on the exact commit.

## 6. Stop the line

When `main` breaks, open a P0 `main-broken` bead. Landing refuses everything else, while that bead is in any status but closed, until its fix lands. Revert if the cause isn't clear within about 30 minutes. The fix adds the check that would have caught it. See `.agents/skills/stop-the-line/SKILL.md`.

## 7. Measuring the process

The process is an engineering system: it is measured and changed through beads like the product. The record already holds what's needed:

- **Stage time** per bead, from `stage:*` label changes (`bd history`).
- **Fix rounds** and **review rounds** per bead, from verdict comments.
- **Cost** per seat, from Copilot's `--usage-output-file`, which `scripts/seat` writes into `.worktrees/<id>/.seat/` and summarizes on the bead (credits and tokens, never prompts). When a seat's cost is unknown (no usage file), it is recorded as unknown, never estimated or zero.
- **Size** in product lines, from `git diff --stat` at landing.
- **CI** runs and failures, from GitHub Actions.

At each epic's close, the orchestrator writes one comment on the epic: beads, median claim-to-land, fix rounds per bead by builder seat, and blockers each reviewer seat found that the other seat or CI did not. A seat or rule changes when those numbers say so, through a bead. Credits are summed only when a seat change is in question.

## 8. Not doing

- **Pull requests and GitHub issues.** The bead holds the change, its review and its landing; a pull request would track it twice, and every agent uses one account. Revisit when a second person reviews.
- **Fusion or `auto` for builders and reviewers.** Independence needs a known vendor.
- **Automatic orchestration.** The orchestrator dispatches by hand from the guide.
- **Planning beyond the current epic.** Later epics are one bead each until they start.
