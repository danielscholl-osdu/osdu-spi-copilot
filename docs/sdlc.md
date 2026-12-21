# How we build SPI Watch (SDLC)

*Part 6 of the [SPI Watch documentation](README.md). Builds on [Development plan](development-plan.md).*

SPI Watch is built with a small, structured agent factory: a human maintainer sets direction and accepts outcomes, an orchestrator coordinates slices, pinned builder and reviewer models implement and audit changes in isolated worktrees, a private bead database holds the work record, and a landing script enforces checks before factory work reaches `main`.

The workflow adapts the process that built `spi-code`, tuned from what that run measured. It is owned here and changes through the same reviewed bead process as product code.

```text
define ─▶ design ─▶ VALIDATE ─▶ plan ─▶ APPROVE ─▶ build · review · land ─▶ ACCEPT
                    maintainer          maintainer      (per bead)           maintainer
```

## 1. Roles

| Role | Who | Does | Decides |
|---|---|---|---|
| **Maintainer** | The human | Defines intent, validates designs, approves each epic's plan once, accepts at checkpoints, and rules on open questions | What gets built and whether it is done |
| **Orchestrator** | Claude Code or a GitHub Copilot app Project (Copilot Fusion) running the factory session in the main checkout | Breaks down epics, dispatches seats, rules on disputes, records stages and syntheses, and lands reviewed commits. Never writes product code or records a verdict or model | Who does what, and when |
| **Builder** | A pinned Copilot model from `.agents/seats.json` (never Fusion or `auto`) | Implements one bead in its own git worktree with evidence for every acceptance criterion | How to implement the bead |
| **Reviewer** | A pinned Copilot model from a different vendor than every builder on the bead (one exception for a two-seat review: section 4, "When two vendors have built") | Checks the evidence, runs its own probes, and records its own verdict | `pass`, `revise` or `ruling` |
| **Council** | Two pinned Copilot models from two different vendors | Attacks a breakdown, a design, or a process change before approval | Nothing; advises the maintainer |
| **CI and `scripts/land`** | GitHub Actions on Windows and the landing script | Run checks on the exact commit SHA and serialize landings onto `main` | Whether a commit may reach `main` |
| **Bead database** | `bd` (maintained privately outside this public repository) | Holds claims, stages, evidence, rulings, verdicts, and landed commits | Nothing; shared memory for the factory |

### Model pinning and trust boundaries

- **Pinned models only for builders and reviewers.** Independence is judged by model vendor (derived from `.agents/seats.json`), not self-reporting. Copilot Fusion (`auto`) hides which underlying model ran, so it may orchestrate but never build or review.
- **Runtime model recording.** `scripts/seat` launches each seat and records the model actually reported by the runtime (`--usage-output-file`). Until `scripts/seat` lands, the orchestrator dispatches seats by hand using the tracked invocation in `.agents/orchestration/README.md` and copies the runtime-reported model from the session usage file to the bead metadata; a seat with no usage file records nothing and is audited before disposal.
- **Working agreements, not a sandbox.** Every agent runs under the maintainer's local account, so vendor independence guards against honest mistakes (a wrong seat, a wrong model, or a same-vendor review), not a malicious agent. Pinned models, named jobs, and frozen scope are working agreements; a stronger model never grants extra authority.

## 2. Lifecycle

| Stage | What happens | Who |
|---|---|---|
| 1. **Define** | State the problem and desired outcome from the running app or design | Maintainer and orchestrator |
| 2. **Design** | Explore alternatives, run critiques, and build throwaway prototypes (`spike` beads, never landed) for anything user-facing | Orchestrator, council, builder |
| 3. **Validate** | Exercise the prototype on real data; accept or redraw | Maintainer |
| 4. **Plan** | Break the active slice epic into parallelizable beads (`epic-breakdown`), then let a two-vendor council attack the plan | Orchestrator and council |
| 5. **Approve** | Approve the breakdown and its decision checkpoints once per epic (`breakdown:approved`) | Maintainer |
| 6. **Build, review, land** | Per bead: build in a worktree → cross-vendor review → at most one fix round → land on `main` | Seats, CI, `scripts/land` |
| 7. **Accept** | At the epic's checkpoint bead, judge the real result inside the Copilot desktop app against the slice outcome | Maintainer |

The maintainer approves **plans and outcomes**, not every individual diff. Decisions outside an agent's authority come back batched as `decision` beads.

## 3. Beads

A **bead** is one self-contained behavior that a single reviewer can hold in their head: roughly **300–600 changed product lines** is the target, with **800 lines** as the cap (tests, fixtures, and smoke scripts do not count). Earlier experience in `spi-code` showed that tiny beads under 150 lines paid repeated review/CI overhead and triggered more fix rounds per thousand lines, while beads over 800 lines needed a fix round 92% of the time.

### What a bead records

| Field | Holds |
|---|---|
| **Title** | The capability that exists afterward (*"Loopback server refuses unauthorized calls"*), not the activity |
| **Description** | Scope, explicit non-goals, owned files/packages, and landing order with neighboring beads |
| **Acceptance** | Concrete lines the builder proves and the reviewer verifies, including the case where the code cannot prove something |
| **Labels** | Risk tier (`risk:std` or `risk:high`), seat gate (`gate:logic` or `gate:rendered`; default logic), one active `stage:*` label while in flight, and `review:exempt` for maintainer-approved Markdown (which waives review only when the diff stays outside process-governing files and `highPaths`) |
| **Metadata** | Builder provenance (`build.model`, recording every model that committed, comma-separated), the commit the worktree was cut from (`build.base`, a full SHA, never rewritten), reviewer verdicts (`pass`, `revise` or `ruling`) and exact reviewed SHAs (`review.*`, plus `review2.*` on `risk:high`), the commit a council last read on process-governing Markdown (`council.head`), landed commit (`land.sha`), and on an epic its plain summary for the board (`epic.summary`) |
| **Notes** | Builder handoff: worktree path, head SHA, CI run ID, and line-by-line acceptance evidence |
| **Comments** | Verdicts, orchestrator rulings and syntheses, maintainer decisions, and one audit line per worker |

### Special bead types

- **Epic:** one slice from [development-plan.md §5](development-plan.md#5-slices) (or a design track).
- **Decision:** pauses dependent work until the maintainer answers an open question. It states its answer set and a recommendation; told to proceed with it unanswered, the recommendation stands, for decisions shown at that stop only. A checkpoint, `breakdown:approved`, `exempt.head`, `preci.head` and a seat override are never taken by default.
- **Checkpoint:** a decision bead that requires the maintainer's eyes or machine (e.g., checking live behavior in the Copilot desktop app).
- **Spike:** produces an answer only; pushes a branch, records findings on the bead, and never lands.
- **Sweep:** one per epic, collecting non-blocking polish and nits discovered during reviews.
- **Main-broken:** P0 blocker that halts all other landings until `main` is green again.

### Private backlog boundary and second-machine setup

This code repository is public, while the bead backlog is private. The bead database (`bd`) is synced to a separate private repository on authorized maintainer machines and is never committed to this public repository; the private remote URL and backlog contents are kept out of this documentation. The factory runs from one authorized machine at a time, Windows or macOS, with the Copilot desktop app installed (`.agents/orchestration/README.md`, "The factory machine").

To connect a second authorized machine to the private bead database (using the same `bd` version, checked on both before either syncs):

1. In the main checkout, create the git-ignored `.beads/config.yaml` with `sync.remote` copied from the first machine (`<private-beads-remote>`).
2. Run `$env:BD_NO_REMOTE_ADOPT = '1'; bd bootstrap` to clone from that configured remote, then verify an existing epic with `bd show <epic-id>` before making any write.
3. **Never run `bd init` or a plain `bd sync` first:** with no remote configured, both adopt the git `origin`, which is this public code repository.

## 4. Risk and review

These tiers govern factory work. Site-only commits (`AGENTS.md`, rule 1) are outside them; a mixed commit that touches `.github/workflows/pages.yml` is still `risk:high`.

| Tier | Applies to | Review required |
|---|---|---|
| **`risk:std`** | Everything else (ordinary product code, tests, configs, and any file not covered below) | One reviewer from a different vendor than every builder. One review round; if fixes are needed, the same reviewer checks only the fix diff. |
| **`risk:high`** | Exec allowlist and credentials; SQLite store, leases, checkpoints, and draft durability; Send and Copilot session-boundary code; loopback authorization; diagnostics exposure; `scripts/land`, `scripts/seat`, `scripts/check`, `.github/`, and `.agents/seats.json` | Two reviewers from two different vendors, both different from every builder (one exception, "When two vendors have built", below), reviewing the same head SHA in parallel. One orchestrator synthesis comment, one fix round, and both seats recheck the fix diff. The synthesis names the fallback cut for a blocker of the same kind that survives the recheck; the cut lands only with both seats' passes at its own head. |
| **`review:exempt`** | Maintainer-approved Markdown only (with approval recorded for the exact head SHA as `exempt.head`) that does not govern the process | None; landing verifies the diff is Markdown-only, matches the approved head SHA, and stays outside `highPaths`. |
| **Process-governing Markdown** | `AGENTS.md`, `CLAUDE.md` (it loads `AGENTS.md`), `docs/sdlc.md`, `.agents/**` (review, landing, authority, and recording rules) | A cross-vendor council attacks the change before landing (the commit it last read is recorded as `council.head`), and two reviewers from two different vendors (both other than every builder's, with the same one exception) each record a pass on the exact head SHA. `review:exempt` never bypasses this, and no tier above is reduced. Renamed files are checked at both paths. |

**When two vendors have built.** With three vendors in the seats, a second vendor's commit on a bead that needs two reviews leaves only one vendor that did not build. Then, and only then, one of the two reviewers may share a vendor with a builder. The other must come from the vendor that did not build, the two still differ in vendor, and neither is a model that committed on the bead. Both passes are still required. If all three vendors have built, no reviewer is independent and the maintainer rules. A bead that needs one review has no exception.

Only wrong behavior against acceptance, a broken gate, or red CI blocks a pass. Everything else goes to the epic's `sweep` bead. After round 1, only a genuine blocker buys another cycle.

A reviewer records one of three verdicts at the exact head it read, and only `pass` counts towards landing:

| Verdict | Means | Next |
|---|---|---|
| `pass` | No blocking finding remains | `stage:ready` once every required seat has passed |
| `revise` | Every blocking finding can be fixed as the reviewer wrote it | Once every required seat has reported: `stage:fix` if a finding stands, and it goes to the builder in the reviewer's own words; the seat reads again if the orchestrator ruled its findings out |
| `ruling` | A blocking finding needs a decision the reviewer cannot make, including one that stops it establishing that acceptance is met | The orchestrator rules, or takes it to the maintainer; the bead waits in `stage:review`. A ruling never waives acceptance, independence, a required check or a pass |

The stage graph, with what must be recorded to leave each stage, is one table in `.agents/orchestration/README.md` ("State lives on the beads").

The required review tier follows the actual diff, not just the bead label: `scripts/land` enforces `risk:high` whenever a change touches any path in `highPaths` in `.agents/seats.json` (read from `origin/main`).

## 5. Integration

`scripts/land` is the only path onto `main` for factory work; site-only commits follow `AGENTS.md`, rule 1. `scripts/land` runs from the main checkout (so it always executes the copy on `main`), reads `.agents/seats.json` from `origin/main`, acquires a lock, rebases, runs static checks, verifies review independence and exact-head passes against the tier required by the diff, waits for green CI on that exact SHA, fast-forwards `main`, and closes the bead.

### Bootstrap rules (before `scripts/land` and CI exist)

- **Bootstrap hand landing:** Until `scripts/land` lands, only the orchestrator (the pinned Copilot app factory runner on a named job; `AGENTS.md` rule 3) lands by hand using the procedure in `.agents/skills/bead-land/SKILL.md`: one landing at a time, exact reviewed head, no rebase, quoted fast-forward push, and crash recovery.
- **Pre-CI allowance:** Until the CI workflow (`.github/workflows/check.yml`) and `scripts/check.mjs` land on `main`, only a named Markdown-only bead explicitly approved by the maintainer for its exact head SHA (`preci.head`) may land without CI (and never claims a CI pass). This pre-CI allowance is separate from `review:exempt` and never waives required reviews. The bead that introduces CI and `scripts/check.mjs` cannot use this allowance; it must run its own checks before pushing and land only on a green `check.yml` push run (required job `check`) on its exact SHA.

### Branch protection and CI load

A GitHub ruleset on `main` blocks force pushes and deletion, with no maintainer bypass (since agents share the maintainer's account, a maintainer bypass would be an agent bypass). Secret scanning with push protection is on, and the default Actions token is read-only. A ruleset that also requires the `check` status waits until CI runs `check` on a site-only commit before it reaches `main`; site-only commits (`AGENTS.md`, rule 1) need no `check` until then. Until it is enabled, `scripts/land` (and bootstrap hand landing before it) is the only guard on what factory work may land.

CI runs on Windows for every `bead/**`, `land/**` and `main` push. The `main` run is how a red `main` is seen, and the only `check` a site-only commit gets; it never counts as a bead's designated run. Builders run `node scripts/check.mjs --quick` locally, reviewers run only the bead's tests and probes, and nobody runs the full test suite locally. Moving full checks off the laptop avoids saturating the dev machine while keeping `main` green on every landing.

## 6. Stop the line

If `main` goes red or a landed change causes a regression, open a P0 `main-broken` bead immediately. While any `main-broken` bead is open (not closed), landing refuses every other bead until the fix lands. If the root cause is not clear within about 30 minutes, revert first. Every fix adds the check that would have caught the break. See `.agents/skills/stop-the-line/SKILL.md`.

## 7. Measuring the process

The factory itself is an engineering system, measured from the bead record and changed through beads when the numbers justify it:

- **Stage time** per bead (from `stage:*` label history)
- **Review and fix rounds** per bead, and how many reviews ended in `ruling` (from verdict comments)
- **Audit labels** per worker session: task, procedure and efficiency, from the audit line in `.agents/orchestration/README.md` ("After each worker"). Observations, not verdicts
- **Model cost** per seat run (the bead's `usage.<role>.<n>` records, written by `scripts/seat-usage.mjs` from `--usage-output-file`, never prompt content; missing usage files record `unknown`, never zero). The bead board sums them by epic, kind of work and model, with credits per landed bead and the share spent on rework
- **Diff size** in product lines (`git diff --stat` at landing)
- **CI runs and failures** (from GitHub Actions)
- **Maintainer attention** per slice, logged across five categories (`Direction`, `Supervision`, `Correction`, `Acceptance`, and `Waiting` reported outside active minutes): log active minutes once even during parallel waves, separate Slice 0 setup from Slices 1 to 10, and publish aggregates only
- **Unassisted completion rate** per slice: the share of assigned build beads that reach landing without unscheduled maintainer rescue (rewriting task instructions mid-flight or steering a fix counts as intervention, planned gates do not, and stopped beads remain in the denominator)
- **Blocking-defect attribution and dismissed objections:** count each confirmed blocking defect once with both its earliest detecting layer (`L0` to `L6` or reviewer seat) and every layer that detected it so unique cross-vendor catches remain measurable, report zero-defect slices separately, and count dismissed reviewer objections separately
- **Source-level corrections:** from the post-worker audit lines' `Would have prevented it` field, note how many `Correction` interventions led to a spec, rule or skill update versus a one-off patch

At the close of each epic, the orchestrator posts one metrics summary: bead count (completed and stopped), unassisted completion rate, median claim-to-land time, fix rounds by builder seat, audit label counts by seat, maintainer attention totals by category, confirmed blocking defects by earliest and all detecting layers, blockers caught uniquely by each reviewer seat, and dismissed objections. Seat assignments or rules change only when those numbers support it.

## 8. What we are deliberately not doing

- **Pull requests and GitHub Issues:** The bead record already tracks each change, its cross-vendor review, and its landing; adding PRs for a single-maintainer account would duplicate tracking. Revisit if a second human reviewer joins.
- **Fusion or `auto` for builders and reviewers:** Independent review requires a known, pinned model vendor.
- **Unattended autonomous orchestration:** The orchestrator dispatches waves deliberately from the orchestration guide.
- **Planning past the active epic:** Future slices stay single epic beads until it is their turn to start.

---

**Related:** Check the living [Findings log](findings.md) for verified host behavior, or return to the [documentation map](README.md).
