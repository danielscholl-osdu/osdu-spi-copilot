# OSDU SPI Copilot

Home of **SPI Watch**, an experiment that rebuilds the SPI program's domain views and evidence model as a GitHub Copilot app canvas extension, and records how far the Copilot app can be pushed.

SPI Watch reads the program itself through the operator's `gh` and `glab` sign-in, read-only. It shares code and concepts with spi-code by copying them; it has no link to spi-code at runtime or build time.

**Status: design v0.7. No product code yet.** Work is tracked in beads (`bd`, prefix `spiwatch`); next is the slice 0 epic ([plan §4](docs/development-plan.md)). `spike/` and `spike2/` are throwaway host probes.

## Start here

| Document | Purpose |
|---|---|
| [Product description](docs/product-description.md) | What SPI Watch is for, the experience, principles and scope |
| [Architecture](docs/architecture.md) | Decisions, shape, readings, store, agent surface, security, checks, scenarios and stop rule |
| [Development plan](docs/development-plan.md) | Test layers, dev loop, work tracking, slices 0–10 |
| [Findings log](docs/findings.md) | What the Copilot app can and can't do, with evidence |
| [Visual and interaction design](docs/visual-design.md) | Screens, evidence semantics, accessibility (partly superseded by v0.7) |
| [Interactive mock-up](docs/prototype.html) | Clickable design study with illustrative data |
| [Spike 1 results](docs/spike-results.md) | Session-tier host fit |
| [Spike 2 run sheet](spike2/RUN-SHEET.md) | App-tier probe (blocked by a feature flag) |
| [Host-fit research](docs/host-fit-research.md) | Extension model, gaps and sample repositories |
| [Design review](docs/design-review.md) | Council record for v0.4 and v0.5 (historical) |

## Explore the mock-up

Open `docs\prototype.html` in a browser. No server or build is needed. All data is illustrative, and the mock-up predates v0.7: it imports recordings and only copies requests.

## Repository layout

```text
README.md
docs\      design, plan, findings, prototype, spike records
spike\     spike 1: session-tier probe (throwaway)
spike2\    spike 2: app-tier probe (throwaway)
```

Do not commit credentials, tokens, raw runtime logs or live operational data.
