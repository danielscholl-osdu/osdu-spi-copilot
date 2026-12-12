# The SPI Watch site

The public site for this repository, published to GitHub Pages at
<https://danielscholl-osdu.github.io/osdu-spi-copilot/>.

The Markdown in `docs/` and `.agents/` is the specification, written for the agents that build
SPI Watch. This site is the human side of the same material: what the agents will build, how
and why, set out so a person can understand the plan well enough to approve it.

The site (`site/**` and `.github/workflows/pages.yml`) is made outside the factory.
Site-only commits go straight to `main` with no bead and no review seat
([AGENTS.md](../AGENTS.md), rule 1), and `pages.yml` publishes the site on every push to
`main` that touches it. Everything else in the repository changes through the factory.

## Build and preview

No dependencies. Node 22 or later.

```sh
node site/build.mjs                                   # writes site/dist
python3 -m http.server 8080 --directory site/dist     # the demos are ES modules, so serve it
```

The build checks internal links, anchors and local assets. It runs
`node site/check-canvas.mjs` to cross-check the study's counts, source gaps, alerts,
refresh and the scope of each sample question. It also runs `node site/check-findings.mjs`
to compare the finding IDs, open question count and verification date with `docs/findings.md`.
Review the verdicts, experiments and demo copy by hand when the log changes. The check
does not compare the meaning of the two texts.

## Layout

| Path | What |
|---|---|
| `build.mjs` | Renders every page into `dist/` and checks links |
| `src/layout.mjs` | The shell: stage strip, navigation, footer. The project's place on the roadmap is stated once, here, in `ROADMAP` |
| `src/pages/*.mjs` | One module per page: `page` (title, description, footer) and `body()` |
| `src/ui/*.mjs` | The interactive demos plus `icons.mjs` (inline SVG brand mark and icons). Each demo exports `initial`, `render(state)` and `actions`; the build calls `render` for the first paint and the browser runs the same module |
| `src/ui/mount.mjs` | Wires a demo's `data-act` controls to its actions |
| `src/data/findings.mjs` | The findings and open questions, mirrored from `docs/findings.md` |
| `src/assets/site.css` | Tokens, shell, utilities (one declaration each), demo components |
| `src/pages/study.mjs`, `src/assets/study.css` | The standalone working paper. The Study link in the roadmap bar opens `study.html` |
| `src/assets/spi-watch-study-v*.pdf`, `src/assets/study.png` | A dated print edition and the paper's 1200 × 630 link preview |
| `src/assets/spi-watch.png` | 1200 × 630 social preview using the homepage canvas and brand mark |
| `src/assets/film/the-line.en.vtt` | English captions timed to the one-minute film |
| `src/assets/*icon*.png` | PNG favicon for browsers without SVG favicons, and an opaque square touch icon, both rendered from the brand mark in `icons.mjs`. Re-render them if the mark changes |

## Updating the study

The paper records what was known on its publication date. Its source links point at
specific revisions. Keep the publication date, version, references, preview and download
in step. Preserve earlier PDFs when publishing another edition.

Print the rendered article from its public URL (or a local proof mapped to that URL)
so links inside the PDF stay public. Use Letter paper, 100% scale, background graphics on and browser headers and footers off.
Check that every page breaks cleanly with no orphaned headings or split figures.
The site build checks that the download exists. Compare the PDF with the HTML by hand.

## Where the facts come from

- The seats table and the models in the walkthrough and landing simulation are read from `.agents/seats.json`
  at build time.
- `src/data/findings.mjs` mirrors `docs/findings.md`. Keep them in step, but in separate
  commits: `docs/findings.md` is not a site path, so its change follows the factory rules.
- Everything else restates `docs/`. When a page and the specification disagree, the
  specification governs implementation and the maintainer resolves the disagreement; until then the page is the bug.

## Rules the pages follow

- **State the project phase once, and tag empirical claims accurately.** `ROADMAP` in
  `layout.mjs` is the one source: the top bar, the home roadmap, How we plan and the factory's build plan read it. The `now` entry names the active `slice`, which must sit inside its tag's range, or the build fails. Empirical findings and host capabilities carry explicit tags
  (Observed, Inspected, Documented, Measured, Unverified, Unproven). Inspected means read from the installed app or SDK source, not public docs; Measured marks a timing or count. Unverified marks a claim still to test in the desktop app. A finding can carry several tags. Its outcome (Works, Limit or Unproven) describes what the result means for SPI Watch. Simulations say so clearly.
- **Brand color bridge:** GitHub Primer neutrals for chrome, OSDU deep petrol and emerald for
  domain identity and verified states, Azure blue for links and primary actions, and Copilot
  violet sparingly for chat, agent tools, and AI model seats.
- **Solid means read, saved, or built. Dashed means not read, refused, not published, or not built yet.**
- **Amber** means partial or unknown for evidence; elsewhere it marks a human approval gate.
  Red is for a stop. Emerald teal is for what holds.
- **Monospace** is for evidence and its labels: counts, revisions, timestamps, and tags.
- **"Model provider", not "vendor".** Copilot offers models from several providers. The
  repository's files say vendor; the site says provider.
- Direct, plain American engineering prose. No em-dashes; define project-specific terms where
  a reader first meets them.
