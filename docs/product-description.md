# SPI Watch: product description

**Working repository:** `osdu-spi-copilot`  
**Product name:** SPI Watch  
**Phase:** Design, revised after a host-fit spike. Product implementation has not started.  
**Design baseline:** v0.5.1, 4 December 2026 (v0.4 reviewed 3 December 2026; v0.5 council record in [design review](design-review.md)).

## Product intent

Help an OSDU SPI operator understand **what needs attention, why, where a fix
belongs, and what the evidence actually establishes**, without leaving the
GitHub Copilot work surface.

The product carries the useful domain experience from the SPI Code ADE into a
Copilot canvas and domain read tools. It does not recreate the ADE's desktop
shell, chat engine or worktree manager.

## Problem and intended users

Program operators and service maintainers need to connect fleet-level symptoms
to service changes, upstream activity and shared-environment state. A count alone
is insufficient: its source, age, scope, missing evidence and relationship to an
operator decision matter.

The integration should reduce the loss of context between inspecting a program
state and asking Copilot about it. It must not turn a partial reading into an
all-clear, an inference into an observation, or a request for explanation into
authorization to change a system.

| User need | Intended experience |
|---|---|
| Understand program attention | Today separates blocked decisions, work to do, automation and backlog |
| Investigate one service | Service views retain the selected scope and indicate where a later fix belongs |
| Understand shared constraints | Environment shows the saved state, supporting observations and uncertainty |
| Understand upstream work | Upstream distinguishes stages, ownership and missing source evidence |
| Decide whether a claim is supported | Evidence exposes provenance, observation time, gaps and an exact return path |
| Ask a scoped question | Review fixed captured evidence, edit the question and explicitly copy the request |

## First useful experience

The baseline is **recorded reading + Copy request**, not a live operational
console.

1. Choose a saved reading and review its profile, origin, schema and observation
   time. A recorded origin is an unverified claim, not authenticated live truth.
2. Inspect Today or a service and expand a cause in place.
3. Examine the relevant evidence, including gaps and uncertainty, then return
   without losing the reading position.
4. Capture the selected subject and its evidence into a question draft.
5. Edit and review the exact request. New evidence does not silently replace the
   capture or the edited question.
6. Copy the request and choose where to paste it in native Copilot. Copying is
   neither delivery nor permission to edit, dispatch or publish.

One conversation owns one draft slot. A profile switch can suspend that draft
while preserving its original profile and evidence; it does not create another
slot or mix evidence across profiles.

## Product principles

- **One domain truth:** the canvas and read tools consume the same validated
  snapshot, rather than independently reconstructing fleet status.
- **Evidence before reassurance:** completeness, freshness, connectivity, latest
  attempt and action state remain separate.
- **Honest counts:** distinguish exact totals, lower bounds and unknown values.
  Observed rows do not prove a complete fleet-wide total.
- **Stable context:** capture the subject, scope, snapshot identity, observations
  and omissions; require explicit review before replacement.
- **Clear ownership:** SPI owns program facts and semantics; Copilot owns native
  conversations, work sessions, permissions and worktrees.
- **No implied authority:** read-only SPI tools do not make the entire native
  Copilot session read-only or credential-isolated.
- **Useful before live collection:** the recorded baseline remains useful if
  optional live collection or native Send is unavailable.

## Scope and non-goals

The target experience includes Today, Service, Environment, Upstream and Evidence,
with inline details and a reviewed question handoff. The first implementation
slice can be narrower, as specified by the architecture's delivery sequence.

The baseline excludes operational dispatches, reruns, merges, pushes, pins, resets
and maintenance changes. It also excludes an embedded second agent runtime,
replacement native app navigation, automatic repository/worktree creation,
migration of ADE conversations or credentials, and unattended collection while
the app is closed.

The ADE remains the place for privileged work unless a separately approved design
and host evaluation establish an appropriate boundary. No access to its active
SQLite database or existing credentials is assumed.

## Delivery direction

These are proposed stages, not work completed or authorized by this scaffold.
The [architecture](architecture.md#12-design-acceptance-and-later-implementation-gates)
contains their exact exit conditions.

| Stage | Intended outcome |
|---|---|
| A: host-fit spike | **Done.** A real canvas, one recorded snapshot, read tools and the copy-request flow ran in the Copilot app ([results](spike-results.md)) |
| B: read-only slice | Today, one service, Environment and Evidence from an in-process snapshot service with durable drafts, packaged as a plugin |
| C: live Watch | Explicitly authorized collection by one lease-elected extension process, bounded source access and durable recovery |
| D: workflow context | Upstream and remaining views, guides, native-linked handoffs (captured evidence is already immutable from stage B) and native session references |
| E: optional operations | A separate approval and safety design before any domain writes |

Native Send is optional. Its admission, uncertain delivery, provenance and retry
behavior must be established independently; it is not necessary for the recorded,
copy-first baseline.

## Success criteria

An operator can identify the subject, intended destination, evidence age, missing
information and proposed next step before handing work to Copilot. The UI and
tools agree on a reading's identity and claims. Unsupported sources never become
zeros or an all-clear. A draft preserves its edited question and captured evidence
through navigation and newer readings.

For a future implementation, import refusal, persistence, provider reload and
source failure must preserve those guarantees. Live collection must not multiply
because another panel or conversation opens. No baseline action produces an
operational write.

These are acceptance criteria, not claims about the existing HTML study.

## What exists today

The repository contains the architecture, visual specification, standalone
illustrative mock-up, [design-review record](design-review.md),
[host-fit research](host-fit-research.md) and a throwaway host-fit spike
(`spike/`) with its [results](spike-results.md).

The spike showed that, in the Copilot app:

- a user-installed canvas extension can render a recorded SPI reading;
- it can share one snapshot identity with the agent's tools (matched across structured tool and canvas-state reads; the rendered header was not compared);
- the agent can drive the canvas;
- a scoped question can be prepared and copied with its subject, snapshot key and evidence intact (copy taken before editing);
- after the operator edited it, the draft was protected from being overwritten by a question about another service.

Real importing, durable persistence across reloads, collection, native delivery,
marketplace packaging, host permission boundaries and production accessibility
remain unproven. See [visual-design section 11](visual-design.md#11-prototype-validation-evidence)
for the recorded mock-up checks and their limits.
