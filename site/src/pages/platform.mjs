// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import { REPO } from '../layout.mjs';
import { e } from '../ui/html.mjs';
import { icon } from '../ui/icons.mjs';

export const page = {
  slug: 'platform',
  title: 'Platform capabilities',
  description: 'What an external developer can build in the GitHub Copilot app: the two extension models, what a session extension is made of, what first-party extensions taught us, how the host shapes SPI Watch, and where to start building a canvas extension.',
};

const eyebrow = (text, color) => `<div class="mono fs-12 ls-08 upper ${color}">${text}</div>`;

// How a claim is known. Unverified is a validation status, so a claim can carry it beside another tag.
const EV = {
  obs: ['Observed', 'Shown in an experiment against the desktop app'],
  insp: ['Inspected', 'Found in the installed app, its bundled extensions, or SDK source'],
  doc: ['Documented', 'Stated in public docs, including the SDK docs'],
  unv: ['Unverified', 'Not yet shown in the desktop app'],
};
const tag = (k) => `<span class="ev ev-${k}">${EV[k][0]}</span>`;
const f = (id) => `<a class="ev-f" href="findings.html#${id.toLowerCase()}" aria-label="Finding ${id}">${id}</a>`;
const cite = (...ids) => ids.map(f).join(' ');

const SCOPE = [
  ['obs', 'Live experiments', 'Windows · Copilot desktop 1.6.1'],
  ['insp', 'App inspection', 'macOS · 1.5.0, catalog rechecked on 1.6.2'],
  ['doc', 'Public sources', 'SDK, GitHub docs, two open-source canvases'],
  ['unv', 'Still to prove', 'Most are scheduled in a build slice'],
];

// Each cell is one or more [claim, evidence] parts, so every tag sits on the claim it supports.
// App cells are Inspected unless they carry other evidence.
const MODELS = [
  ['Who can build one', [['External developers', ['obs', 'F1']]], [['Today, the bundled Azure DevOps extension', []], ['Our external package was not scanned', ['obs', 'F2']]]],
  ['Lives in', [['One conversation', ['insp']]], [['The whole app', []]]],
  ['Canvas', [['Yes, beside the chat', ['obs', 'F1']]], [['Yes, registered with the host', []]]],
  ['Agent tools', [['Yes, and the agent can drive the canvas', ['obs', 'F1', 'F10']]], [['Yes, declared in its manifest', []]]],
  ['Process', [['Its own process, restarted on reload', ['obs', 'F4']]], [['A long-lived process, apart from any chat', []]]],
  ['Sidebar entry, unread dot', [['No listing when closed, no unread dot', ['insp']]], [['Yes', []]]],
  ['Sign-in', [['None from the host', ['insp']], ['Your own, such as gh and glab', ['obs', 'F16']]], [['Host-issued tokens, for catalog-listed packages only', []]]],
  ['Install', [['Your user folder', ['obs', 'F1']], ['Plugin from a marketplace', ['doc', 'unv']]], [['Listed in the app’s internal catalog', []]]],
  ['Repository and PR hooks', [['None', ['insp']]], [['Repository picker, pull request view', []]]],
];
const evCell = (list) => list.map((x) => (EV[x] ? tag(x) : f(x))).join(' ');
const cell = (parts) => parts.map(([text, ev]) => `<span class="pc-part"><span>${e(text)}</span>${ev.length ? ` <span class="ev-row">${evCell(ev)}</span>` : ''}</span>`).join('');

const ALSO = ['Hooks that run when a conversation starts', 'Your own slash commands', 'Dynamic Workflows, still experimental'];

const ASSUMED = [
  ['All first-party panels are app extensions.', 'Two tiers, and Azure DevOps is the only app-tier entry.', 'The app’s extension catalog lists one package. Azure DevOps also ships a separate public plugin on the session tier.'],
  ['Office canvases need privileged APIs.', 'Word, Excel and PowerPoint are session extensions.', 'The same tier open to you, using mostly public SDK calls.'],
  ['PDF preview is a reusable extension.', 'Some features are native to the host.', 'PDF preview is built into the app shell and not exposed to extensions.'],
];

const PATTERNS = [
  { from: 'From Excel', title: 'Keep the user in control', text: 'A selected range lands in the chat composer as a chip the user reviews and sends.', so: ['Staging is one of three ways of sending that slice 6 tests', 'F25'] },
  { from: 'From Word', title: 'Connect the agent and the canvas', text: 'A tool call opens or refreshes the panel, so the chat and the canvas agree.', so: ['The agent can select and open cards on the canvas', 'F10'] },
  { from: 'From the bundled Azure DevOps', title: 'Secure the local connection', text: 'Bound to this machine, with strict checks on every request.', note: 'Bundled build only. The public plugin lacks most of these checks.', so: ['Our security baseline follows the bundled build'] },
  { from: 'From the host', title: 'Feel native to the host', text: 'The host offers 305 theme variables, if the canvas allows inline styles.', note: '12 of 12 tested arrived with inline styles allowed, none without. Light mode only.', so: ['Host fonts and colors. Dark mode is checked in slice 3', 'F8'] },
];

// [platform reality, its evidence parts, our response, the response's evidence]
const SHAPES = [
  ['The host can restart your process at any time.', [['Reload', ['obs', 'F4']], ['Clearing a chat', ['doc', 'unv', 'F5']]], 'Save state at once and checkpoint long jobs.', []],
  ['The host allows no persistent background service. Short CLI calls work.', [['Direct script launch refused', ['obs', 'F6']], ['CLI calls', ['obs', 'F16']]], 'Collect only while the extension runs. No unattended polling.', []],
  ['The host gives session extensions no sign-in, and strips GITHUB_TOKEN.', [['No sign-in', ['insp']], ['Stripping', ['doc', 'unv', 'F23']]], 'Reuse the engineer’s existing gh and glab sign-in.', ['obs', 'F16']],
  ['Extensions run as the operating-system user, and can subscribe to chat events.', [['Event names seen', ['obs', 'F18']], ['User privileges', ['insp']]], 'Stay read-only, ask for the least access, store no chat.', []],
];
const evParts = (parts) => parts.map(([label, ev]) => `<span class="ev-row">${label ? `<span class="ev-lbl">${e(label)}</span>` : ''}${evCell(ev)}</span>`).join('');

const GH = 'https://github.com/';
const TRAIL = [
  { step: '01 Learn', title: 'What a canvas is', text: 'Where one lives, and how /create-canvas scaffolds one in a session.',
    src: [['docs.github.com', 'https://docs.github.com/en/copilot/how-tos/github-copilot-app/working-with-canvas-extensions']] },
  { step: '02 Code', title: 'The SDK', text: 'Its authoring guide, then createCanvas and joinSession in source. The same typings ship inside the app.',
    src: [['Authoring guide (CLI)', GH + 'microsoft/copilot-sdk/blob/main/nodejs/docs/agent-author.md'], ['canvas.ts', GH + 'microsoft/copilot-sdk/blob/main/nodejs/src/canvas.ts'], ['extension.ts', GH + 'microsoft/copilot-sdk/blob/main/nodejs/src/extension.ts']] },
  { step: '03 Study', title: 'Two real canvases', text: 'Sentry Triage is small and complete. Azure DevOps is larger, with tests, and still a preview. Both run on the session tier.',
    src: [['sentry-triage', GH + 'github/awesome-copilot/tree/main/extensions/sentry-triage'], ['azure-devops-copilot-plugin', GH + 'microsoft/azure-devops-copilot-plugin']] },
  { step: '04 Distribute', title: 'Get it listed', text: 'For a marketplace, a canvas ships inside a plugin. To list it in Awesome Copilot, open a pull request with your source, or a review issue if it stays in your own public GitHub repository. Or run your own marketplace.',
    src: [['Pull request route', GH + 'github/awesome-copilot/blob/main/CONTRIBUTING.md#adding-canvas-extensions'], ['Review issue route', GH + 'github/awesome-copilot/blob/main/CONTRIBUTING.md#adding-external-plugins'], ['Your own marketplace', 'https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/create-and-share-plugin-marketplaces']] },
];
const MISSING = ['API reference', 'Desktop host contract'];


// The app window, drawn to show where each model lives. Decorative: the legend beside it carries the meaning.
const WINDOW = `<div class="pm-win" aria-hidden="true">
<div class="pm-bar"><i></i><i></i><i></i></div>
<div class="pm-cols">
<div class="pm-side"><span class="pm-label"><span>App extension</span><span class="pm-state">${icon('lock', 11)}Not open to us</span></span><b></b><b></b><b></b><em>Canvases</em><b class="pm-dot"></b></div>
<div class="pm-chat"><p class="pm-me"></p><p></p><p class="pm-short"></p><p class="pm-me pm-short"></p><div class="pm-box"></div></div>
<div class="pm-canvas"><span class="pm-label"><span>Session extension</span><span class="pm-state">${icon('check', 11)}Open to us</span></span><b></b><b class="pm-short"></b><div class="pm-card"></div><div class="pm-card"></div></div>
</div>
</div>`;

export function body() {
  return `<section class="mw-1120 mx-auto p-56-32-40 d-flex col gap-16">
<div class="d-flex wrap gap-12 ai-center"><span class="d-iflex ai-center gap-6 mono fs-13 ls-06 upper c-teal">${icon('layers', 14)}Architecture &amp; Platform · Capabilities</span></div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02">Building on the GitHub Copilot app</h1>
<p class="m-0 fs-19 c-soft">The GitHub Copilot app lets developers bring their own tools, data and interactive pages into the conversation. Before designing SPI Watch, we explored what the app offers outside developers, examined how first-party extensions are built, and tested what works in the desktop app. The research points to a clear path: session extensions give SPI Watch a viable foundation, without privileged access to the host.</p>
<ul class="pc-scope m-0 p-0" role="list" aria-label="Research scope and how each claim is tagged">
${SCOPE.map(([k, what, where]) => `<li>${tag(k)}<b>${e(what)}</b><span>${e(where)}</span><small>${e(EV[k][1])}</small></li>`).join('\n')}
</ul>
<p class="m-0 fs-15 c-muted">A documented capability is not necessarily an observed one, and something present in the app is not necessarily a public interface.</p>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-28">
<div class="d-flex col gap-10">
${eyebrow('Extension models', 'c-azure')}
<h2 class="m-0 fs-34 lh-1_15 ls-n01">Two extension models. Only one is open to us.</h2>
</div>
<figure class="pm m-0">
${WINDOW}
<figcaption class="pm-keys">
<div class="pm-key pm-key-app"><span class="fw-700 d-iflex ai-center gap-8">${icon('lock', 16, 'c-amber')}App extension</span><span>The application level: a sidebar entry, an unread dot, a long-lived process.</span><span class="pm-no">${icon('lock', 14)}Not open to us: unavailable on our test account, and used today by the bundled Azure DevOps extension.</span></div>
<div class="pm-key pm-key-session"><span class="fw-700 d-iflex ai-center gap-8">${icon('panel', 16, 'c-azure')}Session extension</span><span>One conversation: a canvas beside the chat and tools the agent can call.</span><span class="pm-yes">${icon('check', 14)}Open to external developers</span><span class="pm-chosen">${icon('check', 13)}SPI Watch uses this</span></div>
</figcaption>
</figure>
<div class="d-flex col gap-8">
<p class="m-0 fs-14 c-muted">App extension cells are ${tag('insp')} unless marked.</p>
<table class="pc-cmp" role="table">
<caption class="sr-only">Session and app extensions compared, with how each claim is known</caption>
<thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader"><span class="sr-only">Capability</span></th><th scope="col" role="columnheader"><span class="d-iflex ai-center gap-6">${icon('check', 14)}Session extension</span><span class="pc-sub">Open to us</span><span class="pm-chosen">${icon('check', 12)}SPI Watch uses this</span></th><th scope="col" role="columnheader" class="pc-app"><span class="d-iflex ai-center gap-6">${icon('lock', 14)}App extension</span><span class="pc-sub">Not open to us</span></th></tr></thead>
<tbody role="rowgroup">
${MODELS.map(([row, s, a]) => `<tr role="row"><th scope="row" role="rowheader">${e(row)}</th><td role="cell" data-col="Session">${cell(s)}</td><td role="cell" data-col="App" class="pc-app">${cell(a)}</td></tr>`).join('\n')}
</tbody>
</table>
</div>
<div class="pc-also"><div class="d-flex wrap gap-8 ai-center"><span class="fw-700">Also on the session tier</span><span class="ev-row">${tag('doc')}${tag('unv')}</span><span class="c-muted fs-14">In the SDK docs, not yet tried in the app</span></div><ul class="m-0">${ALSO.map((x) => `<li>${e(x)}</li>`).join('')}</ul></div>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-28">
<div class="d-flex col gap-10">
<div class="d-flex wrap gap-8-16 ai-center">${eyebrow('The session extension', 'c-copilot-deep')}<span class="ev-row">${tag('obs')}${cite('F1', 'F4', 'F11', 'F13', 'F16')}</span></div>
<h2 class="m-0 fs-34 lh-1_15 ls-n01">More than a web page beside the chat</h2>
<p class="m-0 c-soft">A session extension is a small application: the agent talks to it, the user sees it, and it owns its data and its connections. This is the platform model; <a href="design.html">our architecture</a> builds on it.</p>
</div>
<figure class="an m-0" aria-label="Parts of a session extension">
<div class="an-box an-chat"><span class="an-h">${icon('sparkle', 15, 'c-copilot')}Copilot conversation</span><span class="an-sub">The agent calls your tools</span><span class="an-dash"><span>Sending from the canvas into the chat</span>${evParts([['One send accepted', ['obs']], ['Delivery', ['unv', 'F17']]])}</span></div>
<div class="an-link"><span>tool calls</span></div>
<div class="an-box an-run"><span class="an-h">${icon('terminal', 15, 'c-azure')}Your extension</span><span class="an-sub">A Node 24 process the host starts and restarts</span><span class="an-parts"><span>Agent tools</span><span>Your logic</span><span>Local web server</span></span></div>
<div class="an-link an-link-2"><span>localhost</span></div>
<div class="an-box an-canvas"><span class="an-h">${icon('panel', 15, 'c-azure')}Canvas</span><span class="an-sub">Your web page, shown in the app</span></div>
<div class="an-down"><span class="an-uses">Your extension can use, for example</span><div class="an-box"><span class="an-h">${icon('database', 15, 'c-teal')}Local storage</span><span class="an-sub">SQLite and files</span></div><div class="an-box"><span class="an-h">${icon('fork', 15, 'c-teal')}Outside systems</span><span class="an-sub">gh and glab, already signed in</span></div></div>
</figure>
</section>

<section class="bg-ink c-mist-3">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-28">
<div class="d-flex col gap-10">
<div class="d-flex wrap gap-12 ai-center">${eyebrow('What the research revealed', 'c-teal-bright')}<span class="ev ev-insp">Inspected</span></div>
<h2 class="m-0 fs-34 lh-1_15 ls-n01">Three assumptions we got wrong</h2>
</div>
<ul class="nb-list d-grid cols-fit-280 gap-16 m-0 p-0" role="list">
${ASSUMED.map(([was, is, why]) => `<li class="nb b-night-line bg-night-2 r-12 p-20"><p class="nb-not"><span class="sr-only">We assumed: </span><s>${e(was)}</s></p><p class="nb-yes">${e(is)}</p><p class="nb-why">${e(why)}</p></li>`).join('\n')}
</ul>
<p class="m-0 fs-18 c-mist-2">The same session tier Microsoft’s Office canvases use is open to outside developers, and it is where SPI Watch starts.</p>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-28">
<div class="d-flex col gap-10">
<div class="d-flex wrap gap-12 ai-center">${eyebrow('Learning from first-party code', 'c-azure')}<span class="ev ev-insp">Inspected</span></div>
<h2 class="m-0 fs-34 lh-1_15 ls-n01">Patterns worth adopting</h2>
</div>
<div class="d-grid cols-fit-240 gap-16">
${PATTERNS.map((p) => `<div class="bg-white b-line r-12 p-20 d-flex col gap-8"><div class="mono fs-13 c-azure">${e(p.from)}</div><h3 class="m-0 fw-700 fs-18 lh-1_25">${e(p.title)}</h3><div class="c-soft fs-15">${e(p.text)}</div>${p.note ? `<div class="mono fs-12 c-muted">${e(p.note)}</div>` : ''}<div class="mt-auto pt-10 bt-line-soft fs-14"><b class="c-teal-deep">For SPI Watch:</b> ${e(p.so[0])}${p.so[1] ? ` · ${f(p.so[1])}` : ''}</div></div>`).join('\n')}
</div>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-28">
<div class="d-flex col gap-10">
${eyebrow('From platform to architecture', 'c-teal')}
<h2 class="m-0 fs-34 lh-1_15 ls-n01">How the platform shapes our architecture</h2>
<p class="m-0 c-soft">Each host reality became a rule in SPI Watch. The codes open the finding behind it.</p>
</div>
<div>
<div class="sh-head" aria-hidden="true"><span>Platform reality</span><span></span><span>Our design response</span></div>
<ul class="sh m-0 p-0" role="list">
${SHAPES.map(([fact, ev, so, soEv]) => `<li><div class="sh-fact"><span>${e(fact)}</span><span class="sh-ev">${evParts(ev)}</span></div><span class="sh-arrow" aria-hidden="true">→</span><div class="sh-so"><span class="sr-only">Our response: </span>${e(so)}${soEv.length ? ` <span class="ev-row">${evCell(soEv)}</span>` : ''}</div></li>`).join('\n')}
</ul>
</div>
<div class="pc-verdict">
${eyebrow('The platform assessment', 'c-teal-deep')}
<h3 class="m-0 fs-24 lh-1_25">A viable foundation for SPI Watch</h3>
<p class="m-0 c-soft">A canvas, agent tools, local storage and checks of the engineer’s gh and glab sign-in all worked in the Windows desktop app. <span class="ev-row">${tag('obs')}${cite('F1', 'F13', 'F16')}</span></p>
<p class="m-0 c-soft">Open questions include how evidence lands in the chat, how long a sweep takes inside the host, dark mode and macOS.</p>
<a href="findings.html" class="as-start fs-15 fw-600 d-iflex ai-center gap-6 td-none">The findings and open questions ${icon('arrowRight', 14)}</a>
</div>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-22">
<div class="d-flex col gap-10">
<div class="d-flex wrap gap-12 ai-center">${eyebrow('Developer resources', 'c-azure')}<span class="ev ev-doc">Documented · checked Dec 2026</span></div>
<h2 class="m-0 fs-34 lh-1_15 ls-n01">Build your first canvas extension</h2>
<p class="m-0 c-soft">GitHub and Microsoft publish docs, the SDK and working examples, but no single reference for the desktop app. These four steps, in reading order, cover most of it.</p>
</div>
<div class="tr-trail">
${TRAIL.map((s) => `<div class="tr-step"><span class="tr-n">${e(s.step)}</span><h3 class="m-0 fw-700 fs-18">${e(s.title)}</h3><div class="c-soft fs-15">${e(s.text)}</div><div class="tr-src">${s.src.map(([label, href]) => `<a href="${e(href)}">${e(label)}</a>`).join('')}</div></div>`).join('')}
</div>
<div class="tr-gap"><span class="fw-600">Not in the public docs we reviewed</span>${MISSING.map((m) => `<span class="tr-miss">${e(m)}</span>`).join('')}<span class="c-soft fs-15">We pieced together theme variables, loopback rules and time limits from the app and the SDK source. Our <a href="${REPO}/blob/main/docs/research.md#4-blueprint-for-building-a-third-party-canvas-extension-today">research notes</a> cover them.</span></div>
</section>`;
}
