# SPI Watch (`osdu-spi-copilot`)

**SPI Watch** is a planned read-only panel for the GitHub Copilot desktop app. It shows what needs attention across the Azure SPI Services, the Azure forks of OSDU, and hands Copilot the evidence behind it.

It is also an experiment: how far can a Copilot canvas extension be pushed, and can a factory of AI agents build it, with one person deciding intent and approving outcomes?

**Status:** planning and design. No product code yet.

## Where to read

| You are | Go to |
|---|---|
| **A person** | **The site: <https://danielscholl-osdu.github.io/osdu-spi-copilot/>**. The product, the design, what the Copilot app allows, and how the factory works, with live demos |
| **An agent** | [`AGENTS.md`](AGENTS.md), then [`docs/`](docs/README.md) and [`.agents/`](.agents/) |

The two are written for different readers. The site explains, for people. The Markdown in `docs/` and `.agents/` is the specification the agents build from: dense, exact and not meant as an introduction. Anyone can read either, but start with the one written for you.

## What it will do

```text
GitHub Copilot app
┌────────────────┬───────────────────────────┬──────────────────────────────┐
│ App navigation │ Your Copilot conversation │ SPI Watch                    │
│                │                           │ Rail: five status tiles      │
│                │ Question + evidence       │ Inbox · Forks · Activity     │
│                │ Tool activity             │ Cards open in place          │
│                │ Answer                    │ Evidence · Ask Copilot       │
└────────────────┴───────────────────────────┴──────────────────────────────┘
```

- **A status rail** across the pipeline: Upstream, Sync, Integration, Main, Env.
- **Three tabs**: Inbox (decisions waiting on you), Forks, and Activity.
- **Honest counts.** A number is exact, a lower bound (`2+`) or unknown (`?`). A source that could not be read never shows as zero or green.
- **Ask Copilot.** One press puts a grounded question, with its evidence, in your conversation.
- **Read-only.** It reads GitHub and GitLab through your existing `gh` and `glab` sign-in and never writes to them.

## Trying it

Nothing to install yet. When the first build lands (slice 0), it will install from this repository:

```bash
pnpm install --ignore-scripts
pnpm build
pnpm run install:user
```

That copies the extension to `~/.copilot/extensions/spi-watch`. Then, in the Copilot app, ask Copilot to reload your extensions and open SPI Watch. `pnpm run uninstall` removes it and keeps your data.

You will need the GitHub Copilot desktop app, Node.js 24 with pnpm, and the `gh` and `glab` CLIs signed in.

## Contributing

Product changes are made by the agent factory through beads, and the maintainer approves them. Start with [`AGENTS.md`](AGENTS.md). The repository is public: never commit credentials, tokens, email addresses or live operational data.

## License

MIT. Copyright 2026, Daniel Scholl. The `LICENSE` file arrives with the slice 0 skeleton.
