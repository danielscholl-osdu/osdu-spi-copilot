# The SPI Watch site

The public site for this repository, published to GitHub Pages at
<https://danielscholl-osdu.github.io/osdu-spi-copilot/>.

The Markdown in `docs/` and `.agents/` is the specification, written for the agents that build
SPI Watch. This site is the human side of the same material: what the agents will build, how
and why, set out so a person can understand the plan well enough to approve it.

The site is made outside the factory. It needs no bead and no review seat, and
`.github/workflows/pages.yml` publishes it on every push to `main` that touches it. The
extension itself is still built only through the factory.

## Build and preview

No dependencies. Node 22 or later.

```sh
node site/build.mjs                                   # writes site/dist
python3 -m http.server 8080 --directory site/dist     # the demos are ES modules, so serve it
```

The build fails on a broken internal link or anchor.

## Layout

| Path | What |
|---|---|
| `build.mjs` | Renders every page into `dist/` and checks links |
| `src/layout.mjs` | The shell: stage strip, navigation, footer. The project's stage is stated once, here |
| `src/pages/*.mjs` | One module per page: `page` (title, description, footer) and `body()` |
| `src/ui/*.mjs` | The four demos. Each exports `initial`, `render(state)` and `actions`; the build calls `render` for the first paint and the browser runs the same module |
| `src/ui/mount.mjs` | Wires a demo's `data-act` controls to its actions |
| `src/data/findings.mjs` | The findings and open questions, mirrored from `docs/findings.md` |
| `src/assets/site.css` | Tokens, shell, utilities (one declaration each), demo components |

## Where the facts come from

- The seats table and the models in "Try to land a change" are read from `.agents/seats.json`
  at build time.
- `src/data/findings.mjs` mirrors `docs/findings.md`. Change them together.
- Everything else restates `docs/`. When a page and the specification disagree, the
  specification is right and the page is the bug.

## Rules the pages follow

- **Every claim says how far it has got.** Pages and sections carry a tag: Designed, Planned,
  Observed, Documented, Measured, Unproven or Illustrative. A demo says it is a simulation.
- **Solid means read, saved or built. Dashed means not read, refused or not built yet.**
- **Amber** means partial or unknown for evidence; elsewhere it marks something waiting on a
  person. Red is for a stop. Teal is for what holds.
- **Monospace** is for evidence and its labels: counts, revisions, times, tags.
- **"Model provider", not "vendor".** Copilot offers models from several providers. The
  repository's files say vendor; the site says provider.
- Plain words. A term the reader has not met is defined where it first appears on the page.
