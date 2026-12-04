# SPI Watch (`osdu-spi-copilot`)

**SPI Watch** is a **GitHub Copilot desktop app canvas extension** for OSDU SPI engineers. It puts a calm, read-only operational panel beside your Copilot conversation so you can inspect fleet health, check source evidence, and hand grounded questions straight to Copilot without leaving the app.

The core split is simple: **SPI Watch owns the fleet's facts; Copilot owns the conversation.** Both the side panel and Copilot's native tools read from the same local SQLite snapshot store and tag every answer with its `SnapshotKey`.

```text
GitHub Copilot app
┌────────────────┬───────────────────────────┬──────────────────────────────────┐
│ App navigation │ Native Copilot chat       │ SPI Watch canvas                 │
│                │                           │ Today · Service · Env · Upstream │
│                │ Your question + evidence  │                                  │
│                │ Copilot tool calls        │ Fleet status & expandable rows   │
│                │ Answer                    │ Evidence & Ask about this        │
│                │                           │                                  │
│                │ Native composer           │ Swept 2m ago · Sweep now         │
└────────────────┴───────────────────────────┴──────────────────────────────────┘
```

**New here? Start with the site:** <https://danielscholl-osdu.github.io/osdu-spi-copilot/>. It explains the extension, what the Copilot app lets you build, and the software factory that builds this, with working demos. The Markdown in this repository is the specification the site explains.

## What SPI Watch gives you

- **Five focused operational views:** **Today** (Blocked, To do, Automation, Backlog, Activity, and a Forks matrix), **Service**, **Environment**, **Upstream**, and first-class **Evidence**.
- **Honest evidence, never fake green:** Counts are explicitly exact (`0`, `2`), a lower bound (`2+`), or unknown (`?`). A failed or expired source never turns into a misleading zero or "All clear."
- **Ask about this:** Pack any service, PR, run, or environment issue with its bounded evidence and timestamps into an editable draft, then **Send** it into your Copilot chat (directly or staged in the composer) or **Copy** it.
- **Copilot tools backed by the same truth:** Ask Copilot *"what's blocked in SPI today?"* in any chat and its tool calls (`spi_brief`, `spi_inspect`, `spi_evidence`) cite the exact snapshot key from the local store.
- **Read-only by design:** Sweeps run locally using your existing `gh` and `glab` sign-in through a strict read-only command allowlist. SPI Watch never merges PRs, pushes branches, triggers workflows, or stores tokens.

## Prerequisites

- **OS:** Windows 11 is the primary tested host for the Copilot desktop app (macOS host parity is not yet verified)
- **GitHub Copilot desktop app** with experimental extensions enabled (`/experimental on`)
- **Node.js 24+** and **pnpm** (the Copilot desktop runtime embeds Node 24)
- **GitHub CLI (`gh`)** and **GitLab CLI (`glab`)**, already signed in to your accounts

## Status and installation

> **Current status:** Design v0.7. Product implementation has not started yet.

Here is what works at each stage:

- **Available today:** Open [docs/prototype.html](docs/prototype.html) directly in a browser (no build or server required) to click through the illustrative visual design study. It predates v0.7 and models imported recordings and copy-only handoff rather than live sweeps and native Send.
- **Slice 0 (first buildable milestone):** Installs the extension skeleton and opens an empty SPI Watch canvas inside the Copilot desktop app.
- **Slices 2–6 (live operator flow):** Adds first-run fleet profile consent, live read-only sweeps, operational views, and **Ask about this** handoff to Copilot.

Once the buildable extension lands, local installation from this repository will follow:

```bash
pnpm install
pnpm build
pnpm run install:user
```

This installs the compiled extension into `~/.copilot/extensions/spi-watch`. To load it in the GitHub Copilot desktop app:

1. Run `/experimental on` if extensions are not already enabled, then ask Copilot to **"Reload my extensions"**.
2. Ask Copilot to **"Open SPI Watch"** and approve the extension when prompted.
3. Once live sweeps land (slice 2+), confirm your fleet profile and read-only hosts in the canvas before the first sweep starts, or ask Copilot *"What's blocked in SPI today?"*.

To remove the local install later (while keeping your local SQLite data folder):

```bash
pnpm run uninstall
```

## Documentation

The full engineering documentation lives in [docs/](docs/README.md) and reads as one connected guide:

1. **[Copilot app research](docs/research.md):** What extensions exist in the Copilot desktop app and what external builders can ship today.
2. **[Product description](docs/product-description.md):** What SPI Watch is, how an SPI engineer uses it, and its core promises.
3. **[Architecture](docs/architecture.md):** Process model, SQLite store, checkpointed sweeps, read-only CLI allowlist, tools, and stop rules.
4. **[Visual and interaction design](docs/visual-design.md):** Screens, responsive layout, host theming, **Ask about this**, failure states, and accessibility.
5. **[Development plan](docs/development-plan.md):** Test layers, local dev loop, and the high-level progression across slices 0–10.
6. **[How we build it (SDLC)](docs/sdlc.md):** Roles, work tracking, cross-vendor reviews, and landing rules.

We also keep a living **[Findings log](docs/findings.md)** recording what the Copilot desktop host handles well and where it pushes back.

## Contributing and license

- **Contributing:** See [AGENTS.md](AGENTS.md) and [docs/sdlc.md](docs/sdlc.md). Because this repository is public, never commit credentials, tokens, email addresses, raw runtime logs, or live operational sweep data.
- **License:** MIT (Copyright 2026, Daniel Scholl; the `LICENSE` file will be added with the slice 0 repository skeleton).
