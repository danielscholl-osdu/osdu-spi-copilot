// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COMMENT_WINDOW_DAYS, DAY, WEEK_DAYS, splitModels } from './derive.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));

// ---------------------------------------------------------------- inert text

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
export const redact = (s) => String(s ?? '').replace(EMAIL, '[email]');

const codeSpans = (p) => p.split(/(`[^`\n]+`)/).map((part, i) => (i % 2 ? `<code>${esc(part.slice(1, -1))}</code>` : esc(part))).join('');

// Tracker text becomes escaped paragraphs and code spans; nothing else survives.
export function inert(text) {
  const src = redact(text).replace(/\r\n?/g, '\n');
  if (!src.trim()) return '';
  const out = [];
  let buf = [], fence = null;
  const flush = () => {
    for (const para of buf.join('\n').split(/\n[ \t]*\n/)) {
      const p = para.replace(/^\n+|\s+$/g, '');
      if (p.trim()) out.push(`<p>${codeSpans(p)}</p>`);
    }
    buf = [];
  };
  for (const line of src.split('\n')) {
    if (/^\s*```/.test(line)) {
      if (fence) { out.push(`<p class="code"><code>${esc(fence.join('\n'))}</code></p>`); fence = null; }
      else { flush(); fence = []; }
      continue;
    }
    (fence ?? buf).push(line);
  }
  if (fence) out.push(`<p class="code"><code>${esc(fence.join('\n'))}</code></p>`);
  flush();
  return out.join('');
}

export const embedJson = (v) => JSON.stringify(v).replace(/</g, '\\u003c');

// ---------------------------------------------------------------- words

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const num = (n) => (n < WORDS.length ? WORDS[n] : String(n));
const Num = (n) => { const s = num(n); return s[0].toUpperCase() + s.slice(1); };
const plural = (n, one, many = `${one}s`) => (n === 1 ? one : many);
const joinAnd = (xs) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);
const cap = (s) => s.replace(/^((?:<[^>]+>)*)(\w)/, (_, t, c) => t + c.toUpperCase());

export const STATE = {
  broken: 'Main is broken', you: 'Waiting on you', later: 'Comes to you once its work lands',
  flight: 'In flight', readyland: 'Passed review, waiting to land', landing: 'Landing unfinished', unknown: 'In flight, stage unknown',
  claimable: 'Claimable', readybase: 'Ready-base candidate', waiting: 'Waiting on other beads', unlisted: 'Open, not listed by bd ready',
  blocked: 'Blocked', deferred: 'Deferred', approval: 'Awaiting breakdown approval', 'status-unknown': 'Status unknown',
  landed: 'Landing recorded', closed: 'Closed, no landing recorded', epic: 'Slice', done: 'Slice closed',
};
const TYPE = { task: 'Task', bug: 'Bug', feature: 'Feature', epic: 'Slice', decision: 'Decision', chore: 'Chore', spike: 'Spike', gate: 'Gate' };
const typeWord = (x) => (x.decision && isCheckpoint(x) ? 'checkpoint' : (TYPE[x.b.issue_type] ?? x.b.issue_type ?? 'bead').toLowerCase());
const isCheckpoint = (x) => x.decision && (x.labels.includes('checkpoint') || /\bcheckpoint\b/i.test(x.b.title ?? ''));

// ---------------------------------------------------------------- page

export function renderPage(d, { source = 'live', inputName = null, nonce = randomBytes(16).toString('base64') } = {}) {
  const NOW = d.now.getTime();
  const B = d.beads;
  const get = (id) => B.get(id);
  const sliceById = new Map(d.slices.map((s) => [s.id, s]));
  const sliceLabel = (sid) => (sid ? sliceById.get(sid)?.name ?? sid : 'Outside any slice');

  const tf = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZoneName: 'short' });
  const df = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const when = (iso) => { const t = Date.parse(iso ?? ''); return Number.isFinite(t) ? tf.format(new Date(t)) : 'an unknown time'; };
  const ago = (iso) => {
    const t = Date.parse(iso ?? '');
    if (!Number.isFinite(t)) return 'at an unknown time';
    const m = (NOW - t) / 6e4;
    if (m < 0) return 'after the read';
    if (m < 2) return 'just now';
    if (m < 60) return `${Math.round(m)} minutes ago`;
    const h = m / 60;
    if (h < 24) return `${Math.round(h)} ${plural(Math.round(h), 'hour')} ago`;
    const dd = Math.round(h / 24);
    return dd === 1 ? 'yesterday' : dd < 14 ? `${dd} days ago` : `${Math.round(dd / 7)} weeks ago`;
  };
  const span = (iso) => {
    const t = Date.parse(iso ?? '');
    if (!Number.isFinite(t)) return 'an unknown time';
    const h = (NOW - t) / 36e5;
    if (h < 1) return 'under an hour';
    if (h < 24) return `${Math.round(h)} ${plural(Math.round(h), 'hour')}`;
    const dd = Math.round(h / 24);
    return `${dd} ${plural(dd, 'day')}`;
  };
  const dayLabel = (iso) => {
    const t = Date.parse(iso ?? '');
    if (!Number.isFinite(t)) return '?';
    const days = Math.floor((NOW - t) / DAY);
    return days <= 0 ? 'Today' : days === 1 ? 'Yesterday' : df.format(new Date(t)).split(' ')[0];
  };

  const dot = (st) => `<span class="dot dot-${esc(st)}" aria-hidden="true"></span>`;
  const title = (x) => esc(redact(x.b.title || x.id));
  const beadLink = (x, cls = '') => `<a class="bt ${cls}" href="#bead=${esc(x.id)}" data-id="${esc(x.id)}">${title(x)}</a>`;
  const ref = (x) => `<a class="ref" href="#bead=${esc(x.id)}" data-id="${esc(x.id)}">${title(x)}</a>`;
  const sinceTag = (x) => (x.since ? `<span class="since since-${x.since.kind}" title="Since the previous render on this machine">${x.since.kind === 'new' ? 'new' : 'moved'}</span>` : '');
  const sliceLink = (sid) => (sid ? `<a href="#bead=${esc(sid)}" data-id="${esc(sid)}">${esc(sliceLabel(sid))}</a>` : 'outside any slice');
  const inSl = (sid) => (sid ? `in ${esc(sliceLabel(sid))}` : 'outside any slice');
  const holdPhrase = (x) => {
    if (x.epic || x.closed) return '';
    const bits = [];
    if (x.holdsUp == null) bits.push(`holds up ? ${inSl(x.slice)} (a cycle or a missing bead on its reach)`);
    else if (x.holdsUp > 0) bits.push(`holds up ${num(x.holdsUp)} ${inSl(x.slice)}`);
    if (x.holdsLandings == null) bits.push('holds ? landings');
    else if (x.holdsLandings > 0) bits.push(`holds ${num(x.holdsLandings)} ${plural(x.holdsLandings, 'landing')}`);
    if (x.gates.length) bits.push(`gates ${joinAnd(x.gates.map((g) => esc(sliceLabel(g))))}`);
    return bits.join('; ');
  };
  const modelLabel = (id) => esc(redact(id));
  const seatPhrase = (x) => {
    const builders = splitModels(x.md['build.model']);
    const bits = [];
    if (builders.length) bits.push(`built by ${builders.map(modelLabel).join(' and ')}`);
    else if (x.b.assignee) bits.push(`claimed by ${esc(redact(x.b.assignee))}`);
    if (x.md['review.model']) bits.push(`reviewed by ${modelLabel(x.md['review.model'])}${x.md['review2.model'] ? ` and ${modelLabel(x.md['review2.model'])}` : ''}`);
    return bits.join(', ');
  };
  const more = (ids, render, n, what = 'more') => {
    const head = ids.slice(0, n).map(render).join('');
    const rest = ids.slice(n);
    if (!rest.length) return head;
    return `${head}<li class="more-wrap"><details class="more"><summary>Show ${rest.length} ${what}</summary><ul class="sub-list">${rest.map(render).join('')}</ul></details></li>`;
  };
  const excerpt = (s, max = 200) => {
    const t = redact(s).replace(/```[\s\S]*?```/g, ' ').replace(/[`*#>]/g, '').replace(/\s+/g, ' ').trim();
    if (t.length <= max) return t;
    const cut = t.slice(0, max);
    return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), max - 20))}…`;
  };

  const L = d.lamps;
  const broken = L.mainBroken.map(get);
  const flightAll = [...d.inFlight.build, ...d.inFlight.review, ...d.inFlight.fix, ...d.inFlight.ready, ...d.inFlight.landing, ...d.inFlight.unknown];
  const active = d.activeSlice ? sliceById.get(d.activeSlice) : null;
  const activeHolds = d.holdsTop.filter((id) => get(id).slice === d.activeSlice);
  const roots = activeHolds.length ? activeHolds : d.holdsTop;

  // -------------------------------------------------------------- lede
  const youKinds = (items) => {
    const c = { decision: 0, checkpoint: 0, breakdown: 0, exempt: 0, preci: 0 };
    for (const y of items) {
      const x = get(y.id);
      if (y.reasons.includes('decision') || y.reasons.includes('decision-later') || y.reasons.includes('missing-blocker')) c[isCheckpoint(x) ? 'checkpoint' : 'decision']++;
      else if (y.reasons.includes('breakdown')) c.breakdown++;
      else if (y.reasons.includes('exempt')) c.exempt++;
      else c.preci++;
    }
    const parts = [];
    if (c.decision) parts.push(`${num(c.decision)} ${plural(c.decision, 'decision')}`);
    if (c.checkpoint) parts.push(`${num(c.checkpoint)} ${plural(c.checkpoint, 'checkpoint')}`);
    if (c.breakdown) parts.push(`${num(c.breakdown)} ${plural(c.breakdown, 'breakdown')}`);
    if (c.exempt + c.preci) parts.push(`${num(c.exempt + c.preci)} landing ${plural(c.exempt + c.preci, 'allowance')}`);
    return parts;
  };
  function lede() {
    const s = [];
    if (broken.length) s.push(`<span class="lede-broken">Main is broken, and nothing else lands until <a href="#sec-broken">${broken.length === 1 ? 'its fix' : `${num(broken.length)} fixes`}</a> ${broken.length === 1 ? 'does' : 'do'}.</span>`);
    const where = [];
    if (active && active.total) {
      where.push(`${sliceLink(active.id)} has ${num(active.landed)} of its ${num(active.total)} beads landed${active.closedNoLanding ? ` and ${num(active.closedNoLanding)} closed without a landing` : ''}`);
    } else if (active) where.push(`${sliceLink(active.id)} is not broken down yet`);
    const r = d.inFlight.ready.length;
    if (flightAll.length) where.push(`${num(flightAll.length)} ${plural(flightAll.length, 'bead is', 'beads are')} <a href="#sec-flight">in flight</a>${r ? `, ${num(r)} of them waiting to land` : ''}`);
    else where.push(`no bead is <a href="#sec-flight">in flight</a>`);
    s.push(`${cap(where.join('; '))}.`);
    if (d.you.now.length) {
      const parts = youKinds(d.you.now);
      s.push(`${cap(`<a href="#sec-you">${joinAnd(parts)}</a>`)} ${d.you.now.length === 1 ? 'waits' : 'wait'} on you.`);
    } else if (d.you.later.length) {
      s.push(`Nothing waits on you now; <a href="#sec-you">${joinAnd(youKinds(d.you.later))}</a> ${d.you.later.length === 1 ? 'comes' : 'come'} to you once ${d.you.later.length === 1 ? 'its' : 'their'} work lands.`);
    } else s.push('Nothing waits on you.');
    const top = roots.map(get).find((x) => x.holdsUp >= 2);
    if (top) s.push(`${cap(beadLink(top, 'inline'))} holds up ${num(top.holdsUp)} ${plural(top.holdsUp, 'bead')} ${inSl(top.slice)}.`);
    if (d.since.has && d.landings.since.length) s.push(`${Num(d.landings.since.length)} ${plural(d.landings.since.length, 'landing')} recorded since the previous render on this machine.`);
    return s.join(' ');
  }

  // -------------------------------------------------------------- sections
  const secBroken = () => (broken.length ? `<section id="sec-broken" class="alarm" aria-labelledby="h-broken">
    <h2 id="h-broken">Main is broken. Nothing else lands until it is fixed.</h2>
    <ul class="list">${broken.map((x) => `<li class="item" data-id="${esc(x.id)}">${dot('broken')}<div class="body">${beadLink(x)}
      <p class="meta">Opened ${ago(x.b.created_at)}${x.b.status === 'in_progress' ? `, in ${esc(x.stage)}` : ', not claimed'}. Every other landing waits for this one.</p></div></li>`).join('')}</ul></section>` : '');

  const youMeta = (y) => {
    const x = get(y.id);
    const bits = [];
    for (const r of y.reasons) {
      if (r === 'decision') bits.push(`A ${typeWord(x)} ${inSl(x.slice)}, open ${span(x.b.created_at)}, with no open blocker.`);
      if (r === 'decision-later') {
        const ob = x.openBlockers.map(get);
        bits.push(`A ${typeWord(x)} ${inSl(x.slice)}. Comes to you once its work lands: after ${ob.length === 1 ? ref(ob[0]) : `${num(ob.length)} beads`}.`);
      }
      if (r === 'missing-blocker') bits.push(`A ${typeWord(x)} whose blocker is missing from the tracker, so the board cannot say when it comes to you.`);
      if (r === 'breakdown') {
        const s = sliceById.get(x.id);
        bits.push(`${Num(s?.total ?? 0)} ${plural(s?.total ?? 0, 'bead')} under it and no <code>breakdown:approved</code>.`);
      }
      if (r === 'exempt') bits.push('Passed, labelled <code>review:exempt</code>, and no <code>exempt.head</code> recorded.');
      if (r === 'preci') bits.push('Waiting to land while CI is not enabled, and no <code>preci.head</code> recorded. Applies only if the diff is Markdown-only; the board cannot see the diff.');
      if (r === 'preci-unknown') bits.push('Waiting to land, no <code>preci.head</code> recorded, and CI on origin/main is unknown. Applies only if CI is still not enabled and the diff is Markdown-only.');
    }
    const h = holdPhrase(x);
    return `${bits.join(' ')}${h ? ` ${cap(h)}.` : ''}`;
  };
  const youItem = (later) => (y) => {
    const x = get(y.id);
    const ex = !later && x.fullText ? excerpt(x.b.description, 220) : '';
    return `<li class="item${later ? ' is-later' : ''}" data-id="${esc(x.id)}">${dot(later ? 'later' : 'you')}<div class="body">${beadLink(x)}${sinceTag(x)}
      <p class="meta">${youMeta(y)}</p>${ex ? `<p class="excerpt">${esc(ex)}</p>` : ''}</div></li>`;
  };
  const readNote = source === 'live'
    ? `<p class="lead-note">From the local copy as read ${esc(when(d.now.toISOString()))}, not a synced read. Run <code>bd sync</code> before acting on any of it.</p>`
    : '<p class="lead-note">From a synthetic fixture, not a tracker.</p>';
  const secYou = () => `<section id="sec-you" aria-labelledby="h-you">
    <h2 id="h-you">Waiting on you <span class="count">${d.you.now.length || ''}</span></h2>${readNote}
    ${d.you.now.length ? `<ul class="list">${more(d.you.now, youItem(false), 8)}</ul>` : '<p class="empty">Nothing you can answer now.</p>'}
    ${d.you.later.length ? `<h3 class="sub">Comes to you once its work lands <span class="count">${d.you.later.length}</span></h3><ul class="list compact">${more(d.you.later, youItem(true), 4)}</ul>` : ''}
    <p class="aside-note">Not shown: “same failure twice” escalations. They live in review comments the board does not judge.</p>
  </section>`;

  const placeWords = (x) => {
    if (x.place === 'flight') return x.landingUnfinished ? 'landing unfinished' : x.stage === 'unknown' ? 'in flight, stage unknown' : x.stage === 'ready' ? 'passed review, waiting to land' : `in ${x.stage}`;
    return (STATE[x.place] ?? x.place).toLowerCase();
  };
  const secRoots = () => {
    const top = roots.slice(0, 5).map(get);
    if (!top.length) return '';
    const name = activeHolds.length ? esc(active.name) : 'the work';
    return `<section id="sec-roots" aria-labelledby="h-roots">
      <h2 id="h-roots">What ${name} waits on</h2>
      <p class="lead-note">Open beads ranked by how many open beads in their own slice wait on them, directly or further down. A blocker that has passed review no longer holds anyone up.</p>
      <ul class="list">${top.map((x) => `<li class="item" data-id="${esc(x.id)}">${dot(x.st)}<div class="body">${beadLink(x)}${sinceTag(x)}
        <p class="meta">A P${esc(x.b.priority ?? '?')} ${typeWord(x)} ${inSl(x.slice)}, ${placeWords(x)}. ${cap(holdPhrase(x))}.</p></div></li>`).join('')}</ul></section>`;
  };

  const secLanded = () => {
    const row = (id) => { const x = get(id); return `<li class="land" data-id="${esc(id)}"><span class="when">${dayLabel(x.b.closed_at)}</span><span>${beadLink(x)}${sinceTag(x)}</span></li>`; };
    const groups = new Map();
    for (const id of d.landings.week) { const k = get(id).slice ?? ''; (groups.get(k) ?? groups.set(k, []).get(k)).push(id); }
    const grp = ([sid, ids]) => {
      const s = sid ? sliceById.get(sid) : null;
      return `<div class="group"><h3 class="gh">${s ? sliceLink(sid) : 'Outside any slice'}</h3>
        <p class="gmeta">${Num(ids.length)} this week.${s ? ` ${Num(s.landed)} of ${num(s.total)} landed in all.` : ''}</p>
        <ul class="lands">${more(ids, row, 6)}</ul></div>`;
    };
    let since;
    if (!d.since.has) since = `<p class="empty">${source === 'live' ? 'No previous render on this machine to compare with. The next render will have one.' : 'This fixture carries no previous render to compare with.'}</p>`;
    else if (!d.landings.since.length) since = `<p class="empty">No landing recorded since the previous render on this machine (${esc(when(d.since.at))}).</p>`;
    else since = `<ul class="lands">${more(d.landings.since, row, 8)}</ul>`;
    const nl = d.landings.weekNoLanding;
    const noLanding = nl.length ? `<details class="ruled"><summary>${Num(nl.length)} closed this week with no landing recorded</summary><ul class="lands">${nl.map((id) => {
      const x = get(id);
      const why = excerpt(x.b.close_reason, 140);
      return `<li class="land closed" data-id="${esc(id)}"><span class="when">${dayLabel(x.b.closed_at)}</span><span>${beadLink(x)}<small class="why">${esc(typeWord(x))}${why ? `, closed as: ${esc(why)}` : ', no close reason'}</small></span></li>`;
    }).join('')}</ul></details>` : '';
    return `<section id="sec-landed" aria-labelledby="h-landed">
      <h2 id="h-landed">Landings recorded</h2>
      <h3 class="sub first">Since the previous render on this machine${d.since.has ? ` <span class="count">${d.landings.since.length || ''}</span>` : ''}</h3>${since}
      <h3 class="sub">This week, by slice <span class="count">${d.landings.week.length || ''}</span></h3>
      ${d.landings.week.length ? `<div class="groups">${[...groups].map(grp).join('')}</div>` : `<p class="empty">No landing recorded in the last ${WEEK_DAYS} days.</p>`}
      ${noLanding}
      <p class="aside-note">A landing counts only when <code>land.sha</code> is recorded. Other closes keep their type and close reason as written; the board does not claim a spike was answered or a decision made.</p>
    </section>`;
  };

  const TRACK = ['build', 'review', 'fix', 'ready'];
  const track = (x) => {
    if (x.landingUnfinished) return '<span class="trackflag warn">Landing unfinished</span>';
    if (x.stage === 'unknown') return '<span class="trackflag">Stage unknown</span>';
    const at = TRACK.indexOf(x.stage);
    return `<span class="thread" role="img" aria-label="Stage: ${esc(x.stage)}">${TRACK.map((s, i) => `<span class="st ${i < at ? 'past' : i === at ? 'now' : ''}${s === 'ready' && at === 3 ? ' land' : ''}"><i></i><em>${s === 'ready' ? 'to land' : s}</em></span>`).join('')}</span>`;
  };
  const flightItem = (id) => {
    const x = get(id);
    const seat = seatPhrase(x);
    const bits = [`${esc(sliceLabel(x.slice))}.`];
    if (seat) bits.push(`${cap(seat)}.`);
    else bits.push('No seat model recorded.');
    bits.push(`Record updated ${ago(x.b.updated_at)}.`);
    if (x.leaseExpired) bits.push('<span class="warn">Lease expired on the machine that set it.</span>');
    if (x.landingUnfinished) bits.push(`<code>land.target</code> is set and <code>land.sha</code> is not.`);
    if (x.stage === 'unknown') bits.push('No single stage label.');
    const h = holdPhrase(x);
    if (h) bits.push(`${cap(h)}.`);
    return `<li class="fl" data-id="${esc(id)}"><div class="body">${beadLink(x)}${sinceTag(x)}<p class="meta">${bits.join(' ')}</p></div>${track(x)}</li>`;
  };
  const secFlight = () => {
    const order = [...d.inFlight.landing, ...d.inFlight.ready, ...d.inFlight.fix, ...d.inFlight.review, ...d.inFlight.build, ...d.inFlight.unknown];
    const counts = TRACK.map((s) => [s, d.inFlight[s].length]).filter(([, n]) => n).map(([s, n]) => `${n} ${s === 'ready' ? 'ready to land' : `in ${s}`}`);
    return `<section id="sec-flight" aria-labelledby="h-flight">
      <h2 id="h-flight">In flight <span class="count">${order.length || ''}</span></h2>
      ${order.length ? `<p class="lead-note">${counts.join(', ')}${d.inFlight.landing.length ? `, ${d.inFlight.landing.length} landing unfinished` : ''}${d.inFlight.unknown.length ? `, ${d.inFlight.unknown.length} stage unknown` : ''}. Ages are since the last record update, not seat activity.</p><ul class="list flights">${more(order, flightItem, 10)}</ul>` : '<p class="empty">No bead is in flight.</p>'}
    </section>`;
  };

  const plainItem = (metaFn) => (id) => {
    const x = get(id);
    return `<li class="item" data-id="${esc(id)}">${dot(x.st)}<div class="body">${beadLink(x)}${sinceTag(x)}<p class="meta">${metaFn(x)}</p></div></li>`;
  };
  const secReady = () => {
    const claim = d.claimable.filter((id) => !get(id).decision)
      .sort((a, b) => (get(b).holdsUp ?? 0) - (get(a).holdsUp ?? 0) || (get(a).b.priority ?? 9) - (get(b).b.priority ?? 9));
    const base = d.readyBase.filter((id) => !get(id).decision);
    const claimMeta = (x) => {
      const h = holdPhrase(x);
      return `P${esc(x.b.priority ?? '?')} ${typeWord(x)} ${inSl(x.slice)}${x.labels.includes('risk:high') ? ', risk:high' : ''}${h ? `; ${h}` : ''}.`;
    };
    const baseMeta = (x) => `P${esc(x.b.priority ?? '?')} ${typeWord(x)} ${inSl(x.slice)}. Every open blocker has passed review (${x.openBlockers.map((id) => ref(get(id))).join(', ')}); it may start on the passed head.`;
    return `<section id="sec-ready" aria-labelledby="h-ready">
      <h2 id="h-ready">Claimable and ready-base <span class="count">${claim.length + base.length || ''}</span></h2>
      <h3 class="sub first">Claimable <span class="count">${claim.length || ''}</span></h3>
      <p class="lead-note">Listed by <code>bd ready</code>, under an approved slice. Decisions are left to Waiting on you.</p>
      ${claim.length ? `<ul class="list compact">${more(claim, plainItem(claimMeta), 6)}</ul>` : '<p class="empty">Nothing is claimable.</p>'}
      <h3 class="sub">Ready-base candidates <span class="count">${base.length || ''}</span></h3>
      ${base.length ? `<ul class="list compact">${more(base, plainItem(baseMeta), 6)}</ul>` : '<p class="empty">No bead waits only on blockers that have passed review.</p>'}
    </section>`;
  };

  const secApproval = () => {
    if (!d.approval.length) return '';
    const by = new Map();
    for (const id of d.approval) { const k = get(id).slice; (by.get(k) ?? by.set(k, []).get(k)).push(id); }
    return `<section id="sec-approval" aria-labelledby="h-approval">
      <h2 id="h-approval">Awaiting approval <span class="count">${d.approval.length}</span></h2>
      <p class="lead-note">Open beads under a slice without <code>breakdown:approved</code>. Nothing here is claimed until you approve the breakdown.</p>
      <ul class="list compact">${[...by].map(([sid, ids]) => `<li class="item" data-id="${esc(sid)}">${dot('approval')}<div class="body"><a class="bt" href="#bead=${esc(sid)}" data-id="${esc(sid)}">${esc(sliceById.get(sid)?.title ?? sid)}</a>
        <p class="meta">${Num(ids.length)} open ${plural(ids.length, 'bead')} waiting on the breakdown approval.</p></div></li>`).join('')}</ul>
    </section>`;
  };

  const secStill = () => {
    const groups = [
      ['Blocked', d.blocked, (x) => `Marked blocked; record updated ${ago(x.b.updated_at)}.${x.openBlockers.length ? '' : ' Nothing in the tracker blocks it, so the reason is in its notes.'}`],
      ['Waiting on other beads', d.waiting, (x) => x.missingBlockers.length ? 'Waits on a bead missing from the tracker.' : `After ${x.openBlockers.slice(0, 3).map((id) => ref(get(id))).join(', ')}${x.openBlockers.length > 3 ? ` and ${x.openBlockers.length - 3} more` : ''}.`],
      ['Open, not listed by bd ready', d.unlisted, () => 'Nothing in the tracker blocks it, yet <code>bd ready</code> does not list it.'],
      ['Status unknown', d.statusUnknown, (x) => `Status “${esc(x.b.status)}”.`],
      ['Deferred', d.deferred, () => 'Deferred on purpose.'],
    ].filter(([, ids]) => ids.length);
    if (!groups.length) return '';
    const total = groups.reduce((n, [, ids]) => n + ids.length, 0);
    return `<section id="sec-still" aria-labelledby="h-still">
      <h2 id="h-still">Waiting, blocked and deferred <span class="count">${total}</span></h2>
      ${groups.map(([name, ids, meta], i) => `<details class="block"${i === 0 && name === 'Blocked' ? ' open' : ''}><summary><span>${esc(name)}</span> <span class="count">${ids.length}</span></summary><ul class="list compact">${more(ids, plainItem(meta), 12)}</ul></details>`).join('')}
    </section>`;
  };

  const lamp = (cls, name, value, note, ids = []) => `<div class="lamp ${cls}"><h3>${name}</h3><p class="lamp-value">${value}</p><p class="lamp-note">${note}</p>${ids.length ? `<p class="lamp-ids">${ids.slice(0, 6).map((id) => `<a class="bid" href="#bead=${esc(id)}" data-id="${esc(id)}">${esc(id)}</a>`).join('')}${ids.length > 6 ? `<span class="more-n">+${ids.length - 6}</span>` : ''}</p>` : ''}</div>`;
  const secLamps = () => {
    const v = L.vendor;
    const checked = v.differ.length + v.same.length + v.unknown.length;
    const ciV = { enabled: ['calm', 'Enabled', 'Both <code>check.yml</code> and <code>scripts/check.mjs</code> are on origin/main. Run status is not queried.'],
      off: ['calm', 'Not yet enabled', '<code>.github/workflows/check.yml</code> or <code>scripts/check.mjs</code> is missing on origin/main.'],
      unknown: ['unknown', '?', 'origin/main could not be read, so the board cannot say.'] }[L.ci.state];
    const vendorValue = v.same.length ? `${v.same.length} same vendor` : !L.seatsRead && checked ? '?' : v.unknown.length ? `${v.differ.length} differ, ${v.unknown.length} ?` : checked ? `${v.differ.length} of ${checked} differ` : 'None recorded';
    const vendorCls = v.same.length ? 'alarm' : (v.unknown.length || (!L.seatsRead && checked)) ? 'unknown' : 'calm';
    const cov = L.coverage;
    const hyg = d.hygiene.open.length + d.hygiene.closed.length + d.hygiene.graph.length;
    const lamps = [
      lamp(broken.length ? 'alarm' : 'calm', 'main-broken', broken.length ? `${broken.length} open` : 'None open', broken.length ? 'Landing refuses everything but its fix.' : 'No open bead carries <code>main-broken</code>.', L.mainBroken),
      lamp(ciV[0], 'CI', ciV[1], ciV[2]),
      lamp(vendorCls, 'Recorded vendor comparison', vendorValue,
        `From <code>build.model</code>, <code>review.*</code> and <code>review2.*</code> against seats.json on origin/main${L.seatsRead ? '' : ' (not readable, so every check is ?)'}. Metadata only: not exact heads, and not whether the diff needed a second seat. A seat override on an epic may exist.${v.na.length ? ` n/a on ${v.na.length} (spikes and <code>review:exempt</code>).` : ''}`,
        [...v.same, ...v.unknown]),
      lamp(cov.complete ? 'calm' : 'unknown', 'Read coverage', cov.complete ? 'Complete' : `Partial: ${cov.notRead.length} of ${cov.wanted}`,
        `${cov.complete ? `Comments read for all ${cov.wanted} beads that keep them` : 'Comments not read for the beads listed; their drawers say so'}: open beads, slices and beads closed in the last ${COMMENT_WINDOW_DAYS} days.${cov.wisps ? ` ${Num(cov.wisps)} ephemeral wisp ${plural(cov.wisps, 'row is', 'rows are')} not shown.` : ' Ephemeral wisp rows are not shown.'}`,
        cov.notRead),
      lamp(hyg ? 'note' : 'calm', 'Hygiene', hyg ? `${hyg} to tidy` : 'Nothing to tidy', hyg ? 'Listed below.' : 'Stage labels, parents, landings and edges are consistent.'),
    ].join('');
    const hlist = (items) => `<ul class="hyg">${items.map((h) => `<li><a class="bid" href="#bead=${esc(h.id)}" data-id="${esc(h.id)}">${esc(h.id)}</a> ${esc(h.text)}</li>`).join('')}</ul>`;
    const hyGroups = [['Open beads', d.hygiene.open], ['Closed beads', d.hygiene.closed], ['Edges and parents', d.hygiene.graph]].filter(([, xs]) => xs.length);
    return `<section id="sec-lamps" aria-labelledby="h-lamps">
      <h2 id="h-lamps">Lamps, hygiene and read coverage</h2>
      <div class="lamps">${lamps}</div>
      ${hyGroups.map(([n, xs]) => `<h3 class="sub">${n} <span class="count">${xs.length}</span></h3>${hlist(xs)}`).join('')}
      <p class="aside-note">Closed beads keep <code>stage:ready</code> after landing by design; that is not flagged.</p>
    </section>`;
  };

  // -------------------------------------------------------------- slices column
  const STRING_ORDER = ['landed', 'closed', 'landing', 'readyland', 'flight', 'unknown', 'broken', 'you', 'later', 'claimable', 'readybase', 'waiting', 'unlisted', 'blocked', 'approval', 'deferred', 'status-unknown'];
  const beadString = (ids) => {
    const sorted = [...ids].sort((a, b) => STRING_ORDER.indexOf(get(a).st) - STRING_ORDER.indexOf(get(b).st));
    return `<span class="string${ids.length > 120 ? ' dense' : ''}">${sorted.map((id) => `<a href="#bead=${esc(id)}" data-id="${esc(id)}" class="dot dot-${esc(get(id).st)}" title="${title(get(id))}"></a>`).join('')}</span>`;
  };
  const secSlices = () => {
    const started = d.slices.filter((s) => !s.closed && s.total && (s.approved || s.landed || s.inFlight));
    const rest = d.slices.filter((s) => !s.closed && !started.includes(s));
    const done = d.slices.filter((s) => s.closed);
    const bar = (s) => `<svg class="pbar" viewBox="0 0 100 4" preserveAspectRatio="none" aria-hidden="true"><rect class="pb-bg" width="100" height="4" rx="2"></rect><rect class="pb-fg" width="${s.total ? Math.round((100 * s.landed) / s.total) : 0}" height="4" rx="2"></rect></svg>`;
    const row = (s) => `<li class="slice${s.id === d.activeSlice ? ' is-active' : ''}">
      <div class="sl-head"><a class="sl-name" href="#bead=${esc(s.id)}" data-id="${esc(s.id)}">${esc(s.name)}</a><span class="sl-pct">${s.landed}/${s.total}</span></div>
      <p class="sl-title">${esc(redact(s.title))}</p>${bar(s)}
      <p class="meta">${s.landed} landed${s.closedNoLanding ? `, ${s.closedNoLanding} closed without landing` : ''}, ${s.open} open${s.inFlight ? `, ${s.inFlight} in flight` : ''}${s.approved ? '' : '; breakdown not approved'}.</p>
      ${beadString(s.kids)}</li>`;
    return `<section id="sec-slices" aria-labelledby="h-slices">
      <h2 id="h-slices">Slices <span class="count">${d.slices.length || ''}</span></h2>
      ${started.length ? `<ul class="slices">${started.map(row).join('')}</ul>` : '<p class="empty">No slice is under way.</p>'}
      ${rest.length ? `<h3 class="sub">Not started <span class="count">${rest.length}</span></h3><ol class="later-list">${rest.map((s) => `<li><a href="#bead=${esc(s.id)}" data-id="${esc(s.id)}">${esc(redact(s.title))}</a>${s.total ? ` <span class="nb">${s.total} beads${s.approved ? '' : ', not approved'}</span>` : ' <span class="nb">not broken down</span>'}</li>`).join('')}</ol>` : ''}
      ${done.length ? `<h3 class="sub">Closed <span class="count">${done.length}</span></h3><ol class="later-list">${done.map((s) => `<li><a href="#bead=${esc(s.id)}" data-id="${esc(s.id)}">${esc(redact(s.title))}</a> <span class="nb">${s.landed} landed</span></li>`).join('')}</ol>` : ''}
      ${d.loose.length ? `<p class="aside-note">${Num(d.loose.length)} ${plural(d.loose.length, 'bead sits', 'beads sit')} outside any slice.</p>` : ''}
      <dl class="legend">
        ${[['landed', 'Landing recorded'], ['closed', 'Closed, no landing'], ['flight', 'In flight'], ['readyland', 'Waiting to land'], ['you', 'Waiting on you'], ['claimable', 'Claimable'], ['readybase', 'Ready-base'], ['waiting', 'Waiting'], ['blocked', 'Blocked'], ['approval', 'Awaiting approval'], ['deferred', 'Deferred']]
          .map(([st, n]) => `<div>${dot(st)}<dt>${n}</dt></div>`).join('')}
      </dl>
    </section>`;
  };

  // -------------------------------------------------------------- waves
  const wcard = (id, W, { ghost = false, done = false } = {}) => {
    const x = get(id);
    const from = done || ghost ? [] : x.blockers.filter((b) => !get(b).closed && (W.inView.has(b)));
    const critFrom = W.critEdges.filter(([, b]) => b === id).map(([a]) => a);
    const after = done || ghost ? [] : x.openBlockers;
    const meta = [esc(id)];
    if (ghost) meta.push(esc(sliceLabel(x.slice)));
    else if (done) meta.push(x.place === 'landed' ? `landed ${esc(dayLabel(x.b.closed_at).toLowerCase())}` : 'closed, no landing');
    else {
      meta.push(esc(placeWords(x)));
      if (x.holdsUp == null) meta.push('<b>holds up ?</b>');
      else if (x.holdsUp) meta.push(`<b>holds up ${x.holdsUp}</b>`);
    }
    const cls = ['wcard', `w-${x.st}`, ghost && 'ghost', done && 'done', W.crit.has(id) && 'crit', W.loopy.has(id) && 'loopy'].filter(Boolean).join(' ');
    return `<a class="${cls}" href="#bead=${esc(id)}" data-id="${esc(id)}" data-node="${esc(id)}"${from.length ? ` data-from="${esc(from.join(' '))}"` : ''}${critFrom.length ? ` data-crit="${esc(critFrom.join(' '))}"` : ''}>
      ${dot(x.st)}<span class="wt">${title(x)}</span><span class="wm">${meta.join('<span class="sep" aria-hidden="true"> · </span>')}</span>${after.length ? `<span class="wa">after ${after.slice(0, 3).map(esc).join(', ')}${after.length > 3 ? ` +${after.length - 3}` : ''}</span>` : ''}${sinceTag(x)}</a>`;
  };
  const DONE_CAP = 12;
  const wavePanel = (s) => {
    const w = d.waves[s.id];
    const W = { crit: new Set(w.crit), critEdges: w.critEdges, loopy: new Set(w.loopy), inView: new Set([...w.cols.flat(), ...w.entries]) };
    const cols = [];
    if (w.done.length) cols.push(`<div class="wcol wcol-done"><h4>Done <span>${w.done.length}</span></h4>${w.done.slice(0, DONE_CAP).map((id) => wcard(id, W, { done: true })).join('')}${w.done.length > DONE_CAP ? `<p class="wmore">and ${w.done.length - DONE_CAP} earlier</p>` : ''}</div>`);
    if (w.entries.length) cols.push(`<div class="wcol wcol-entry"><h4>From other slices <span>${w.entries.length}</span></h4>${w.entries.map((id) => wcard(id, W, { ghost: true })).join('')}</div>`);
    w.cols.forEach((col, i) => {
      cols.push(`<div class="wcol${i === 0 ? ' now' : ''}"><h4>Wave ${i + 1} <span>${col.length} open</span></h4>${col.map((id) => wcard(id, W)).join('')}</div>`);
    });
    const open = w.cols.flat().length;
    const metaBits = [`${s.landed} of ${s.total} landed`, `${open} open`];
    if (w.chain > 1) metaBits.push(`longest remaining chain ${w.chain} beads, marked`);
    const body = !s.total
      ? '<p class="empty">Not broken down yet.</p>'
      : `${!open ? '<p class="empty">Every bead in this slice is closed.</p>' : ''}<div class="wgraph"><div class="wcols"><svg class="wedges" aria-hidden="true"></svg>${cols.join('')}</div></div>`;
    return `<div class="wpanel" data-slice="${esc(s.id)}"${s.id === d.activeSlice ? '' : ' hidden'}>
      <div class="wp-head"><h3><a href="#bead=${esc(s.id)}" data-id="${esc(s.id)}">${esc(redact(s.title))}</a></h3><p class="meta">${metaBits.join('; ')}.${s.approved ? '' : ' Breakdown not approved.'}</p></div>
      ${body}</div>`;
  };
  const tabWaves = () => {
    const chips = d.slices.map((s) => `<button type="button" class="chip-slice${s.id === d.activeSlice ? ' on' : ''}" data-slice="${esc(s.id)}" aria-pressed="${s.id === d.activeSlice}">${esc(s.name)}<span>${s.closed ? 'closed' : s.total ? `${s.open} open` : 'empty'}</span></button>`).join('');
    return `<section id="tab-waves" class="tab" aria-label="Waves" hidden>
      <div class="wv-intro"><h2>Waves</h2>
        <p class="lead-note">A projection of blocking dependencies inside one slice, not a dispatch plan. A bead sits one wave after its latest open blocker in the slice that has not passed review; a blocker from another slice is drawn as an entry point.</p></div>
      <div class="slicepick" role="group" aria-label="Slice">${chips}</div>
      ${d.slices.length ? d.slices.map(wavePanel).join('') : '<p class="empty">No slices in this tracker.</p>'}
      <ul class="wlegend"><li><i class="lg-crit"></i>Longest remaining chain</li><li><i class="lg-edge"></i>Waits on</li><li><i class="lg-ghost"></i>From another slice</li><li><i class="lg-done"></i>Closed</li></ul>
    </section>`;
  };

  // -------------------------------------------------------------- data for drawer and search
  const data = {};
  for (const x of B.values()) {
    const b = x.b, md = x.md;
    const o = {
      t: redact(b.title || x.id), k: b.issue_type ?? '', s: b.status ?? '', st: x.st, p: b.priority ?? null,
      sl: x.slice, sn: x.slice ? sliceLabel(x.slice) : null, sg: x.stage,
      a: b.assignee ? redact(b.assignee) : null, l: x.labels,
      bl: x.blockers, mb: x.missingBlockers, dn: x.dependents,
      hu: x.epic || x.closed ? null : x.holdsUp == null ? '?' : x.holdsUp, hl: x.epic || x.closed ? null : x.holdsLandings == null ? '?' : x.holdsLandings,
      g: x.gates.map(sliceLabel),
      c: b.created_at ?? null, u: b.updated_at ?? null, sa: b.started_at ?? null, x: b.closed_at ?? null,
      bm: splitModels(md['build.model']).map(redact), rm: md['review.model'] ? redact(md['review.model']) : null, rv: md['review.verdict'] ?? null,
      r2m: md['review2.model'] ? redact(md['review2.model']) : null, r2v: md['review2.verdict'] ?? null,
      lt: md['land.target'] ? String(md['land.target']) : null, ls: md['land.sha'] ? String(md['land.sha']).slice(0, 12) : null,
      vd: x.vendor.state, vc: x.vendor.clashes ?? [],
      le: x.leaseExpired, lu: x.landingUnfinished, ft: x.fullText, cnr: x.commentsNotRead,
      cr: inert(x.fullText ? b.close_reason : String(b.close_reason ?? '').slice(0, 400)),
    };
    if (x.since) o.since = x.since.kind === 'new' ? 'new' : `${fmtSnap(x.since.from)} → ${fmtSnap(x.since.to)}`;
    if (x.fullText) {
      o.d = inert(b.description); o.ac = inert(b.acceptance_criteria); o.de = inert(b.design); o.no = inert(b.notes);
      o.cm = x.comments.filter((c) => c && typeof c === 'object').map((c) => [redact(c.author ?? 'unknown'), c.created_at ?? null, inert(c.text)]);
    }
    if (x.epic) {
      const s = sliceById.get(x.id);
      o.kids = s?.kids ?? [];
      o.ap = s?.approved ?? false;
    }
    data[x.id] = o;
  }
  const payload = { now: d.now.toISOString(), source, beads: data, states: STATE, sinceAt: d.since.at, windowDays: COMMENT_WINDOW_DAYS };

  const css = readFileSync(join(HERE, 'page.css'), 'utf8');
  const js = readFileSync(join(HERE, 'page.js'), 'utf8');
  const readAt = esc(when(d.now.toISOString()));
  const readLine = source === 'live'
    ? `<strong>Local copy as read ${readAt}.</strong> Not a synced read: run <code>bd sync</code> before acting on anything here.`
    : `<strong>Synthetic fixture${inputName ? ` ${esc(inputName)}` : ''}, dated ${readAt}.</strong> Not a tracker read.`;
  const csp = `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; base-uri 'none'; form-action 'none'`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="referrer" content="no-referrer">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>${esc(d.project)} bead board</title>
<style nonce="${nonce}">${css}</style>
</head>
<body>
<header class="mast">
  <div class="mast-in">
    <p class="paper"><span class="proj">${esc(d.project)}</span> <span class="ed">bead board</span>${source === 'live' ? '' : ' <span class="fixture">fixture</span>'}</p>
    <nav class="tabs" aria-label="Views"><button type="button" class="tab-btn on" data-tab="today" aria-pressed="true">Today</button><button type="button" class="tab-btn" data-tab="waves" aria-pressed="false">Waves</button></nav>
    <div class="search" role="search">
      <label for="q" class="vh">Find a bead</label>
      <input id="q" type="search" placeholder="Find a bead by title or id" autocomplete="off" spellcheck="false">
      <kbd>/</kbd>
      <ol id="results" class="results" hidden></ol>
    </div>
  </div>
</header>
<main>
  <p class="readline">${readLine}</p>
  <section id="tab-today" class="tab" aria-label="Today">
    ${secBroken()}
    <div class="lede-wrap">
      <p class="lede">${lede()}</p>
      <p class="line">${broken.length ? `${dot('broken')}<span>main-broken: ${broken.length} open.</span>` : `${dot('landed')}<span>main-broken: none open.</span>`} <span class="line-sep">CI: ${{ enabled: 'enabled (status not queried)', off: 'not yet enabled', unknown: '?' }[L.ci.state]}.</span></p>
    </div>
    <div class="columns">
      <div class="col-main">
        ${secYou()}
        ${secRoots()}
        ${secLanded()}
        ${secFlight()}
        ${secReady()}
        ${secApproval()}
        ${secStill()}
        ${secLamps()}
      </div>
      <aside class="col-side">${secSlices()}</aside>
    </div>
  </section>
  ${tabWaves()}
</main>
<footer class="foot"><p>A snapshot of ${B.size} beads. It does not update; run the board again for a fresh one. Since-markers compare with the previous render on this machine${d.since.has ? ` (${esc(when(d.since.at))})` : ''}, not with what you last looked at.</p></footer>
<div id="scrim" class="scrim" hidden></div>
<aside id="drawer" class="drawer" role="dialog" aria-modal="true" aria-labelledby="dr-title" hidden tabindex="-1"></aside>
<script id="data" type="application/json">${embedJson(payload)}</script>
<script nonce="${nonce}">${js}</script>
</body>
</html>
`;
}

function fmtSnap(p) {
  if (!p) return '?';
  return [p.s || '?', p.sg ? `stage ${p.sg}` : '', p.ls ? 'landed' : p.lt ? 'landing' : ''].filter(Boolean).join(', ');
}
