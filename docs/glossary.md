# Glossary

| Field | Value |
|---|---|
| Status | Current |
| Last verified | 11 December 2026 |
| Process-governing | No |
| Read when | A word below appears and its meaning matters to the change |
| Index | [docs/README.md](README.md) |

## Words with more than one meaning

Say which meaning you intend. In a bead, brief or review, use the qualified form in the right column.

| Word | Meanings | Write |
|---|---|---|
| maintainer | 1. The one human who decides intent, approves plans and accepts outcomes ([sdlc §1](sdlc.md#1-roles)). 2. Older docs sometimes use it for the person using the canvas | *maintainer* for 1 only. The canvas user is the *operator* |
| operator | The person using SPI Watch in the Copilot app | *operator* |
| sweep | 1. One collection run over the 11 areas ([architecture §3](architecture.md#sweeps)); the word in code, tools (`spi_sweep`) and the store (`sweeps`). 2. The per-epic bead that collects non-blocking polish ([sdlc §3](sdlc.md#special-bead-types)). The canvas never says *sweep*; it says *read* and **Refresh** | *sweep* for 1; *sweep bead* for 2 |
| checkpoint | 1. An area's result written to `area_cache` during a sweep ([architecture §3](architecture.md#sweeps)). 2. A decision bead that needs the maintainer's eyes or machine ([sdlc §3](sdlc.md#special-bead-types)). 3. The slice-end check named in a slice row ("slice 6 checkpoint") | *area checkpoint*; *checkpoint bead*; *slice N checkpoint* |
| host | 1. The Copilot desktop app running the extension. 2. A forge hostname in a profile (`github.com`, a GitLab host). 3. The HTTP `Host` header. 4. spi-code's `packages/host` | *the host app*; *forge host*; *`Host` header*; *spi-code `packages/host`* |
| reading | 1. A published snapshot as the operator sees it. 2. The act of collecting, in canvas words ("Reading 5 of 11") | *reading* for 1; *read* for 2 |
| vendor | The company behind a model, from the `vendor` field in [.agents/seats.json](../.agents/seats.json), never from what a model says about itself. A reviewer's vendor must differ from the builder's | *vendor* |

## Product

| Term | Meaning | Defined in |
|---|---|---|
| SPI Watch | The read-only canvas extension this repository builds | [README](../README.md) |
| spi-code | The standalone ADE (Agentic Development Environment) SPI Watch copies code from. No runtime or build link | [architecture D1](architecture.md#decisions) |
| profile | A named fleet: stack repository, forge hosts, the operator's account on each | [architecture §3](architecture.md#profile) |
| area | One of the 11 collection units (`fleet`, `github`, `runs`, `approvals`, `lifecycle`, `details`, `upstream`, `radar`, `template`, `auth`, `security`) | [architecture §3](architecture.md#sweeps) |
| snapshot | One published, immutable reading: view, facts and reads | [architecture §4](architecture.md#4-store) |
| `SnapshotKey` | `{profileId, epoch, revision}` carried by every tool result, canvas fetch and context record | [architecture §5](architecture.md#5-identity-and-consistency) |
| epoch | Changes only when the store is recreated | [architecture §5](architecture.md#5-identity-and-consistency) |
| revision | Monotonic snapshot number within an epoch, allocated by the store | [architecture §5](architecture.md#5-identity-and-consistency) |
| `observedAt`, `freshUntil`, `evaluatedAt` | When an area was read, when it expires and when the answer was calculated. Evidence can expire without a new key | [architecture §5](architecture.md#freshness-between-publications) |
| lease, fence | The store row that makes one process the collector for a profile; the fence number every collector write is checked against | [architecture §3](architecture.md#sweeps) |
| subject, `subjectId` | The thing a card or question is about; its kind plus natural key | [architecture §5](architecture.md#subject-identity) |
| context record | Immutable packed evidence with its `SnapshotKey`, made by `spi_pack_context` | [architecture §7](architecture.md#7-ask-copilot) |
| count kinds | exact (`3`), lower bound (`2+`), unknown (`?`). A missing source is never `0` | [architecture §5](architecture.md#evidence-and-count-rules-carried-over-unchanged) |

## Canvas

| Term | Meaning | Defined in |
|---|---|---|
| rail | The five status tiles: Upstream, Sync, Integration, Main, Env. A display, not navigation | [visual design §5](visual-design.md#rail) |
| tile | One rail cell | [visual design §5](visual-design.md#rail) |
| Inbox, Forks, Activity | The three tabs | [visual design §2](visual-design.md#2-information-architecture) |
| card | One item in a tab; opens in place to show evidence | [visual design §5](visual-design.md#5-screen-designs) |
| Sources | The panel behind the time chip: per-source, per-area read state and **Refresh** | [visual design §5](visual-design.md#sources) |
| Ask Copilot | The one-press button that hands a card's question and evidence to the chat. Replaces "Ask about this" | [visual design §6](visual-design.md#6-ask-copilot) |
| Send | The host call that delivers Ask Copilot's message. Variants A, B, C | [architecture §6](architecture.md#boundary-features-to-push) |
| Copy | The fallback when Send is unavailable | [visual design §6](visual-design.md#6-ask-copilot) |

## Host

| Term | Meaning | Defined in |
|---|---|---|
| session extension | An extension started per conversation via `joinSession`. The tier SPI Watch uses | [research §2](research.md#2-the-two-extension-tiers) |
| app-tier extension | Bundled first-party extensions; external ones are behind a feature flag | [research §2](research.md#2-the-two-extension-tiers) |
| canvas | A webview the extension opens with `createCanvas`, served from loopback | [research §4.2](research.md#42-loopback-server-bootstrap-and-streaming) |
| bundled CLI, extension runtime | The Copilot CLI that runs extensions inside the app. Windows probes saw `1.0.119-3` on app 1.6.1 and `1.0.124-3` on 1.7.0 | [development plan §3](development-plan.md#toolchain-and-versions) |
| protocol | The SDK wire protocol version. The app speaks 4 | [development plan §3](development-plan.md#toolchain-and-versions) |

## Factory

| Term | Meaning | Defined in |
|---|---|---|
| bead | One unit of work in the bead database | [sdlc §3](sdlc.md#3-beads) |
| epic | A bead that groups a slice's work | [sdlc §2](sdlc.md#2-lifecycle) |
| slice | One step of the build plan, run as an epic | [development plan §5](development-plan.md#5-slices) |
| seat | A role bound to a model and its vendor | [.agents/seats.json](../.agents/seats.json) |
| council | Several reviewers from different vendors on one change | [sdlc §4](sdlc.md#4-risk-and-review) |
| process-governing | `AGENTS.md`, `CLAUDE.md`, `.agents/**`, `docs/sdlc.md`. Changes need the council and two exact-head passes. A `packages/*/AGENTS.md` is not process-governing | [AGENTS.md](../AGENTS.md), [engineering §0](engineering.md#0-precedence) |
| L0 to L6 | Test layers | [development plan §2](development-plan.md#2-test-layers) |

## ID schemes

| Prefix | Names | Lives in |
|---|---|---|
| D | Architecture decisions | [architecture, Decisions](architecture.md#decisions) |
| A | Command allowlist patterns | [architecture §3](architecture.md#credentials-and-the-command-allowlist) |
| C | Checks the tests aim at | [architecture §12](architecture.md#12-checks) |
| S | Goal 1 scenarios | [architecture §13](architecture.md#13-goal-1-scenarios-and-stop-rule) |
| Q | Open questions | [architecture §14](architecture.md#14-open-questions) |
| E | Engineering rules | [engineering](engineering.md) |
| ST | Reading, extension and store states | [visual design §7](visual-design.md#7-reading-and-failure-states) |
| F | Findings | [findings](findings.md) |

IDs are stable. New items append; a removed item keeps its number and says what replaced it. Cite IDs, not section numbers, in beads and reviews.
