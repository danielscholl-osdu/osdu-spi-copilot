// SPI Watch spike renderer. Plain DOM; all data is rendered as text.

// P18: bootstrap token arrives in the URL fragment; remove it from history at once.
const fragment = new URLSearchParams(location.hash.slice(1));
const token = fragment.get("t");
if (location.hash) history.replaceState(null, "", location.pathname + location.search);

const $ = (id) => document.getElementById(id);
let state = null;

async function api(route, body) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const init = body === undefined ? { headers } : { method: "POST", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify(body) };
  const res = await fetch(`api/${route}`, { ...init, credentials: "same-origin" });
  if (!res.ok) throw new Error(`${route}: HTTP ${res.status}`);
  return res.json();
}
const probe = (id, status, title, detail) => api("probe", { id, status, title, detail }).catch(() => {});

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") node.className = v;
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v);
  }
  for (const c of children) if (c != null) node.append(c instanceof Node ? c : String(c));
  return node;
}

// ------------------------------------------------------------ rendering ---

function render() {
  if (!state) return;
  const k = state.snapshotKey;
  $("key").textContent = `${k.fixture} · sha256:${k.sha256} · cursor ${k.cursor} · swept ${k.sweptAt}`;
  $("headline").textContent = state.summary.headline;
  $("program").textContent = state.summary.programHeadline;
  $("tiles").replaceChildren(...state.summary.tiles.map((t) => el("li", {}, t.label, el("b", {}, t.value))));

  const rows = state.summary.stations.map((row) => {
    const selected = state.ui.selectedService === row.service;
    return el(
      "li",
      { class: selected ? "selected" : "", "data-service": row.service },
      el(
        "div",
        { class: "row-head" },
        el("strong", {}, row.service),
        el("button", { onclick: () => prepare(row.service) }, "Ask about this"),
      ),
      el("ul", { class: "stations" }, ...row.stations.map((st) => el("li", { class: `state-${st.state}` }, `${st.id}: ${st.state}${st.text ? ` · ${st.text}` : ""}`))),
    );
  });
  $("rows").replaceChildren(...rows);

  const d = state.ui.draft;
  $("draft").hidden = !d;
  if (d) {
    $("draft-origin").textContent = `· prepared by ${d.origin}`;
    if (document.activeElement !== $("question")) $("question").value = d.question;
    $("evidence").textContent = d.evidence;
  }

  $("probe-rows").replaceChildren(
    ...state.probes.map((p) =>
      el("tr", {}, el("td", {}, p.id, el("br"), el("span", { class: "muted" }, p.title)), el("td", { class: `s-${p.status}` }, p.status), el("td", {}, el("pre", {}, JSON.stringify(p.detail, null, 1)))),
    ),
  );
  $("proc").textContent = `pid ${state.process.pid} · node ${state.process.node} · canvas session ${state.instance.sessionId} · joined session ${state.joinedSessionId} · opens ${state.instance.opens}`;
  $("foot").textContent = `Recorded reading, not live. Observed ${k.sweptAt}. Auth paths seen: ${state.authPathsSeen.join(", ") || "-"}`;
}

async function refresh() {
  state = await api("state");
  render();
  const h = state.ui.highlight;
  if (h && h.at !== lastHighlight) {
    lastHighlight = h.at;
    const row = document.querySelector(`[data-service="${CSS.escape(h.service)}"]`);
    row?.scrollIntoView({ block: "center" });
    row?.classList.add("flash");
  }
}
let lastHighlight = null;

// --------------------------------------------------------------- draft ---

async function prepare(service) {
  const r = await api("prepare", { service });
  if (!r.ok && r.error === "draft_occupied") $("draft-status").textContent = `An edited draft about ${r.existing} is open. Discard it first.`;
  await refresh();
  $("question").focus();
}

function requestText() {
  const d = state.ui.draft;
  return `${$("question").value}\n\n--- SPI evidence (recorded; application-supplied) ---\n${d.evidence}\n--- end evidence ---`;
}

$("question").addEventListener("input", () => api("ui", { question: $("question").value }));
$("discard").addEventListener("click", async () => {
  await api("ui", { discard: true });
  $("draft-status").textContent = "Draft discarded.";
  refresh();
});

$("copy").addEventListener("click", async () => {
  const text = requestText();
  try {
    await navigator.clipboard.writeText(text);
    $("draft-status").textContent = "Copied; nothing sent.";
    $("fallback").hidden = true;
    probe("P17-clipboard", "pass", "Clipboard write from canvas webview", { api: "navigator.clipboard" });
  } catch (error) {
    $("fallback").hidden = false;
    $("fallback").value = text;
    $("fallback").select();
    const legacy = document.execCommand?.("copy") ?? false;
    $("draft-status").textContent = legacy ? "Copied with fallback; nothing sent." : "Clipboard unavailable. Select the text below and copy it.";
    probe("P17-clipboard", legacy ? "info" : "fail", "Clipboard write from canvas webview", { error: String(error), execCommandCopy: legacy });
  }
});

for (const variant of ["default", "system", "attachment"]) {
  $(`send-${variant}`).addEventListener("click", async () => {
    await api("ui", { question: $("question").value });
    const r = await api("send", { variant });
    $("draft-status").textContent = r.ok ? `Admitted (message ${r.messageId}). Admission is not delivery. Check the chat.` : `Send failed: ${r.error}`;
    refresh();
  });
}

// -------------------------------------------------------------- probes ---

$("spawn").addEventListener("click", async () => { await api("spawn-child", {}); refresh(); });
$("cli").addEventListener("click", async () => { $("cli").disabled = true; await api("cli-check", {}); $("cli").disabled = false; refresh(); });
$("refresh").addEventListener("click", refresh);
$("clip").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText("SPI Watch spike clipboard probe");
    probe("P17-clipboard", "pass", "Clipboard write from canvas webview", { api: "navigator.clipboard" });
  } catch (error) {
    probe("P17-clipboard", "fail", "Clipboard write from canvas webview", { error: String(error) });
  }
});

for (const tab of document.querySelectorAll("[data-tab]")) {
  tab.addEventListener("click", () => {
    for (const t of document.querySelectorAll("[data-tab]")) t.setAttribute("aria-selected", String(t === tab));
    for (const s of document.querySelectorAll(".tab")) s.hidden = s.id !== `tab-${tab.dataset.tab}`;
  });
}

const THEME_TOKENS = [
  "--font-sans", "--font-mono", "--text-color-default", "--text-color-muted", "--text-color-link",
  "--background-color-default", "--background-color-muted", "--border-color-default",
  "--border-color-control-rest", "--outline-color-focus-default", "--color-focus-outline",
  "--background-color-button-default-rest",
];

// P02 cause check: record anything the page CSP blocked (for example a host-injected <style>).
const cspViolations = [];
document.addEventListener("securitypolicyviolation", (e) => {
  if (cspViolations.length < 10) cspViolations.push({ directive: e.effectiveDirective, blocked: e.blockedURI || "inline", sample: (e.sample || "").slice(0, 60) });
  clearTimeout(cspTimer);
  cspTimer = setTimeout(() => reportTheme("csp-violation"), 500);
});
let cspTimer;

function reportTheme(trigger) {
  const cs = getComputedStyle(document.documentElement);
  const bodyCs = getComputedStyle(document.body);
  const tokens = Object.fromEntries(THEME_TOKENS.map((t) => [t, cs.getPropertyValue(t).trim() || bodyCs.getPropertyValue(t).trim() || null]));
  const html = document.documentElement;
  const attrs = Object.fromEntries([...html.attributes].map((a) => [a.name, a.value]));
  const present = Object.values(tokens).filter(Boolean).length;
  probe("P02-theme", present > 0 ? "pass" : "fail", "Host theme tokens injected into canvas", {
    trigger,
    tokensPresent: `${present}/${THEME_TOKENS.length}`,
    tokens,
    htmlAttributes: attrs,
    prefersDark: matchMedia("(prefers-color-scheme: dark)").matches,
    hostStyleSheets: document.styleSheets.length,
    styleElements: document.querySelectorAll("style").length,
    adoptedStyleSheets: document.adoptedStyleSheets?.length ?? null,
    cspViolations,
  });
}
// Tokens may arrive after load; sample again once things settle.
setTimeout(() => reportTheme("settled-2s"), 2000);

function reportEnvironment() {
  probe("P18-webview", token ? "pass" : "fail", "Webview environment and fragment bootstrap", {
    fragmentTokenReceived: Boolean(token),
    framed: window.top !== window,
    isSecureContext: window.isSecureContext,
    origin: location.origin,
    referrerPresent: Boolean(document.referrer),
    userAgent: navigator.userAgent,
    clipboardApi: Boolean(navigator.clipboard?.writeText),
  });
}

// P03: container width over time.
const widths = { min: Infinity, max: 0 };
let widthTimer;
new ResizeObserver(([entry]) => {
  const w = Math.round(entry.contentRect.width);
  widths.min = Math.min(widths.min, w);
  widths.max = Math.max(widths.max, w);
  clearTimeout(widthTimer);
  widthTimer = setTimeout(() => probe("P03-width", "info", "Canvas width range observed", { current: w, ...widths, devicePixelRatio }), 800);
}).observe(document.body);

// P02 again if the host changes theme while open.
new MutationObserver(() => reportTheme("html-attribute-change")).observe(document.documentElement, { attributes: true });
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => reportTheme("prefers-color-scheme-change"));

// P19: change notifications. Try authenticated fetch streaming first; fall back to cookie EventSource.
async function subscribe() {
  try {
    const res = await fetch("api/events", { headers: token ? { Authorization: `Bearer ${token}` } : {} });
    if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
    probe("P19-sse", "pass", "Change notifications to the canvas", { transport: "fetch-stream" });
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value.includes("event: changed")) refresh();
    }
    throw new Error("stream ended");
  } catch (error) {
    const es = new EventSource("api/events");
    es.addEventListener("changed", refresh);
    es.onopen = () => probe("P19-sse", "info", "Change notifications to the canvas", { transport: "EventSource+cookie", fetchStreamError: String(error) });
  }
}

reportEnvironment();
reportTheme("load");
refresh().then(subscribe).catch((error) => {
  $("key").textContent = `Could not load state: ${error.message}`;
});
