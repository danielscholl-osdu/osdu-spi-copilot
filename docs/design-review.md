# Design review record

## v0.5 review: 4 December 2026

**Reviewed design:** SPI Watch v0.5, revised after the host-fit spike.
**Scope:** architecture, visual design, product description, prototype, host-fit research and spike results. The spike code was used as evidence only.
**Council:** three seats from three labs, each run read-only through the Copilot CLI at high reasoning effort, using the same rubric as v0.4 (9 = ready for an implementation decision, with explicit, bounded risks and only minor remaining design work). The review stopped after three rounds, the agreed cap; the operator chose not to run a fourth.

| Delegate | Round 1 | Round 2 | Round 3 |
|---|---|---|---|
| Claude Opus 5.5 | 8.7/10 | 9.0/10 | **9.1/10** |
| GPT-6.2 Sol | 8.5/10 | 8.7/10 | **8.7/10** |
| Gemini 4 Neon | 8.6/10 | 9.1/10 | **9.4/10** |

**Outcome:** two of three seats are at or above 9 with no blockers. GPT-6.2 Sol stays at 8.7 with three blockers. All three concern the detailed semantics of features added in v0.5, not the overall architecture. Every finding in rounds 1 and 2 was verified before it was acted on. The round 3 findings below were **applied in v0.5.1** (4 December 2026) **without a further council round**, at the operator's request. v0.5.1 therefore has no council score of its own.

### v0.5.1: how the round 3 findings were applied

| Finding | v0.5.1 change |
|---|---|
| Draft move detection (blocker) | Each process polls its own draft slot as well as the revision key. Adoption writes a move record (kept 30 days), so `draft_moved` is distinguishable from a discard. Unsaved source text stays selectable under the notice (architecture §5, §8; visual design §7). |
| Deferred `pack_context` (blocker) | Synchronous in stage B. Any future deferred variant must commit conditionally on slot, `draftId`, `version`, profile and key. The §5 and §6 descriptions now agree. |
| Store reset (blocker) | A newer schema leads to "update this installation", with no reset. A damaged store offers **Start a new store**, which renames the file to a timestamped backup, lists drafts on a best-effort basis, and refuses if another process holds the file. |
| Main-thread validation | Stored snapshots are loaded in a worker and digest-checked; full validation runs once at import. A stage B check covers latency under a concurrent import. |
| In-flight limit | Applies to host calls only. Separate per-canvas loopback limits; `extension_busy` UI state added. |
| Raw recordings | Marked `placement: "operator-assigned"`; cross-profile refusal when no service overlaps the target fleet. |
| Context comparison | Key and version re-check on accept; revision shown separately from observation time; **older observation** label; neutral "Another reading is available" wording. |
| Preferences | A conversation row independent of drafts; per-user last-used profile listed in §10. |
| Gates | Cross-conversation notices, move, and comparison or import races run off-host when the host runs one process at a time; check 6 aligned. |
| Wording | Diagram "(assumed)", app-bridge claim marked as documented, stream and old-panel evidence narrowed, spike results table scoped to the first run, and the other nits. |

### Round 3 findings (as raised)

Blockers (GPT-6.2 Sol; the other two seats raised the same three areas as should-fix items):

1. **Draft move detection.** Cross-process polling watches snapshot keys only, so a source panel cannot tell `draft_moved` from a discard, and its unsaved text has no defined recovery. A move record or tombstone is needed, plus a poll of the draft slot.
2. **Deferred `pack_context`.** Completion is not bound to the original slot, draft version, profile and snapshot, so a late result could overwrite or resurrect a draft. Either make completion conditional or keep preparation synchronous in stage B. §5 and the §6 operations table also disagree.
3. **Store reset.** It cannot list drafts from an unreadable store and has no coordination with other open connections. A "newer" store should lead to "update SPI Watch", not reset. Reset should be offered only for a damaged store: rename it as a backup rather than delete it, and list drafts on a best-effort basis.

Should fix (consensus):

- Snapshot validation on load and poll also needs to stay off the main thread, or stored snapshots must be trusted by digest.
- Define what the 4-call in-flight limit counts, and add an `extension_busy` UI state.
- The raw-recording fallback needs an "operator-assigned placement" label and a cross-profile refusal rule.
- The context comparison needs the same stale-candidate re-check as import, with revision distinguished from observation time.
- Keep conversation preferences separate from draft rows, and list the per-user last-used profile in §10.
- Run the cross-conversation notification checks off-host when the host runs one process at a time, and align check 6 with that.
- Smaller wording fixes, listed in the round 3 reviews.

### What the review does not establish

It is not production approval, a security sign-off or evidence of implementation. Host behavior rests on one spike run on one Windows machine ([spike-results.md](spike-results.md)). The prototype is unchanged from v0.4 (SHA-256 `56941ae4…b28cb`); its known departures from v0.5 are listed in visual-design §11.

---

## v0.4 review (historical)

**Reviewed design:** SPI Watch v0.4  
**Review date:** 3 December 2026  
**Scope:** Architecture, visual/interaction design and standalone HTML study.  
**Outcome:** Ready for an implementation decision on the recorded-reading,
copy-first baseline; no integration build was performed.

## Final council scores

Three reviewer agents examined the complete package in separate contexts. Their
concrete model IDs were not exposed in the available metadata, so this is not
verified multi-model consensus or independent production certification.

| Design-readiness dimension | Reviewer 1 | Reviewer 2 | Reviewer 3 |
|---|---:|---:|---:|
| Architecture and ownership clarity | 9.2 | 9.2 | 9.2 |
| Domain, evidence and consistency semantics | 9.3 | 9.3 | 9.3 |
| Visual/interaction and failure-flow completeness | 9.0 | 9.0 | 9.1 |
| Decision readiness, feasibility and risk containment | 9.0 | 9.0 | 8.8 |
| **Overall** | **9.1/10** | **9.1/10** | **9.1/10** |

Overall scores are equal-weight means of the four dimensions, rounded to one
decimal. These are qualitative reviewer judgments, not calibrated probabilities.

The rubric defines 9 as ready for an implementation decision, with explicit,
bounded risks and only minor remaining design work. The previous design-only
round scored 8.8/10 from each reviewer. An earlier 7.4/10 review mixed design and
implementation readiness and is not directly comparable.

## Gaps closed in v0.4

- The recorded-reading baseline and future live layout are visibly separate, with
  mode-appropriate actions and historical rather than current reassurance.
- Partial action totals use explicit lower bounds, distinct from observed rows.
- Five entry/recovery frames show preview, acceptance, refusal, profile switch
  and an absent subject.
- The single conversation-owned draft slot has explicit keep-and-switch, cancel,
  suspension and discard rules.

All three reviewers reported no remaining material design blocker for the stated
baseline. Recording origin remains an unverified claim and must not be presented
as authenticated live provenance.

## What the review does not establish

The review does not prove host fit, real import/profile persistence, live
collection, native message delivery, cross-process recovery, SQLite packaging,
security isolation or production accessibility. Reported mock-up checks are
bounded design-study evidence, not implementation results.

The [architecture's implementation gates](architecture.md#12-design-acceptance-and-later-implementation-gates)
remain applicable. The [visual design](visual-design.md#11-prototype-validation-evidence)
records the checks that were performed and the limits that remain.

## Artifact provenance

The architecture, visual design and HTML study were carried into this repository
from the reviewed v0.4 design package. The architecture's machine-specific
reference-checkout path was made portable; the prototype was copied unchanged.
The README and product description are repository orientation documents derived
from that design, not an additional scored review round.

Reviewed prototype SHA-256:

```text
56941ae4c61fd447983a3c61556aee5a881718053eacfeacaac990e2995b28cb
```

This identifies the reviewed artifact's exact bytes, including line endings.
Future edits or checkout line-ending conversions can change the hash without
representing a new council review.

The final review round ended at the user's request. Repository setup did not
reopen the design review or authorize implementation.
