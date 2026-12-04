// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT
(() => {
  'use strict';
  const DATA = JSON.parse(document.getElementById('data').textContent);
  const B = DATA.beads;
  const S = DATA.states;
  const NOW = Date.parse(DATA.now);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const drawer = $('#drawer');
  const scrim = $('#scrim');
  const $q = $('#q');
  const $res = $('#results');

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tf = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const when = (d) => { const t = Date.parse(d ?? ''); return Number.isFinite(t) ? tf.format(new Date(t)) : 'unknown time'; };
  const ago = (d) => {
    const t = Date.parse(d ?? '');
    if (!Number.isFinite(t)) return '';
    const m = (NOW - t) / 6e4;
    if (m < 0) return 'after the read';
    if (m < 60) return `${Math.max(1, Math.round(m))} min before the read`;
    const h = m / 60;
    if (h < 24) return `${Math.round(h)} h before the read`;
    const dd = Math.round(h / 24);
    return dd === 1 ? 'a day before the read' : dd < 14 ? `${dd} days before the read` : `${Math.round(dd / 7)} weeks before the read`;
  };
  const TYPE = { task: 'Task', bug: 'Bug', feature: 'Feature', epic: 'Slice', decision: 'Decision', chore: 'Chore', spike: 'Spike', gate: 'Gate' };
  const dot = (st) => `<span class="dot dot-${esc(st)}" aria-hidden="true"></span>`;

  // ------------------------------------------------------------ tabs and slices
  const tabToday = $('#tab-today');
  const tabWaves = $('#tab-waves');
  function showTab(name) {
    for (const b of $$('.tab-btn')) {
      const on = b.dataset.tab === name;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    }
    tabToday.hidden = name !== 'today';
    tabWaves.hidden = name !== 'waves';
    if (name === 'waves') requestAnimationFrame(drawEdges);
  }
  function showSlice(id) {
    for (const p of $$('.wpanel')) p.hidden = p.dataset.slice !== id;
    for (const c of $$('.chip-slice')) {
      const on = c.dataset.slice === id;
      c.classList.toggle('on', on);
      c.setAttribute('aria-pressed', String(on));
    }
    requestAnimationFrame(drawEdges);
  }

  // ------------------------------------------------------------ wave edges
  function drawEdges() {
    if (tabWaves.hidden) return;
    const panel = $$('.wpanel').find((p) => !p.hidden);
    const wrap = panel && $('.wcols', panel);
    if (!wrap) return;
    const svg = $('.wedges', wrap);
    if (getComputedStyle(wrap).flexDirection === 'column') { svg.innerHTML = ''; return; }
    const box = wrap.getBoundingClientRect();
    svg.setAttribute('width', String(wrap.scrollWidth));
    svg.setAttribute('height', String(wrap.scrollHeight));
    const nodes = new Map($$('[data-node]', wrap).map((n) => [n.dataset.node, n]));
    const paths = [];
    for (const card of $$('[data-from]', wrap)) {
      const crit = new Set((card.dataset.crit || '').split(' ').filter(Boolean));
      const b = card.getBoundingClientRect();
      for (const id of card.dataset.from.split(' ')) {
        const src = nodes.get(id);
        if (!src) continue;
        const a = src.getBoundingClientRect();
        if (a.right > b.left - 4) continue;
        const x1 = a.right - box.left, y1 = a.top + a.height / 2 - box.top;
        const x2 = b.left - box.left, y2 = b.top + b.height / 2 - box.top;
        const dx = Math.min(56, (x2 - x1) / 2 + 8);
        const cls = ['edge', crit.has(id) && 'crit', src.classList.contains('ghost') && 'ext'].filter(Boolean).join(' ');
        paths.push(`<path class="${cls}" data-a="${esc(id)}" data-b="${esc(card.dataset.node)}" d="M${x1.toFixed(1)} ${y1.toFixed(1)} C${(x1 + dx).toFixed(1)} ${y1.toFixed(1)} ${(x2 - dx).toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}"></path>`);
      }
    }
    svg.innerHTML = paths.join('');
  }
  let raf = 0;
  window.addEventListener('resize', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(drawEdges); });
  document.fonts?.ready?.then(() => requestAnimationFrame(drawEdges));

  function lightUp(card, on) {
    const graph = card.closest('.wcols');
    if (!graph) return;
    graph.classList.toggle('hovering', on);
    const id = card.dataset.node;
    for (const p of $$('.edge', graph)) p.classList.toggle('lit', on && (p.dataset.a === id || p.dataset.b === id));
    const near = new Set([id]);
    if (on) for (const p of $$('.edge.lit', graph)) { near.add(p.dataset.a); near.add(p.dataset.b); }
    for (const c of $$('.wcard', graph)) c.classList.toggle('lit', on && near.has(c.dataset.node));
  }
  tabWaves.addEventListener('pointerover', (e) => { const c = e.target.closest('.wcard'); if (c) lightUp(c, true); });
  tabWaves.addEventListener('pointerout', (e) => { const c = e.target.closest('.wcard'); if (c && !c.contains(e.relatedTarget)) lightUp(c, false); });

  // ------------------------------------------------------------ drawer
  const ref = (id, note = '') => {
    const b = B[id];
    if (!b) return `<li><span class="dl-row">${dot('closed')}<span><span class="t">${esc(id)}</span><small>missing from the tracker</small></span></span></li>`;
    return `<li><a class="dl-row" href="#bead=${esc(id)}" data-id="${esc(id)}">${dot(b.st)}<span><span class="t">${esc(b.t)}</span><small>${esc(note || `${id}, ${(S[b.st] || b.s).toLowerCase()}`)}</small></span></a></li>`;
  };

  function stateLine(b) {
    let s = S[b.st] || b.s;
    if (b.st === 'flight') s = `In flight, stage ${b.sg}`;
    if (b.st === 'landed') s = `Landing recorded ${when(b.x)}${b.ls ? ` as ${b.ls}` : ''}`;
    if (b.st === 'closed') s = `Closed ${when(b.x)}, no landing recorded`;
    if (b.k === 'epic' && b.s !== 'closed') {
      const k = b.kids || [];
      const landed = k.filter((i) => B[i] && B[i].st === 'landed').length;
      s = k.length ? `${landed} of ${k.length} landed${b.ap ? '' : ', breakdown not approved'}` : 'Not broken down yet';
    }
    const held = [];
    if (b.hu === '?') held.push('holds up ? (a cycle or missing bead on its reach)');
    else if (b.hu) held.push(`holds up ${b.hu} in ${b.sn || 'its group'}`);
    if (b.hl === '?') held.push('holds ? landings');
    else if (b.hl) held.push(`holds ${b.hl} ${b.hl === 1 ? 'landing' : 'landings'}`);
    if (b.g && b.g.length) held.push(`gates ${b.g.join(', ')}`);
    return `<p class="dr-state">${dot(b.st)}<strong>${esc(s)}</strong>${held.length ? `<span class="held">${esc(held.join('; '))}</span>` : ''}</p>`;
  }

  const VENDOR = { differ: 'Recorded vendors differ', same: 'Same vendor recorded', unknown: '? (a model is missing, never, or not in seats.json)', na: 'n/a', none: 'No review recorded yet' };
  function facts(b, id) {
    const rows = [];
    rows.push(['Type', `${esc(TYPE[b.k] || b.k || '?')}, P${esc(b.p ?? '?')}`]);
    rows.push(['Status', `${esc(b.s)}${b.sg ? `, stage ${esc(b.sg)}` : ''}`]);
    if (b.a) rows.push(['Assignee', esc(b.a)]);
    if (b.bm.length) rows.push(['Built by', esc(b.bm.join(', '))]);
    if (b.rm || b.rv) rows.push(['Review', `${esc(b.rm || '?')}${b.rv ? `, ${esc(b.rv)}` : ''}`]);
    if (b.r2m || b.r2v) rows.push(['Second review', `${esc(b.r2m || '?')}${b.r2v ? `, ${esc(b.r2v)}` : ''}`]);
    if (b.vd !== 'none' && b.k !== 'epic') rows.push(['Vendors', `${esc(VENDOR[b.vd] || b.vd)}${b.vc.length ? `: ${esc(b.vc.join(', '))}` : ''}`]);
    if (b.lt || b.ls) rows.push(['Landing', `${b.lt ? `target ${esc(b.lt)}` : ''}${b.lt && b.ls ? ', ' : ''}${b.ls ? `sha ${esc(b.ls)}` : ', no sha yet'}`]);
    if (b.l.length) rows.push(['Labels', `<span class="chips">${b.l.map((l) => `<span class="chip k-${esc(l.replace(/[^a-z0-9]+/gi, '-'))}">${esc(l)}</span>`).join('')}</span>`]);
    rows.push(['Record updated', `${esc(when(b.u))} <span class="id">(${esc(ago(b.u))})</span>`]);
    if (b.le) rows.push(['Lease', 'Expired on the machine that set it']);
    rows.push(['Id', `<span class="id">${esc(id)}</span>`]);
    return `<dl class="facts">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
  }

  const ORDER = ['broken', 'you', 'later', 'landing', 'readyland', 'flight', 'unknown', 'claimable', 'readybase', 'waiting', 'unlisted', 'blocked', 'approval', 'deferred', 'status-unknown', 'landed', 'closed'];
  function children(b) {
    const k = b.kids || [];
    if (!k.length) return '';
    const g = {};
    for (const id of k) (g[B[id].st] ||= []).push(id);
    return `<div class="dsec"><h3>Beads in this slice</h3>${ORDER.filter((s) => g[s]).map((s) =>
      `<p class="dgroup">${esc(S[s] || s)}, ${g[s].length}</p><ul class="dlist">${g[s].map((id) => ref(id)).join('')}</ul>`).join('')}</div>`;
  }

  function depsBlock(b) {
    const out = [];
    if (b.sl && b.sl !== b.id && B[b.sl]) out.push(`<p class="dgroup">Part of</p><ul class="dlist">${ref(b.sl, b.sn)}</ul>`);
    const on = [...b.bl, ...b.mb];
    if (on.length) out.push(`<p class="dgroup">Waits on</p><ul class="dlist">${on.map((id) => ref(id)).join('')}</ul>`);
    if (b.dn.length) out.push(`<p class="dgroup">Directly holds up</p><ul class="dlist">${b.dn.map((id) => ref(id)).join('')}</ul>`);
    return out.length ? `<div class="dsec"><h3>Blockers, both ways</h3>${out.join('')}</div>` : '';
  }

  function timeline(b) {
    const ev = [];
    if (b.c) ev.push([b.c, '', '<b>Opened</b>', '']);
    if (b.sa) ev.push([b.sa, '', '<b>Claimed</b>', '']);
    for (const [who, at, html] of b.cm || []) ev.push([at, 'ev-c', `<b>${esc(who)}</b>`, html]);
    if (b.x) ev.push([b.x, 'ev-close', `<b>${b.st === 'landed' ? 'Closed, landing recorded' : 'Closed'}</b>`, b.cr || '']);
    ev.sort((x, y) => (Date.parse(x[0]) || 0) - (Date.parse(y[0]) || 0));
    let note = '';
    if (!b.ft) note = `<p class="aside-note">Comments and full text are kept only for open beads, slices and beads closed in the last ${DATA.windowDays} days.</p>`;
    else if (b.cnr) note = '<p class="aside-note warn">Comments could not be read for this bead, so this timeline is incomplete.</p>';
    return `<div class="dsec"><h3>Timeline</h3>${note}<ol class="timeline">${ev.map(([at, cls, head, html]) =>
      `<li class="${cls}"><div class="tl-head">${head}, ${esc(when(at))}</div>${html ? `<div class="prose">${html}</div>` : ''}</li>`).join('')}</ol></div>`;
  }

  let lastFocus = null;
  function open(id, push = true) {
    const b = B[id];
    if (!b) return;
    b.id = id;
    if (!drawer.hidden && drawer.dataset.id === id) return;
    if (drawer.hidden) lastFocus = document.activeElement;
    const sec = (name, html) => (html ? `<div class="dsec"><h3>${name}</h3><div class="prose">${html}</div></div>` : '');
    const kind = b.k === 'decision' && (b.l.includes('checkpoint') || /\bcheckpoint\b/i.test(b.t)) ? 'Checkpoint' : TYPE[b.k] || b.k || 'Bead';
    const kicker = `${esc(kind)}${b.sl && b.sl !== id && B[b.sl] ? ` in <a href="#bead=${esc(b.sl)}" data-id="${esc(b.sl)}">${esc(b.sn)}</a>` : ''}`;
    drawer.innerHTML = `
      <div class="dr-top"><span class="dr-kicker">${kicker}</span>
        <span class="dr-actions"><button type="button" class="btn" data-copy="${esc(id)}">Copy id</button><button type="button" class="btn" data-close>Close</button></span></div>
      <h2 id="dr-title">${esc(b.t)}</h2>
      ${stateLine(b)}
      ${b.since ? `<p class="dr-since"><span class="since since-${b.since === 'new' ? 'new' : 'moved'}">${b.since === 'new' ? 'new' : 'moved'}</span> Since the previous render on this machine: ${esc(b.since === 'new' ? 'not there then' : b.since)}.</p>` : ''}
      ${facts(b, id)}
      ${sec('Description', b.d)}
      ${sec('Acceptance', b.ac)}
      ${sec('Design', b.de)}
      ${sec('Notes', b.no)}
      ${b.s === 'closed' ? sec('Close reason, as written', b.cr) : ''}
      ${children(b)}
      ${depsBlock(b)}
      ${timeline(b)}`;
    drawer.dataset.id = id;
    drawer.hidden = false;
    scrim.hidden = false;
    document.body.classList.add('locked');
    drawer.scrollTop = 0;
    drawer.focus({ preventScroll: true });
    if (push && location.hash !== `#bead=${id}`) history.pushState(null, '', `#bead=${id}`);
  }
  function close(push = true) {
    if (drawer.hidden) return;
    drawer.hidden = true;
    scrim.hidden = true;
    drawer.dataset.id = '';
    document.body.classList.remove('locked');
    if (push && location.hash.startsWith('#bead=')) history.pushState(null, '', location.pathname + location.search);
    lastFocus?.focus?.({ preventScroll: true });
  }
  const fromHash = () => {
    const m = location.hash.match(/^#bead=(.+)$/);
    if (m) open(decodeURIComponent(m[1]), false);
    else close(false);
  };
  window.addEventListener('popstate', fromHash);

  document.addEventListener('click', (e) => {
    const copy = e.target.closest('[data-copy]');
    if (copy) {
      navigator.clipboard?.writeText(copy.dataset.copy).then(() => { copy.textContent = 'Copied'; setTimeout(() => { copy.textContent = 'Copy id'; }, 1400); }, () => {});
      return;
    }
    if (e.target.closest('[data-close]') || e.target === scrim) { close(); return; }
    const tab = e.target.closest('.tab-btn');
    if (tab) { showTab(tab.dataset.tab); return; }
    const chip = e.target.closest('.chip-slice');
    if (chip) { showSlice(chip.dataset.slice); return; }
    if (e.target.closest('summary')) return;
    const t = e.target.closest('[data-id]');
    if (t && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      hideResults();
      open(t.dataset.id);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!$res.hidden) { hideResults(); $q.blur(); return; }
      close();
    }
    if (e.key === '/' && document.activeElement !== $q && drawer.hidden) { e.preventDefault(); $q.focus(); }
    if (e.key === 'Tab' && !drawer.hidden) {
      const f = $$('a[href], button', drawer);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    }
  });

  // ------------------------------------------------------------ search
  const index = Object.entries(B).map(([id, b]) => [id, `${id} ${b.t}`.toLowerCase(), b]);
  const RANK = Object.fromEntries(ORDER.map((s, i) => [s, i]));
  let sel = -1;
  function hideResults() { $res.hidden = true; sel = -1; }
  function search() {
    const q = $q.value.trim().toLowerCase();
    if (!q) { hideResults(); return; }
    const words = q.split(/\s+/);
    const hits = index.filter(([, s]) => words.every((w) => s.includes(w)))
      .sort((a, b) => (Number(b[0].startsWith(q)) - Number(a[0].startsWith(q))) || (RANK[a[2].st] ?? 99) - (RANK[b[2].st] ?? 99) || String(b[2].x || '').localeCompare(String(a[2].x || '')))
      .slice(0, 14);
    sel = hits.length ? 0 : -1;
    $res.innerHTML = hits.length
      ? hits.map(([id, , b], i) => `<li><a href="#bead=${esc(id)}" data-id="${esc(id)}" aria-selected="${i === 0}">${dot(b.st)}<span>${esc(b.t)}</span><small>${esc(id)}, ${esc((S[b.st] || b.s).toLowerCase())}${b.sn ? `, ${esc(b.sn)}` : ''}</small></a></li>`).join('')
      : `<li class="none">No bead matches “${esc($q.value)}”.</li>`;
    $res.hidden = false;
  }
  $q.addEventListener('input', search);
  $q.addEventListener('focus', () => { if ($q.value.trim()) search(); });
  $q.addEventListener('keydown', (e) => {
    const items = $$('a', $res);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!items.length) return;
      sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items.forEach((a, i) => a.setAttribute('aria-selected', String(i === sel)));
      items[sel].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && items[sel]) {
      e.preventDefault();
      hideResults();
      open(items[sel].dataset.id);
    }
  });
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.search')) hideResults(); });

  if (location.hash === '#waves') showTab('waves');
  fromHash();
})();
