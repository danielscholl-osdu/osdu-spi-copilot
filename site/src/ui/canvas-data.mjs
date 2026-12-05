// Copyright 2026, Daniel Scholl
// SPDX-License-Identifier: MIT

// Illustrative fleet data for the canvas study. One reading per scenario drives every place.
// Busy and Partly read are consecutive sweeps on Saturday; between them the glab sign-in expired.
// Calm is the next morning. Per-fork facts live in FACTS; fleet totals and rows derive from them.

// Minutes since midnight of the day before the reading, so a 24-hour window is [now - 1440, now].
export const t = (s) => (s.startsWith('y') ? 0 : 1440) + Number(s.replace('y', '').slice(0, 2)) * 60 + Number(s.slice(-2));

export const READING = {
  busy: { rev: 43, day: 'Sat', at: '09:41', now: t('09:41') },
  partial: { rev: 44, day: 'Sat', at: '09:42', now: t('09:42') },
  calm: { rev: 51, day: 'Sun', at: '09:58', now: t('09:58') },
  first: { rev: 0, day: '', at: '', now: t('09:41') },
};

// An age that follows the reading, for events measured in minutes.
const ago = (hhmm) => (reading) => {
  const m = reading.now - t(hhmm);
  return m < 60 ? `${m}m` : `${Math.floor(m / 60)}h`;
};

// Today rows. `evidence` is what Ask about this would pack; `upstream` is the row GitLab adds.
// `where` and `inside` name the item from inside the fork's own Service page.
export const TODAY = [
  {
    group: 'Blocked', tone: 'bad',
    rows: [
      {
        where: 'Sync PR #58', inside: 'Merge conflict in 2 files', id: 'entitlements', fork: 'entitlements', title: 'entitlements', what: 'Sync halted', status: ['Stopped', 'bad'], when: ago('08:51'),
        cause: 'The upstream sync stopped on a merge conflict in the integration branch.',
        known: (at) => `Sync PR #58 reports a merge conflict, and its check failed at 08:51. Read from GitHub at ${at}.`,
        next: 'Resolve the two conflicts on the fork, or ask Copilot where the fix belongs.',
        question: 'Why did the entitlements sync halt, and does the fix belong upstream or in our fork?',
        evidence: [['Sync PR #58', 'open, merge conflict reported'], ['Sync check', 'failed at 08:51'], ['Conflicting files', '2, on the integration branch'], ['Last good sync', 'PR #52, 9 days ago'], ['Integration PR #59', 'waits on the sync'], ['Main', 'checks passing']],
        upstream: ['Upstream MR !910', 'in review, touches the same cache key'],
      },
      {
        where: 'Integration', inside: '2 of 148 tests failed', id: 'storage', fork: 'storage', title: 'storage', what: 'Integration checks failed', status: ['Stopped', 'bad'], when: ago('07:40'),
        cause: 'Two integration tests failed on the first attempt after the last sync.',
        known: (at) => `Validation failed at 07:40 with two failed tests, during a borrow of the shared environment. Read from GitHub at ${at}.`,
        next: 'Inspect the first failed attempt. A re-run needs the environment, which is in maintenance.',
        question: 'Which storage integration tests failed, and is the failure in the fork or upstream?',
        evidence: [['Validation run', 'failed at 07:40, first attempt'], ['Failed tests', '2 of 148'], ['Sync PR #88', 'merged 20 hours ago'], ['Environment', 'in maintenance since 08:32'], ['Main', 'checks passing']],
        upstream: ['Upstream MRs', '3 open, none near merge'],
      },
    ],
  },
  {
    group: 'To do', tone: 'warn',
    rows: [
      {
        where: 'Sync PR #41', inside: '6 commits, no reviewer', id: 'legal', fork: 'legal', title: 'legal', what: 'Sync PR waiting for review', status: ['To review', 'warn'], when: '1d',
        cause: 'The sync finished cleanly and its pull request has no reviewer yet.',
        known: (at) => `Sync PR #41 opened yesterday with 6 commits, checks passing. Read from GitHub at ${at}.`,
        next: 'Review the 6 commits, or ask Copilot what is risky in them.',
        question: 'What changed upstream in the legal sync PR, and is anything risky?',
        evidence: [['Sync PR #41', 'opened yesterday, no reviewer'], ['Sync check', 'passing'], ['Commits', '6'], ['Main', 'checks passing']],
        upstream: ['Upstream MRs', 'none open'],
      },
      {
        where: 'Release PR #33', inside: 'v1.4.1, checks passing', id: 'indexer', local: true, fork: 'indexer', title: 'indexer', what: 'Release PR ready', status: ['To approve', 'warn'], when: '6h',
        cause: 'A release pull request is open with all checks passing.',
        known: (at) => `Release PR #33 for v1.4.1, checks passing. Read from GitHub at ${at}.`,
        next: 'Approve the release, or ask Copilot what it carries.',
        question: 'What is in the indexer release PR?',
        evidence: [['Release PR #33', 'open, all checks passing'], ['Version', 'v1.4.1, patch'], ['Main', 'checks passing']],
        upstream: ['Upstream MR !1036', 'in review, not in this release'],
      },
      {
        where: 'CodeQL #4', inside: 'Disabled Spring CSRF protection', id: 'search', local: true, fork: 'search', title: 'search', what: 'Security alert in shipped code', status: ['To fix', 'warn'], when: '2d',
        cause: 'A new high alert affects code the fork ships.',
        known: (at) => `CodeQL alert #4 opened two days ago. Read from GitHub security at ${at}.`,
        next: 'Ask Copilot for the smallest fix.',
        question: 'What does search CodeQL alert #4 flag, and what is the smallest fix?',
        evidence: [['CodeQL #4', 'open for two days, high'], ['Rule', 'Disabled Spring CSRF protection'], ['Path', 'provider/search-azure'], ['Main', 'checks passing']],
        upstream: ['Upstream MR !917', 'near merge, unrelated to the alert'],
      },
    ],
  },
];
const TODAY_ROWS = TODAY.flatMap((g) => g.rows.map((r) => ({ ...r, group: g.group, tone: g.tone })));

/* ---------- Per-fork facts ---------- */

// q queued commits · mrs open upstream MRs · dep Dependabot PRs · alerts high alerts in shipped
// code · rel open release PR (not one already on Today) · synced last sync PR in 14 days.
const S = (pr, commits, what, when) => ({ pr, commits, what, when });
const NAMES = ['entitlements', 'storage', 'legal', 'indexer', 'search', 'crs-catalog', 'crs-conversion', 'file', 'indexer-queue', 'partition', 'schema', 'unit', 'workflow'];
const VER = { entitlements: 'v1.3.1', storage: 'v1.6.0', legal: 'v1.2.4', indexer: 'v1.4.0', search: 'v1.4.0', partition: 'v2.0.3' };

const BUSY = {
  entitlements: { q: 3, sync: ['Conflict', 'bad'], integration: ['Waiting', ''], mrs: 3, dep: 2, alerts: 2, rel: ['#57', 'v1.3.2 · patch', '21d'], synced: S(52, 4, 'Fix test fixtures', '9d') },
  storage: { integration: ['Failed', 'bad'], mrs: 3, dep: 2, synced: S(88, 3, 'Fix SonarCloud findings', '20h') },
  legal: { q: 6, sync: ['To review', 'warn'], dep: 1 },
  indexer: { q: 2, mrs: 2, alerts: 1 },
  search: { mrs: 1, dep: 2, alerts: 2, rel: ['#29', 'v1.4.1 · patch', '43d'], synced: S(95, 2, 'Add chart-owned HTTPRoute', '22h') },
  partition: { mrs: 3, rel: ['#40', 'v2.1.0 · minor', '12d'], synced: S(31, 3, 'Update os-core-common to 10.0.1', '2d') },
  file: { mrs: 1, synced: S(63, 1, 'Fix SonarCloud findings', '6d') },
  schema: { q: 4, mrs: 1 },
};
// Calm is the next morning: each busy item has merged, re-run or aged by a day.
const CALM = {
  entitlements: { mrs: 3, dep: 2, alerts: 2, rel: ['#57', 'v1.3.2 · patch', '22d'], synced: S(58, 3, 'Update os-core-common to 10.0.1', '20h') },
  storage: { mrs: 2, dep: 1, synced: S(88, 3, 'Fix SonarCloud findings', '1d') },
  legal: { synced: S(41, 6, 'Acceptance tests fix', '14h') },
  indexer: { mrs: 2, synced: S(46, 2, 'Update NOTICE', '15h') },
  search: { mrs: 1, dep: 1, rel: ['#29', 'v1.4.1 · patch', '44d'], synced: S(95, 2, 'Add chart-owned HTTPRoute', '1d') },
  partition: { mrs: 2, rel: ['#40', 'v2.1.0 · minor', '13d'], synced: S(31, 3, 'Update os-core-common to 10.0.1', '3d') },
  file: { mrs: 2, synced: S(64, 1, 'Update NOTICE', '15h') },
  schema: { mrs: 1, synced: S(70, 4, 'Update os-core-common to 10.0.1', '15h') },
};
const VER_CALM = { indexer: 'v1.4.1' };
const CALM_DAY = {
  storage: [{ title: 'Validation', what: 're-run after the hold cleared', status: ['passed', 'ok'], when: '23h' }],
  search: [{ title: 'PR #112', what: 'closes CodeQL #4', status: ['merged', 'ok'], when: '16h' }],
  indexer: [{ title: 'Release PR #33', what: 'v1.4.1', status: ['merged', 'ok'], when: '23h' }],
};

const hours = (w) => parseInt(w) * (/d$/.test(w) ? 24 : 1);
const newest = (ws) => [...ws].sort((a, b) => hours(a) - hours(b))[0];
const oldest = (ws) => [...ws].sort((a, b) => hours(b) - hours(a))[0];
const none = ['none', 'q'];
function fork(name, sc) {
  const f = (sc === 'calm' ? CALM : BUSY)[name] || {};
  const today = sc === 'calm' ? null : TODAY_ROWS.find((r) => r.fork === name) || null;
  const q = f.q || 0;
  // Without GitLab, only commits already inside an open sync PR are proven.
  const queued = sc !== 'partial' ? [String(q), ''] : f.sync ? [`${q}+`, 'nr'] : ['?', 'nr'];
  return {
    name, ver: (sc === 'calm' && VER_CALM[name]) || VER[name] || 'v1.2.0', today, q, queued,
    sync: f.sync || none, integration: f.integration || none, main: ['Passing', ''],
    mrs: f.mrs || 0, dep: f.dep || 0, alerts: f.alerts || 0, rel: f.rel || null, synced: f.synced || null,
    state: today ? (today.tone === 'bad' ? 'bad' : 'warn') : 'ok', note: today ? today.what : '',
  };
}
export const FLEET = Object.fromEntries(['busy', 'partial', 'calm'].map((sc) => [sc, NAMES.map((n) => fork(n, sc))]));

const sum = (sc, k) => FLEET[sc].reduce((a, f) => a + (f[k] || 0), 0);
const having = (sc, k) => FLEET[sc].filter((f) => f[k]);
const list = (fs) => fs.map((f) => f.name).join(', ');

const proven = FLEET.partial.filter((f) => f.sync !== none).reduce((a, f) => a + f.q, 0);
export const RAIL = {
  busy: [['Upstream', `${sum('busy', 'q')} queued · ${having('busy', 'q').length} forks`, '', 'upstream'], ['Sync PR', '2 open', ''], ['Integration', '1 stopped', 'bad'], ['Main', 'Passing', ''], ['Environment', 'In maintenance', 'warn', 'environment']],
  partial: [['Upstream', `Not read · ${proven}+`, 'nr', 'upstream'], ['Sync PR', '2 open', ''], ['Integration', '1 stopped', 'bad'], ['Main', 'Passing', ''], ['Environment', 'In maintenance', 'warn', 'environment']],
  calm: [['Upstream', `${sum('calm', 'q')} queued · sync 18:00`, '', 'upstream'], ['Sync PR', '0 open', ''], ['Integration', '0 open', ''], ['Main', 'Passing', ''], ['Environment', 'Idle', '', 'environment']],
};

// The quieter groups on Today. Busy folds them to one line; calm opens them.
function quiet(sc) {
  const rels = having(sc, 'rel');
  const deps = having(sc, 'dep');
  const alerts = having(sc, 'alerts').filter((f) => !/CodeQL/.test(f.today?.where || ''));
  const synced24 = FLEET[sc].filter((f) => f.synced && /h$/.test(f.synced.when));
  const partial = sc === 'partial';
  return [
    { group: 'Automation', tone: '', rows: [
      { id: 'q-sync', title: 'Upstream sync', what: 'nightly at 18:00', sub: partial ? `GitLab not read; open sync PRs prove ${proven}` : sum(sc, 'q') ? `${list(having(sc, 'q'))} have commits queued` : 'every fork in step', status: partial ? [`${proven}+ queued`, 'nr'] : [`${sum(sc, 'q')} queued`, ''], when: 'in 8h', go: 'upstream' },
      { id: 'q-tpl', title: 'Template sync', what: 'nightly at 02:00', status: ['13 current', ''], when: 'in 16h' },
    ] },
    { group: 'Backlog', tone: '', rows: [
      { id: 'q-rel', title: 'Release PRs', what: list(rels), status: [`${rels.length} open`, ''], when: oldest(rels.map((f) => f.rel[2])) },
      { id: 'q-dep', title: 'Dependabot PRs', what: `across ${deps.length} forks`, status: [`${sum(sc, 'dep')} open`, ''], when: '8d' },
      { id: 'q-sec', title: 'High alerts', what: `shipped code, ${list(alerts)}`, status: [`${alerts.reduce((a, f) => a + f.alerts, 0)} open`, ''], when: sc === 'calm' ? '43d' : '42d' },
    ] },
    { group: 'Activity', win: '24h', tone: '', rows: sc === 'calm' ? [
      { id: 'q-syncm', title: 'Sync PRs', what: list(synced24), status: [`${synced24.length} merged`, 'ok'], when: '14h' },
      { id: 'q-int', title: 'Integration', what: `${list(synced24)}, storage re-run`, status: [`${synced24.length + 1} passed`, 'ok'], when: '12h' },
      { id: 'q-fix', title: 'search', what: 'CodeQL #4 closed by PR #112', status: ['fixed', 'ok'], when: '16h', fork: 'search' },
      { id: 'q-relm', title: 'indexer', what: 'Release PR #33 merged · v1.4.1', status: ['released', 'ok'], when: '23h', fork: 'indexer' },
      { id: 'q-tplm', title: 'Template PRs', what: 'every fork', status: ['13 merged', 'ok'], when: '7h' },
    ] : [
      { id: 'q-int', title: 'Integration', what: 'storage, first attempt', status: ['1 failed', 'bad'], when: ago('07:40') },
      { id: 'q-green', title: 'Environment runs', what: 'search PR #110, indexer on main', status: ['2 green', 'ok'], when: '12h', go: 'environment' },
      { id: 'q-tplm', title: 'Template PRs', what: 'every fork', status: ['13 merged', 'ok'], when: '8h' },
      { id: 'q-syncm', title: 'Sync PRs', what: list(synced24), status: [`${synced24.length} merged`, 'ok'], when: '20h' },
    ] },
  ];
}
export const QUIET = { busy: quiet('busy'), partial: quiet('partial'), calm: quiet('calm') };

/* ---------- Service ---------- */

const entMrs = (sc) => [
  { id: 'ent-mr910', title: 'MR !910', what: 'Use SHA-256 for the entitlements group cache key', status: ['in review', ''], when: sc === 'calm' ? '23d' : '22d',
    blocks: [['Effect', sc === 'calm' ? 'to adapt: touches the group cache key' : 'to adapt: touches the same cache key as the conflict'], ['Merge status', 'needs one more approval']],
    ask: { question: 'If upstream MR !910 merges, what will entitlements have to adapt?', evidence: [['MR !910', `in review, ${sc === 'calm' ? 23 : 22} days`], ['Effect', 'to adapt'], sc === 'calm' ? ['Sync PR #58', 'merged 20h ago, conflict resolved'] : ['Sync PR #58', 'in conflict on the same file']] } },
  { id: 'ent-mrq', title: 'Merge requests', what: '1 draft · 1 quiet for 30d', status: ['2 open', 'plain'], when: '31d' },
];
const OPEN_MR = { search: ['MR !917', 'Move the Elasticsearch client to 8.19.24', 'to adapt', 'near merge'], indexer: ['MR !1036', 'Drop ES index on SchemaDeleted', 'to upgrade', 'in review'], file: ['MR !767', 'Fix null dataset metadata responses', 'in review', ''] };
const MR_AGE = { search: ['3h', '1d'], indexer: ['1d', '2d'], file: ['4d', '5d'] };
const UPGRADE_MR = { partition: true, schema: true, storage: true };
const ARRIVES = { schema: 'Upgrade os-core-common to 10.0.1', indexer: 'Update NOTICE' };

function runs(f, sc) {
  const bad = sc !== 'calm';
  return [
    ['Sync Upstream', f.name === 'entitlements' ? (bad ? 'sssssssf' : 'sssssssfs') : 'sssssss'], ['Cascade Integration', 'sss'],
    ['Validation', f.name === 'storage' ? (bad ? 'sssssf' : 'sssssfs') : 'ssssss'], ['Build and Test', 'sss'],
    ['CodeQL Analysis', 'ssssssssssss'], ['Release Management', 's'],
  ];
}

function security(f, sc) {
  const rows = [
    { group: 'Shipped SPI code', tone: '', rows: f.alerts ? [{ id: `${f.name}-csrf`, title: 'High', what: 'Disabled Spring CSRF protection', sub: `provider/${f.name}-azure · ${f.alerts > 1 ? 'AADSecurityConfig.java, AzureIstioSecurityConfig.java' : 'AADSecurityConfig.java'}`, status: [`${f.alerts} open`, 'plain'], when: f.name === 'search' ? '2d' : sc === 'calm' ? '43d' : '42d' }] : [], empty: 'No open alerts.' },
    { group: 'Shipped upstream code', tone: '', rows: [{ id: `${f.name}-cc`, title: 'Medium', what: 'commons-compress → 1.26.0', sub: 'Denial of service · pom.xml', status: ['1 open', 'plain'], when: sc === 'calm' ? '47d' : '46d' }] },
    { group: 'Tests and tooling', tone: '', rows: [{ id: `${f.name}-lb`, title: 'Medium', what: 'logback-core → 1.5.34', sub: `${f.name}-test-core`, status: ['1 open', 'plain'], when: sc === 'calm' ? '47d' : '46d' }] },
  ];
  return rows;
}

export function service(name, sc) {
  const f = FLEET[sc].find((x) => x.name === name);
  const partial = sc === 'partial';
  const ent = name === 'entitlements' && sc !== 'calm';
  const today = f.today && { ...f.today, title: f.today.where, what: f.today.inside };
  const decisions = today ? [{ group: f.today.group, tone: f.today.tone, rows: [today] }] : [];
  const relRow = f.rel && { id: `${name}-rel`, title: `Release PR ${f.rel[0]}`, what: f.rel[1], status: ['open', 'plain'], when: f.rel[2], blocks: [['Branch', 'release-please--branches--main'], ['Checks', '15 passed'], ['Reviewers', 'none']] };
  const depRows = Array.from({ length: f.dep }, (_, i) => ({ id: `${name}-dep${i}`, title: `Dependabot PR #${70 + i}`, what: ['bump io.netty:netty-all to 4.1.141.Final', 'bump com.google.guava:guava to 33.7.2-jre'][i % 2], status: ['open', 'plain'], when: '8d' }));
  const queuedText = f.queued[1] === 'nr' ? (f.queued[0] === '?' ? '?' : `${f.queued[0]} queued`) : f.q ? `${f.q} queued` : '0 behind';
  const syncedRow = f.synced && { id: `${name}-us`, title: `Sync PR #${f.synced.pr}`, what: `${f.synced.commits} commit${f.synced.commits === 1 ? '' : 's'} · ${f.synced.what}`, status: ['synced', 'ok'], when: f.synced.when };
  const env = sc === 'calm' ? ['Idle', ''] : ['In maintenance', 'warn'];

  const overview = [
    ...decisions,
    { group: 'Automation', tone: '', rows: [
      { id: `${name}-sync`, title: 'Upstream sync', what: 'nightly at 18:00', sub: f.queued[0] === '?' ? 'Upstream queue not read' : ent ? 'Holds until PR #58 is resolved' : '', status: [queuedText, f.queued[1] === 'nr' ? 'nr' : 'plain'], when: 'in 8h', tab: 'upstream' },
      { id: `${name}-tpl`, title: 'Template sync', what: 'nightly at 02:00', status: ['current', 'plain'], when: 'in 16h' },
    ] },
    { group: 'Backlog', tone: '', empty: 'Nothing waiting.', rows: [
      ...(relRow ? [relRow] : []),
      ...(f.dep ? [{ id: `${name}-deps`, title: 'Dependabot PRs', what: `${f.dep} to review`, status: [`${f.dep} open`, 'plain'], when: '8d', tab: 'prs' }] : []),
      ...(f.alerts && !/CodeQL/.test(f.today?.where || '') ? [{ id: `${name}-alerts`, title: 'High alerts', what: 'Disabled Spring CSRF protection', status: [`${f.alerts} open`, 'plain'], when: sc === 'calm' ? '43d' : '42d', tab: 'security' }] : []),
    ] },
    { group: 'Activity', win: '24h', tone: '', rows: [
      ...(ent ? [{ id: 'ent-a1', title: 'Sync check', what: 'PR #58', status: ['failed', 'bad'], when: ago('08:51') }] : []),
      { id: `${name}-tpl-m`, title: 'Template PR', what: 'sync template updates', status: ['merged', 'ok'], when: sc === 'calm' ? '8h' : '7h' },
      ...(ent ? [{ id: 'ent-a2', title: 'Upstream sync', what: 'opened PR #58 · 3 commits', status: ['opened', 'plain'], when: '15h' }] : []),
      ...(syncedRow && /h$/.test(f.synced.when) ? [{ ...syncedRow, id: `${name}-us-a`, status: ['merged', 'ok'] }] : []),
      ...(sc === 'calm' ? (CALM_DAY[name] || []).map((r, i) => ({ id: `${name}-day${i}`, ...r })) : []),
    ] },
  ];

  const named = [
    ...(OPEN_MR[name] && f.mrs ? [{ id: `${name}-mr`, title: OPEN_MR[name][0], what: OPEN_MR[name][1], sub: OPEN_MR[name][3], status: [OPEN_MR[name][2], /to /.test(OPEN_MR[name][2]) ? 'warn' : 'plain'], when: MR_AGE[name][sc === 'calm' ? 1 : 0] }] : []),
    ...(UPGRADE_MR[name] && f.mrs ? [{ id: `${name}-mr-up`, title: 'Merge request', what: 'os-core-common 10.0.2', status: ['to upgrade', 'warn'], when: sc === 'calm' ? '3d' : '2d' }] : []),
  ];
  const mrRest = f.mrs - named.length;
  const mrRows = name === 'entitlements' ? entMrs(sc).slice(0, f.mrs ? 2 : 0) : [
    ...named,
    ...(mrRest > 0 ? [{ id: `${name}-mrq`, title: 'Merge requests', what: 'drafts or quiet for 30d', status: [`${mrRest} open`, 'plain'], when: '31d' }] : []),
  ];
  const inPr = today && /^Sync PR/.test(today.title);
  const upstream = [
    ...(inPr ? [{ group: f.today.group, tone: f.today.tone, rows: [{ ...today, id: `${name}-up-pr`, title: `${f.q} commits`, what: `in ${today.title}`, sub: partial ? 'GitLab not read: more may be queued behind this PR' : '' }] }] : []),
    ...(inPr ? [] : [{ group: 'Queued', tone: '', band: f.queued[0] === '?' ? 'Upstream queue not read' : '', rows: f.queued[0] === '?' ? [] : [
      f.q ? { id: `${name}-uq`, title: `${f.q} commits`, what: 'arrive at the next sync', status: ['behind', 'plain'], when: 'in 8h', blocks: [['Arrives', ARRIVES[name] || 'Upstream changes'], ['Next sync', 'nightly at 18:00']] }
        : { id: `${name}-uq`, title: 'Upstream sync', what: 'in step with upstream', status: ['0 behind', 'plain'], when: 'in 8h' },
    ] }]),
    { group: 'Open upstream', tone: '', band: partial ? 'Merge requests not read' : '', empty: 'None open.', rows: partial ? [] : mrRows },
    { group: 'Synced', win: '14d', tone: '', note: syncedRow ? 'Synced means merged into the fork’s upstream branch, not yet on main.' : '', empty: 'No sync PR merged in 14 days.', rows: syncedRow ? [syncedRow] : [] },
  ];

  const prDecisions = today && /PR/.test(today.title) ? [{ group: f.today.group, tone: f.today.tone, rows: [{ ...today, id: `${name}-pr` }] }] : [];
  const prs = [
    ...prDecisions,
    { group: 'Backlog', tone: '', empty: 'Nothing open.', rows: [
      ...(ent ? [{ id: 'ent-pr59', title: 'Integration PR #59', what: 'waits on sync PR #58', status: ['open', 'plain'], when: '15h' }] : []),
      ...(relRow ? [relRow] : []), ...depRows,
      ...(ent ? [{ id: 'ent-i61', title: 'Issue #61', what: 'Cascade Conflicts: Manual Resolution Required', sub: 'human-required', status: ['open', 'warn'], when: ago('08:51') }] : []),
    ] },
    { group: 'Activity', win: '14d', tone: '', rows: [{ id: `${name}-prm`, title: 'Template PRs', what: 'sync template updates', status: ['2 merged', 'ok'], when: sc === 'calm' ? '8h' : '7h' }] },
  ];

  const failed = sc === 'calm' ? [] : name === 'entitlements'
    ? [{ id: 'ent-run', title: 'Sync Upstream', what: 'Merge upstream into fork_integration', sub: 'conflicts in pom.xml and GroupCacheKey.java', status: ['failed', 'bad'], when: ago('08:51'), blocks: [['Failed job', 'Merge · 08:51'], ['Conflicts', 'pom.xml (os-core-common version), GroupCacheKey.java']], ask: { question: 'Show me the two entitlements merge conflicts and which side each belongs to.', evidence: [['Sync Upstream', 'failed 08:51'], ['Conflicts', 'pom.xml, GroupCacheKey.java']] } }]
    : name === 'storage' ? [{ id: 'sto-run', title: 'Validation', what: 'Deploy and Test · first attempt', sub: '2 of 148 tests failed', status: ['failed', 'bad'], when: ago('07:40') }] : [];
  const runTabs = [...(failed.length ? [{ group: 'Failed', tone: 'bad', rows: failed }] : []), { group: 'Workflows', win: '14d', tone: '', runs: runs(f, sc) }];

  const sec = security(f, sc);
  const decisionsOf = (secs) => secs.filter((g) => /Blocked|To do/.test(g.group)).reduce((a, g) => a + g.rows.length, 0);
  const toneOf = (secs) => (secs.some((g) => g.group === 'Blocked') ? 'bad' : 'warn');

  return {
    ver: f.ver,
    line: today ? [f.today.what, f.today.tone] : partial ? ['No action found · partial read', 'nr'] : ['No action needed', 'ok'],
    rail: [
      ['Upstream', f.queued[0] === '?' ? 'Not read · ?' : queuedText, f.queued[1] === 'nr' ? 'nr' : '', 'tab:upstream'],
      ['Sync PR', f.sync === none ? '0 open' : `${f.sync[0]}${ent ? ' · PR #58' : name === 'legal' ? ' · PR #41' : ''}`, f.sync[1] === 'q' ? '' : f.sync[1]],
      ['Integration', f.integration === none ? '0 open' : ent ? 'Waits on the sync' : f.integration[0], f.integration[1] === 'q' ? '' : f.integration[1]],
      ['Main', 'Passing · 6h', ''],
      ['Environment', env[0], env[1], 'environment'],
    ],
    doors: `Template 0 · Release ${f.rel || /Release/.test(today?.where || '') ? 1 : 0} · Dependabot ${f.dep} · Other 0`,
    tabs: {
      overview, upstream, prs, runs: runTabs, security: sec,
      work: name === 'entitlements' ? [{ group: 'Copilot sessions', tone: '', rows: [{ id: 'ent-sess', title: 'Session', what: 'Why did the entitlements sync halt?', sub: 'linked because it packed this fork’s evidence', status: ent ? ['open', 'work'] : ['closed', 'plain'], when: ent ? ago('09:29') : '1d' }] }] : [],
    },
    counts: {
      overview: decisionsOf(overview) ? [decisionsOf(overview), toneOf(overview)] : null,
      upstream: decisionsOf(upstream) ? [decisionsOf(upstream), toneOf(upstream)] : f.queued[0] === '?' ? ['?', 'nr'] : null,
      prs: decisionsOf(prs) ? [decisionsOf(prs), toneOf(prs)] : null,
      runs: failed.length ? [failed.length, 'bad'] : null,
      security: null,
      work: ent ? [1, 'q'] : null,
    },
  };
}

/* ---------- Environment ---------- */

const ENV_BUSY = {
  status: ['In maintenance', 'warn'],
  since: t('08:32'),
  reason: 'Refresh v0.35.10 failed at 08:49',
  waiting: ['storage'],
  lanes: [
    { name: 'Refresh', cad: 'Mon–Fri 04:00', bars: [{ id: 'env-refresh', from: t('08:32'), to: t('08:49'), tone: 'bad', label: 'Refresh v0.35.10, failed, by hand' }] },
    { name: 'Upgrade', cad: 'on version bump', empty: '‹ v0.35.5 · Thu 3 Dec · green' },
    { name: 'Smoke', cad: 'daily 08:00', bars: [{ id: 'env-smoke', from: t('08:00'), to: t('08:09'), tone: 'ok', label: 'Smoke v0.35.5, green' }] },
  ],
  borrows: [
    { id: 'env-b-search', fork: 'search', from: t('y17:05'), to: t('y17:31'), tone: 'ok', run: 'Integration PR #110' },
    { id: 'env-b-indexer', fork: 'indexer', from: t('y21:15'), to: t('y21:21'), tone: 'ok', run: 'Validation on main' },
    { id: 'env-b-storage', fork: 'storage', from: t('07:12'), to: t('07:40'), tone: 'bad', run: 'Validation · first attempt' },
  ],
  runs: [
    { id: 'env-refresh', title: 'Refresh', what: 'v0.35.10 · by hand', status: ['failed', 'bad'], when: '08:49', blocks: [['Cause', 'failed at refresh › Refresh fork-sourced canonicals · 08:32 to 08:49'], ['Effect', 'Deploying v0.35.10 failed, so the environment is held in maintenance. storage cannot re-run until it clears.'], ['Next step', 'Inspect the failed job, or ask Copilot.']], ask: { question: 'Why did Refresh v0.35.10 fail, and what clears the maintenance hold?', evidence: [['Refresh run', 'failed 08:49, by hand'], ['Failed step', 'Refresh fork-sourced canonicals'], ['Hold', 'since 08:32'], ['Waiting', 'storage']] } },
    { id: 'env-smoke', title: 'Smoke', what: 'v0.35.5 · scheduled', status: ['passed', 'ok'], when: '08:09', blocks: [['Window', '08:00 to 08:09 · 9 min'], ['Result', 'green on v0.35.5, before the refresh']] },
  ],
};

const ENV_CALM = {
  status: ['Idle', ''],
  since: t('y21:25'),
  hold: { from: t('y08:32'), to: t('y10:20') },
  reason: 'last: schema, green 21:25',
  facts: 'v0.35.10 · available 97% of 21 d · smoke green 08:09',
  lanes: [
    { name: 'Refresh', cad: 'Mon–Fri 04:00', bars: [{ id: 'env-refresh', from: t('y10:02'), to: t('y10:20'), tone: 'ok', label: 'Refresh v0.35.10, green, by hand' }] },
    { name: 'Upgrade', cad: 'on version bump', empty: '‹ v0.35.5 · Thu 3 Dec · green' },
    { name: 'Smoke', cad: 'daily 08:00', bars: [{ id: 'env-smoke', from: t('08:00'), to: t('08:09'), tone: 'ok', label: 'Smoke v0.35.10, green' }] },
  ],
  borrows: [
    { id: 'env-b-storage', fork: 'storage', from: t('y10:35'), to: t('y11:01'), tone: 'ok', run: 'Validation · re-run' },
    { id: 'env-b-entitlements', fork: 'entitlements', from: t('y14:20'), to: t('y14:44'), tone: 'ok', run: 'Integration PR #59' },
    { id: 'env-b-search', fork: 'search', from: t('y16:58'), to: t('y17:38'), tone: 'ok', run: 'PR #112 · CodeQL #4 fix' },
    { id: 'env-b-file', fork: 'file', from: t('y19:20'), to: t('y19:38'), tone: 'ok', run: 'Integration PR #66' },
    { id: 'env-b-legal', fork: 'legal', from: t('y20:10'), to: t('y20:30'), tone: 'ok', run: 'Integration PR #43' },
    { id: 'env-b-indexer', fork: 'indexer', from: t('y20:40'), to: t('y20:52'), tone: 'ok', run: 'Integration PR #47' },
    { id: 'env-b-schema', fork: 'schema', from: t('y21:05'), to: t('y21:25'), tone: 'ok', run: 'Integration PR #72' },
  ],
  runs: [
    { id: 'env-smoke', title: 'Smoke', what: 'v0.35.10 · scheduled', status: ['passed', 'ok'], when: '08:09', blocks: [['Window', '08:00 to 08:09 · 9 min'], ['Result', 'green on v0.35.10']] },
    { id: 'env-refresh', title: 'Refresh', what: 'v0.35.10 · by hand', status: ['passed', 'ok'], when: 'Sat 10:20', blocks: [['Window', 'Sat 10:02 to 10:20 · 18 min'], ['Effect', 'cleared the maintenance hold from Sat 08:32']] },
  ],
};

export const ENV = { busy: ENV_BUSY, partial: ENV_BUSY, calm: ENV_CALM };

/* ---------- Upstream ---------- */

export const SYNCED_NOTE = 'Synced means the sync PR merged into the fork’s upstream branch. It is not on main until integration merges.';
const LOOKS = 'Looks alike by title, across forks. A grouping, not proof of the same change.';

function syncedRows(sc) {
  return FLEET[sc].filter((f) => f.synced).sort((a, b) => hours(a.synced.when) - hours(b.synced.when))
    .map((f) => ({ id: `u-s-${f.name}`, fork: f.name, title: f.name, what: `Sync PR #${f.synced.pr} · ${f.synced.commits} commit${f.synced.commits === 1 ? '' : 's'}`, status: f.name === 'storage' && sc !== 'calm' ? ['then failed', 'bad'] : ['synced', 'ok'], when: f.synced.when }));
}

function upBusy(partial) {
  const sc = partial ? 'partial' : 'busy';
  const syn = syncedRows(sc);
  const mrForks = having('busy', 'mrs');
  const UPGRADE = ['partition', 'schema', 'storage'];
  const rest = (f) => f.mrs - (OPEN_MR[f.name] || f.name === 'entitlements' ? 1 : 0) - (UPGRADE.includes(f.name) ? 1 : 0);
  const backlog = FLEET.busy.filter((f) => rest(f) > 0);
  const backlogN = backlog.reduce((a, f) => a + rest(f), 0);
  return {
    cells: {
      open: partial ? { v: '?', s: 'not read', tone: 'nr' } : { v: `${sum('busy', 'mrs')} open`, s: `1 near merge · ${mrForks.length} forks`, tone: '' },
      queued: partial ? { v: '1 stopped', s: `${proven}+ commits · GitLab not read`, tone: 'bad' } : { v: '1 stopped', s: `${sum('busy', 'q')} commits · ${having('busy', 'q').length} forks`, tone: 'bad' },
      synced: { v: `${syn.length} synced`, s: '1 failed after sync', tone: 'bad' },
    },
    open: {
      fork: partial ? [{ group: 'Open upstream', band: 'Merge requests not read: the glab sign-in has expired', rows: [] }] : [
        { group: 'Near merge', tone: '', rows: [
          { id: 'u-917', fork: 'search', title: 'search', what: 'MR !917 · Move the Elasticsearch client to 8.19.24', status: ['to adapt', 'warn'], when: MR_AGE.search[0], blocks: [['Effect', 'to adapt: the fork pins elasticsearch-client 8.19.20'], ['Merge status', 'can be merged, 2 approvals']], ask: { question: 'If MR !917 merges upstream, what must search adapt?', evidence: [['MR !917', 'near merge'], ['Effect', 'to adapt']] } },
        ] },
        { group: 'In review', tone: '', rows: [
          { id: 'u-910', fork: 'entitlements', title: 'entitlements', what: 'MR !910 · Use SHA-256 for the group cache key', status: ['in review', 'plain'], when: '22d' },
          { id: 'u-1036', fork: 'indexer', title: 'indexer', what: 'MR !1036 · Drop ES index on SchemaDeleted', status: ['to upgrade', 'warn'], when: '1d' },
          { id: 'u-767', fork: 'file', title: 'file', what: 'MR !767 · Fix null dataset metadata responses', status: ['in review', 'plain'], when: '4d' },
        ] },
        { group: 'Backlog', tone: '', rows: [
          { id: 'u-up', title: '3 forks', what: 'os-core-common 10.0.2', sub: 'partition, schema, storage', status: ['3 to upgrade', 'warn'], when: '2d' },
          { id: 'u-back', title: `${backlog.length} forks`, what: 'drafts or quiet for 30d', sub: list(backlog), status: [`${backlogN} open`, 'plain'], when: '' },
        ] },
      ],
      change: partial ? [{ group: 'Open upstream', band: 'Merge requests not read', rows: [] }] : [
        { group: 'Across forks', tone: '', note: LOOKS, rows: [
          { id: 'uc-1002', title: '3 forks', what: 'os-core-common 10.0.2', sub: 'partition, schema, storage', status: ['3 to upgrade', 'warn'], when: '2d' },
        ] },
        { group: 'Single changes', tone: '', rows: [
          { id: 'uc-917', fork: 'search', title: 'search', what: 'Move the Elasticsearch client to 8.19.24', sub: 'near merge', status: ['to adapt', 'warn'], when: '3h' },
          { id: 'uc-910', fork: 'entitlements', title: 'entitlements', what: 'SHA-256 for the group cache key', status: ['in review', 'plain'], when: '22d' },
          { id: 'uc-1036', fork: 'indexer', title: 'indexer', what: 'Drop ES index on SchemaDeleted', status: ['to upgrade', 'warn'], when: '1d' },
          { id: 'uc-767', fork: 'file', title: 'file', what: 'Fix null dataset metadata responses', status: ['in review', 'plain'], when: '4d' },
        ] },
        { group: 'Not grouped', tone: '', rows: [{ id: 'uc-back', title: `${backlog.length} forks`, what: 'drafts or quiet for 30d', sub: list(backlog), status: [`${backlogN} open`, 'plain'], when: '' }] },
      ],
    },
    queued: {
      fork: [
        { group: 'Blocked', tone: 'bad', rows: [{ ...TODAY[0].rows[0], id: 'u-q-ent', what: '3 commits in sync PR #58 · merge conflict' }] },
        { group: 'To do', tone: 'warn', rows: [{ ...TODAY[1].rows[0], id: 'u-q-legal', what: '6 commits in sync PR #41 · no reviewer' }] },
        { group: 'Automation', tone: '', band: partial ? `Upstream queue not read. The two sync PRs prove ${proven} commits; more may wait behind them and in the other 11 forks.` : '', rows: partial ? [] : [
          { id: 'u-q-sch', fork: 'schema', title: 'schema', what: '4 commits · os-core-common 10.0.1', status: ['4 behind', 'plain'], when: 'in 8h' },
          { id: 'u-q-idx', fork: 'indexer', title: 'indexer', what: '2 commits · Update NOTICE', status: ['2 behind', 'plain'], when: 'in 8h' },
          { id: 'u-q-rest', title: '9 forks', what: 'Upstream sync', status: ['0 behind', 'plain'], when: 'in 8h' },
        ] },
      ],
      change: [
        { group: 'Blocked', tone: 'bad', rows: [{ ...TODAY[0].rows[0], id: 'uc-q-ent', what: '3 commits in sync PR #58 · merge conflict' }] },
        { group: 'To do', tone: 'warn', rows: [{ ...TODAY[1].rows[0], id: 'uc-q-legal', what: '6 commits in sync PR #41 · no reviewer' }] },
        ...(partial ? [{ group: 'By change', band: 'Not read: grouping by change needs the upstream queue. The decisions above are what GitHub alone proves.', rows: [] }] : [
        { group: 'Across forks', tone: '', note: LOOKS, rows: [
          { id: 'uq-1001', title: '2 forks', what: 'os-core-common 10.0.1', sub: 'entitlements, schema', status: ['2 to upgrade', 'warn'], when: '' },
          { id: 'uq-notice', title: '2 forks', what: 'Update NOTICE', sub: 'indexer, legal', status: ['2 arriving', 'plain'], when: '' },
        ] },
        { group: 'Single changes', tone: '', rows: [
          { id: 'uq-gck', fork: 'entitlements', title: 'entitlements', what: 'Fix group cache key casing', status: ['in conflict', 'bad'], when: '' },
          { id: 'uq-acc', fork: 'legal', title: 'legal', what: 'Acceptance tests fix', status: ['arriving', 'plain'], when: '' },
        ] },
        { group: 'Not grouped', tone: '', rows: [{ id: 'uq-rest', title: '9 commits', what: 'titles seen in one fork only', sub: 'entitlements 1, schema 3, indexer 1, legal 4', status: ['arriving', 'plain'], when: '' }] },
        ]),
      ],
    },
    synced: {
      fork: [
        { group: 'Blocked', tone: 'bad', rows: syn.filter((r) => r.fork === 'storage') },
        { group: 'Activity', win: '14d', tone: '', rows: syn.filter((r) => r.fork !== 'storage') },
      ],
      change: [
        { group: 'Activity', win: '14d', tone: '', note: LOOKS, rows: [
          { id: 'us-sonar', title: '2 forks', what: 'Fix SonarCloud findings', sub: 'file · storage, then integration failed', status: ['1 failed after', 'bad'], when: '20h' },
          { id: 'us-route', fork: 'search', title: 'search', what: 'Add chart-owned HTTPRoute', status: ['synced', 'ok'], when: '22h' },
          { id: 'us-1001', fork: 'partition', title: 'partition', what: 'Update os-core-common to 10.0.1', status: ['synced', 'ok'], when: '2d' },
          { id: 'us-gck', fork: 'entitlements', title: 'entitlements', what: 'Fix test fixtures', status: ['synced', 'ok'], when: '9d' },
        ] },
      ],
    },
  };
}

function upCalm() {
  const syn = syncedRows('calm');
  const UPGRADE = ['partition', 'schema', 'storage'];
  const rest = (f) => f.mrs - (OPEN_MR[f.name] || f.name === 'entitlements' ? 1 : 0) - (UPGRADE.includes(f.name) ? 1 : 0);
  const backlog = FLEET.calm.filter((f) => rest(f) > 0);
  const backlogN = backlog.reduce((a, f) => a + rest(f), 0);
  const byWhat = Object.values(Object.groupBy(FLEET.calm.filter((f) => f.synced), (f) => f.synced.what));
  return {
    cells: {
      open: { v: `${sum('calm', 'mrs')} open`, s: `1 near merge · ${having('calm', 'mrs').length} forks`, tone: '' },
      queued: { v: '0 stopped', s: '0 commits · sync 18:00', tone: '' },
      synced: { v: `${syn.length} synced`, s: 'last 14d', tone: '' },
    },
    open: {
      fork: [
        { group: 'Near merge', tone: '', rows: [
          { id: 'u-917', fork: 'search', title: 'search', what: 'MR !917 · Move the Elasticsearch client to 8.19.24', status: ['to adapt', 'warn'], when: '1d', blocks: [['Effect', 'to adapt: the fork pins elasticsearch-client 8.19.20'], ['Merge status', 'can be merged, 2 approvals']], ask: { question: 'If MR !917 merges upstream, what must search adapt?', evidence: [['MR !917', 'near merge'], ['Effect', 'to adapt']] } },
        ] },
        { group: 'In review', tone: '', rows: [
          { id: 'u-910', fork: 'entitlements', title: 'entitlements', what: 'MR !910 · Use SHA-256 for the group cache key', status: ['in review', 'plain'], when: '23d' },
          { id: 'u-1036', fork: 'indexer', title: 'indexer', what: 'MR !1036 · Drop ES index on SchemaDeleted', status: ['to upgrade', 'warn'], when: '2d' },
          { id: 'u-767', fork: 'file', title: 'file', what: 'MR !767 · Fix null dataset metadata responses', status: ['in review', 'plain'], when: '5d' },
        ] },
        { group: 'Backlog', tone: '', rows: [
          { id: 'u-up', title: '3 forks', what: 'os-core-common 10.0.2', sub: UPGRADE.join(', '), status: ['3 to upgrade', 'warn'], when: '3d' },
          { id: 'u-back', title: `${backlog.length} forks`, what: 'drafts or quiet for 30d', sub: list(backlog), status: [`${backlogN} open`, 'plain'], when: '' },
        ] },
      ],
      change: [
        { group: 'Across forks', tone: '', note: LOOKS, rows: [
          { id: 'uc-1002', title: '3 forks', what: 'os-core-common 10.0.2', sub: UPGRADE.join(', '), status: ['3 to upgrade', 'warn'], when: '3d' },
        ] },
        { group: 'Single changes', tone: '', rows: [
          { id: 'uc-917', fork: 'search', title: 'search', what: 'Move the Elasticsearch client to 8.19.24', sub: 'near merge', status: ['to adapt', 'warn'], when: '1d' },
          { id: 'uc-910', fork: 'entitlements', title: 'entitlements', what: 'SHA-256 for the group cache key', status: ['in review', 'plain'], when: '23d' },
          { id: 'uc-1036', fork: 'indexer', title: 'indexer', what: 'Drop ES index on SchemaDeleted', status: ['to upgrade', 'warn'], when: '2d' },
          { id: 'uc-767', fork: 'file', title: 'file', what: 'Fix null dataset metadata responses', status: ['in review', 'plain'], when: '5d' },
        ] },
        { group: 'Not grouped', tone: '', rows: [{ id: 'uc-back', title: `${backlog.length} forks`, what: 'drafts or quiet for 30d', sub: list(backlog), status: [`${backlogN} open`, 'plain'], when: '' }] },
      ],
    },
    queued: {
      fork: [{ group: 'Automation', tone: '', rows: [{ id: 'u-q-rest', title: '13 forks', what: 'Upstream sync', status: ['0 behind', 'plain'], when: 'in 8h' }] }],
      change: [{ group: 'By change', tone: '', rows: [], empty: 'Nothing queued. Every fork took last night’s sync.' }],
    },
    synced: {
      fork: [{ group: 'Activity', win: '14d', tone: '', rows: syn }],
      change: [
        { group: 'Across forks', win: '14d', tone: '', note: LOOKS, rows: byWhat.filter((g) => g.length > 1).map((g) => ({ id: `c-${g[0].name}`, title: `${g.length} forks`, what: g[0].synced.what, sub: list(g), status: [`${g.length} synced`, 'ok'], when: newest(g.map((f) => f.synced.when)) })) },
        { group: 'Single changes', tone: '', rows: byWhat.filter((g) => g.length === 1).map(([f]) => ({ id: `c-${f.name}`, fork: f.name, title: f.name, what: f.synced.what, status: ['synced', 'ok'], when: f.synced.when })) },
      ],
    },
  };
}

export const UPSTREAM = { busy: upBusy(false), partial: upBusy(true), calm: upCalm() };
