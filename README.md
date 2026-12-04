# OSDU SPI Copilot

Design-first home for **SPI Watch**, a proposed evidence-aware OSDU SPI integration
for the GitHub Copilot desktop app.

SPI Watch brings the SPI program's domain model, readings, evidence and focused
questions into a Copilot canvas. Copilot continues to own conversations, coding
sessions, permissions and worktrees. The existing SPI Code ADE remains available
for privileged operations.

**Current status: documentation and an illustrative mock-up only.** There is no
installed extension, importer, collector, application package or live integration
in this repository.

## Start here

| Document | Purpose |
|---|---|
| [Product description](docs/product-description.md) | Problem, users, intended experience, scope and delivery boundaries |
| [Architecture](docs/architecture.md) | Ownership, reuse seams, snapshot contracts, security limits and implementation gates |
| [Visual and interaction design](docs/visual-design.md) | Screens, evidence semantics, draft lifecycle, recovery and accessibility |
| [Interactive mock-up](docs/prototype.html) | Standalone, clickable design study with illustrative data |
| [Design review](docs/design-review.md) | v0.4 council results, review scope and remaining uncertainties |
| [Host-fit research](docs/host-fit-research.md) | Copilot extension model, design gaps and sample repositories |
| [Spike run sheet](docs/spike-results.md) | Host-fit probes to run in the app, with a results table |
| [Development plan](docs/development-plan.md) | Test layers, dev loop, in-app verification and stage B slices |

The v0.5 design, revised after a host-fit spike in the Copilot app, was scored for design
readiness by a three-lab council over three rounds. Final scores: **Claude Opus 5.5 9.1,
GPT-6.2 Sol 8.7, Gemini 4 Neon 9.4**. The round 3 findings, including three detailed-semantics blockers, were applied as
**v0.5.1** without another round (see the [design review](docs/design-review.md)).
This is not production approval.

## Explore the mock-up

Open `docs\prototype.html` locally in a browser. No server, dependency installation
or build is required.

Start with **Recorded reading**, inspect Today and Evidence, then open
**Entry & recovery**. **Future live layout** is a separately selected simulation.
The architecture and visual-design links stay beside the HTML file.

All data is illustrative. The mock-up does not import files, connect sources,
launch agents, send messages or perform program operations. Drafts remain in page
memory and disappear on reload. **Copy request** writes to the clipboard only
when explicitly selected; it does not send anything.

## Repository layout

```text
README.md
.gitignore
docs\
  product-description.md
  architecture.md
  visual-design.md
  prototype.html
  design-review.md
  host-fit-research.md
  spike-results.md
  development-plan.md
spike\           throwaway host-fit spike extension (see spike\README.md)
```

The architecture's source map refers to the separate `spi-code` ADE repository.
Its implementation has not been copied or vendored here.

## Implementation boundary

The proposed first useful experience is **recorded readings plus a reviewed,
copyable question**. Live collection, native message delivery and operational
writes are not baseline requirements.

When implementation is explicitly authorized, begin with the bounded host-fit
spike in [architecture section 12](docs/architecture.md#12-design-acceptance-and-later-implementation-gates).
Keep real observations separate from simulated behavior and record any host
limitations rather than treating the mock-up as implementation evidence.

Do not commit credentials, private source exports or live operational data.
