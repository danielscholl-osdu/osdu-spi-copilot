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

export const UPSTREAM_STAGES = ['open', 'queued', 'synced'];
export const AREA_COUNT = AREAS.reduce((n, [, areas]) => n + areas.length, 0);

const conflict = {
  id: 'ent', fresh: true, glyph: 'sync', where: 'entitlements', what: 'Sync PR #58', detail: 'merge conflict in pom.xml', status: 'Halted', age: '50m',
  say: 'The nightly sync stopped on a conflict. Nothing new from upstream reaches entitlements until it is resolved.',
  evidence: [['Pull request', '#58, conflict since 08:51'], ['File', 'pom.xml: os-core-common 0.27 vs 0.28'], ['Behind it', '5 upstream commits']],
  ask: 'How do I resolve the conflict on entitlements sync PR #58?',
};

const heldChecks = {
  id: 'sto', fresh: true, glyph: 'branch', where: '3 forks', what: 'Integration checks', detail: 'waiting on the environment', status: 'Failed', age: '2h',
  say: 'All three retries need the environment. The hold began at 08:32, after storage failed. The original failures may have different causes.',
  members: [{ where: 'storage', detail: 'failed 07:38', age: '2h' }, { where: 'partition', detail: 'failed 08:55', age: '46m' }, { where: 'file', detail: 'failed 09:02', age: '39m' }],
  evidence: [['Held by', 'Refresh v0.35.10, failed 08:49'], ['Next', 'retry after the hold clears']],
  shareEvidence: true,
  askMember: (where) => `What is holding up the integration retry for ${where}?`,
  ask: 'What is holding up integration retries for storage, partition and file?',
};

const TODO = [
  {
    id: 'leg', glyph: 'sync', where: '2 forks', what: 'Sync PRs', detail: 'legal, schema', status: 'Review', age: '1d',
    say: 'Both carry last night’s upstream commits with green checks. They need a maintainer review.',
    members: [{ where: 'legal', detail: 'PR #61 · 4 commits', age: '1d' }, { where: 'schema', detail: 'PR #45 · 3 commits', age: '15h' }],
    evidence: [['Checks', 'green on both'], ['Source', 'nightly sync, Fri 18:00']],
    askMember: (where) => `What changed in the ${where} sync PR?`,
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
    id: 'opr', glyph: 'person', where: 'indexer', what: 'PR #88', detail: 'ci: run the acceptance test', status: 'Review', age: '6d',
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
  askMember: (where) => `What would the ${where} release PR ship?`,
  ask: 'What would the three open release PRs ship?',
});

const dependabot = (members, age) => {
  const open = members.reduce((n, [, count]) => n + count, 0);
  return {
    id: 'dep', glyph: 'bot', where: `${members.length} forks`, what: 'Dependabot PRs', detail: `${open} open`, status: 'Review', age,
    say: 'Dependency updates opened by Dependabot. Checks are green on all of them.',
    members: members.map(([where, count, since]) => ({ where, detail: `${count} open`, age: since })),
    evidence: [['Checks', `green on all ${open}`]],
    askMember: (where) => `What do the open Dependabot PRs update in ${where}?`,
    ask: 'What do the open Dependabot PRs update?',
  };
};

const alerts = (members, newest) => ({
  id: 'alr', glyph: 'shield', where: `${members.length} forks`, what: 'High alerts', detail: `${members.length} open, shipped code`, status: 'Fix', age: members[0][1],
  say: 'High-severity code scanning alerts in code that ships. Main checks can pass while alerts remain open.',
  members: members.map(([where, since]) => ({ where, detail: '1 open', age: since })),
  evidence: [['Newest', newest]],
  askMember: (where) => `How should I address the open high alert in ${where}?`,
  ask: 'What are the open high alerts?',
});

const unreadDependabot = {
  id: 'depu', glyph: 'bot', where: '? forks', what: 'Dependabot PRs', detail: 'not read · last seen 4 open in 3 forks', status: 'Unknown', unread: 'Dependabot PRs were not read this time', age: '',
  say: 'Dependabot PRs could not be read this time, so the count is the last one known.',
  evidence: [['Last read', 'Sat 09:58, 4 open in 3 forks'], ['This read', 'GitHub rate limit']],
  ask: 'Why could Dependabot PRs not be read?',
};

const mr = (id, where, n, title, status, age, ready, effect) => ({
  id, glyph: 'pr', where, what: `MR !${n}`, detail: title, status, quiet: status === 'Clean', age,
  say: `${ready} ${effect}`,
  evidence: [['GitLab', `!${n}, ${title}`], ['Reaches us', 'with the first sync after it merges']],
  ask: `What would upstream MR !${n} change in ${where}?`,
});

const backlogRow = (id, where, n, kind, age, list) => ({
  id, count: n, glyph: 'pr', where, what: `${n} ${n === 1 ? 'MR' : 'MRs'}`, detail: kind, status: '', age,
  say: 'Drafts and merge requests with no update in 30 days. No effect is read for these.',
  evidence: [['GitLab', list], ['Oldest', age]],
  ask: `What is in the ${where} upstream backlog?`,
});

const OPEN_MRS = [
  ['Near merge', [
    {
      id: 'mcc', count: 2, glyph: 'pr', where: '2 forks', what: 'os-core-common 10.0.1', detail: 'storage, file', status: 'Upgrade', age: '2d',
      say: 'The same library upgrade is open in two forks. Each must take it when its merge request arrives.',
      members: [{ where: 'storage', detail: 'MR !412 · mergeable', age: '2d' }, { where: 'file', detail: 'MR !97 · in review', age: '4d' }],
      evidence: [['Reaches us', 'with the first sync after each merges']],
      askMember: (where) => `What does the os-core-common 10.0.1 upgrade change for ${where}?`,
      ask: 'What does the os-core-common 10.0.1 upgrade change for storage and file?',
    },
    mr('m388', 'indexer', 388, 'retry on 429 from search', 'Clean', '1d', 'GitLab reports it mergeable.', 'It touches no file the fork owns, so it arrives unchanged.'),
  ]],
  ['In review', [
    mr('m73', 'legal', 73, 'adds schemathesis-tests', 'Halts', '3d', 'Still in review upstream.', 'It adds an entry with no filter rule, so the sync would halt until one is written.'),
    mr('m201', 'search', 201, 'cursor paging fix', 'Clean', '6d', 'Still in review upstream.', 'It touches no file the fork owns, so it arrives unchanged.'),
  ]],
  ['Backlog', [
    backlogRow('b-par', 'partition', 3, 'drafts', '41d', '!54, !51, !49'),
    backlogRow('b-uni', 'unit', 1, 'quiet for 30 days', '63d', '!20'),
  ]],
];

const queuedRow = (id, where, n, status, age, detail, say, pr, split, from) => ({
  id, count: n, glyph: 'down', where, what: `${n} commits`, detail, status, age, say,
  evidence: [...(pr ? [['GitHub PR', pr]] : []), ['Commits', split], ['GitLab MRs', from]],
  ask: `What do the ${n} queued upstream commits change in ${where}?`,
});

const syncedRow = (id, where, pr, n, age, when, from, check = 'Passed') => ({
  id, glyph: 'sync', where, what: `Sync PR #${pr}`, detail: `${n} commits${check === 'Passed' ? '' : ' · in Inbox'}`, status: check, quiet: check === 'Passed', age,
  say: `The sync PR merged ${when}. Its integration check ${check === 'Passed' ? 'passed' : 'failed, so it is not on main yet'}.`,
  evidence: [['GitHub PR', `#${pr}, merged ${when}`], ['GitLab MRs', from]],
  ask: `What did sync PR #${pr} bring into ${where}?`,
});

const UP_NOTE = {
  open: ['Open upstream', 'GitLab merge requests', 'Not merged yet, so nothing to act on.'],
  queued: ['Queued', 'merged upstream, not synced yet', 'The next sync is at 18:00.'],
  synced: ['Synced', 'GitHub sync PRs, 14 days', 'Status is the integration check.'],
};

const mainLine = '13 of 13 passing · direct to main:';

const busy = {
  label: 'Busy', revision: 41, observed: { GitHub: 'Sat 09:39', Environment: 'Sat 09:40', GitLab: 'Sat 09:41' },
  at: 'Sat 09:41', now: '09:41', seen: 'Sat 08:00',
  flow: { up: ['15', 'commits queued', ''], sync: ['1', 'conflict', 'bad'], int: ['3', 'failing', 'bad'], main: ['13', 'passing', 'ok'], env: ['!', 'held', 'warn'] },
  readout: {
    up: { cells: [['Open', '9', '1 halts', ''], ['Queued', '15', 'commits', ''], ['Synced', '4', '14 days', '']] },
    sync: { cells: [['Open', '3', 'oldest 1d', ''], ['Conflicts', '1', 'entitlements', 'bad'], ['Merged', '2', 'last night', '']] },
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
  upstream: {
    note: UP_NOTE,
    open: OPEN_MRS,
    queued: [
      ['In a sync PR', [
        queuedRow('q-ent', 'entitlements', 5, 'Halted', '50m', 'Sync PR #58 · in Inbox', 'These commits sit in a sync PR that stopped on a conflict.', '#58, conflict in pom.xml', '1 needs action · 4 arrive', '!398, !401'),
        queuedRow('q-leg', 'legal', 4, 'Review', '1d', 'Sync PR #61 · in Inbox', 'These commits sit in a sync PR with green checks, waiting for review.', '#61, checks green', '4 arrive', '!70, !71'),
        queuedRow('q-sch', 'schema', 3, 'Review', '15h', 'Sync PR #45 · in Inbox', 'These commits sit in a sync PR with green checks, waiting for review.', '#45, checks green', '3 arrive', '!118'),
      ]],
      ['Waiting for the next sync', [
        queuedRow('q-fil', 'file', 3, 'Waiting', '3h', 'merged upstream since the last sync', 'Merged upstream after last night’s sync. The 18:00 sync opens a PR for them.', '', '3 arrive', '!95, !96'),
      ]],
    ],
    synced: [
      ['Last night', [
        syncedRow('s-uni', 'unit', 19, 6, '15h', 'Fri 18:40', '!44, !45'),
        syncedRow('s-idx', 'indexer', 31, 2, '15h', 'Fri 18:22', '!385'),
      ]],
      ['Earlier', [
        syncedRow('s-sto', 'storage', 70, 14, '4d', 'Tue 18:31', '!405, !407, !409', 'Failed'),
        syncedRow('s-sea', 'search', 39, 3, '6d', 'Sun 18:12', '!198'),
      ]],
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
  label: 'Calm', revision: 43, observed: { GitHub: 'Sun 09:56', Environment: 'Sun 09:57', GitLab: 'Sun 09:58' },
  at: 'Sun 09:58', now: '09:58', seen: 'Sat 19:45',
  flow: { up: ['0', 'queued', 'ok'], sync: ['0', 'open', 'ok'], int: ['0', 'open', 'ok'], main: ['13', 'passing', 'ok'], env: ['', 'ready', 'ok'] },
  readout: {
    up: { cells: [['Open', '9', '1 halts', ''], ['Queued', '0', 'commits', ''], ['Synced', '5', '14 days', '']] },
    sync: { cells: [['Open', '0', 'next 18:00', ''], ['Conflicts', '0', '', ''], ['Merged', '5', 'last night', '']] },
    int: { cells: [['Running', '0', '', ''], ['Failing', '0', '', ''], ['Passed', '1', 'today', '']] },
    main: { line: mainLine, cells: [['Template', '13', 'current', ''], ['Release', '3', 'open', ''], ['Dependabot', '4', 'open', ''], ['Other PRs', '0', 'open', '']] },
  },
  env: {
    version: 'v0.35.10', state: 'Idle', tone: 'ok', line: 'Hold cleared Sat 10:20 · 7 runs since', nowMin: 9 * 60 + 58,
    lanes: [
      ['Hold', [['y09:58', 'y10:20', 'hold', 'Held for Refresh v0.35.10']]],
      ['Refresh', [['y10:02', 'y10:20', '', 'Refresh v0.35.10, green']]],
      ['Smoke', [['08:00', '08:09', '', 'Smoke, green']]],
      ['Integration', [['y10:40', 'y11:15', '', 'storage re-run'], ['y11:30', 'y12:00', '', 'entitlements'], ['y12:15', 'y12:45', '', 'legal'], ['y13:00', 'y13:30', '', 'indexer'], ['y13:45', 'y14:10', '', 'file'], ['y14:30', 'y15:00', '', 'schema'], ['07:30', '07:55', '', 'partition']]],
    ],
  },
  upstream: {
    note: UP_NOTE,
    open: OPEN_MRS,
    queued: [],
    synced: [
      ['Last night', [
        syncedRow('s-sch', 'schema', 46, 3, '14h', 'Sat 19:55', '!118'),
        syncedRow('s-fil', 'file', 22, 3, '14h', 'Sat 19:31', '!95, !96'),
        syncedRow('s-idx', 'indexer', 32, 1, '15h', 'Sat 19:04', '!388'),
        syncedRow('s-leg', 'legal', 62, 4, '15h', 'Sat 18:47', '!70, !71'),
        syncedRow('s-ent', 'entitlements', 59, 5, '16h', 'Sat 18:20', '!398, !401'),
      ]],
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
      ['08:09', 'Environment', 'Smoke', 'passed', 'ok', true],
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
  label: 'Partly read', revision: 42,
  lastGood: { 'Upstream MRs': 'Sat 09:58', 'Upstream commits': 'Sat 09:58', 'Dependabot PRs': 'Sat 09:58' },
  gap: 'GitLab and Dependabot PRs not read',
  missed: ['Upstream MRs', 'Upstream commits', 'Dependabot PRs'],
  missedWhy: { GitLab: 'Timed out after 30s.', GitHub: 'Dependabot PRs hit the rate limit.' },
  flow: { ...calm.flow, up: ['?', 'not read', ''], main: ['?', 'passing, one count not read', ''] },
  readout: {
    ...calm.readout,
    up: { cells: [['Open', '?', 'not read', 'warn'], ['Queued', '?', 'not read', 'warn'], ['Synced', '5', '14 days', '']] },
    main: { line: mainLine, cells: [['Template', '13', 'current', ''], ['Release', '3', 'open', ''], ['Dependabot', '?', '', 'warn'], ['Other PRs', '0', 'open', '']] },
  },
  upstream: {
    ...calm.upstream, open: null, queued: null,
    unread: { open: ['Open merge requests are unknown', ''], queued: ['Commits waiting upstream are unknown', 'No sync PR is open.'] },
  },
  later: calm.later.map((card) => (card.id === 'dep' ? unreadDependabot : card)),
};


export const READING = { partial, calm, busy };
