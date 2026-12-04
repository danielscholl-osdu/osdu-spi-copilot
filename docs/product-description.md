# SPI Watch: product description

**Repository:** `osdu-spi-copilot`
**Phase:** design v0.7, 3 December 2026. Implementation has not started.

## What it is

SPI Watch is an experiment. It takes the SPI program concepts proven in the SPI Code ADE and rebuilds them as a GitHub Copilot app canvas extension, to answer two questions:

1. Does the SPI concept work when Copilot owns the conversation and SPI Watch owns the program's facts?
2. How far can a Copilot canvas extension be pushed?

SPI Watch stands alone. It shares code and ideas with spi-code by copying them, never by linking, and it assumes spi-code is not installed.

## Who it's for

OSDU SPI operators and service maintainers who need to connect fleet-level symptoms to service changes, upstream activity and shared environment state, without leaving Copilot.

## The experience

The principal journey is **notice → inspect → establish what is known → ask Copilot → return to work**.

| Need | Experience |
|---|---|
| What needs attention | **Today** separates blocked decisions, work to do, automation and backlog |
| One service | **Service** keeps the selected scope and shows where a fix belongs |
| Shared constraints | **Environment** shows the saved state, the observations behind it and what's uncertain |
| Upstream work | **Upstream** shows stages, ownership and missing evidence |
| Whether a claim holds | **Evidence** shows provenance, observation time, gaps, and a way back |
| A scoped question | **Ask about this** packs the subject and its evidence, lets you edit the question, then **Send** it into the conversation or **Copy** it |

SPI Watch reads the program itself: on request, and every few minutes while its canvas is open. A sweep takes minutes, so it saves each area as it goes and publishes one reading at the end. It reads with the operator's existing `gh` and `glab` sign-in, read-only.

## Principles

- **One domain truth.** The canvas and the agent's tools read the same stored reading, identified by the same key.
- **Evidence before reassurance.** Completeness, freshness, latest attempt, connectivity and action state stay separate.
- **Honest counts.** Exact, at least, or unknown: never a zero that wasn't proven.
- **Stable drafts.** A newer reading never rewrites a question the operator edited.
- **No implied authority.** SPI Watch never writes to the program. Read-only tools don't make the rest of the Copilot session read-only.
- **Push the host, record the result.** Try native Send, session-start context, slash commands and workflows. Log what works and what doesn't.

## Out of scope

Program writes (dispatch, rerun, merge, push, pin, reset), unattended collection while the app is closed, MCP or other clients, the app-scoped extension tier while it's behind a feature flag, and any link to spi-code.

## Success

- The operator scenarios in the [architecture](architecture.md) (§13) run end to end in the app, or a stop rule records why not.
- An operator can identify the subject, evidence age, missing information and next step before handing work to Copilot, from a reading SPI Watch took itself.
- The canvas and tools always agree on which reading they describe.
- A missing source never becomes a zero or an all-clear.
- A [findings log](findings.md) records, with evidence, what the Copilot app can and can't do for a product like this.

## Plan

See the [architecture](architecture.md) and the [development plan](development-plan.md). Slice 0 builds the skeleton and answers the host's process-model questions. Slice 6 settles Send. Slice 2 takes the first live reading.
