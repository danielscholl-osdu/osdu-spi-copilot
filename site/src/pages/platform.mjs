// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO } from '../layout.mjs';
import { e } from '../ui/html.mjs';
import { icon } from '../ui/icons.mjs';

export const page = {
  slug: 'platform',
  title: 'Platform capabilities',
  description: 'What an external developer can build in the GitHub Copilot app today: Session vs. App extensions, patterns from first-party plugins, host constraints, and the public sources to start from.',
};

const HOW = 'mono fs-12 r-pill p-2-9 nowrap ';
const TAG = {
  Observed: HOW + 'bg-teal-tint c-teal-deep',
  Documented: HOW + 'bg-white c-soft b-line-strong',
  Open: HOW + 'bg-amber-tint c-amber-deep',
};
const line = ([text, how, kind]) => ({ text, how, tag: TAG[kind] });

// Each line: the claim, how it was established, and which of the three tags that is.
const SESSION = [
  ['A canvas: your own web page, shown beside the chat.', 'Observed', 'Observed'],
  ['Tools the Copilot agent can call, plus actions it can trigger on your canvas.', 'Observed', 'Observed'],
  ['The app’s built-in Node 24 runtime with SQLite included. You ship plain JavaScript and serve your page to localhost only.', 'Observed', 'Observed'],
  ['Installing locally from a folder, with user approval.', 'Observed', 'Observed'],
  ['Shipping inside a plugin, listed in a marketplace such as Awesome Copilot.', 'Documented', 'Documented'],
  ['Installing from your organization’s own private marketplace.', 'Documented', 'Documented'],
  ['Organizations can restrict extensions to an approved plugin list.', 'Documented', 'Documented'],
  ['Answering a tool call with no canvas open. Seen in the headless CLI only; not yet verified in the desktop app with the panel closed.', 'Seen in CLI only', 'Open'],
  ['Hooks that run at session start (requires an extension that starts eagerly).', 'Documented', 'Documented'],
  ['Slash commands and Dynamic Workflows (experimental).', 'Documented', 'Documented'],
  ['Putting your content into chat. One plain send was accepted; structured evidence delivery is still open.', 'Open', 'Open'],
];

const APP = [
  ['A permanent listing in the app sidebar, with an unread badge dot.', 'Documented', 'Documented'],
  ['Host-managed sign-in and fresh tokens, restricted to packages named in the app’s internal catalog. External packages receive none even if loaded.', 'Documented', 'Documented'],
  ['Hooks into the repository picker and pull request view (used only by Azure DevOps today).', 'Documented', 'Documented'],
];

const TERMS = [
  { icon: 'refresh', title: 'Your process can restart anytime', text: 'Reloading spawns a new process. On Windows, the CLI docs state the old process stops with no grace period.', so: 'Design rule: checkpoint immediately and resume.', how: 'Restart observed twice; abrupt stop documented for CLI · F4, F5' },
  { icon: 'stop', title: 'No background daemon', text: 'An extension cannot keep a standalone background helper running outside the conversation.', so: 'Design rule: no unattended polling.', how: 'Observed · F6' },
  { icon: 'lock', title: 'Bring your own auth', text: 'The host gives session extensions zero credentials and strips GITHUB_TOKEN from the environment.', so: 'Design rule: reuse existing gh and glab sign-ins.', how: 'CLI auth observed; token stripping documented · F16, F23' },
  { icon: 'shield', title: 'Not a security sandbox', text: 'An extension runs as your OS user with your privileges and can subscribe to chat events.', so: 'Design rule: subscribe to no chat events, store no chat.', how: 'Event names observed · F18' },
];

const GH = 'https://github.com/';
const TRAIL = [
  { step: '01 Learn', title: 'What a canvas is', text: 'Where one lives, and how /create-canvas scaffolds one in a session.',
    src: [['docs.github.com', 'https://docs.github.com/en/copilot/how-tos/github-copilot-app/working-with-canvas-extensions']] },
  { step: '02 Code', title: 'The SDK', text: 'Its authoring guide, then createCanvas and joinSession in source. The same typings ship inside the app.',
    src: [['Authoring guide (CLI)', GH + 'microsoft/copilot-sdk/blob/main/nodejs/docs/agent-author.md'], ['canvas.ts', GH + 'microsoft/copilot-sdk/blob/main/nodejs/src/canvas.ts'], ['extension.ts', GH + 'microsoft/copilot-sdk/blob/main/nodejs/src/extension.ts']] },
  { step: '03 Read', title: 'Two real canvases', text: 'Sentry Triage is small and complete. Azure DevOps is larger, with tests, and still a preview. Both run on the tier open to you.',
    src: [['sentry-triage', GH + 'github/awesome-copilot/tree/main/extensions/sentry-triage'], ['azure-devops-copilot-plugin', GH + 'microsoft/azure-devops-copilot-plugin']] },
  { step: '04 Ship', title: 'Get it listed', text: 'A canvas ships inside a plugin. To list it in Awesome Copilot, open a pull request with your source, or a review issue if it stays in your own public GitHub repository. Or run your own marketplace.',
    src: [['Pull request route', GH + 'github/awesome-copilot/blob/main/CONTRIBUTING.md#adding-canvas-extensions'], ['Review issue route', GH + 'github/awesome-copilot/blob/main/CONTRIBUTING.md#adding-external-plugins'], ['Your own marketplace', 'https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/create-and-share-plugin-marketplaces']] },
];
const MISSING = ['API reference', 'Desktop host contract'];

function view() {
  return { session: SESSION.map(line), app: APP.map(line), terms: TERMS, trail: TRAIL };
}

export function body() {
  const v = view();
  return `<section class="mw-1120 mx-auto p-56-32-40 d-flex col gap-16">
<div class="d-flex wrap gap-12 ai-center"><span class="d-iflex ai-center gap-6 mono fs-13 ls-06 upper c-teal">${icon('layers', 14)}Architecture &amp; Platform · Capabilities</span></div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02">What an external developer can ship in the GitHub Copilot app today</h1>
<p class="m-0 fs-19 c-soft">Before writing the architecture, we probed the running desktop app, read the first-party plugins bundled inside it, and checked what GitHub has published. The short answer: a canvas panel beside a conversation is open to outside developers (once approved by the user and permitted by their org), while app-wide sidebar extensions were closed on our test account.</p>
<div class="mono fs-13 c-muted">Probed on Copilot desktop 1.6.1 (Windows) · bundle inspected on 1.5.0, catalog rechecked on 1.6.2 (macOS)</div>
<div class="d-flex wrap gap-8-18 fs-14 c-soft ai-center">
<span><span class="mono fs-12 r-pill p-2-9 bg-teal-tint c-teal-deep">Observed</span> verified live in the app</span>
<span><span class="mono fs-12 r-pill p-2-9 bg-white c-soft b-line-strong">Documented</span> stated in the SDK, the app bundle, or public sources</span>
<span><span class="mono fs-12 r-pill p-2-9 bg-amber-tint c-amber-deep">Open</span> not yet settled by evidence</span>
</div>
</section>

<section class="mw-1120 mx-auto p-0-32-56 d-flex wrap gap-20 ai-stretch">
<div class="fx-1_25-1-440 minw-0 bg-white b-2-azure r-14 p-28 d-flex col gap-12">
<div class="d-flex wrap gap-8-16 jc-between ai-baseline"><span class="fs-24 fw-700 d-iflex ai-center gap-8">${icon('panel', 20, 'c-azure')}Session extension</span><span class="mono fs-13 fw-600 c-teal">Open to external devs</span></div>
<p class="m-0 c-soft">Scoped to one conversation. The app manages the extension process and can restart it at any time.</p>
<div class="d-flex col">
${v.session.map((c) => `<div class="d-flex gap-12 jc-between ai-baseline p-9-0 bt-line-soft"><span>${e(c.text)}</span><span class="${c.tag}">${e(c.how)}</span></div>`).join('')}
</div>
<div class="mt-auto bt-line pt-12 c-soft fs-15"><b>What you do not get:</b> a sidebar entry, an unread dot, host-provided auth tokens, or a process that outlives the chat session.</div>
</div>
<div class="fx-1-1-360 minw-0 bg-white b-dash-muted r-14 p-28 d-flex col gap-12">
<div class="d-flex wrap gap-8-16 jc-between ai-baseline"><span class="fs-24 fw-700 d-iflex ai-center gap-8">${icon('lock', 20, 'c-amber')}App extension</span><span class="mono fs-13 fw-600 c-amber">Closed on our account</span></div>
<p class="m-0 c-soft">Lives at the application level with one long-lived process independent of any chat thread. Everything below comes from reading bundled app files, not live execution.</p>
<div class="d-flex col">
${v.app.map((c) => `<div class="d-flex gap-12 jc-between ai-baseline p-9-0 bt-line-soft"><span>${e(c.text)}</span><span class="${c.tag}">${e(c.how)}</span></div>`).join('')}
</div>
<div class="mt-auto bt-line pt-12 c-soft fs-15"><b>What happened when we tested:</b> we installed a valid external package and the app never scanned it. The bundle contains a feature flag for external app extensions with no local toggle; we infer that flag gated it.<div class="mono fs-12 c-muted mt-8">Observed on one account; cause inferred · F2</div></div>
</div>
</section>

<section class="bg-ink c-mist-3">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-22">
<div class="d-flex wrap gap-12-20 ai-center"><h2 class="m-0 fs-32 ls-n01">Three assumptions we got wrong</h2><span class="mono fs-12 r-pill p-3-10 bg-night-2 b-night-line c-mist-2">Read from app bundle and public sources</span></div>
<div class="d-grid cols-fit-280 gap-16">
<div class="b-night-line bg-night-2 r-12 p-22"><div class="c-mist td-strike">All first-party panels are app extensions.</div><div class="fw-700 fs-18 m-8-0">Only Azure DevOps is.</div><div class="c-mist-2 fs-15">The internal app-extension catalog has exactly one entry. A separate public Azure DevOps plugin runs on the session tier.</div></div>
<div class="b-night-line bg-night-2 r-12 p-22"><div class="c-mist td-strike">Word, Excel, and PowerPoint rely on private APIs.</div><div class="fw-700 fs-18 m-8-0">They are ordinary session extensions.</div><div class="c-mist-2 fs-15">They run on the same tier available to outside developers, using mostly public SDK calls.</div></div>
<div class="b-night-line bg-night-2 r-12 p-22"><div class="c-mist td-strike">PDF preview is a reusable extension.</div><div class="fw-700 fs-18 m-8-0">It is built directly into the app shell.</div><div class="c-mist-2 fs-15">External extensions cannot embed or reuse it.</div></div>
</div>
<p class="m-0 c-azure-light fw-600">Bottom line: building a rich, document-grade operational panel does not require the closed app-extension tier. That is the opening SPI Watch builds on.</p>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-22">
<div class="d-flex wrap gap-12-20 ai-center"><h2 class="m-0 fs-32 ls-n01">Patterns worth adopting from first-party plugins</h2><span class="mono fs-12 r-pill p-3-10 bg-white c-soft b-line-strong">Read from app bundle</span></div>
<div class="d-grid cols-fit-240 gap-16">
<div class="bg-white b-line r-12 p-22"><div class="mono fs-13 c-azure">From Excel</div><div class="fw-700 fs-18 m-6-0">Stage first, let the user send</div><div class="c-soft fs-15">A selected range lands in the chat composer as a chip that the user reviews and submits explicitly.</div></div>
<div class="bg-white b-line r-12 p-22"><div class="mono fs-13 c-azure">From Azure DevOps</div><div class="fw-700 fs-18 m-6-0">Locked-down localhost webview</div><div class="c-soft fs-15">The canvas serves a local web page bound only to this machine, with strict checks on every request.</div><a class="mono fs-12 d-block mt-8" href="https://github.com/microsoft/azure-devops-copilot-plugin/blob/main/extensions/azure-devops/canvas-server.mjs">See its public loopback server</a></div>
<div class="bg-white b-line r-12 p-22"><div class="mono fs-13 c-azure">From Word</div><div class="fw-700 fs-18 m-6-0">Agent tools drive the panel</div><div class="c-soft fs-15">A tool call can open or refresh the canvas so chat answers and the visible panel stay aligned.</div></div>
<div class="bg-white b-line r-12 p-22"><div class="mono fs-13 c-azure">From the host · light mode observed</div><div class="fw-700 fs-18 m-6-0">Inherit host theme variables</div><div class="c-soft fs-15">The host documents 305 color and font tokens. The 12 we tested arrived when inline styles were permitted; dark mode is untested.</div></div>
</div>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-22">
<h2 class="m-0 fs-32 ls-n01">Four host realities shaping the architecture</h2>
<p class="m-0 c-soft">Every constraint below turned directly into a structural rule in SPI Watch. Codes like F4 link to numbered entries on the <a href="findings.html#every">Findings</a> page.</p>
<div class="d-grid cols-fit-230 gap-20">
${v.terms.map((t) => `<div class="b-line bg-paper r-12 p-18 d-flex col gap-8"><div class="d-iflex ai-center gap-8 fw-700 fs-18">${icon(t.icon, 16, 'c-azure')}${e(t.title)}</div><div class="c-soft fs-15">${e(t.text)}</div><div class="mono fs-12 c-muted">${e(t.how)}</div><div class="mt-auto pt-6 fs-14 c-teal fw-600">${e(t.so)}</div></div>`).join('')}
</div>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-22">
<div class="d-flex wrap gap-12-20 ai-center"><h2 class="m-0 fs-32 ls-n01">The trail to build one yourself</h2><span class="mono fs-12 r-pill p-3-10 bg-white c-soft b-line-strong">Public sources · checked Dec 2026</span></div>
<p class="m-0 c-soft">GitHub publishes no single reference for building a canvas. Four steps, in reading order, cover most of it.</p>
<div class="tr-trail">
${v.trail.map((s) => `<div class="tr-step"><span class="tr-n">${e(s.step)}</span><div class="fw-700 fs-18">${e(s.title)}</div><div class="c-soft fs-15">${e(s.text)}</div><div class="tr-src">${s.src.map(([label, href]) => `<a href="${e(href)}">${e(label)}</a>`).join('')}</div></div>`).join('')}
</div>
<div class="tr-gap"><span class="fw-600">Not published by GitHub</span>${MISSING.map((m) => `<span class="tr-miss">${e(m)}</span>`).join('')}<span class="c-soft fs-15">Theme tokens, loopback rules, and time limits exist only inside the app bundle. Our <a href="${REPO}/blob/main/docs/research.md#4-blueprint-for-building-a-third-party-canvas-extension-today">research notes</a> cover them.</span></div>
</section>`;
}
