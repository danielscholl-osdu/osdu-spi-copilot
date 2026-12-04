// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO } from '../layout.mjs';
import { e } from '../ui/html.mjs';

export const page = {
  slug: 'platform',
  title: 'What you can build',
  description: 'What an outside developer can build in the GitHub Copilot app today: the two extension tiers, what first-party extensions really use, and the terms the host sets. Each line says whether it was observed, documented or is still open.',
  source: `<a class="mono fs-13" href="${REPO}/blob/main/docs/research.md">Spec: research, with how each claim was established</a>`,
  next: ['findings.html', 'Next: the findings, one by one'],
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
  ['Tools the Copilot agent can call, and actions it can take on your canvas.', 'Observed', 'Observed'],
  ['The app’s built-in Node 24 with SQLite included. You ship plain JavaScript and serve your page to this machine only.', 'Observed', 'Observed'],
  ['Installing from a folder, with the user’s approval.', 'Observed', 'Observed'],
  ['An organisation can limit extensions to approved plugins.', 'Documented', 'Documented'],
  ['Answering a tool call with no canvas open. Seen in the headless command line only; in the app with its panel closed, not yet.', 'Seen in the CLI only', 'Open'],
  ['Hooks that run at the start of a conversation. They need an extension that starts eagerly.', 'Documented', 'Documented'],
  ['Slash commands and workflows.', 'Open', 'Open'],
  ['Putting your content into the chat.', 'Accepted once', 'Open'],
];

const APP = [
  ['A listing in the sidebar, with an unread dot.', 'Documented', 'Documented'],
  ['Sign-in and fresh tokens from the host, for packages the app’s own catalogue names. An outside package would get none even if admitted.', 'Documented', 'Documented'],
  ['Hooks into the repository picker and the pull request view. Only Azure DevOps uses them today.', 'Documented', 'Documented'],
];

const TERMS = [
  { title: 'Your process can vanish', text: 'A reload starts a new process. On Windows the old one is documented to stop with no grace period.', so: 'So: save at once, resume later.', how: 'Restart observed twice; the abrupt stop is documented for the CLI · F4, F5' },
  { title: 'No helper, no daemon', text: 'An extension cannot start a standalone background process of its own.', so: 'So: no unattended collection.', how: 'Observed · F6' },
  { title: 'Bring your own sign-in', text: 'The host gives a session extension no credentials and strips GITHUB_TOKEN.', so: 'So: reuse the gh and glab sign-in.', how: 'CLI sign-in observed; token stripping documented · F16, F23' },
  { title: 'It is not a sandbox', text: 'An extension runs as you, with your privileges, and can see chat events.', so: 'So: subscribe to none, store no chat.', how: 'Event names observed · F18' },
];

function view() {
  return { session: SESSION.map(line), app: APP.map(line), terms: TERMS };
}

export function body() {
  const v = view();
  return `<section class="mw-1120 mx-auto p-56-32-40 d-flex col gap-16">
<div class="d-flex wrap gap-12 ai-center"><span class="mono fs-13 ls-06 upper c-teal">The platform · What you can build</span><span class="mono fs-12 r-pill p-3-10 bg-paper c-soft b-line-strong">Observed, documented and open · each line says which</span></div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02 mw-900">What an outside developer can build in the Copilot app today.</h1>
<p class="m-0 fs-19 c-soft mw-740">Before designing anything, we probed the running app and read the first-party extensions that ship inside it. The short answer: a panel beside one conversation is open to outside developers, once the user approves it and if their organisation allows it. A panel that belongs to the whole app was closed to us.</p>
<div class="mono fs-13 c-muted">Probed on Copilot desktop 1.6.1, Windows · bundle read on 1.5.0, macOS</div>
<div class="d-flex wrap gap-8-18 fs-14 c-soft ai-center">
<span><span class="mono fs-12 r-pill p-2-9 bg-teal-tint c-teal-deep">Observed</span> we saw it happen in the app</span>
<span><span class="mono fs-12 r-pill p-2-9 bg-white c-soft b-line-strong">Documented</span> the SDK or the app's own files say so</span>
<span><span class="mono fs-12 r-pill p-2-9 bg-amber-tint c-amber-deep">Open</span> not yet tried</span>
</div>
</section>

<section class="mw-1120 mx-auto p-0-32-56 d-flex wrap gap-20 ai-stretch">
<div class="fx-1_25-1-440 minw-0 bg-white b-2-teal r-14 p-28 d-flex col gap-12">
<div class="d-flex wrap gap-8-16 jc-between ai-baseline"><span class="fs-24 fw-700">Session extension</span><span class="mono fs-13 fw-600 c-teal">Open to you</span></div>
<p class="m-0 c-soft">Belongs to one conversation. The app starts a process for it and may restart that process at any time.</p>
<div class="d-flex col">
${v.session.map((c) => `<div class="d-flex gap-12 jc-between ai-baseline p-9-0 bt-line-soft"><span>${e(c.text)}</span><span class="${c.tag}">${e(c.how)}</span></div>`).join('')}
</div>
<div class="mt-auto bt-line pt-12 c-soft fs-15"><b>You do not get:</b> a place in the sidebar, an unread dot, sign-in from the host, or a process that outlives the conversation.</div>
</div>
<div class="fx-1-1-360 minw-0 bg-white b-dash-muted r-14 p-28 d-flex col gap-12">
<div class="d-flex wrap gap-8-16 jc-between ai-baseline"><span class="fs-24 fw-700">App extension</span><span class="mono fs-13 fw-600 c-amber">Closed on our account</span></div>
<p class="m-0 c-soft">Belongs to the whole app, with one long-lived process that does not depend on any conversation. What follows is what the app's own files describe, not something we could run.</p>
<div class="d-flex col">
${v.app.map((c) => `<div class="d-flex gap-12 jc-between ai-baseline p-9-0 bt-line-soft"><span>${e(c.text)}</span><span class="${c.tag}">${e(c.how)}</span></div>`).join('')}
</div>
<div class="mt-auto bt-line pt-12 c-soft fs-15"><b>What we saw:</b> we installed a valid outside package and the app never scanned it. The app has a feature flag for outside app extensions and no local switch for it. That the flag is the reason is our inference.<div class="mono fs-12 c-muted mt-8">Observed on one account; cause inferred · F2</div></div>
</div>
</section>

<section class="bg-ink c-mist-3">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-22">
<div class="d-flex wrap gap-12-20 ai-center"><h2 class="m-0 fs-32 ls-n01 mw-820">Three things we assumed, and what the app's own files showed instead</h2><span class="mono fs-12 r-pill p-3-10 bg-night-2 c-teal-bright">Observed in the app bundle</span></div>
<div class="d-grid cols-fit-280 gap-16">
<div class="b-night-line r-12 p-22"><div class="c-mist td-strike">The first-party panels are all app extensions.</div><div class="fw-700 fs-18 m-8-0">Only Azure DevOps is.</div><div class="c-mist-2 fs-15">The app's catalogue has exactly one entry.</div></div>
<div class="b-night-line r-12 p-22"><div class="c-mist td-strike">Word, Excel and PowerPoint need special privileges.</div><div class="fw-700 fs-18 m-8-0">They are session extensions.</div><div class="c-mist-2 fs-15">The same tier you can use, shipped as ordinary plugins. Nearly everything they do uses public calls.</div></div>
<div class="b-night-line r-12 p-22"><div class="c-mist td-strike">PDF preview is an extension.</div><div class="fw-700 fs-18 m-8-0">It is built into the app.</div><div class="c-mist-2 fs-15">Not something an extension can reuse.</div></div>
</div>
<p class="m-0 c-teal-bright fw-600 mw-760">So a rich, document-grade panel does not need the closed tier. That is the opening SPI Watch uses.</p>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-22">
<div class="d-flex wrap gap-12-20 ai-center"><h2 class="m-0 fs-32 ls-n01">Patterns worth copying from the first-party extensions</h2><span class="mono fs-12 r-pill p-3-10 bg-teal-tint c-teal-deep">Read from the app bundle</span></div>
<div class="d-grid cols-fit-240 gap-16">
<div class="bg-white b-line r-12 p-22"><div class="mono fs-13 c-muted">From Excel</div><div class="fw-700 fs-18 m-6-0">Stage, then let the person send</div><div class="c-soft fs-15">A selected range lands in the chat box as a chip the user reviews and sends themselves.</div></div>
<div class="bg-white b-line r-12 p-22"><div class="mono fs-13 c-muted">From Azure DevOps</div><div class="fw-700 fs-18 m-6-0">A locked-down local page</div><div class="c-soft fs-15">The panel is a web page served only to this machine, with strict checks on every request.</div></div>
<div class="bg-white b-line r-12 p-22"><div class="mono fs-13 c-muted">From Word</div><div class="fw-700 fs-18 m-6-0">The extension opens its own panel</div><div class="c-soft fs-15">A tool call can open or refresh the canvas, so the agent and the panel stay in step.</div></div>
<div class="bg-white b-line r-12 p-22"><div class="mono fs-13 c-muted">From the host · observed, light mode</div><div class="fw-700 fs-18 m-6-0">Borrow the app's theme</div><div class="c-soft fs-15">The app documents 305 colour and type variables. The 12 we checked arrived, but only when the page allowed inline styles. Dark mode is untested.</div></div>
</div>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-22">
<h2 class="m-0 fs-32 ls-n01">The terms of the deal</h2>
<p class="m-0 c-soft mw-760">Four facts about the host shape everything built on it. Each one became a rule in SPI Watch's design. Codes such as F4 are numbered entries on the <a href="findings.html#every">Findings</a> page.</p>
<div class="d-grid cols-fit-230 gap-20">
${v.terms.map((t) => `<div class="d-flex col gap-6"><div class="fw-700 fs-18">${e(t.title)}</div><div class="c-soft fs-15">${e(t.text)}</div><div class="mono fs-12 c-muted">${e(t.how)}</div><div class="mt-auto pt-6 fs-14 c-teal fw-600">${e(t.so)}</div></div>`).join('')}
</div>
</div>
</section>`;
}
