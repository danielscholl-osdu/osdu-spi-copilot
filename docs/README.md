# SPI Watch documentation

This folder is the engineering guide for the SPI Watch team. Read it in order: each document builds on the one before it, moving from what the GitHub Copilot desktop platform allows, to what we are building, to how we will build and verify it.

## Reading order

| # | Document | Question it answers |
|---|---|---|
| 1 | **[Copilot app research](research.md)** | What kind of extensions does the GitHub Copilot desktop app support, how do first-party features (ADO, Word, Excel, PowerPoint, PDF) work, and what can external builders actually ship today? |
| 2 | **[Product description](product-description.md)** | Given those platform boundaries, what is SPI Watch, how does an SPI engineer use it day to day, and what are its core promises? |
| 3 | **[Architecture](architecture.md)** | How is SPI Watch built under the hood: process model, copied `spi-code` modules, checkpointed sweeps, SQLite store, snapshot identity, read-only CLI allowlist, tools, security, and stop rules? |
| 4 | **[Visual and interaction design](visual-design.md)** | What do the screens, responsive breakpoints, host theme tokens, **Ask about this** panel, failure states, and accessibility rules look like? |
| 5 | **[Development plan](development-plan.md)** | How do we test outside and inside the Copilot desktop app, and what is the high-level progression across slices 0 through 10? |
| 6 | **[Engineering rules](engineering.md)** | How is code laid out, how do errors travel, how are routes, tests and CI workflows written? |
| 7 | **[How we build it (SDLC)](sdlc.md)** | How does day-to-day execution work: human and agent roles, bead-based work tracking, cross-vendor review tiers, and landing rules? |

## Living log and visual study

- **[Findings log](findings.md):** Running, evidence-backed ledger of what the Copilot desktop host allows and restricts as we build through the slices.
- **[Interactive mock-up](prototype.html):** Preserved v0.4 clickable visual design study (illustrative data; predates live sweeps and native Send).
