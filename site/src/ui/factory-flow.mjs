// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

// How one idea moves through the software factory, as an animated map. The build renders the map and
// its transcript; the browser runs the same module to play the story over it.
const C = { orange: '#F0883E', mist: '#8FA5B8', azure: '#58C4F6', violet: '#C6A8FF', amber: '#E3B341', teal: '#2DD4BF', green: '#3FB950', red: '#FF7B72', ci: '#C2D3E0' };

const ICON = {
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
  app: 'M3 5h18v14H3zM3 9h18M7 7h.01',
  bead: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  pencil: 'M4 20l4-1 11-11-3-3L5 16zM14 7l3 3',
  flask: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.5 15h9',
  list: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  users: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M16 5.2a3 3 0 0 1 0 5.6M21 20a6 6 0 0 0-3.5-5.4',
  gate: 'M5 12l4.5 4.5L19 7',
  wrench: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3.5 17.5l3 3 5.8-5.8a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.5-.5-.5-2.5z',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  ci: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12l3 3 5-5',
  merge: 'M6 3v18M6 9a9 9 0 0 0 9 9M18 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  commit: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 12h6M15 12h6',
  flag: 'M5 21V4h12l-2.5 4L17 12H5',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  thumb: 'M7 10v11M7 10l4-7.5a1.8 1.8 0 0 1 3.3 1.3L13.4 9H19a2 2 0 0 1 2 2.4l-1.5 7.6A2.5 2.5 0 0 1 17 21H7M3 10h4v11H3z',
  db: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  bot: 'M7 8h10a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM12 4v4M9.5 13v1.5M14.5 13v1.5',
  // GitHub Copilot mark, from Primer Octicons copilot-24 (MIT).
  copilot: 'M23.922 16.992c-.861 1.495-5.859 5.023-11.922 5.023-6.063 0-11.061-3.528-11.922-5.023A.641.641 0 0 1 0 16.736v-2.869a.841.841 0 0 1 .053-.22c.372-.935 1.347-2.292 2.605-2.656.167-.429.414-1.055.644-1.517a10.195 10.195 0 0 1-.052-1.086c0-1.331.282-2.499 1.132-3.368.397-.406.89-.717 1.474-.952 1.399-1.136 3.392-2.093 6.122-2.093 2.731 0 4.767.957 6.166 2.093.584.235 1.077.546 1.474.952.85.869 1.132 2.037 1.132 3.368 0 .368-.014.733-.052 1.086.23.462.477 1.088.644 1.517 1.258.364 2.233 1.721 2.605 2.656a.832.832 0 0 1 .053.22v2.869a.641.641 0 0 1-.078.256ZM12.172 11h-.344a4.323 4.323 0 0 1-.355.508C10.703 12.455 9.555 13 7.965 13c-1.725 0-2.989-.359-3.782-1.259a2.005 2.005 0 0 1-.085-.104L4 11.741v6.585c1.435.779 4.514 2.179 8 2.179 3.486 0 6.565-1.4 8-2.179v-6.585l-.098-.104s-.033.045-.085.104c-.793.9-2.057 1.259-3.782 1.259-1.59 0-2.738-.545-3.508-1.492a4.323 4.323 0 0 1-.355-.508h-.016.016Zm.641-2.935c.136 1.057.403 1.913.878 2.497.442.544 1.134.938 2.344.938 1.573 0 2.292-.337 2.657-.751.384-.435.558-1.15.558-2.361 0-1.14-.243-1.847-.705-2.319-.477-.488-1.319-.862-2.824-1.025-1.487-.161-2.192.138-2.533.529-.269.307-.437.808-.438 1.578v.021c0 .265.021.562.063.893Zm-1.626 0c.042-.331.063-.628.063-.894v-.02c-.001-.77-.169-1.271-.438-1.578-.341-.391-1.046-.69-2.533-.529-1.505.163-2.347.537-2.824 1.025-.462.472-.705 1.179-.705 2.319 0 1.211.175 1.926.558 2.361.365.414 1.084.751 2.657.751 1.21 0 1.902-.394 2.344-.938.475-.584.742-1.44.878-2.497ZM14.5 14.25a1 1 0 0 1 1 1v2a1 1 0 0 1-2 0v-2a1 1 0 0 1 1-1Zm-5 0a1 1 0 0 1 1 1v2a1 1 0 0 1-2 0v-2a1 1 0 0 1 1-1Z',
  scale: 'M12 4v16M8 20h8M5 7h14M5 7l-3 6M5 7l3 6M19 7l-3 6M19 7l3 6M2 13a3 3 0 0 0 6 0zM16 13a3 3 0 0 0 6 0z',
};

const LANES = [243, 345, 447];
const NODES = {
  design: { x: 250, y: 345, c: C.azure, icon: 'pencil', label: ['Design'] },
  spike: { x: 250, y: 443, r: 18, c: C.azure, icon: 'flask', label: ['Spike'], sub: 'never merged', left: true, agent: true },
  plan: { x: 380, y: 345, c: C.azure, icon: 'list', label: ['Plan'] },
  council: { x: 315, y: 247, r: 18, c: C.azure, icon: 'scale', label: ['Council'], left: true, agent: true, chipsAbove: true, pair: true },
  db: { x: 445, y: 451, r: 20, c: C.teal, icon: 'db', label: ['Bead DB'], sub: 'shared record', right: true },
  approve: { x: 510, y: 345, c: C.amber, icon: 'thumb', label: ['Approve'], gate: true },
  land: { x: 1060, y: 345, c: C.ci, icon: 'merge', label: ['Merge gate'], sub: 'one at a time', gate: true, dx: 18 },
  main: { x: 1185, y: 345, c: C.green, icon: 'commit', label: ['main'], right: true },
  ck: { x: 1185, y: 226, c: C.amber, icon: 'flag', label: ['Checkpoint'], left: true, gate: true },
  you: { x: 580, y: 26, r: 22, c: C.amber, icon: 'user', label: ['Human'], right: true, big: true },
  orch: { x: 580, y: 100, r: 24, c: C.azure, icon: 'copilot', fill: true, label: ['Orchestrator'], sub: 'Copilot app', right: true, dy: -12, agent: true, noChips: true },
};
LANES.forEach((y, i) => {
  const n = i + 1;
  // Only the middle line is labelled; the outer lanes are copies that open for parallel beads.
  const named = n === 2;
  NODES['b' + n] = { x: 650, y, r: 20, c: C.teal, icon: 'wrench', label: named ? ['Build'] : [], agent: true };
  NODES['c' + n] = { x: 780, y, r: 20, c: C.ci, icon: 'gate', label: named ? ['CI'] : [], gate: true };
  NODES['r' + n] = { x: 900, y, r: 20, c: C.violet, icon: 'eye', label: named ? ['Review'] : [], agent: true };
});

const P = (from, to, d, kind = 'flow') => ({ from, to, d, kind });
const PATHS = {
  'design-spike': P('design', 'spike', 'M250,345 L250,443', 'side'),
  'design-council': P('design', 'council', 'M250,345 Q262,270 315,247', 'side'),
  'design-plan': P('design', 'plan', 'M250,345 L380,345'),
  'plan-council': P('plan', 'council', 'M380,345 Q368,270 315,247', 'side'),
  'plan-approve': P('plan', 'approve', 'M380,345 L510,345'),
  'orch-you': P('orch', 'you', 'M580,100 L580,26', 'talk'),
  'orch-design': P('orch', 'design', 'M580,100 C380,100 200,175 205,277 C208,315 225,338 250,345', 'drive'),
  'orch-plan': P('orch', 'plan', 'M580,100 C480,110 452,200 452,277 C452,319 422,341 380,345', 'drive'),
  'orch-land': P('orch', 'land', 'M580,100 C820,120 1040,166 1060,345', 'drive'),
  'approve-orch': P('approve', 'orch', 'M510,345 C510,243 580,209 580,100', 'ask'),
  'ck-orch': P('ck', 'orch', 'M1185,226 C1185,110 760,135 580,100', 'ask'),
  'fork1': P('approve', 'b1', 'M510,345 C580,345 580,243 650,243'),
  'fork2': P('approve', 'b2', 'M510,345 L650,345'),
  'fork3': P('approve', 'b3', 'M510,345 C580,345 580,447 650,447'),
  'r1-q': P('r1', 'q', 'M900,243 C945,243 935,345 980,345'),
  'r2-q': P('r2', 'q', 'M900,345 L980,345'),
  'r3-q': P('r3', 'q', 'M900,447 C945,447 935,345 980,345'),
  'q-land': P('q', 'land', 'M980,345 L1060,345'),
  'land-main': P('land', 'main', 'M1060,345 L1185,345'),
  'main-ck': P('main', 'ck', 'M1185,345 L1185,226'),
  'refuse3': P('land', 'b3', 'M1060,345 C1060,421 1010,498 940,498 L700,498 C668,498 650,481 650,447', 'stop'),
  'plan-db': P('plan', 'db', 'M380,345 C380,404 405,451 445,451', 'side'),
  'db-approve': P('db', 'approve', 'M445,451 C480,430 505,396 510,345', 'side'),
};
LANES.forEach((y, i) => {
  const n = i + 1;
  PATHS[`b${n}-c${n}`] = P('b' + n, 'c' + n, `M650,${y} L780,${y}`);
  PATHS[`c${n}-r${n}`] = P('c' + n, 'r' + n, `M780,${y} L900,${y}`);
  PATHS[`r${n}-b${n}`] = P('r' + n, 'b' + n, `M900,${y} C860,${y - 60} 690,${y - 60} 650,${y}`, 'revise');
});


// Who works where comes from .agents/seats.json, passed in as props. The orchestrator is not a pinned model, so it shows no chip.
let ROLE_CHIPS = {}, SEATS = {};
function cast(props) { ({ roles: ROLE_CHIPS, beads: SEATS } = props); }
const STEPS = ['Idea', 'Design', 'Plan', 'Build', 'Accept'];

// Where a waiting bead stands on the line into the merge gate: first in line, then second.
const SLOTS = [0.51, 0.175];
const GATE = 3.6;
const ASK1 = 0.8, ASK2 = 0.5, ASK = ASK1 + ASK2, THINK = 1.0;
const PACE = 0.5;
const SLOW = 0.2;
const A_WAIT = 2.6, C_BUILD = 7.6, D_BUILD = 0.4;
const ASKS = ASK * 2 + THINK + 0.3;

// One run of an illustrative feature. Times are before PACE.
// Steps: ['at',t] ['until',mark,delay] ['p',path,dur,from,to] ['w',dur] ['m',mark] ['k',screen,hold] ['x',key,value]
// ['gate',lane] joins the merge-gate line from that lane, waits its turn, merges and marks <id>-landed.
const STORY = [
  ['idea', 'Idea', 'epic', [
    ['at', 0.3], ['k', 'compose', 2.4], ['w', 1.2], ['k', 'compose:sent', 1.4], ['m', 'sent'],
    ['p', 'orch-you', 0.7, 1, 0], ['x', 'drive', 'orch-design'], ['p', 'orch-design', 1.8], ['k', 'design', 2.4], ['w', 1.2],
    ['p', 'design-council', 0.8], ['w', 1.0], ['k', 'design:council', 2.0], ['w', 0.4], ['p', 'design-council', 0.8, 1, 0], ['w', 0.3],
    ['p', 'design-spike', 0.7], ['w', 2.4], ['k', 'design:result', 2.4], ['p', 'design-spike', 0.7, 1, 0], ['x', 'drive', ''], ['m', 'at-spike'], ['w', ASKS],
    ['p', 'design-plan', 0.9], ['m', 'at-plan'],
  ]],
  ['ask0', '?', 'ask', [['until', 'at-spike', 0.2], ['p', 'orch-design', ASK1, 1, 0], ['p', 'orch-you', ASK2], ['w', THINK]]],
  ['yes0', '✓', 'yes', [['until', 'at-spike', 0.2 + ASK + THINK], ['k', 'design:yes', 1.4], ['p', 'orch-you', ASK2, 1, 0], ['p', 'orch-design', ASK1]]],
  ['epic', 'Epic', 'epic', [
    ['until', 'at-plan'], ['p', 'design-plan', 0.01, 1, 1], ['x', 'drive', 'orch-plan'], ['k', 'plan', 3.0], ['w', 1.2], ['m', 'split'], ['w', 2.2],
    ['p', 'plan-council', 0.8], ['w', 1.4], ['k', 'plan:council', 2.0], ['p', 'plan-council', 0.8, 1, 0], ['w', 0.8],
    ['k', 'plan:fixed', 2.0], ['w', 1.0], ['m', 'planned'], ['w', 2.6],
    ['x', 'drive', ''], ['p', 'plan-approve', 0.9], ['m', 'at-gate'], ['w', ASKS],
  ]],
  // The epic splits into its beads, which go into the bead database; the council attacks those beads.
  ...['A', 'B', 'C', 'D', 'E'].map((id, i) => [`w${id}`, id, 'bead', [['until', 'split', i * 0.2], ['p', 'plan-db', 1.0], ...(i === 4 ? [['k', 'plan:saved', 1.6]] : [])]]),
  ['ask1', '?', 'ask', [['until', 'at-gate', 0.2], ['p', 'approve-orch', ASK1], ['p', 'orch-you', ASK2], ['w', THINK]]],
  ['yes1', '✓', 'yes', [['until', 'at-gate', 0.2 + ASK + THINK], ['k', 'plan:yes', 1.6], ['p', 'orch-you', ASK2, 1, 0], ['p', 'approve-orch', ASK1, 1, 0], ['m', 'approved']]],
  ['B', 'B', 'bead', [
    ['until', 'approved', 0.5], ['p', 'db-approve', 0.6],
    ['p', 'fork1', 1.0], ['w', 2.4], ['p', 'b1-c1', 0.7], ['w', 1.0], ['p', 'c1-r1', 0.6], ['w', 4.4], ['m', 'B-reviewed'],
    ['w', 0.8], ['gate', 1],
  ]],
  ['A', 'A', 'bead', [
    ['until', 'approved', 0.1], ['p', 'db-approve', 0.6], ['p', 'fork2', 1.0], ['k', 'board', 3.2],
    ['w', 3.0], ['p', 'b2-c2', 0.7], ['w', 1.0], ['p', 'c2-r2', 0.6], ['until', 'B-reviewed', 1.0],
    ['k', 'board:revise', 2.4], ['x', 'revise', 'on'], ['w', 1.6],
    ['p', 'r2-b2', 2.0], ['x', 'revise', 'off'], ['w', 1.2], ['p', 'b2-c2', 0.7], ['w', 0.8], ['p', 'c2-r2', 0.6], ['w', 0.6],
    ['k', 'board:pass', 1.6], ['m', 'A-reviewed'], ['w', A_WAIT], ['gate', 2],
  ]],
  ['C', 'C', 'bead', [
    ['until', 'B-reviewed', 0.4], ['p', 'db-approve', 0.6],
    ['p', 'fork3', 1.0], ['w', C_BUILD], ['p', 'b3-c3', 0.7], ['w', 1.0],
    ['p', 'c3-r3', 0.6], ['w', 1.0], ['gate', 3, 'refuse'], ['w', 2.2], ['m', 'C-fixed'],
  ]],
  ['D', 'D', 'bead', [
    ['until', 'A-reviewed', 0.6], ['p', 'db-approve', 0.6],
    ['p', 'fork2', 1.0], ['w', D_BUILD], ['p', 'b2-c2', 0.7], ['w', 1.0], ['p', 'c2-r2', 0.6], ['w', 1.0], ['gate', 2], ['w', 1.0],
  ]],
  // C again, on its fixed commit: CI, review, and the gate.
  ['C2', 'C', 'bead', [
    ['until', 'C-fixed'], ['p', 'b3-c3', 0.7], ['w', 1.0], ['p', 'c3-r3', 0.6], ['w', 1.4], ['gate', 3], ['k', 'board:fixed', 1.6], ['w', 1.0],
  ]],
  ['ck', 'Epic', 'epic', [['until', 'C2-landed', 1.0], ['p', 'main-ck', 0.9], ['k', 'checkpoint', 2.6], ['m', 'ck'], ['w', ASKS + 1.4]]],
  ['ask2', '?', 'ask', [['until', 'ck', 1.0], ['p', 'ck-orch', ASK1], ['p', 'orch-you', ASK2], ['w', THINK]]],
  ['yes2', '✓', 'yes', [['until', 'ck', 1.0 + ASK + THINK], ['k', 'checkpoint:yes', 1.4], ['p', 'orch-you', ASK2, 1, 0], ['p', 'ck-orch', ASK1, 1, 0], ['m', 'accepted']]],
  ['E', 'E', 'bead', [
    ['until', 'approved', 0.9], ['p', 'db-approve', 0.5, 0, 0.4], ['x', 'hold', 'on'],
    ['until', 'accepted', 2.2], ['x', 'hold', 'off'], ['k', 'checkpoint:next', 2.4],
    ['p', 'db-approve', 0.4, 0.4, 1], ['p', 'fork2', 1.0], ['k', 'board:last', 1.6], ['w', 2.4],
    ['p', 'b2-c2', 0.7], ['w', 1.0], ['p', 'c2-r2', 0.6], ['w', 1.6], ['gate', 2],
  ]],
  ['ck2', 'Epic', 'epic', [['until', 'E-landed', 1.0], ['p', 'main-ck', 0.9], ['k', 'accept', 2.6], ['m', 'ck2'], ['w', ASKS + 1.4]]],
  ['ask3', '?', 'ask', [['until', 'ck2', 1.0], ['p', 'ck-orch', ASK1], ['p', 'orch-you', ASK2], ['w', THINK]]],
  ['yes3', '✓', 'yes', [['until', 'ck2', 1.0 + ASK + THINK], ['k', 'accept:yes', 1.4], ['p', 'orch-you', ASK2, 1, 0], ['p', 'ck-orch', ASK1, 1, 0], ['m', 'done']]],
  ['fin', 'Epic', 'epic', [['until', 'done', 0.2], ['p', 'main-ck', 0.01, 1, 1], ['k', 'accept:done', 3.0], ['w', 2.4]]],
];

const TOKEN_COLOR = { write: C.teal, epic: C.azure, ask: C.amber, yes: C.green, bead: C.teal };
// Situational paths are drawn only around the moments they are used.
const SITUATIONAL = new Set(['refuse3', 'plan-db', 'db-approve', 'design-council', 'plan-council', 'design-spike', 'approve-orch', 'ck-orch', 'orch-design', 'orch-plan', 'orch-land', 'r1-b1', 'r2-b2', 'r3-b3']);
const NOTES = [
  [462, 428, 'waits for the checkpoint', 'n-mist', 'end', 'db-approve', 'hold'],
  [850, 518, 'Merge gate refused · back for a fix', 'n-red', 'middle', 'refuse3'],
  [350, 119, 'Validate', 'n-amber', 'middle', 'orch-design', ['ask', 'yes']],
  [532, 236, 'Approve', 'n-amber', 'end', 'approve-orch'],
  [930, 121, 'Continue', 'n-amber', 'middle', 'ck-orch', ['ask2', 'yes2']],
  [930, 121, 'Accept', 'n-amber', 'middle', 'ck-orch', ['ask3', 'yes3']],
  [775, 319, 'One fix round', 'n-orange', 'middle', 'r2-b2'],
];

// Helpers drawn only around the moments they are called.
const POP = { council: ['design-council', 'plan-council'], spike: ['design-spike'] };
// Lane 2 is always drawn; lanes 1 and 3 split out for parallel beads.
const EXTRA_LANES = [1, 3];
const lanePaths = (n) => [`fork${n}`, `b${n}-c${n}`, `c${n}-r${n}`, `r${n}-q`, `r${n}-b${n}`, `refuse${n}`];
const laneOf = {};
for (const n of EXTRA_LANES) for (const id of [...lanePaths(n), `b${n}`, `c${n}`, `r${n}`]) if (!SITUATIONAL.has(id)) laneOf[id] = n;
const CHAPTER = new Set(['compose', 'design', 'plan', 'board', 'board:queue', 'board:refused', 'checkpoint', 'accept']);

function compile() {
  const marks = {}, events = [], tokens = [];
  const gateLog = [];
  let lastArrive = -1, queueShown = false;
  for (const [id, label, kind, steps] of STORY) {
    let t = 0, refusedAt = null;
    const segs = [];
    for (const [op, a, b, c, d] of steps) {
      if (op === 'at') t = a;
      else if (op === 'until') {
        if (!(a in marks)) throw new Error(`${id}: mark ${a} not yet defined`);
        t = Math.max(t, marks[a] + (b || 0));
      } else if (op === 'p') { segs.push({ t0: t, t1: t + b, path: a, from: c ?? 0, to: d ?? 1 }); t += b; }
      else if (op === 'w') t += a;
      else if (op === 'm') marks[a] = t;
      else if (op === 'k') events.push({ t, key: 'screen', value: a, hold: b || 0 });
      else if (op === 'x') events.push({ t, key: a, value: b });
      else if (op === 'gate') {
        segs.push({ t0: t, t1: t + 0.6, path: `r${a}-q`, from: 0, to: 1 }); t += 0.6;
        if (t < lastArrive) throw new Error(`${id} reaches the merge gate before a bead listed earlier`);
        lastArrive = t;
        const ahead = gateLog.filter((g) => g.go > t);
        const free = gateLog.length ? gateLog[gateLog.length - 1].leave : 0;
        let k = ahead.length, at = 0;
        if (k >= SLOTS.length) throw new Error(`${id}: the merge-gate line is longer than ${SLOTS.length}`);
        if (k > 0 || free > t) {
          if (!queueShown) { events.push({ t, key: 'screen', value: 'board:queue', hold: 2.6 }); queueShown = true; }
          segs.push({ t0: t, t1: t + 0.4, path: 'q-land', from: 0, to: SLOTS[k] }); t += 0.4; at = SLOTS[k];
          for (const g of ahead) { const s0 = Math.max(t, g.go); k -= 1; segs.push({ t0: s0, t1: s0 + 0.3, path: 'q-land', from: at, to: SLOTS[k] }); at = SLOTS[k]; t = s0 + 0.3; }
          t = Math.max(t, free);
        }
        const go = t;
        events.push({ t: go, key: 'drive', value: 'orch-land' }, { t: go + 0.4 + GATE, key: 'drive', value: '' });
        segs.push({ t0: t, t1: t + 0.4, path: 'q-land', from: at, to: 1 }); t += 0.4 + GATE;
        gateLog.push({ go, leave: t });
        if (b === 'refuse') {
          events.push({ t: t - 0.5, key: 'gate', value: 'refused' }, { t: t + 0.5, key: 'gate', value: '' });
          events.push({ t: t - 0.5, key: 'screen', value: 'board:refused', hold: 2.6 });
          gateLog[gateLog.length - 1].leave = t + 0.7;
          refusedAt = t - 0.5;
          segs.push({ t0: t, t1: t + 1.8, path: `refuse${a}`, from: 0, to: 1 }); t += 1.8;
          marks[`${id}-refused`] = t;
        } else {
          segs.push({ t0: t, t1: t + 0.6, path: 'land-main', from: 0, to: 1 }); t += 0.6;
          marks[`${id}-landed`] = t;
        }
      }
    }
    tokens.push({ id, label, kind, segs, refusedAt, start: segs.length ? segs[0].t0 : t, end: t });
  }
  const scale = (x) => x * PACE;
  for (const k of tokens) { k.start = scale(k.start); k.end = scale(k.end); if (k.refusedAt != null) k.refusedAt = scale(k.refusedAt); for (const sg of k.segs) { sg.t0 = scale(sg.t0); sg.t1 = scale(sg.t1); } }
  for (const ev of events) ev.t = scale(ev.t);
  events.sort((x, y) => x.t - y.t);

  // When each situational path, and each note, is on screen: its uses, padded, merged when close.
  const windows = (path, kinds, fromStart) => {
    const uses = [];
    const hit = Array.isArray(path) ? (p) => path.includes(p) : (p) => p === path;
    for (const k of tokens) if (!kinds || kinds.includes(k.kind) || kinds.includes(k.id)) for (const sg of k.segs) if (hit(sg.path) && (!fromStart || sg.from === 0)) uses.push([sg.t0 - 0.4, sg.t1 + 0.9]);
    const merged = [];
    for (const [a, b] of uses.sort((x, y) => x[0] - y[0])) {
      const last = merged[merged.length - 1];
      if (last && a <= last[1] + 1.5) last[1] = Math.max(last[1], b); else merged.push([a, b]);
    }
    return merged;
  };
  const shows = Object.fromEntries([...SITUATIONAL].map((id) => [id, windows(id)]));
  const noteShows = NOTES.map((n) => (Array.isArray(n[6]) ? windows(n[5], n[6]) : null));
  // A helper shows exactly while its lines do, so no line is left hanging.
  const popShows = Object.fromEntries(Object.entries(POP).map(([id, paths]) => [id, windows(paths)]));
  // The bead database stays from the moment the plan writes the beads until the epic is accepted.
  const written = windows('plan-db')[0][0];
  popShows.db = [[written, tokens.find((k) => k.id === 'yes3').end + 0.1]];
  // The outer lanes appear only while a bead works in them.
  const laneShows = Object.fromEntries(EXTRA_LANES.map((n) => {
    const paths = lanePaths(n), spans = [];
    for (const k of tokens) {
      const inLane = k.segs.filter((sg) => paths.includes(sg.path));
      if (!inLane.length) continue;
      const last = k.segs[k.segs.length - 1];
      spans.push([inLane[0].t0 - 0.4, (paths.includes(last.path) ? k.end : inLane[inLane.length - 1].t1) + 0.9]);
    }
    const merged = [];
    for (const [a, b] of spans.sort((x, y) => x[0] - y[0])) {
      const prev = merged[merged.length - 1];
      if (prev && a <= prev[1] + 1.5) prev[1] = Math.max(prev[1], b); else merged.push([a, b]);
    }
    return [n, merged];
  }));

  const chapters = [];
  for (const ev of events) if (ev.key === 'screen' && CHAPTER.has(ev.value)) chapters.push({ t: ev.t, screen: ev.value });

  // Each screen change slows the whole scene to SLOW for `hold` real seconds, so it can be read.
  const zones = [];
  let lag = 0;
  for (const ev of events) {
    if (ev.key !== 'screen' || !ev.hold) continue;
    const prev = zones[zones.length - 1];
    if (prev && ev.t < prev.w + prev.d * SLOW) throw new Error(`screen ${ev.value} starts inside the previous hold`);
    zones.push({ w: ev.t, r: ev.t + lag, d: ev.hold });
    lag += ev.hold * (1 - SLOW);
  }
  const worldAt = (t) => {
    let shift = 0;
    for (const z of zones) {
      if (t < z.r) break;
      if (t < z.r + z.d) return z.w + (t - z.r) * SLOW;
      shift += z.d * (1 - SLOW);
    }
    return t - shift;
  };
  const realAt = (w) => {
    let shift = 0;
    for (const z of zones) {
      if (w <= z.w) break;
      if (w < z.w + z.d * SLOW) return z.r + (w - z.w) / SLOW;
      shift += z.d * (1 - SLOW);
    }
    return w + shift;
  };
  for (const c of chapters) c.t = realAt(c.t);
  const total = realAt(Math.max(...tokens.map((k) => k.end)) + 0.8);
  return { tokens, events, chapters, shows, noteShows, laneShows, popShows, total, worldAt, realAt };
}


// One short line per beat under the map; a question to the human shows in amber.
const CAPTION = {
  compose: ['The human gives the orchestrator an idea.'],
  'compose:sent': ['The orchestrator takes it into the factory.'],
  design: ['The orchestrator drafts a design.'],
  'design:council': ['The council finds 2 problems; the orchestrator fixes them.'],
  'design:result': ['A spike shows the design. Does it read right?', true],
  'design:yes': ['The human validates the design.'],
  plan: ['The orchestrator splits the epic into 5 beads.'],
  'plan:saved': ['The beads go into the bead database.'],
  'plan:council': ['The council attacks the beads: 5 findings.'],
  'plan:fixed': ['Fixed 4, pushed back on 1. Approve the plan?', true],
  'plan:yes': ['The human approves the plan, once per epic.'],
  board: ['Beads build in parallel; another vendor reviews each.'],
  'board:revise': ['A goes back to its builder: one fix round.'],
  'board:pass': ['A passes. D, which needs A, can start.'],
  'board:queue': ['Passed beads queue; the merge gate takes one at a time.'],
  'board:refused': ['The gate refuses C: it breaks on top of A. D goes ahead.'],
  'board:fixed': ['C is fixed, reviewed again and merged.'],
  checkpoint: ['A to D are on main. Continue with E?', true],
  'checkpoint:yes': ['The human says continue.'],
  'checkpoint:next': ['E leaves the bead database.'],
  'board:last': ['E builds, passes review and merges.'],
  accept: ['All 5 beads are on main. Accept the epic?', true],
  'accept:yes': ['The human accepts.'],
  'accept:done': ['Epic closed. What the human notices next becomes the next idea.'],
};

const screenText = () => ({
  compose: 'Step 1, idea. The human gives the orchestrator a feature idea in the Copilot app: show an unknown count when a source can’t be read, and say why.',
  'compose:sent': 'The orchestrator takes the idea into the factory.',
  design: `Step 2, design. The orchestrator drafts a design. The council, two agents on ${ROLE_CHIPS.council.join(' and ')}, reviews it.`,
  'design:council': `The council finds 2 problems and the orchestrator fixes them. Then an agent on ${ROLE_CHIPS.spike[0]} builds a spike, which is never merged.`,
  'design:result': 'The orchestrator brings the spike back: it shows a Blocked changes tile with a question mark: GitLab unread, and Sources says why. Does the spike read right?',
  'design:yes': 'The human answers: Looks right.',
  plan: 'Step 3, plan. The orchestrator splits the work into 5 beads: A domain rule; B store table, high risk; C collector after B passes review; D canvas tile after A passes review; E next behavior after the checkpoint.',
  'plan:council': `The council, ${ROLE_CHIPS.council.join(' and ')}, attacks the beads and finds 5 problems.`,
  'plan:fixed': 'The orchestrator fixes 4 and pushes back on 1, with its reasons. Approve the plan?',
  'plan:saved': 'The orchestrator writes the 5 beads to the bead database, the record every agent works from.',
  'plan:yes': 'The human approves the plan, once for the whole epic.',
  board: `Step 4, build. Beads build in parallel. ${['A', 'B', 'C', 'D'].map((id) => `${id}${id === 'B' ? ', high risk' : ''}: ${SEATS[id].build} builds, ${SEATS[id].review.join(' and ')} review${SEATS[id].review.length > 1 ? '' : 's'}.`).join(' ')} Every change passes CI before review.`,
  'board:revise': 'The reviewer sends A back: expected a question mark, got 0. One fix round.',
  'board:pass': 'A passes on its new commit. D, which needs A, can now start.',
  'board:queue': 'Beads that pass review wait in line at the merge gate, the factory\'s way out. The orchestrator sends each one through; the gate checks it again and merges it to main, one at a time.',
  'board:refused': 'The merge gate refuses C: its checks fail on top of A. C goes back to its builder for a fix, and D merges first.',
  'board:fixed': 'C passes CI and review again and merges on its fixed commit.',
  checkpoint: 'Checkpoint. A to D are on main, outside the factory. The human tries them in the app. Continue with E?',
  'checkpoint:yes': 'The human says continue.',
  'checkpoint:next': 'E leaves the bead database and starts.',
  'board:last': 'E builds, passes CI and review, and goes through the merge gate like the others.',
  accept: 'Step 5, accept. All 5 beads are on main. The human tries the whole feature in the app. Accept the epic?',
  'accept:yes': 'The human accepts.',
  'accept:done': 'The epic is closed. What the human notices becomes the next idea.',
});

const LINGER = { ask: 0.1, yes: 0.2, idea: 0.05, C: 0.02, C2: 0.3, ck: 0.3, wA: 0.2, wB: 0.2, wC: 0.2, wD: 0.2, wE: 0.2 };

function svgMarkup(tokens) {
  const kindClass = { wait: 'p-wait', talk: 'p-talk', drive: 'p-drive', flow: 'p-flow', side: 'p-side', ask: 'p-ask', revise: 'p-revise', stop: 'p-stop', loop: 'p-loop' };
  const label = (x, y, text, cls, anchor = 'middle', attrs = '') => `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}"${attrs}>${text}</text>`;

  let s = `<defs><filter id="fw-map-blur" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="9"/></filter>
<filter id="fw-map-tblur" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="4"/></filter></defs>`;
  // The human and the orchestrator work the factory from outside; the merge gate is its way out to main.
  s += `<path d="M1060,415 V518 A14,14 0 0 1 1046,532 H194 A14,14 0 0 1 180,518 V160 A14,14 0 0 1 194,146 H1046 A14,14 0 0 1 1060,160 V306" class="box"/>`;
  s += label(200, 522, 'THE FACTORY', 'box-label', 'start');
  NOTES.forEach(([x, y, text, cls, anchor], i) => { s += label(x, y, text, `note situ ${cls}`, anchor, ` data-note="${i}"`); });
  s += '<g>';
  for (const [id, p] of Object.entries(PATHS)) s += `<path data-path="${id}" d="${p.d}" class="path ${kindClass[p.kind]}${SITUATIONAL.has(id) ? ' situ' : laneOf[id] ? ' lane' : ''}"${laneOf[id] ? ` data-lane="${laneOf[id]}"` : ''}/>`;
  s += '</g><g>';
  for (const [id, n] of Object.entries(NODES)) {
    const r = n.r || 24, k = (r * 0.8) / 12, rx = Math.round(r * 0.45);
    // Agents are tiles with a bot badge; a second tile behind shows two agents at work.
    // Gates are diamonds: amber where the human decides, grey where a check decides.
    const h = r * 1.25, diamond = `<polygon points="${n.x},${n.y - h} ${n.x + h},${n.y} ${n.x},${n.y + h} ${n.x - h},${n.y}" class="ring"/>`;
    const ik = n.gate || n.fill ? k * 0.85 : k;
    const tile = (d, cls, pad = 0) => `<rect x="${n.x - r - pad + d}" y="${n.y - r - pad + d}" width="${2 * (r + pad)}" height="${2 * (r + pad)}" rx="${rx + pad}" class="${cls}"/>`;
    s += `<g${laneOf[id] ? ` data-lane="${laneOf[id]}"` : ''} class="node${laneOf[id] ? ` lane lane-${laneOf[id]}` : ''}${POP[id] || id === 'db' ? ' pop' : ''}${n.agent ? ' is-agent' : ''}${n.pair ? ' pair' : ''}${['c1', 'c2', 'c3', 'land'].includes(id) ? ' is-auto' : ''}" data-node="${id}" style="--c:${n.c}">
<circle cx="${n.x}" cy="${n.y}" r="${r + 10}" class="glow" filter="url(#fw-map-blur)"/>
${n.agent ? tile(-8, 'ring back') + tile(0, 'work', 5) + tile(0, 'ring') : n.gate ? diamond : `<circle cx="${n.x}" cy="${n.y}" r="${r}" class="ring"/>`}
<path d="${ICON[n.icon]}" class="icon${n.fill ? ' fill' : ''}" transform="translate(${n.x - 12 * ik} ${n.y - 12 * ik}) scale(${ik})"/>
${n.agent ? `<g class="badge" transform="translate(${n.x + r - 2} ${n.y - r + 2})"><circle r="8.5"/><path d="${ICON.bot}" transform="translate(-6.3 -6.6) scale(0.53)"/></g>` : ''}`;
    if (n.left) {
      const lx = n.x - r - (n.pair ? 18 : 10);
      s += label(lx, n.y + (n.sub ? -1 : 5), n.label[0], 'nl', 'end');
      if (n.sub) s += label(lx, n.y + 13, n.sub, 'ns', 'end');
    } else if (n.right) {
      const dy = n.dy || 0;
      s += label(n.x + r + 10, n.y + dy + (n.sub ? -1 : n.big ? 6 : 5), n.label[0], n.big ? 'you' : 'nl', 'start');
      if (n.sub) s += label(n.x + r + 10, n.y + dy + 13, n.sub, 'ns', 'start');
    }
    else {
      const lx = n.x + (n.dx || 0), anchor = n.dx ? 'start' : 'middle';
      n.label.forEach((line, i) => { s += label(lx, n.y + r + 20 + i * 15, line, 'nl', anchor); });
      if (n.sub) s += label(lx, n.y + r + 36, n.sub, 'ns', anchor, ` data-sub="${id}"`);
    }
    s += '</g>';
  }
  // The human's thumbs-up, shown as each answer leaves.
  s += `<g class="thumb" transform="translate(${NODES.you.x - 46} ${NODES.you.y})"><g class="thumb-in"><circle r="15"/><path d="${ICON.thumb}" transform="translate(-8.4 -8.6) scale(0.7)"/></g></g>`;
  s += '</g><g>';
  // Two model chips per agent node; they fade in while an agent works there.
  for (const [id, n] of Object.entries(NODES)) {
    if (!n.agent || n.noChips) continue;
    const r = n.r || 24;
    for (const slot of [0, 1]) {
      const y = n.chipsAbove ? n.y - r - 16 - slot * 21 : n.y + r + (n.label.length && !n.left && !n.right ? 44 : 16) + slot * 21;
      s += `<g class="chip" data-chip="${id}-${slot}" transform="translate(${n.x} ${y})" style="--c:${n.c}"><rect x="-50" y="-10" width="100" height="20" rx="10"/><path class="cbot" d="${ICON.bot}"/><text x="7" y="4" text-anchor="middle"></text></g>`;
    }
  }
  s += '</g><g>';
  for (const k of tokens) {
    const wide = k.kind === 'epic' || k.kind === 'write', bw = Math.max(46, k.label.length * 8 + 12);
    s += `<g class="token t-${k.kind}" data-token="${k.id}" style="--c:${TOKEN_COLOR[k.kind]};opacity:0">
<g class="tk"><circle r="15" class="tglow" filter="url(#fw-map-tblur)"/>
${wide ? `<rect x="${-bw / 2}" y="-12" width="${bw}" height="24" rx="12" class="tbody"/>` : '<circle r="12" class="tbody"/>'}
<text y="4" text-anchor="middle" class="tlabel">${k.label}</text></g></g>`;
  }
  s += '</g>';
  return s;
}

export const initial = null;
export const actions = {};

export function render(_, props) {
  cast(props);
  const { tokens, events, total } = compile();
  const SCREEN_TEXT = screenText();
  const order = [...new Set(events.filter((ev) => ev.key === 'screen').map((ev) => ev.value))];
  return `<svg viewBox="120 -6 1160 558" role="img" aria-label="The factory as a map. A human talks only to the orchestrator, which brings ideas into the factory and sends finished work out through the merge gate to main. The human validates the design spike, approves the plan and accepts the outcome. In between, agents build a spike, review the plan as a council, build in parallel and review from another vendor; CI and the merge gate check every change. The steps are listed below.">${svgMarkup(tokens)}</svg>
<div class="fw-map-strip">
<div class="fw-map-bar"><button type="button" data-play aria-label="Pause" hidden><svg aria-hidden="true" viewBox="0 0 12 12"><path d="M2 1h3v10H2zM7 1h3v10H7z"/></svg></button><span class="fw-map-step" data-step aria-hidden="true">${STEPS[0]}</span><p class="fw-map-cap" data-cap aria-hidden="true">${CAPTION.compose[0]}</p></div>
<input type="range" min="0" max="${total}" step="0.05" value="0" data-scrub aria-label="Position in the animation" hidden>
<div class="fw-map-legend"><span><svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12,3 21,12 12,21 3,12" fill="#0f1722" stroke="#E3B341" stroke-width="1.8"/></svg>Human gate</span><span><svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12,3 21,12 12,21 3,12" fill="#0f1722" stroke="#C2D3E0" stroke-width="1.8"/></svg>Automated gate</span><span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="6" width="15" height="15" rx="5" fill="#0f1722" stroke="#2DD4BF" stroke-width="1.6"/><circle cx="17" cy="6" r="5.5" fill="#0b121b" stroke="#2DD4BF" stroke-width="1.2"/><path d="M14.6 5.5h4.8M17 2.8v1.6" stroke="#2DD4BF" stroke-width="1.2" stroke-linecap="round"/></svg>Agent · one chip per agent, with its model</span><span><i style="background:#2DD4BF"></i>Bead · one small change, built and reviewed on its own</span></div>
</div>
<p class="sr-only" data-live aria-live="polite"></p>
<ol class="sr-only">${order.map((key) => `<li>${SCREEN_TEXT[key]}</li>`).join('')}</ol>`;
}

export function start({ root }) {
  cast(JSON.parse(root.dataset.props));
  const SCREEN_TEXT = screenText();
  const { tokens, chapters, shows, noteShows, laneShows, popShows, total, worldAt, events } = compile();
  const svg = root.querySelector('svg');
  const capEl = root.querySelector('[data-cap]');
  const stepEl = root.querySelector('[data-step]');
  const live = root.querySelector('[data-live]');
  const scrub = root.querySelector('[data-scrub]');
  const playBtn = root.querySelector('[data-play]');

  const laneEls = [...svg.querySelectorAll('[data-lane]')];
  const pathEl = Object.fromEntries(Object.keys(PATHS).map((id) => {
    const el = svg.querySelector(`[data-path="${id}"]`);
    return [id, { el, len: el.getTotalLength() }];
  }));
  const noteEl = NOTES.map((n, i) => svg.querySelector(`[data-note="${i}"]`));
  const tokenEl = Object.fromEntries(tokens.map((k) => [k.id, svg.querySelector(`[data-token="${k.id}"]`)]));
  const nodeEl = Object.fromEntries(Object.keys(NODES).map((id) => [id, svg.querySelector(`[data-node="${id}"]`)]));
  const thumbEl = svg.querySelector('.thumb');
  const chipEl = {};
  for (const el of svg.querySelectorAll('[data-chip]')) chipEl[el.dataset.chip] = { el, text: el.querySelector('text'), rect: el.querySelector('rect'), bot: el.querySelector('.cbot'), shown: '' };

  const point = (path, f) => { const p = pathEl[path]; return p.el.getPointAtLength(p.len * f); };
  const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
  let shownKey = null, step = -1;

  function frame(real) {
    const t = worldAt(real);
    const activePaths = new Set();
    const hot = {}, chips = {};
    for (const k of tokens) {
      const el = tokenEl[k.id];
      const linger = LINGER[k.id] ?? LINGER[k.kind] ?? 0.9;
      if (t < k.start || t > k.end + linger) { el.style.opacity = 0; continue; }
      let pos;
      for (const sg of k.segs) {
        if (t < sg.t0) break;
        if (t <= sg.t1) {
          const f = sg.from + (sg.to - sg.from) * ease((t - sg.t0) / (sg.t1 - sg.t0 || 1));
          pos = point(sg.path, f); activePaths.add(sg.path); break;
        }
        pos = point(sg.path, sg.to);
      }
      const fadeIn = k.id === 'C2' ? 1 : Math.min(1, (t - k.start) / 0.3), fadeOut = Math.min(1, Math.max(0, (k.end + linger - t) / Math.min(0.6, linger)));
      el.style.opacity = Math.min(fadeIn, fadeOut);
      el.setAttribute('transform', `translate(${pos.x} ${pos.y})`);
      for (const [id, n] of Object.entries(NODES)) {
        if (Math.hypot(pos.x - n.x, pos.y - n.y) >= (n.r || 24) + 6) continue;
        hot[id] = true;
        if (!n.agent) continue;
        if (k.kind === 'epic') chips[id] = ROLE_CHIPS[id];
        else if (SEATS[k.label]?.build) chips[id] = id[0] === 'b' ? [SEATS[k.label].build] : SEATS[k.label].review;
      }
    }
    const state = { screen: 'compose', main: 'ok' };
    for (const ev of events) { if (ev.t > t) break; state[ev.key] = ev.value; }
    if (state.drive) hot.orch = true;
    const pathOn = {};
    for (const [id, p] of Object.entries(pathEl)) {
      p.el.classList.toggle('on', activePaths.has(id));
      if (SITUATIONAL.has(id)) {
        pathOn[id] = (shows[id] || []).some(([a, b]) => t >= a && t <= b) || state.drive === id || (id === 'db-approve' && state.hold === 'on');
        p.el.classList.toggle('shown', pathOn[id]);
      }
    }
    NOTES.forEach((n, i) => {
      const id = n[5];
      noteEl[i].classList.toggle('shown', id === 'db-approve' ? state.hold === 'on' : noteShows[i] ? noteShows[i].some(([a, b]) => t >= a && t <= b) : pathOn[id]);
    });
    thumbEl.classList.toggle('shown', tokens.some((k) => k.kind === 'yes' && t >= k.start - 0.05 && t <= k.start + 1.1));
    for (const id in popShows) nodeEl[id].classList.toggle('shown', popShows[id].some(([a, b]) => t >= a && t <= b));
    for (const el of laneEls) el.classList.toggle('shown', laneShows[el.dataset.lane].some(([a, b]) => t >= a && t <= b));
    const refused = state.gate === 'refused';
    nodeEl.land.classList.toggle('broken', refused);
    nodeEl.land.style.setProperty('--c', refused ? C.red : NODES.land.c);
    for (const [id, el] of Object.entries(nodeEl)) {
      el.classList.toggle('hot', !!hot[id]);
      if (NODES[id].agent) el.classList.toggle('pair', !!NODES[id].pair || (chips[id] || []).length > 1);
    }
    for (const [key, c] of Object.entries(chipEl)) {
      const [id, slot] = key.split('-');
      const text = (chips[id] || [])[Number(slot)] || '';
      if (text && text !== c.shown) {
        c.text.textContent = text;
        const w = text.length * 6.6 + 34;
        c.rect.setAttribute('x', -w / 2); c.rect.setAttribute('width', w);
        c.bot.setAttribute('transform', `translate(${-w / 2 + 6} -5.6) scale(0.46)`);
        c.shown = text;
      }
      c.el.classList.toggle('shown', !!text);
    }

    const key = state.screen;
    if (key !== shownKey) {
      const [text, asks] = CAPTION[key];
      capEl.textContent = text;
      capEl.classList.toggle('is-ask', !!asks);
      capEl.classList.remove('in');
      if (!root.classList.contains('is-paused')) { void capEl.offsetWidth; capEl.classList.add('in'); }
      shownKey = key;
    }
    const nextStep = { compose: 0, design: 1, plan: 2, board: 3, checkpoint: 3, accept: 4 }[key.split(':')[0]];
    if (nextStep !== step) { step = nextStep; stepEl.textContent = STEPS[step]; }
    if (!dragging) scrub.value = real;
    const valuetext = `${STEPS[step]}, step ${step + 1} of ${STEPS.length}`;
    if (scrub.getAttribute('aria-valuetext') !== valuetext) scrub.setAttribute('aria-valuetext', valuetext);
  }

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = motion.matches;
  const VIEW = 1.6, END_HOLD = 2.5;
  const view = (i) => Math.min(chapters[i].t + VIEW, total);
  let t = reduced ? view(chapters.findIndex((c) => c.screen === 'board')) : 0;
  let last = null, raf = 0, dragging = false, visible = true, seen = false, wanted = !reduced;

  const announce = () => { live.textContent = SCREEN_TEXT[shownKey] || ''; };
  function tick(now) {
    if (last != null) { t += Math.min((now - last) / 1000, 0.1); if (t > total + END_HOLD) t = 0; }
    last = now;
    frame(Math.min(t, total));
    raf = requestAnimationFrame(tick);
  }
  // The button shows what the viewer asked for; scrubbing and scrolling away only pause the clock.
  function run() {
    playBtn.innerHTML = wanted ? '<svg aria-hidden="true" viewBox="0 0 12 12"><path d="M2 1h3v10H2zM7 1h3v10H7z"/></svg>' : '<svg aria-hidden="true" viewBox="0 0 12 12"><path d="M2.5 1l9 5-9 5z"/></svg>';
    playBtn.setAttribute('aria-label', wanted ? 'Pause' : 'Play');
    cancelAnimationFrame(raf);
    last = null;
    const on = wanted && visible && !dragging;
    root.classList.toggle('is-paused', !on);
    if (on) raf = requestAnimationFrame(tick);
  }

  playBtn.onclick = () => { wanted = !wanted; run(); };
  scrub.addEventListener('pointerdown', () => { dragging = true; run(); });
  for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => { if (dragging) { dragging = false; run(); } });
  scrub.oninput = () => { t = Number(scrub.value); frame(t); };
  scrub.onchange = () => { dragging = false; announce(); run(); };
  // Arrow keys move a chapter at a time; a frame-by-frame step would take hundreds of presses.
  scrub.addEventListener('keydown', (e) => {
    const marks = chapters.map((c) => c.t);
    let to = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'PageUp') to = marks.find((m) => m > t + 0.5) ?? total;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown' || e.key === 'PageDown') to = [...marks].reverse().find((m) => m < t - 1.5) ?? 0;
    else if (e.key === 'Home') to = 0;
    else if (e.key === 'End') to = total;
    if (to == null) return;
    e.preventDefault();
    t = to; scrub.value = t; frame(t); announce();
  });
  motion.addEventListener('change', (e) => { if (e.matches) { wanted = false; run(); } });
  // Pause off screen. A framed preview may never report the figure as seen, so there it plays until it has been.
  const framed = window.top !== window;
  new IntersectionObserver(([e]) => { if (e.isIntersecting) seen = true; visible = e.isIntersecting || (framed && !seen); run(); }).observe(root);

  playBtn.hidden = false;
  scrub.hidden = false;
  frame(t);
  run();
}

