---
name: bead-land
description: Land a reviewed SPI Watch bead on main with scripts/land. Use when a bead is stage:ready with a recorded review pass, or when asked to land, merge or ship a bead.
---

# Land a bead

`scripts/land` is the only way onto `main`. Never commit, merge or push to `main` by hand; the exceptions are the base commit in the slice 0 rulings, site-only commits (`AGENTS.md`, rule 1), which factory seats never make, and, until `scripts/land` exists, the factory runner's "Bootstrap hand landing" below, which is the one hand-landing procedure. Every other doc links here.

```powershell
$env:BD_NO_REMOTE_ADOPT = '1'
bd sync
node scripts/land.mjs --wait <id>     # tracked command, 30-minute timeout; stay with it
bd sync
```

Land from the factory machine in use only (`orchestration/README.md`, "The factory machine"), from the main checkout (`node scripts/land.mjs`), so the copy on `main` runs: the lock and the `main-broken` check read this machine's state.

It:

1. refuses if a `main-broken` bead is open in any non-closed status, unless this bead is its fix;
2. takes the land lock (`.git/spiwatch-land.lock`, holding its process id; `--wait` queues instead of refusing; a lock whose process is gone is taken over);
3. fetches, rebases the bead in its own worktree (`.worktrees/<id>`), runs `scripts/check --static` (lint, typecheck, headers, source scans);
4. checks the review against `.agents/seats.json` read from `origin/main`: every vendor derived from model ids, never from text on the bead; bead state read fresh after taking the lock and syncing; files enumerated with `--no-renames -z` as raw UTF-8 paths, source and destination; `review.model` (and, for `risk:high`, a diff touching `highPaths` or a diff touching process-governing Markdown, `review2.model`, on the exemption path too) from a vendor other than every model in `build.model`, the two seats different from each other (the one exception is `docs/sdlc.md` section 4, "When two vendors have built"); each seat's own `verdict=pass` at its `head`; no model in `never`, no `unknown`, and `build.model` not empty; `council.head` recorded when the diff touches process-governing Markdown; the head before the rebase equal to every seat's `head`, **and** either the rebase changed nothing or no file the bead touches changed on `main` since its base; `review:exempt` only with a Markdown-only diff outside `highPaths`;
5. waits for the designated `check.yml` push run on the bead's own `bead/` or `land/` branch, with its required `check` job, green on the exact commit (the newest such run decides: an older green run never masks a newer failure, another workflow never counts): reuses the branch run when the rebase changed nothing, otherwise pushes `land/<id>--<short sha>` and waits, rerunning failed jobs once;
6. records `land.target`, fetches a last time and compares heads, then checks again for `main-broken`, fast-forwards `main`, pushes, sets `land.sha`, deletes its `land/` branches, closes the bead "Landed <sha>". A rerun after a crash finds `origin/main` at `land.target` and only finishes the bead;
7. removes `.worktrees/<id>` and its reviewer copies once `git status --ignored` shows only rebuildable output, and deletes `bead/<id>`.

Until `scripts/land` exists, use "Bootstrap hand landing" below.

## Bootstrap hand landing

Only while `scripts/land` does not exist (slice 0, ruling 2). It mirrors the script's order and refusals. A shared account and `--allow-all` are not a security boundary: this procedure is discipline and a guard against overlap and honest mistakes, not protection from a dishonest agent. It does not redesign `scripts/land`; when that lands, this section goes.

Who and how:

- The orchestrator names one factory runner, pinned to one model, to land. Nobody else lands. The runner records which checks it ran on the bead, and no verdict or model beyond `README.md` (orchestration), "Bootstrap exception".
- One landing is one tracked PowerShell 7 invocation, run as a single script (`pwsh -NoProfile -File <scratch>/land-<id>.ps1`), never pasted line by line: a failed line must stop everything after it. The invocation holds the land lock for the whole landing, so it is not split across invocations.
- Land one bead at a time. The lock below enforces it. The file is the same `.git/spiwatch-land.lock` that `scripts/land` will take, so a hand landing and the script cannot overlap.

Before you run it, read `bd show <id>` and `.agents/seats.json` from `origin/main`, and write on the bead which of the gates below you expect to hold. That note is a plan, not evidence: the script reads the bead again under the lock, after `bd sync`, and decides only from that fresh state.

Gates, all checked by the script from fresh state; each is a stop if it does not hold:

- The bead is `stage:ready`, has no `land.sha` (a landed target is final), and its `land.target` is either unset or exactly `$sha`. Another value is a different landing: supersede it as below, or stop and tell the orchestrator.
- The files are enumerated rename-safely, source **and** destination (`git diff --name-only --no-renames -z`), as raw NUL-delimited paths decoded strictly as UTF-8, so neither a rename nor Git's default quoting of non-ASCII paths (`core.quotePath`) can hide a non-Markdown, process-governing or `highPaths` path. A listing that fails, is not NUL-terminated, holds an empty path or is not valid UTF-8 throws.
- Required passes at exactly `$sha`: `review` always, except for a valid exemption; `review` **and** `review2` when the diff touches process-governing Markdown (`AGENTS.md`, `CLAUDE.md`, `docs/sdlc.md`, `.agents/**`) or `highPaths`, or the bead is `risk:high`, on the ordinary and the exemption path alike. Each seat: `verdict=pass`, `head=$sha`, a model in `seats.json` `models` and not in `never`, that did not itself build, whose vendor differs from the other seat's and from the vendor of every model in `build.model` (one of two seats may share it once exactly two vendors have built: `docs/sdlc.md` section 4). `build.model` is not empty (builder provenance that cannot be verified from runtime evidence blocks landing).
- A diff touching process-governing Markdown has `council.head`: the full SHA the council last read, recorded with its synthesis; it must name a commit this checkout has. It shows a council ran, not that anything passed; the two passes at `$sha` cover what changed after it.
- `review:exempt` is valid only with the maintainer's approval of that exact head recorded as `exempt.head=$sha`, and a Markdown-only diff outside `highPaths`. It removes the single review only from Markdown that governs nothing; it never removes the council's two passes from process-governing Markdown, and it says nothing about CI.
- CI, below: the designated run, or the named pre-CI allowance. Both are separate from review exemption.

The script. Fill the values at the top, nothing else. Before running it, or any extract of it as a probe, anywhere but the real main checkout, `Set-Location` to the probe directory and check that `git rev-parse --show-toplevel` and `git rev-parse --git-common-dir` both resolve inside that directory: the script discovers the first worktree of whatever repository it starts in and takes its lock there.

```powershell
$ErrorActionPreference = 'Stop'
$env:BD_NO_REMOTE_ADOPT = '1'
$id = 'spiwatch-<n>'
$worker = '<model>-<4 hex>'
$sha = '<40-hex reviewed head>'
$retire = ''                                         # only to supersede an unlanded land.target: its 40-hex value
$reason = ''                                         # and why, in a few public words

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

function Get-Bead {
  # bd show --json: a one-element array holding the bead, with labels (string[]) and metadata (dotted keys).
  $text = ((Run bd show $id --json) -join "`n").Trim()
  if (-not $text.StartsWith('[')) { throw 'bd show did not return a JSON array' }
  $rows = @($text | ConvertFrom-Json)
  if ($rows.Count -ne 1 -or $rows[0].id -ne $id) { throw 'bd show did not return exactly this bead' }
  $b = $rows[0]
  if ($null -eq $b.PSObject.Properties['labels'] -or $b.labels -isnot [array]) { throw 'bead labels missing or malformed' }
  foreach ($l in $b.labels) { if ($l -isnot [string]) { throw 'bead labels are not a flat array of strings' } }
  if ($b.metadata -isnot [System.Management.Automation.PSCustomObject]) { throw 'bead metadata missing or malformed' }
  $b
}

function Get-ChangedPaths($range) {
  # Raw NUL-delimited paths, strictly decoded as UTF-8: default quoting (core.quotePath) would turn
  # a non-ASCII path into a quoted, escaped string that no gate pattern matches.
  $psi = [Diagnostics.ProcessStartInfo]::new('git')
  foreach ($a in 'diff', '--name-only', '--no-renames', '-z', $range) { $psi.ArgumentList.Add($a) }
  $psi.WorkingDirectory = (Get-Location).ProviderPath
  $psi.UseShellExecute = $false
  $psi.RedirectStandardOutput = $true
  $p = [Diagnostics.Process]::Start($psi)
  $buffer = [IO.MemoryStream]::new()
  $p.StandardOutput.BaseStream.CopyTo($buffer)
  $p.WaitForExit()
  if ($p.ExitCode -ne 0) { throw "git diff --name-only -z $range failed (exit $($p.ExitCode))" }
  $text = [Text.UTF8Encoding]::new($false, $true).GetString($buffer.ToArray())
  if (-not $text) { return @() }
  if (-not $text.EndsWith("`0")) { throw 'changed-path listing is not NUL-terminated' }
  $paths = $text.Substring(0, $text.Length - 1).Split("`0")
  if (@($paths | Where-Object { -not $_ }).Count) { throw 'changed-path listing has an empty path' }
  $paths
}

function Meta($bead, $key) {
  $p = $bead.metadata.PSObject.Properties[$key]
  if ($null -eq $p) { return '' }
  if ($p.Value -isnot [string]) { throw "metadata $key is malformed" }
  $p.Value
}

if ($sha -notmatch '^[0-9a-f]{40}$') { throw 'sha must be the full reviewed head' }
if ($retire -and ($retire -notmatch '^[0-9a-f]{40}$' -or -not $reason)) { throw 'retire needs a full SHA and a reason' }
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
  $bead = Get-Bead                                   # fresh, under the lock, after the sync
  $labels = @($bead.labels)
  $target = Meta $bead 'land.target'
  if (Meta $bead 'land.sha') { throw 'bead has land.sha: that target landed and is final' }

  if ($retire) {
    if ($target -ne $retire) { throw 'land.target is not the value to retire' }
    Run git fetch origin
    & git merge-base --is-ancestor $retire origin/main
    if ($LASTEXITCODE -eq 0) { throw 'the old target is in main history: it landed; finish that landing, never clear it' }
    if ($LASTEXITCODE -ne 1) { throw 'cannot tell whether the old target landed' }
    Run bd update $id --actor $worker --unset-metadata land.target --unset-metadata review.verdict --unset-metadata review.head --unset-metadata review.model --unset-metadata review2.verdict --unset-metadata review2.head --unset-metadata review2.model --remove-label stage:ready --add-label stage:review
    Run bd comment $id --actor $worker "Superseded unlanded land.target $retire by $worker under the land lock: $reason. New exact-head reviews required."
    Run bd sync
    return
  }

  if ('stage:ready' -notin $labels) { throw 'bead is not stage:ready' }
  if ($target -and $target -ne $sha) { throw "land.target is $target, not this SHA: a different landing" }
  Assert-NoMainBroken
  Run git fetch origin
  if ((Run git branch --show-current) -ne 'main') { throw 'main checkout is not on main' }
  if (Run git status --porcelain) { throw 'main checkout is not clean' }
  $localMain = Run git rev-parse main
  $originMain = Run git rev-parse origin/main
  $resume = $originMain -eq $sha
  # Only a crashed landing that already pushed may leave origin/main at $sha ahead of local main.
  if ($resume -and $target -ne $sha) { throw 'origin/main is at this SHA but land.target is not: stop' }
  if ($localMain -ne $originMain -and -not $resume) { throw 'local main is not at origin/main' }

  $candidate = Join-Path $main ".worktrees/$id"
  if ((Run git -C $candidate rev-parse HEAD) -ne $sha) { throw 'candidate worktree is not at the reviewed SHA' }
  if (Run git -C $candidate status --porcelain) { throw 'candidate worktree is not clean' }

  if (-not $resume) {
    & git merge-base --is-ancestor $originMain $sha
    if ($LASTEXITCODE -ne 0) { throw 'candidate is not a descendant of origin/main: it needs a rebase, which is new work for the reviewer seat' }
    $hits = Run git log "$originMain..$sha" -i --grep='co-authored-by' --grep='generated with' --format=%h
    if ($hits) { throw "attribution match in $hits" }

    $files = @(Get-ChangedPaths "$originMain..$sha")
    if (-not $files) { throw 'empty diff' }
    $seats = (Run git show origin/main:.agents/seats.json) -join "`n" | ConvertFrom-Json
    $high = @($files | Where-Object { $f = $_; @($seats.highPaths.paths | Where-Object { $f -like $_.Replace('**', '*') }).Count })
    $process = @($files | Where-Object { $_ -in 'AGENTS.md', 'CLAUDE.md', 'docs/sdlc.md' -or $_ -like '.agents/*' })
    if ($process -and (Meta $bead 'council.head') -notmatch '^[0-9a-f]{40}$') { throw 'governing Markdown without a recorded council (council.head)' }
    if ($process -and (Run git cat-file -t (Meta $bead 'council.head')) -ne 'commit') { throw 'council.head does not name a commit' }
    $markdownOnly = -not @($files | Where-Object { $_ -notlike '*.md' }).Count
    $exempt = 'review:exempt' -in $labels
    if ($exempt) {
      if (-not $markdownOnly -or $high) { throw 'review:exempt needs a Markdown-only diff outside highPaths' }
      if ((Meta $bead 'exempt.head') -ne $sha) { throw 'review:exempt without the maintainer approval of this exact head' }
    }
    $need = @()
    if ($process -or $high -or 'risk:high' -in $labels) { $need = 'review', 'review2' }
    elseif (-not $exempt) { $need = @('review') }

    function Vendor($m) {
      if (-not $m -or $m -in $seats.never) { throw "model '$m' is missing, unknown or never" }
      $entry = $seats.models.PSObject.Properties[$m]
      if ($null -eq $entry -or -not $entry.Value.vendor) { throw "model '$m' is not in seats.json" }
      $entry.Value.vendor
    }
    $builders = @((Meta $bead 'build.model') -split ',' | ForEach-Object { $_.Trim() } | Where-Object { $_ })
    if (-not $builders) { throw 'build.model is empty' }
    $builderVendors = @($builders | ForEach-Object { Vendor $_ })
    $reviewVendors = @()
    $shared = @()
    foreach ($seat in $need) {
      if ((Meta $bead "$seat.verdict") -ne 'pass' -or (Meta $bead "$seat.head") -ne $sha) { throw "$seat has no pass at $sha" }
      $v = Vendor (Meta $bead "$seat.model")
      if ((Meta $bead "$seat.model") -in $builders) { throw "$seat is a model that built this bead" }
      if ($v -in $builderVendors) { $shared += $seat }
      if ($v -in $reviewVendors) { throw 'the two review seats share a vendor' }
      $reviewVendors += $v
    }
    # docs/sdlc.md section 4, "When two vendors have built": one of two seats may share a builder's vendor.
    $allowed = if ($need.Count -eq 2 -and @($builderVendors | Sort-Object -Unique).Count -eq 2) { 1 } else { 0 }
    if ($shared.Count -gt $allowed) { throw "$($shared -join ' and ') shares a vendor with a builder" }

    $ciPaths = '.github/workflows/check.yml', 'scripts/check.mjs'
    $ciOnMain = @(Run git ls-tree --name-only origin/main -- @ciPaths)
    $ciInCandidate = @(Run git ls-tree --name-only $sha -- @ciPaths)
    if ($ciOnMain -or $ciInCandidate) {
      # The designated run: check.yml, push event, this branch, this SHA; the newest one decides.
      if ($ciInCandidate.Count -ne 2) { throw 'the candidate lacks .github/workflows/check.yml or scripts/check.mjs' }
      $json = (Run gh run list --workflow check.yml --branch "bead/$id" --commit $sha --event push --limit 100 --json databaseId,status,conclusion,headSha,headBranch,event,createdAt) -join "`n"
      $runs = @(@($json | ConvertFrom-Json) | Where-Object { $_.headSha -eq $sha -and $_.headBranch -eq "bead/$id" -and $_.event -eq 'push' } | Sort-Object { [datetime]$_.createdAt } -Descending)
      if (-not $runs) { throw 'no check.yml push run on the exact branch and SHA' }
      $latest = $runs[0]
      if ($latest.status -ne 'completed' -or $latest.conclusion -ne 'success') { throw "newest check.yml run $($latest.databaseId) is $($latest.status) $($latest.conclusion)" }
      $jobs = @(((Run gh run view $latest.databaseId --json jobs) -join "`n" | ConvertFrom-Json).jobs | Where-Object { $_.name -eq 'check' })
      if ($jobs.Count -ne 1 -or $jobs[0].status -ne 'completed' -or $jobs[0].conclusion -ne 'success') { throw "required job check is not green in run $($latest.databaseId)" }
    } else {
      if ($id -eq 'spiwatch-27d.3') { throw 'spiwatch-27d.3 must bring check.yml and scripts/check.mjs and land on its own green run' }
      if (-not $markdownOnly) { throw 'no CI exists and the diff is not Markdown-only' }
      if ((Meta $bead 'preci.head') -ne $sha) { throw 'no CI exists and the maintainer has not allowed this exact head to land before CI' }
    }
    if (-not $target) { Run bd update $id --actor $worker --set-metadata "land.target=$sha" }
  }

  Run git fetch origin
  if ((Run git rev-parse origin/main) -ne $originMain) { throw 'origin/main moved while checking' }
  Assert-NoMainBroken                                # last: after the final fetch and head comparison
  if (-not $resume) { Run git push origin "${sha}:main" }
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
2. Syncs beads and reads the bead fresh (`bd show <id> --json`). A query failure, output that is not a one-element JSON array of this bead, missing `labels` or `labels` that is not a flat array of strings (a string, an object, a nested array, a null or a number element), or missing or non-object `metadata` throws: no stage, pass, approval or target is ever assumed. Every gate uses only this state, never the note written before the run.
3. Checks for `main-broken` with JSON output over every non-closed status and `--limit 0`: a command failure, non-JSON output or an unreadable row throws, and only the bead being landed may appear. `bd list` without `--status` flags, with `--status open` alone, or with its default limit of 50 can miss a repair in `in_progress`, `blocked` or `deferred`. Empty human-readable text is never evidence.
4. Requires the main checkout on `main`, clean, and at `origin/main`, and the candidate a clean, reviewed descendant of the current `origin/main` at exactly `$sha`. A candidate that is not a descendant (because `main` moved) goes back to a builder for a rebase and then to the reviewer seat: a rebase is new work.
5. Scans the exact range pushed for attribution and fails on any match or any `git` failure. Enumerates files as raw NUL-delimited UTF-8 paths with `--no-renames -z` and applies the gates above.
6. Needs the CI described below. `$sha` is the only commit that is ever pushed to `main`.
7. Writes `land.target` first. If that write fails, nothing is pushed. It then fetches once more, refuses if `origin/main` moved, and only after that last fetch and comparison checks `main-broken` again. It pushes `"${sha}:main"`: quoted, because PowerShell reads `$sha:main` as a scope-qualified variable. The push is a plain fast-forward and is never forced. In this bootstrap procedure the push comes before any change to local `main`: a rejected push throws, `origin/main` and local `main` stay where they were, and the bead stays open with `land.target` set.
8. Fast-forwards local `main` with `--ff-only`, sets `land.sha`, closes the bead "Landed <sha>" and syncs. Give `bd` a two-minute wait threshold; it is a progress threshold, not a kill timer: await the real exit of the original `bd sync` and never kill or blindly retry one that may be publishing.

CI, the pre-CI allowance and review exemption are three separate things:

- **Designated CI.** Once `.github/workflows/check.yml` and `scripts/check.mjs` exist on `origin/main` **or in the candidate** (their first introduction, by `spiwatch-27d.3`), every landing needs the newest `check.yml` push run for branch `bead/<id>` at exactly `$sha` completed and green, with its required job `check` green. A missing, pending or failed newest run blocks; an older green run never masks a newer failure, and a green run of any other workflow does not count. The builder pushed that SHA to `bead/<id>` first. `spiwatch-27d.3` defines the workflow path and the job name; these docs follow it.
- **Pre-CI allowance.** While neither file exists on `origin/main` or in the candidate, a landing without CI needs the maintainer's approval of that exact head for that named bead, recorded as `preci.head=<sha>`, and a Markdown-only diff. It waives only CI, never review: process-governing Markdown still needs both council passes. Nobody records it without the maintainer's words on the bead, and it never covers a generic no-CI landing. Its bead records `CI: not yet enabled`, with the candidate's privacy and attribution review done by hand. No run id is invented. The non-landing spike also runs without CI.
- **`spiwatch-27d.3` never takes the allowance.** Its candidate supplies `check.yml` and `scripts/check.mjs`, runs its own privacy and static checks before any branch publication, and lands only on a real green exact-SHA branch run; the script routes it to designated CI. It never hands off `CI: not yet enabled` in place of that run.
- **Review exemption** (`review:exempt` with `exempt.head`) removes only the single review from approved Markdown that governs nothing. It grants no CI allowance.
- Nobody runs the full suite locally in any case.

Superseding an unlanded `land.target` (a rebase after `main` moved, say): only the named runner, on the orchestrator's instruction, with `$retire` and `$reason` filled. Under the same lock and after `bd sync`, the script refuses unless `land.target` equals `$retire`, there is no `land.sha`, and a fresh fetch proves `$retire` is not in `origin/main`'s history (`git merge-base --is-ancestor` exits 1; 0 or anything else refuses). It then clears `land.target` and every review seat's state, keeps `build.model`, moves the bead back to `stage:review`, and records the old target and the reason in a comment. The new head needs new exact-head reviews. Any uncertainty refuses; a landed target is final and is never cleared here.

Recovery after a crash: rerun the same script with the same `$sha`. If `origin/main` is already at `$sha` and the bead's `land.target` is `$sha`, it skips the checks and the push and finishes the local fast-forward, `land.sha`, close and sync. If the push was rejected, nothing moved: fix the cause (a moved `main` means a rebase, then supersede the target as above) and rerun. If the lock file is left behind, step 1 applies. A different `$sha` never resumes.

Cleanup, after the landing and only then: audit the worktree's workers and save their sanitized summary first (`README.md`, "After each worker"). A seat that failed or has no usage file keeps its `.seat/` until audited. Then in each of `.worktrees/<id>` and the reviewer copies run `git status --ignored`; only rebuildable output (`node_modules/`, `dist/`, `*.tsbuildinfo`, an audited `.seat/`) may remain, and anything else ignored is data to move first. Remove each with `git worktree remove <path>` without `--force`, then `git branch -d bead/<id>`.

## When it refuses

Bootstrap hand landing: every refusal throws before the push or leaves `origin/main` and local `main` where they were (the push precedes the local fast-forward). Read the message, fix the cause the way the rows below describe, and rerun the same script; a stale `land.target` is superseded as above, never cleared by hand. The table is for `scripts/land`, once it exists.

| Message | Do |
|---|---|
| main is broken | Wait, or help fix it (`stop-the-line`) |
| land lock held | Another landing runs. Use `--wait`. A lock whose process is gone is taken over automatically |
| does not rebase cleanly | Rebase in the worktree and resolve. A resolution is new work: back to the reviewer seat |
| differs from the reviewed head | Something was written after the pass. The message names the diff; back to the reviewer seat |
| review independence | A reviewer shares a vendor with a builder outside the exception in `docs/sdlc.md` section 4, a reviewer's model built the bead, the two seats share one, a model is unknown or `auto`, or the diff touches `highPaths` with one seat. Get a review from a seat that qualifies |
| `scripts/check --static` failed | Fix it in the worktree; back to the reviewer seat |
| CI failed twice | Read the failed job (`gh run view <run id> --log-failed`). Your bead's code: fix, back to the reviewer. A test your bead doesn't touch: file a bug with the run id, then land again |
| CI did not finish | Run it again; it picks up the same run |
| uncommitted changes | Commit or discard. Never land a dirty tree |
| moved while checks ran | Something committed during the checks. Make sure the work is finished, run it again |
| the push failed | `scripts/land` fast-forwards local `main` before it pushes, so the commit is on local `main` only; the bead stays open. Fix the remote, rerun `node scripts/land.mjs <id>`. Don't push by hand |

After landing, `bd ready --parent <epic>` and say which beads this one released.
