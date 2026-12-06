// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

// Illustrative fleet data for the canvas study. Nothing here is read from a program.

/** The rail, in pipeline order: key, name, glyph. */
export const STATIONS = [
  ['up', 'Upstream', 'down'],
  ['sync', 'Sync', 'sync'],
  ['int', 'Integration', 'branch'],
  ['main', 'Main', 'merge'],
  ['env', 'Environment', 'env'],
];

/** The Forks tab's columns: key, name, glyph. */
export const FORK_COLS = [
  ['up', 'Upstream', 'down'],
  ['sync', 'Sync', 'sync'],
  ['int', 'Integration', 'branch'],
  ['main', 'Main', 'merge'],
  ['rel', 'Release', 'tag'],
  ['al', 'Alerts', 'shield'],
];

export const FORKS = ['partition', 'entitlements', 'legal', 'schema', 'file', 'storage', 'indexer', 'indexer-queue', 'search', 'workflow', 'unit', 'crs-catalog', 'crs-conversion'];

/** What one read covers, by source. */
export const AREAS = [
  ['GitHub', ['Forks and branches', 'Sync PRs', 'Integration runs', 'Main checks', 'Release PRs', 'Dependabot PRs', 'Code scanning', 'Template']],
  ['Environment', ['Runs and holds']],
  ['GitLab', ['Upstream MRs', 'Upstream commits']],
];

export const AREA_COUNT = AREAS.reduce((n, [, areas]) => n + areas.length, 0);

const conflict = {
  id: 'ent', fresh: true, glyph: 'sync', where: 'entitlements', what: 'Sync PR #58', detail: 'merge conflict in pom.xml', status: 'Halted', age: '50m',
  say: 'The nightly sync stopped on a conflict. Nothing new from upstream reaches entitlements until it is resolved.',
  evidence: [['Pull request', '#58, conflict since 08:51'], ['File', 'pom.xml: os-core-common 0.27 vs 0.28'], ['Behind it', '5 upstream commits']],
  ask: 'How do I resolve the conflict on entitlements sync PR #58?',
};

const heldChecks = {
  id: 'sto', fresh: true, glyph: 'branch', where: '3 forks', what: 'Integration checks', detail: 'waiting on the environment', status: 'Failed', age: '2h',
  say: 'One cause: the environment is held for Refresh v0.35.10, so none of these can re-run.',
  members: [{ where: 'storage', detail: 'failed 07:38', age: '2h' }, { where: 'partition', detail: 'failed 08:55', age: '46m' }, { where: 'file', detail: 'failed 09:02', age: '39m' }],
  evidence: [['Held by', 'Refresh v0.35.10, failed 08:49'], ['Next', 'all three re-run when the hold clears']],
  ask: 'Why are integration checks failing on storage, partition and file?',
};

const TODO = [
  {
    id: 'leg', glyph: 'sync', where: '2 forks', what: 'Sync PRs', detail: 'legal, schema', status: 'Review', age: '1d',
    say: 'Both carry last night’s upstream commits with green checks. They need a maintainer review.',
    members: [{ where: 'legal', detail: 'PR #61 · 4 commits', age: '1d' }, { where: 'schema', detail: 'PR #45 · 3 commits', age: '15h' }],
    evidence: [['Checks', 'green on both'], ['Source', 'nightly sync, Fri 18:00']],
    ask: 'What changed in the legal and schema sync PRs?',
  },
  {
    id: 'idx', glyph: 'tag', where: 'indexer', what: 'Release PR #33', detail: 'v1.4.1, patch', status: 'Approve', age: '6h',
    say: 'Release-please opened the patch release; it needs an approval.',
    evidence: [['Pull request', '#33'], ['Version', 'v1.4.1, patch']],
    ask: 'What ships in indexer v1.4.1?',
  },
  {
    id: 'sea', glyph: 'shield', where: 'search', what: 'CodeQL #4', detail: 'high, in shipped code', status: 'Fix', age: '2d',
    say: 'A high alert in code that ships, not in tests.',
    evidence: [['Alert', 'CodeQL #4, high'], ['Path', 'src/main/java'], ['Open', '2 days']],
    ask: 'How serious is search CodeQL alert #4, and what is the fix?',
  },
  {
    id: 'opr', glyph: 'pr', where: 'indexer', what: 'PR #88', detail: 'ci: run the acceptance test', status: 'Review', age: '6d',
    say: 'A pull request opened by a person, not by automation. It is waiting for a review.',
    evidence: [['Pull request', '#88, opened by a contributor'], ['Checks', 'green']],
    ask: 'What does indexer PR #88 change?',
  },
];

const releases = (ages) => ({
  id: 'rel', glyph: 'tag', where: '3 forks', what: 'Release PRs', detail: 'entitlements, search, partition', status: 'Approve', age: ages[0],
  say: 'Release PRs that are ready whenever you want to ship. None is urgent.',
  members: [{ where: 'search', detail: 'PR #41', age: ages[0] }, { where: 'partition', detail: 'PR #12', age: ages[1] }, { where: 'entitlements', detail: 'PR #57', age: ages[2] }],
  evidence: [['Checks', 'green on all three']],
  ask: 'What would the three open release PRs ship?',
});

const dependabot = (members, age) => {
  const open = members.reduce((n, [, count]) => n + count, 0);
  return {
    id: 'dep', glyph: 'bot', where: `${members.length} forks`, what: 'Dependabot PRs', detail: `${open} open`, status: 'Review', age,
    say: 'Dependency updates opened by Dependabot. Checks are green on all of them.',
    members: members.map(([where, count, since]) => ({ where, detail: `${count} open`, age: since })),
    evidence: [['Checks', `green on all ${open}`]],
    ask: 'What do the open Dependabot PRs update?',
  };
};

const alerts = (members, newest) => ({
  id: 'alr', glyph: 'shield', where: `${members.length} forks`, what: 'High alerts', detail: `${members.length} open, shipped code`, status: 'Fix', age: members[0][1],
  say: 'High-severity code scanning alerts in code that ships. None is new.',
  members: members.map(([where, since]) => ({ where, detail: '1 open', age: since })),
  evidence: [['Newest', newest]],
  ask: 'What are the open high alerts?',
});

const unreadDependabot = {
  id: 'depu', glyph: 'bot', where: '? forks', what: 'Dependabot PRs', detail: 'not read · last seen 4 open in 3 forks', status: 'Unknown', unread: 'Dependabot PRs were not read this time', age: '',
  say: 'Dependabot PRs could not be read this time, so the count is the last one known.',
  evidence: [['Last read', 'Sat 09:58, 4 open in 3 forks'], ['This read', 'GitHub rate limit']],
  ask: 'Why could Dependabot PRs not be read?',
};

const mainLine = '13 of 13 passing · direct to main:';

const busy = {
  label: 'Busy', at: 'Sat 09:41', now: '09:41', seen: 'Sat 08:00',
  flow: { up: ['15', 'queued', ''], sync: ['1', 'conflict', 'bad'], int: ['3', 'failing', 'bad'], main: ['13', 'passing', 'ok'], env: ['!', 'held', 'warn'] },
  readout: {
    up: { cells: [['Open', '6', 'MRs', ''], ['Queued', '15', 'commits · 4 forks', ''], ['Synced', '2', 'PRs today', '']] },
    sync: { cells: [['Open', '3', 'oldest 1d', ''], ['Conflicts', '1', 'entitlements', 'bad'], ['Merged', '2', 'today', '']] },
    int: { cells: [['Running', '0', 'held by env', 'warn'], ['Failing', '3', 'since 07:38', 'bad'], ['Passed', '4', 'today', '']] },
    main: { line: mainLine, cells: [['Template', '13', 'current', ''], ['Release', '4', 'open', ''], ['Dependabot', '7', 'open', ''], ['Other PRs', '1', 'open', '']] },
  },
  env: {
    version: 'v0.35.10', state: 'Held', tone: 'warn', line: 'Since 08:32 · Refresh failed 08:49 · 3 forks waiting', nowMin: 9 * 60 + 41,
    lanes: [
      ['Hold', [['08:32', 'now', 'hold', 'Held for Refresh v0.35.10']]],
      ['Refresh', [['08:32', '08:49', 'bad', 'Refresh v0.35.10, failed']]],
      ['Smoke', [['08:00', '08:09', '', 'Smoke, green on v0.35.5']]],
      ['Integration', [['y11:10', 'y11:40', '', 'partition'], ['y14:05', 'y14:50', '', 'indexer'], ['y19:20', 'y19:55', '', 'legal'], ['07:10', '07:38', 'bad', 'storage, failed']]],
    ],
  },
  blocked: [conflict, heldChecks],
  todo: TODO,
  later: [
    releases(['44d', '30d', '21d']),
    dependabot([['storage', 3, '9d'], ['search', 2, '6d'], ['file', 1, '4d'], ['legal', 1, '2d']], '9d'),
    alerts([['storage', '42d'], ['partition', '30d'], ['file', '12d']], '12 days old'),
  ],
  forks: {
    entitlements: { up: ['5 queued', 'n'], sync: ['Conflict', 'bad'], int: ['Waiting', 'n'], rel: ['#57 · 21d', 'n'] },
    storage: { int: ['Failed', 'bad'] },
    legal: { up: ['4 queued', 'n'], sync: ['Review', 'warn'] },
    indexer: { rel: ['Approve', 'warn'] },
    search: { al: ['Fix', 'warn'], rel: ['#41 · 44d', 'n'] },
    schema: { up: ['3 queued', 'n'], sync: ['Review', 'warn'] },
    file: { up: ['3 queued', 'n'], int: ['Failed', 'bad'] },
    partition: { int: ['Failed', 'bad'], rel: ['#12 · 30d', 'n'] },
  },
  log: [
    ['Today', [
      ['09:02', 'file', 'Integration', 'failed', 'bad', true],
      ['08:55', 'partition', 'Integration', 'failed', 'bad', true],
      ['08:51', 'entitlements', 'Sync PR #58', 'halted', 'bad', true],
      ['08:49', 'Environment', 'Refresh', 'failed', 'bad', true],
      ['08:32', 'Environment', 'Hold', 'started', 'warn', true],
      ['07:38', 'storage', 'Integration', 'failed', 'bad'],
      ['02:40', '13 forks', 'Template PRs', 'merged', 'ok'],
      ['00:30', 'Environment', 'Smoke', 'passed', 'ok'],
    ]],
    ['Yesterday', [
      ['18:40', 'unit', 'Sync PR #19', 'merged', 'ok'],
      ['18:22', 'indexer', 'Sync PR #31', 'merged', 'ok'],
      ['18:00', '4 forks', 'Upstream sync', '15 queued', ''],
    ]],
  ],
};

const calm = {
  label: 'Calm', at: 'Sun 09:58', now: '09:58', seen: 'Sat 19:45',
  flow: { up: ['0', 'queued', 'ok'], sync: ['0', 'open', 'ok'], int: ['0', 'open', 'ok'], main: ['13', 'passing', 'ok'], env: ['', 'ready', 'ok'] },
  readout: {
    up: { cells: [['Open', '6', 'MRs', ''], ['Queued', '0', 'commits', ''], ['Synced', '5', 'PRs today', '']] },
    sync: { cells: [['Open', '0', 'next 18:00', ''], ['Conflicts', '0', '', ''], ['Merged', '5', 'today', '']] },
    int: { cells: [['Running', '0', '', ''], ['Failing', '0', '', ''], ['Passed', '6', 'today', '']] },
    main: { line: mainLine, cells: [['Template', '13', 'current', ''], ['Release', '3', 'open', ''], ['Dependabot', '4', 'open', ''], ['Other PRs', '0', 'open', '']] },
  },
  env: {
    version: 'v0.35.10', state: 'Ready', tone: 'ok', line: 'Hold cleared Sat 10:20 · 7 runs since', nowMin: 9 * 60 + 58,
    lanes: [
      ['Hold', [['y09:58', 'y10:20', 'hold', 'Held for Refresh v0.35.10']]],
      ['Refresh', [['y10:02', 'y10:20', '', 'Refresh v0.35.10, green']]],
      ['Smoke', [['08:00', '08:09', '', 'Smoke, green']]],
      ['Integration', [['y10:40', 'y11:15', '', 'storage re-run'], ['y11:30', 'y12:00', '', 'entitlements'], ['y12:15', 'y12:45', '', 'legal'], ['y13:00', 'y13:30', '', 'indexer'], ['y13:45', 'y14:10', '', 'file'], ['y14:30', 'y15:00', '', 'schema'], ['07:30', '07:55', '', 'partition']]],
    ],
  },
  blocked: [],
  todo: [],
  later: [
    releases(['44d', '31d', '22d']),
    dependabot([['storage', 2, '8d'], ['search', 1, '6d'], ['file', 1, '4d']], '8d'),
    alerts([['storage', '43d'], ['partition', '31d']], '31 days old'),
  ],
  forks: {
    entitlements: { rel: ['#57 · 22d', 'n'] },
    search: { rel: ['#41 · 44d', 'n'] },
    partition: { rel: ['#12 · 31d', 'n'] },
  },
  log: [
    ['Today', [
      ['06:10', 'Environment', 'Smoke', 'passed', 'ok', true],
      ['00:30', '13 forks', 'Template sync', 'current', '', true],
    ]],
    ['Yesterday', [
      ['21:50', 'storage', 'Integration', 'passed', 'ok', true],
      ['19:55', 'schema', 'Sync PR #46', 'merged', 'ok', true],
      ['19:31', 'file', 'Sync PR #22', 'merged', 'ok'],
      ['19:04', 'indexer', 'Sync PR #32', 'merged', 'ok'],
      ['18:47', 'legal', 'Sync PR #62', 'merged', 'ok'],
      ['18:20', 'entitlements', 'Sync PR #59', 'merged', 'ok'],
      ['18:00', '5 forks', 'Upstream sync', '5 opened', ''],
      ['17:30', 'search', 'CodeQL #4', 'fixed', 'ok'],
      ['10:40', 'indexer', 'Release v1.4.1', 'released', 'ok'],
    ]],
  ],
};

// The calm day with two things missed: all of GitLab, and Dependabot PRs on GitHub.
const partial = {
  ...calm,
  label: 'Partly read',
  gap: 'GitLab and Dependabot PRs not read', gapCount: 2,
  missed: ['Upstream MRs', 'Upstream commits', 'Dependabot PRs'],
  missedWhy: { GitLab: 'Timed out after 30s.', GitHub: 'Dependabot PRs hit the rate limit.' },
  flow: { ...calm.flow, up: ['?', 'not read', 'ok'], main: ['?', 'passing, one count not read', 'ok'] },
  readout: {
    ...calm.readout,
    up: { cells: [['Open', '?', 'not read', 'warn'], ['Queued', '?', 'not read', 'warn'], ['Synced', '5', 'PRs today', '']] },
    main: { line: mainLine, cells: [['Template', '13', 'current', ''], ['Release', '3', 'open', ''], ['Dependabot', '?', '', 'warn'], ['Other PRs', '0', 'open', '']] },
  },
  later: calm.later.map((card) => (card.id === 'dep' ? unreadDependabot : card)),
};

const first = { label: 'First read', first: true, progress: 4 };

export const READING = { first, partial, calm, busy };
