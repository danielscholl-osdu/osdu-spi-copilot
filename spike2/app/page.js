// SPI Watch spike 2 canvas page. Plain DOM; every value is rendered as text.
const base = location.pathname.replace(/\/$/, "");
const $ = (id) => document.getElementById(id);
const status = (text) => {
  $("status").textContent = text;
};

async function get(route) {
  const response = await fetch(`${base}${route}`, { cache: "no-store" });
  if (!response.ok) throw new Error(`${route}: HTTP ${response.status}`);
  return response.json();
}

async function post(route, body = {}) {
  const response = await fetch(`${base}${route}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const value = await response.json();
  if (!response.ok) throw new Error(`${route}: HTTP ${response.status} ${value.error ?? ""}`);
  return value;
}

function renderProcess(value) {
  const list = $("process");
  list.replaceChildren();
  for (const key of ["pid", "startedAt", "activatedAt", "uptimeSeconds", "instanceOpens", "totalOpens", "openInstances", "logWritable"]) {
    const dt = document.createElement("dt");
    dt.textContent = key;
    const dd = document.createElement("dd");
    dd.textContent = String(value[key]);
    list.append(dt, dd);
  }
  $("attention").textContent = value.attention.length ? JSON.stringify(value.attention, null, 1) : "No attention reports yet. One fires 20 s after the first open.";
}

async function refresh() {
  try {
    renderProcess(await get("/state"));
  } catch (error) {
    status(`Connection to the probe lost: ${error.message}`);
  }
}

const KNOWN = [
  "--font-sans",
  "--text-color-default",
  "--text-color-muted",
  "--background-color-default",
  "--background-color-muted",
  "--border-color-default",
  "--outline-color-focus-default",
];

function selfCheck(reason) {
  const root = document.documentElement;
  const computed = getComputedStyle(root);
  const inline = [];
  for (let i = 0; i < root.style.length; i += 1) if (root.style[i].startsWith("--")) inline.push(root.style[i]);
  const known = Object.fromEntries(KNOWN.map((name) => [name, computed.getPropertyValue(name).trim() || null]));
  const attributes = Object.fromEntries([...root.attributes].filter((a) => a.name.startsWith("data-")).map((a) => [a.name, a.value]));
  const report = {
    reason,
    attributes,
    inlineCustomProperties: inline.length,
    inlineCustomPropertyNames: inline.slice(0, 80),
    known,
    knownResolved: Object.values(known).filter(Boolean).length,
    prefersDark: matchMedia("(prefers-color-scheme: dark)").matches,
    width: innerWidth,
    height: innerHeight,
    devicePixelRatio,
    overflowX: document.documentElement.scrollWidth > innerWidth,
    framed: window.top !== window,
    secureContext: isSecureContext,
    userAgentBrand: navigator.userAgentData?.brands?.map((b) => b.brand).join(", ") ?? null,
  };
  $("theme").textContent = JSON.stringify(report, null, 1);
  post("/self-check", report).catch((error) => status(error.message));
}

$("raise").addEventListener("click", async () => {
  try {
    const result = await post("/attention", { label: $("label").value });
    status(`Attention: ${result.outcome}`);
  } catch (error) {
    status(error.message);
  }
  refresh();
});

$("clear").addEventListener("click", async () => {
  try {
    const result = await post("/attention-clear");
    status(`Clear: ${result.outcome}`);
  } catch (error) {
    status(error.message);
  }
  refresh();
});

$("cli").addEventListener("click", async () => {
  status("Running gh and glab checks…");
  try {
    $("cli-result").textContent = JSON.stringify(await post("/cli"), null, 1);
    status("CLI checks done.");
  } catch (error) {
    status(error.message);
  }
});

$("check").addEventListener("click", () => selfCheck("button"));

new MutationObserver(() => selfCheck("root-attributes-changed")).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["data-color-mode", "data-theme-tone", "data-theme", "style", "class"],
});
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => selfCheck("color-scheme-changed"));

refresh();
setInterval(refresh, 5000);
setTimeout(() => selfCheck("load"), 300);
