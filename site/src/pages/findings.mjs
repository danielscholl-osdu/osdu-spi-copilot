// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
import * as lifecycle from '../ui/lifecycle.mjs';
import { FINDINGS, OPEN_COUNT, PROBE, ROADMAP, VERIFIED, recoveryResult } from '../data/findings.mjs';

import { cite, f, note, tag } from '../ui/evidence.mjs';
import { count, initial, render } from '../ui/findings.mjs';
import { e } from '../ui/html.mjs';
import { icon } from '../ui/icons.mjs';

export const page = {
  slug: 'findings',
  title: 'Findings',
  description: `${FINDINGS.length} findings from our investigation of the GitHub Copilot app. See how interrupted jobs recovered and explore ${OPEN_COUNT} open research questions.`,
  demos: ['lifecycle', 'findings'],
};

// Citations on this page stay in the page, so a link keeps the reader's filters.
const local = (html) => html.replaceAll('href="findings.html#', 'href="#');
const eyebrow = (text, color) => `<div class="mono fs-12 ls-08 upper ${color}">${text}</div>`;
const tagged = (k) => FINDINGS.filter((x) => x.ev.includes(k)).length;

const VERDICT = [
  { kind: 'fv-ok', label: 'Established', ic: 'check', title: 'The work can survive a restart', text: 'The canvas, agent tools and local storage worked. Saving progress let a second process finish an interrupted job.', ev: `${tag('obs')}${cite('F1', 'F13', 'F29')}`, link: ['Works', `Explore ${count('Works')} working capabilities`] },
  { kind: 'fv-limit', label: 'Constrained', ic: 'stop', title: 'Copilot decides when to stop', text: 'Switching chats left the process running. Clearing a chat stopped it immediately. A few processes stopped without an obvious cause.', ev: `${tag('obs')}${cite('F26', 'F27', 'F28')}`, link: ['Limit', `Explore ${count('Limit')} platform constraints`] },
  { kind: 'fv-open', label: 'Unresolved', ic: 'alert', title: 'Will Copilot use the evidence?', text: 'The host accepted one plain message. We still need to see where a question appears and whether the answer uses the evidence we send.', ev: `${tag('unv')}${cite('F17', 'F25')}`, link: ['Unproven', `Explore ${count('Unproven')} unproven findings`] },
];

const METHODS = [
  ['obs', 'Run small experiments', 'Throwaway extensions, each testing one behavior, almost all in the Windows desktop app.'],
  ['insp', 'Inspect the app', 'Its bundled extensions, SDK typings and extension catalog.'],
  ['doc', 'Read the public sources', 'The SDK docs and GitHub’s docs.'],
  ['measure', 'Measure the behavior', 'Timings and counts, with off-host tests marked separately.'],
];

// Sweep durations from F24, in seconds, on a 0 to 12 minute axis.
const SWEEP = { min: 43, median: 110, max: 718, axis: 720 };
const at = (s) => `${((s / SWEEP.axis) * 100).toFixed(1)}%`;
const squares = (n, on) => `<span class="xp-sq">${Array.from({ length: n }, (_, i) => `<i${i < on ? ' class="on"' : ''}></i>`).join('')}</span>`;

const FEATURED = [
  { id: 'F24',
    viz: `<div class="xp-stats"><span><small>Shortest</small><b>${SWEEP.min} s</b></span><span><small>Median, about</small><b>${SWEEP.median} s</b></span><span><small>Longest</small><b>${SWEEP.max} s</b></span></div>
<div class="xp-track" aria-hidden="true"><span class="xp-range" style="left:${at(SWEEP.min)};right:calc(100% - ${at(SWEEP.max)})"></span><span class="xp-med" style="left:${at(SWEEP.median)}"></span></div>
<div class="xp-axis" aria-hidden="true"><span>0</span><span>6 min</span><span>12 min</span></div>`,
    note: 'Thirteen logged sweeps, or collection runs, in SPI Code, the earlier desktop tool. One machine, not inside the host.' },
  { id: 'F8',
    viz: `<div class="xp-rows"><div><span>Inline styles allowed</span>${squares(12, 12)}<b>12 of 12</b></div><div><span>Inline styles blocked</span>${squares(12, 0)}<b>0 of 12</b></div></div>`,
    note: 'Twelve host theme variables tested, light mode only.' },
  { id: 'F4',
    viz: `<div class="xp-life" aria-hidden="true"><span class="xp-conv">One conversation</span><div class="xp-procs"><span class="xp-proc">Process 1</span><span class="xp-cut">${icon('refresh', 14)}reload</span><span class="xp-proc">Process 2</span></div></div>`,
    note: 'Seen twice. The old process sees its input end, and the new one starts with fresh memory.' },
  { id: 'F17',
    viz: `<ol class="xp-steps" role="list"><li class="ok">${icon('check', 13)}Accepted by the host</li>${['Shown in the chat', 'Evidence arrives intact', 'Used by the model'].map((x) => `<li><span aria-hidden="true">?</span><span class="sr-only">Not yet known: </span><span>${x}</span></li>`).join('')}</ol>`,
    note: 'One plain message was accepted. Where and how it appeared is unknown.' },
];

const featured = (x) => featuredCard({ ...FINDINGS.find((d) => d.id === x.id), ...x });
const featuredCard = (x) => `<article class="xp xp-${x.stance.toLowerCase()}">
<div class="fd-top"><span class="mono fs-12 c-muted">${local(f(x.id))} · ${e(x.stance)}</span><span class="ev-row">${x.ev.map(tag).join('')}${x.qual ? note(x.qual) : ''}</span></div>
<h3 class="m-0 fs-20 lh-1_25">${e(x.title)}</h3>
${x.viz}
<p class="m-0 fs-14 c-muted">${e(x.note)}</p>
<p class="m-0 fs-15 mt-auto pt-10 bt-line-soft"><b class="c-teal-deep">For SPI Watch:</b> ${e(x.so)}</p>
</article>`;

export function body() {
  return `<section class="mw-1120 mx-auto p-56-32-40 d-flex col gap-16">
<div class="d-flex wrap gap-12 ai-center"><span class="d-iflex ai-center gap-6 mono fs-13 ls-06 upper c-teal">${icon('terminal', 14)}Architecture &amp; Platform · Findings</span></div>
<h1 class="m-0 fs-50 lh-1_08 ls-n02">From assumptions to evidence</h1>
<p class="m-0 fs-19 c-soft">Could we build a dependable tool inside a conversation that can disappear at any time? We tested small extensions in the GitHub Copilot app before committing to the design.</p>
<div class="fh-stats">
<a href="#every" class="fh-done"><b>${FINDINGS.length}</b><span>Recorded findings</span></a>
<a href="#open" class="fh-open"><b>${OPEN_COUNT}</b><span>Open questions</span></a>
<span class="fh-meta">Last verified ${VERIFIED}<br>Latest experiment · ${PROBE.host}</span>
</div>
</section>

<section class="mw-1120 mx-auto p-0-32-48 d-flex col gap-16">
${eyebrow('The research verdict', 'c-teal')}
<div class="d-grid cols-fit-300 gap-16">
${VERDICT.map((v) => `<div class="fv ${v.kind}"><div class="d-iflex ai-center gap-6 mono fs-13 fv-label">${icon(v.ic, 15)}${v.label}</div><h2 class="m-0 fs-22 lh-1_25">${v.title}</h2><p class="m-0 fs-15">${e(v.text)}</p><span class="ev-row">${local(v.ev)}</span><div class="fv-links mt-auto"><a href="#every" data-show="${v.link[0]}">${v.link[1]}</a></div></div>`).join('\n')}
</div>
</section>

<section class="bg-white bt-line bb-line">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
<div class="d-flex col gap-10" id="lifecycle">
<div class="d-flex wrap gap-8-16 ai-center">${eyebrow('The interruption experiment · Slice 0', 'c-teal')}<span class="ev-row">${tag('measure')} ${local(cite('F26','F27','F28','F29','F30'))}</span></div>
<h2 class="m-0 fs-34 lh-1_15 ls-n01">Can a job outlive the conversation that started it?</h2>
<p class="m-0 c-soft">A full collection run took up to twelve minutes in SPI Code, our earlier desktop tool. We gave a test extension jobs of similar length and had it save progress at regular intervals. Then we switched chats, cleared them and watched what happened.</p>
</div>
<div class="life-stats">
${[
  [`${PROBE.finished} of ${PROBE.interrupted}`, 'Interrupted jobs finished'],
  [`${PROBE.earliest}–${PROBE.latest} s`, 'Last heartbeat to takeover'],
  [`${PROBE.exits} of ${PROBE.kills}`, 'Exit handlers ran'],
  [PROBE.orphans, `Stray processes after over ${PROBE.readsOver} GitHub CLI reads`],
].map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('')}
</div>
<div class="d-flex col gap-16" data-ui="lifecycle">${lifecycle.render(lifecycle.initial)}</div>
<div class="sr-only" aria-live="polite" id="life-status"></div>
<p class="m-0 fs-15 c-soft"><b>One timed run.</b> A ${PROBE.trial.duration}-second job saved progress every ${PROBE.trial.interval} seconds. We stopped its process at ${PROBE.trial.stopped} seconds. The job finished at ${PROBE.trial.finished} seconds, including the interruption. ${local(f('F29'))}</p>
<div class="life-result"><h3 class="m-0 fs-20">${icon('check',18)} We can keep building</h3>
<p class="m-0">${recoveryResult} Most resumed in another conversation’s process. We would have stopped building if jobs rarely finished even with checkpoints.</p>
<p class="m-0 fs-15 c-soft">These were stand-in jobs on one Windows machine. A live collection run and a restart with no other chat open still need testing.</p>
<a class="fw-600" href="design.html#recovery">Try the recovery design ${icon('arrowRight',14)}</a></div>
</div>
</section>

<section class="mw-1120 mx-auto p-56-32 d-flex col gap-24">
<div class="d-flex col gap-10">
${eyebrow('Featured experiments', 'c-copilot-deep')}
<h2 class="m-0 fs-34 lh-1_15 ls-n01">Experiments that shaped the design</h2>
</div>
<div class="xp-grid">
${FEATURED.map(featured).join('\n')}
</div>
</section>

<section id="open" class="bg-ink c-mist-3">
<div class="mw-1120 mx-auto p-56-32 d-flex col gap-28">
<div class="d-flex col gap-10">
${eyebrow(`The research roadmap · ${OPEN_COUNT} open questions`, 'c-teal-bright')}
<h2 class="m-0 fs-34 lh-1_15 ls-n01">What we still need to establish</h2>
<p class="m-0 c-mist-2">The next big test is Ask Copilot. We’ll try sending evidence inline, attaching it and staging it for the engineer to send. Copy remains the fallback. A successful test needs an answer grounded in the evidence.</p>
</div>
<ol class="rq m-0 p-0" role="list">
${ROADMAP.map((g) => `<li${g.stop ? ' class="rq-stop"' : ''}><span class="mono fs-13 c-amber-bright">${e(g.when)}</span><h3>${e(g.title)}</h3><span class="d-flex wrap gap-6"><span class="rq-chip">${e(g.impact)}</span>${g.stop ? '<span class="rq-chip rq-chip-stop">Stop-rule check</span>' : ''}</span>${g.why ? `<p class="rq-why"><b>Why it matters:</b> ${e(g.why)}</p>` : ''}<ul role="list">${g.questions.map((q) => `<li>${e(q)}</li>`).join('')}</ul></li>`).join('\n')}
</ol>
<a href="design.html" class="as-start fs-16 fw-600 d-iflex ai-center gap-6 td-none c-teal-bright">The architecture these findings shaped ${icon('arrowRight', 14)}</a>
</div>
</section>

<div class="mw-1120 mx-auto lab-method">
<details class="lab-more"><summary>How to read the evidence tags</summary>
<ol class="fm m-0 p-0" role="list">
${METHODS.map(([k, what, how]) => `<li>${tag(k)}<b>${e(what)}</b><span>${e(how)}</span><small>${tagged(k)} findings</small></li>`).join('\n')}
</ol>
<p class="m-0 fs-14 c-muted">A finding can carry more than one tag, so the counts overlap.</p>
<p class="m-0 fs-14 c-muted">${tag('unv')} marks a claim still to test in the desktop app. Open questions also include follow-up work on established findings.</p>
</details></div>
<div id="fd-status" class="sr-only" aria-live="polite"></div>
<div data-ui="findings">
${render(initial)}
</div>

<div class="mw-1120 mx-auto p-0-32-48"><a class="fw-600" href="design.html">See how SPI Watch puts these findings to work ${icon('arrowRight',14)}</a></div>`;
}
