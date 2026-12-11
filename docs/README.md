# SPI Watch docs: index

The specification agents build from. People start at the [site](https://danielscholl-osdu.github.io/osdu-spi-copilot/). Roles and rules: [AGENTS.md](../AGENTS.md). Terms and ID prefixes: [glossary](glossary.md).

## Which file wins

1. Process-governing files (`AGENTS.md`, `.agents/**`, [sdlc.md](sdlc.md)) win on process.
2. [visual-design.md](visual-design.md) wins on the canvas. [product-description.md](product-description.md) still describes an earlier canvas; do not build screens from it.
3. [engineering.md](engineering.md) wins on how code, tests and CI are written; [architecture.md](architecture.md) on what is built.
4. Host facts: [findings.md](findings.md) for what was observed, [research.md](research.md) for how the host works.

## Files

| File | Status | Holds |
|---|---|---|
| [architecture.md](architecture.md) | Current | Decisions (D), process model, packages, copy map, sweeps, allowlist (A), store, `SnapshotKey`, tools, Send variants, loopback baseline, recovery, checks (C), scenarios (S), open questions (Q) |
| [visual-design.md](visual-design.md) | Current | The canvas: rail, tabs, layout widths, tokens, words, Ask Copilot, reading and failure states (ST), accessibility |
| [engineering.md](engineering.md) | Current | Code structure, loopback server, error codes, renderer, tests, CI (E) |
| [development-plan.md](development-plan.md) | Current | Test layers L0 to L6, dev loop, commands, toolchain and pinned versions, diagnostics, slices, CI, risks |
| [sdlc.md](sdlc.md) | Current, process-governing | Roles, lifecycle, beads, risk and review tiers, landing, stop the line |
| [research.md](research.md) | Current | Extension tiers, how first-party canvases work, the blueprint for a third-party canvas, packaging, public sources |
| [findings.md](findings.md) | Current, living | Host findings (F), each with how it was established |
| [glossary.md](glossary.md) | Current | Terms, words with several meanings, ID prefixes |
| [product-description.md](product-description.md) | Stale for the canvas | Why SPI Watch exists, promises, out of scope. Not for screens |
| [prototype.html](prototype.html) | Superseded | An early clickable study. Not the design |

## By task

| Task | Read |
|---|---|
| Any code bead | [engineering](engineering.md), then the package's `AGENTS.md` once it exists, then the sections below |
| Canvas or renderer | [visual design](visual-design.md); [engineering §3](engineering.md#3-renderer); architecture D7 |
| Loopback server or routes | [architecture §8](architecture.md#8-canvas-and-transport); [engineering §2](engineering.md#2-loopback-server); [research §4.2](research.md#42-loopback-server-bootstrap-and-streaming) |
| A tool | [architecture §6](architecture.md#6-agent-surface); [engineering §6](engineering.md#6-package-agentsmd), Adding a tool |
| Collector or exec | [architecture §3](architecture.md#3-readings) (allowlist A1 to A8); [engineering §1](engineering.md#1-code-structure) |
| Store, leases, snapshots | [architecture §4, §5, §11](architecture.md#4-store) |
| Ask Copilot and Send | [visual design §6](visual-design.md#6-ask-copilot); [architecture §6](architecture.md#boundary-features-to-push), Send variants |
| Copying from spi-code | [architecture §2](architecture.md#2-what-is-copied-and-what-is-not); `AGENTS.md` rule 5 |
| Tests or a test layer | [development plan §2](development-plan.md#2-test-layers); [engineering §4](engineering.md#4-tests); checks C1 to C14 |
| CI or a workflow | [engineering §5](engineering.md#5-ci); [development plan §6](development-plan.md#6-ci) |
| A dependency or version | [development plan §3](development-plan.md#toolchain-and-versions) |
| A host behavior | [findings](findings.md), then [research](research.md) |
| Review | `.agents/skills/bead-review/SKILL.md`; the files for the task above |
