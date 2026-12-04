---
name: bead-land
description: Land a reviewed SPI Watch bead on main with scripts/land. Use when a bead is stage:ready with a recorded review pass, or when asked to land, merge or ship a bead.
---

# Land a bead

`scripts/land` is the only way onto `main`. Never commit, merge or push to `main` by hand; the exceptions are the base commit in the slice 0 rulings and, until `scripts/land` exists, the factory runner's "Bootstrap hand landing" below, which is the one hand-landing procedure. Every other doc links here.

```powershell
$env:BD_NO_REMOTE_ADOPT = '1'
bd sync
node scripts\land.mjs --wait <id>     # tracked command, 30-minute timeout; stay with it
bd sync
```

Land from the Windows machine only, from the main checkout (`node scripts\land.mjs`), so the copy on `main` runs: the lock and the `main-broken` check read this machine's state.

It:

1. refuses if a `main-broken` bead is open in any non-closed status, unless this bead is its fix;
2. takes the land lock (`.git/spiwatch-land.lock`, holding its process id; `--wait` queues instead of refusing; a lock whose process is gone is taken over);
3. fetches, rebases the bead in its own worktree (`.worktrees/<id>`), runs `scripts/check --static` (lint, typecheck, headers, source scans);
4. checks the review against `.agents/seats.json` read from `origin/main`: every vendor derived from model ids, never from text on the bead; `review.model` (and, for `risk:high` or a diff touching `highPaths`, `review2.model`) from a vendor other than every model in `build.model`, the two seats different from each other; each seat's own `verdict=pass` at its `head`; no model in `never`, no `unknown`, and `build.model` not empty; the head before the rebase equal to every seat's `head`, **and** either the rebase changed nothing or no file the bead touches changed on `main` since its base; `review:exempt` only with a Markdown-only diff outside `highPaths`;
5. waits for CI green on the exact commit: reuses the branch run when the rebase changed nothing, otherwise pushes `land/<id>--<short sha>` and waits, rerunning failed jobs once;
6. checks again for `main-broken`, records `land.target`, fast-forwards `main`, pushes, sets `land.sha`, deletes its `land/` branches, closes the bead "Landed <sha>". A rerun after a crash finds `origin/main` at `land.target` and only finishes the bead;
7. removes `.worktrees/<id>` and its reviewer copies once `git status --ignored` shows only rebuildable output, and deletes `bead/<id>`.

Until `scripts/land` exists, use "Bootstrap hand landing" below.

## Bootstrap hand landing

Only while `scripts/land` does not exist (slice 0, ruling 2). It mirrors the script's order and refusals. A shared account and `--allow-all` are not a security boundary: this procedure is discipline and a guard against overlap and honest mistakes, not protection from a dishonest agent. It does not redesign `scripts/land`; when that lands, this section goes.

Who and how:

- The orchestrator names one factory runner, pinned to one model, to land. Nobody else lands. The runner records which checks it ran on the bead, and no verdict or model beyond `README.md` (orchestration), "Bootstrap exception".
- One landing is one tracked PowerShell 7 invocation, run as a single script (`pwsh -NoProfile -File <scratch>\land-<id>.ps1`), never pasted line by line: a failed line must stop everything after it. The invocation holds the land lock for the whole landing, so it is not split across invocations.
- Land one bead at a time. The lock below enforces it. The file is the same `.git/spiwatch-land.lock` that `scripts/land` will take, so a hand landing and the script cannot overlap.

Before you run it, read `bd show <id>` and `.agents/seats.json` from `origin/main`, and write on the bead which of these hold. Each is a stop if not:

- The bead is `stage:ready`. `$sha` is the full SHA of the reviewed head.
- Either every required pass is recorded at exactly `$sha`, or `$exempt` is a valid recorded exemption. Passes: `review.verdict=pass` with `review.head=$sha` and, for `risk:high` or a diff touching `highPaths`, `review2.verdict=pass` with `review2.head=$sha`; every review model's vendor, from `seats.json`, differs from the vendor of every model in `build.model`, the two seats differ, none is `auto`, `unknown` or in `never`, and `build.model` is not empty (builder provenance that cannot be verified from runtime evidence blocks landing). Exemption: the `review:exempt` label, the maintainer's approval of that exact Markdown, a Markdown-only diff outside `highPaths` (the script checks the last two), and, when the Markdown changes review, landing or authority rules, a recorded cross-vendor council; the label never replaces it.
- If the bead already has `land.target`, it equals `$sha`. A different value is a different landing: stop and tell the orchestrator.

The script. Fill the four values, nothing else:

```powershell
$ErrorActionPreference = 'Stop'
$env:BD_NO_REMOTE_ADOPT = '1'
$id = 'spiwatch-<n>'
$worker = '<model>-<4 hex>'
$sha = '<40-hex reviewed head>'
$exempt = $false

function Run {
  $rest = @($args | Select-Object -Skip 1)
  $out = & $args[0] @rest
  if ($LASTEXITCODE -ne 0) { throw "$($args -join ' ') failed (exit $LASTEXITCODE)" }
  $out
}

function Assert-NoMainBroken {
  $live = 'open', 'in_progress', 'blocked', 'deferred'
  $raw = Run bd list --status ($live -join ',') --label main-broken --limit 0 --json
  $text = ($raw -join "`n").Trim()
  if (-not $text.StartsWith('[')) { throw 'main-broken query did not return a JSON array' }
  $blocking = @()
  foreach ($row in @($text | ConvertFrom-Json)) {
    if (-not $row.id -or $row.status -notin ($live + 'closed')) { throw 'unreadable main-broken row' }
    if ($row.status -in $live -and $row.id -ne $id) { $blocking += "$($row.id) ($($row.status))" }
  }
  if ($blocking) { throw "main is broken: $($blocking -join ', ')" }
}

if ($sha -notmatch '^[0-9a-f]{40}$') { throw 'sha must be the full reviewed head' }
$main = (Run git worktree list --porcelain | Select-Object -First 1) -replace '^worktree ', ''
Set-Location -LiteralPath $main
$lockPath = Join-Path (Run git rev-parse --path-format=absolute --git-common-dir) 'spiwatch-land.lock'
$lock = $null
$writer = $null
try {
  # CreateNew throws when the file exists: another landing, or a crashed one. A human decides which.
  $lock = [IO.File]::Open($lockPath, 'CreateNew', 'Write', 'None')
  $writer = [IO.StreamWriter]::new($lock)
  $writer.WriteLine("$PID $id")
  $writer.Flush()

  Run bd sync
  Assert-NoMainBroken
  Run git fetch origin
  if ((Run git branch --show-current) -ne 'main') { throw 'main checkout is not on main' }
  if (Run git status --porcelain) { throw 'main checkout is not clean' }
  $localMain = Run git rev-parse main
  $originMain = Run git rev-parse origin/main
  # Only a crashed landing that already pushed may leave origin/main at $sha ahead of local main.
  if ($localMain -ne $originMain -and $originMain -ne $sha) { throw 'local main is not at origin/main' }

  $candidate = Join-Path $main ".worktrees\$id"
  if ((Run git -C $candidate rev-parse HEAD) -ne $sha) { throw 'candidate worktree is not at the reviewed SHA' }
  if (Run git -C $candidate status --porcelain) { throw 'candidate worktree is not clean' }
  & git merge-base --is-ancestor $originMain $sha
  if ($LASTEXITCODE -ne 0) { throw 'candidate is not a descendant of origin/main: it needs a rebase, which is new work for the reviewer seat' }

  $hits = Run git log "$originMain..$sha" -i --grep='co-authored-by' --grep='generated with' --format=%h
  if ($hits) { throw "attribution match in $hits" }
  $files = @(Run git diff --name-only "$originMain..$sha")
  if ($exempt) {
    $seats = (Run git show origin/main:.agents/seats.json) -join "`n" | ConvertFrom-Json
    foreach ($f in $files) {
      if ($f -notlike '*.md') { throw "exempt diff touches non-Markdown $f" }
      foreach ($p in $seats.highPaths.paths) { if ($f -like $p.Replace('**', '*')) { throw "exempt diff touches highPaths: $f" } }
    }
  }

  $ciEnabled = [bool](Run git ls-tree --name-only origin/main -- .github/workflows scripts/check.mjs)
  if ($ciEnabled) {
    $runs = @((Run gh run list --branch "bead/$id" --commit $sha --limit 20 --json status, conclusion, headSha) -join "`n" | ConvertFrom-Json)
    $onSha = @($runs | Where-Object { $_.headSha -eq $sha })
    if (-not ($onSha | Where-Object { $_.status -eq 'completed' -and $_.conclusion -eq 'success' })) { throw 'no green CI run on the exact SHA' }
    if ($onSha | Where-Object { $_.status -ne 'completed' }) { throw 'a CI run on the exact SHA is still running' }
  } elseif (-not $exempt) {
    throw 'CI is not enabled and this is not approved Markdown: only spiwatch-27d.3 can introduce it, and it needs green CI on its exact SHA'
  }

  Run bd update $id --actor $worker --set-metadata "land.target=$sha"
  Assert-NoMainBroken
  Run git fetch origin
  if ((Run git rev-parse origin/main) -ne $originMain) { throw 'origin/main moved while checking' }
  if ($originMain -ne $sha) { Run git push origin "${sha}:main" }
  Run git fetch origin
  if ((Run git rev-parse origin/main) -ne $sha) { throw 'origin/main is not at the landed SHA' }
  Run git merge --ff-only origin/main
  Run bd update $id --actor $worker --set-metadata "land.sha=$sha"
  Run bd close $id --actor $worker --reason "Landed $sha"
  Run bd sync
} finally {
  if ($writer) { $writer.Dispose() }
  if ($lock) { Remove-Item -LiteralPath $lockPath -Force }
}
```

What it does, in order, and why:

1. Takes the lock with create-new semantics, held until `finally`. If the file exists, the open fails and nothing else runs. Never delete it from the script. A human reads its process id, checks that process is gone (`Get-Process -Id <pid>`), confirms no landing is running, and only then removes the file.
2. Syncs beads, then checks for `main-broken` with JSON output over every non-closed status and `--limit 0`: a command failure, non-JSON output or an unreadable row throws, and only the bead being landed may appear. `bd list` without `--status` flags, with `--status open` alone, or with its default limit of 50 can miss a repair in `in_progress`, `blocked` or `deferred`. Empty human-readable text is never evidence.
3. Requires the main checkout on `main`, clean, and at `origin/main`, and the candidate a clean, reviewed descendant of the current `origin/main` at exactly `$sha`. A candidate that is not a descendant (because `main` moved) goes back to a builder for a rebase and then to the reviewer seat: a rebase is new work.
4. Scans the exact range pushed for attribution and fails on any match or any `git` failure.
5. Needs the exact-SHA CI described below. `$sha` is the only commit that is ever pushed to `main`.
6. Writes `land.target` first. If that write fails, nothing is pushed. It then checks `main-broken` again and pushes `"${sha}:main"`: quoted, because PowerShell reads `$sha:main` as a scope-qualified variable. The push is a plain fast-forward and is never forced. A rejected push throws and leaves the bead open.
7. Fast-forwards local `main` with `--ff-only`, sets `land.sha`, closes the bead "Landed <sha>" and syncs. Give `bd` a two-minute wait threshold; it is a progress threshold, not a kill timer: await the real exit of the original `bd sync` and never kill or blindly retry one that may be publishing.

CI and the pre-CI bound:

- Once `spiwatch-27d.3` has put `.github/workflows` and `scripts/check.mjs` on `main`, every landing needs a green branch run on the exact `$sha`, and the builder pushed that SHA to `bead/<id>` first. The script checks this.
- Before then there is no CI. Only named pre-`spiwatch-27d.3` bootstrap work may land or run without it: Markdown the maintainer approved (the `$exempt` path), and the spike, which never lands. For that work the bead records `CI: not yet enabled`, with the candidate's privacy and attribution review done by hand. No run id is invented.
- `spiwatch-27d.3` is not that work. It cannot waive its own gates because `main` lacks them: it runs its own candidate's privacy and static checks before any branch push, and lands only with green branch CI on its exact landing SHA. Its diff is not Markdown-only, so the script refuses the no-CI path for it.
- Nobody runs the full suite locally in either case.

Recovery after a crash: rerun the same script with the same `$sha`. If `origin/main` is already at `$sha` and the bead's `land.target` is `$sha`, it skips the push and finishes the local fast-forward, `land.sha`, close and sync. If the lock file is left behind, step 1 applies. A different `$sha` never resumes.

Cleanup, after the landing and only then: audit the worktree's workers and save their sanitized summary first (`README.md`, "After each worker"). A seat that failed or has no usage file keeps its `.seat/` until audited. Then in each of `.worktrees/<id>` and the reviewer copies run `git status --ignored`; only rebuildable output (`node_modules/`, `dist/`, `*.tsbuildinfo`, an audited `.seat/`) may remain, and anything else ignored is data to move first. Remove each with `git worktree remove <path>` without `--force`, then `git branch -d bead/<id>`.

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
| the push failed | The commit is on local `main`; the bead stays open. Fix the remote, rerun `node scripts\land.mjs <id>`. Don't push by hand |

After landing, `bd ready --parent <epic>` and say which beads this one released.
