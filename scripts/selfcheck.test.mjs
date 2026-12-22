// Synthetic data only: never paste collected figures here.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildRows, fromCsv, toCsv } from './analytics/ingest.mjs';
import { addDays, writeRaw } from './analytics/lib.mjs';
import { selfcheck } from './analytics/selfcheck.mjs';

const wrap = (env) => ({ path: `raw/${env.collected_at.slice(0, 10)}/${env.name}.json`, env: { status: 'ok', ...env } });
const reasons = (envelopes, name, source) => selfcheck(envelopes).find((r) => r.name === name && (!source || r.source === source))?.reasons;

// One Cloudflare raw file: consecutive days from `start`, one [page views, visits] pair each.
const cloudflare = (day, start, counts) => wrap({
  source: 'cloudflare', name: 'cloudflare', collected_at: `${day}T06:00:00Z`,
  options: { start, end: addDays(start, Math.max(counts.length - 1, 0)) },
  data: { days: counts.map(([count, visits], i) => {
    const group = (dimensions) => (count ? [{ count, sum: { visits }, avg: { sampleInterval: 1 }, dimensions }] : []);
    const date = addDays(start, i);
    return { date, byDate: group({ date }), byCountry: group({ countryName: 'NO' }), byReferer: group({ refererHost: '' }), byPath: group({ requestPath: '/' }), byDevice: group({ deviceType: 'desktop' }) };
  }) },
});

// One GitHub raw file: daily views and clones for each repository, ending `lag` days before the collection.
const github = (day, repos, lag = 1) => wrap({
  source: 'github', name: 'github', collected_at: `${day}T06:00:00Z`,
  data: { repos: Object.fromEntries(Object.entries(repos).map(([repo, { views, clones }]) => {
    const series = (values) => values.map((count, i) => ({ timestamp: `${addDays(day, i - values.length + 1 - lag)}T00:00:00Z`, count, uniques: Math.min(count, 1) }));
    return [`murlexander/${repo}`, { stars: 10, views: { count: views.reduce((a, b) => a + b, 0), uniques: 3, views: series(views) }, clones: { clones: series(clones) } }];
  })) },
});

// One GA4 download dashboard. Each range is [start, end, events, users].
const ga4 = (day, ranges, name = 'ga4-download-last7+prev7') => wrap({
  source: 'ga4', name, collected_at: `${day}T06:00:00Z`, options: { report: 'download' },
  data: ranges.map(([start, end, events, users]) => ({ range: { start, end }, pages: [`Add comparison\nlouppe_download\nEvent count\n${events}\nTotal users\n${users}\n${events ? `download_method\nCUSTOM PARAMETER\tEVENT COUNT\tTOTAL USERS\n(total)\t${events}\t${users}\napp_store\t${events}\t${users}\n` : 'No data\n'}`] })),
});

// Saves the envelopes in a temporary store and hands over a way to run the analytics commands on it.
function withStore(envelopes, use) {
  const dir = mkdtempSync(join(tmpdir(), 'louppe-selfcheck-'));
  try {
    for (const { env } of envelopes) writeRaw(env, new Date(env.collected_at).toISOString().slice(0, 10), join(dir, 'raw'));
    use(dir, (name) => spawnSync(process.execPath, [fileURLToPath(new URL(`./analytics/${name}.mjs`, import.meta.url))], { encoding: 'utf8', env: { ...process.env, LOUPPE_ANALYTICS_DIR: dir } }));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

const busy = [[31, 22], [28, 19], [44, 27], [35, 23], [29, 18], [41, 33], [38, 26], [27, 21], [33, 24], [36, 25], [42, 31], [39, 28]];

test('steady sources pass', () => {
  const envelopes = [cloudflare('2026-12-13', '2026-12-01', busy), cloudflare('2026-12-15', '2026-12-13', [[34, 23], [37, 29]]), ga4('2026-12-09', [['2026-12-02', '2026-12-08', 4, 3]]), ga4('2026-12-15', [['2026-12-08', '2026-12-14', 7, 5]])];
  assert.deepEqual(selfcheck(envelopes).map((r) => [r.name, r.reasons]), [['cloudflare', []], ['ga4-download-last7+prev7', []]]);
});

test('a window that stops advancing is suspect, in ranges and in new-days-only files', () => {
  const ga = [ga4('2026-12-09', [['2026-12-02', '2026-12-08', 4, 3]]), ga4('2026-12-15', [['2026-12-02', '2026-12-08', 4, 3]])];
  assert.deepEqual(reasons(ga, 'ga4-download-last7+prev7'), ['window has not advanced since 2026-12-09: still ends 2026-12-08, 7 days before the 2026-12-15 collection']);
  // Later Cloudflare files with no new days still count as collections.
  const cf = [cloudflare('2026-12-13', '2026-12-01', busy), cloudflare('2026-12-15', '2026-12-13', []), cloudflare('2026-12-17', '2026-12-13', [])];
  assert.match(reasons(cf, 'cloudflare')[0], /not advanced since 2026-12-13: still ends 2026-12-12, 5 days before/);
  // A page that can no longer be read saves ok without rows.
  const unread = wrap({ source: 'ga4', name: 'ga4-download-last7+prev7', collected_at: '2026-12-15T06:00:00Z', options: { report: 'download' }, data: [{ range: { start: '2026-12-08', end: '2026-12-14' }, pages: ['a new page layout'] }] });
  assert.match(reasons([ga[0], unread], 'ga4-download-last7+prev7')[0], /not advanced/);
});

test('normal reporting lag and repeated runs are not suspect', () => {
  const repo = (day, lag) => github(day, { app: { views: [3, 5, 2, 4], clones: [2, 6, 1, 3] } }, lag);
  assert.deepEqual(reasons([repo('2026-12-10', 2), repo('2026-12-12', 3), repo('2026-12-14', 3)], 'github'), [], 'late but advancing');
  assert.deepEqual(reasons([repo('2026-12-10', 1), repo('2026-12-12', 3)], 'github'), [], 'unchanged after an early run, still within the usual lag');
  assert.match(reasons([repo('2026-12-10', 2), repo('2026-12-12', 4)], 'github')[0], /not advanced/);
  const twice = [cloudflare('2026-12-13', '2026-12-01', busy), cloudflare('2026-12-13', '2026-12-13', [])];
  assert.deepEqual(reasons(twice, 'cloudflare'), []);
  // Google updates the indexing report irregularly.
  const indexing = (day, updated) => wrap({ source: 'search-console', name: 'search-console-indexing', collected_at: `${day}T06:00:00Z`, options: { view: 'indexing' }, data: [{ text: `Last update: ${updated}\nIndexed\n12\nNot indexed\n7\n` }] });
  assert.deepEqual(reasons([indexing('2026-12-08', '12/4/26'), indexing('2026-12-14', '12/4/26')], 'search-console-indexing'), []);
  assert.match(reasons([indexing('2026-12-08', '12/4/26'), indexing('2026-12-20', '12/4/26')], 'search-console-indexing')[0], /not advanced/);
});

test('figures that are all multiples of 10 are suspect; tiny round counts are not', () => {
  const sampled = reasons([cloudflare('2026-12-04', '2026-12-01', [[30, 20], [50, 40], [10, 10]])], 'cloudflare');
  assert.equal(sampled.length, 1);
  assert.match(sampled[0], /^all \d+ non-zero figures are multiples of 10, which suggests sampling$/);
  assert.deepEqual(reasons([cloudflare('2026-12-04', '2026-12-01', [[30, 20], [50, 40], [11, 10]])], 'cloudflare'), [], 'one other figure clears it');
  assert.deepEqual(reasons([cloudflare('2026-12-02', '2026-12-01', [[10, 10]])], 'cloudflare'), [], 'one count repeated in every breakdown');
  assert.deepEqual(reasons([ga4('2026-12-09', [['2026-12-02', '2026-12-08', 10, 10], ['2026-11-25', '2026-12-01', 20, 10]])], 'ga4-download-last7+prev7'), []);
});

test('an empty GA4 range is a real zero', () => {
  assert.deepEqual(reasons([ga4('2026-12-03', [['2026-11-26', '2026-12-02', 6, 4]]), ga4('2026-12-09', [['2026-12-02', '2026-12-08', 0, 0], ['2026-11-25', '2026-12-01', 6, 4]])], 'ga4-download-last7+prev7'), []);
});

test('a zero newest day is suspect only where zero days are rare', () => {
  assert.deepEqual(reasons([cloudflare('2026-12-14', '2026-12-01', [...busy, [0, 0]])], 'cloudflare'), ['newest day 2026-12-13 is zero, but 0 of the 12 days before were']);
  assert.deepEqual(reasons([cloudflare('2026-12-14', '2026-12-01', [[0, 0], ...busy])], 'cloudflare'), [], 'an older zero day');
  // Too little history to say.
  assert.deepEqual(reasons([cloudflare('2026-12-05', '2026-12-01', [...busy.slice(0, 3), [0, 0]])], 'cloudflare'), []);
  const quiet = (views, clones) => reasons([github('2026-12-14', { site: { views, clones } })], 'github', 'github/site');
  assert.deepEqual(quiet([0, 0, 1, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0], [2, 1, 1, 2, 3, 1, 1, 2, 1, 14, 1, 2, 0]), [], 'one a day is ordinary, and one busy day does not change that');
  assert.deepEqual(quiet(Array(13).fill(0), Array(13).fill(0)), [], 'always zero');
  // One non-zero total shows the day was processed.
  assert.deepEqual(quiet([9, 7, 8, 11, 6, 9, 12, 8, 7, 9, 10, 8, 0], [2, 1, 1, 2, 3, 1, 1, 2, 1, 4, 1, 2, 1]), []);
  // A quiet source is suspect once the zero days pile up.
  const count = [2, 3, 0, 2, 4, 1, 3, 2, 3, 2, 5, 2, 3, 2];
  assert.deepEqual(quiet([...count, 0], [...count, 0]), []);
  assert.match(quiet([...count, 0, 0, 0], [...count, 0, 0, 0])[0], /newest day 2026-12-13 is zero \(3 zero days in a row\), but 1 of the 14 days before were/);
  // The collection date is an unfinished day.
  assert.deepEqual(reasons([github('2026-12-14', { site: { views: [...busy.flat().slice(0, 12), 0], clones: [...busy.flat().slice(0, 12), 0] } }, 0)], 'github'), []);
});

test('repositories in one file are judged apart; failed collections and one-off ranges are left out', () => {
  const both = selfcheck([github('2026-12-14', { app: { views: [...busy.flat().slice(0, 12), 0], clones: [...busy.flat().slice(0, 12), 0] }, site: { views: Array(13).fill(0), clones: Array(13).fill(1) } })]);
  assert.deepEqual(both.map((r) => [r.source, r.reasons.length]), [['github/app', 1], ['github/site', 0]]);
  const failed = wrap({ source: 'cloudflare', name: 'cloudflare', collected_at: '2026-12-20T06:00:00Z', status: 'failed', error: 'HTTP 500' });
  assert.deepEqual(selfcheck([cloudflare('2026-12-14', '2026-12-01', [...busy, [0, 0]]), failed]), []);
  assert.deepEqual(selfcheck([ga4('2026-12-09', [['2026-12-02', '2026-12-08', 20, 10]], 'ga4-download-2026-12-02_2026-12-08')]), []);
  assert.deepEqual(selfcheck([{ path: 'receipts/a.json', env: { recorded_at: '2026-11-04', repos: {} } }, { path: 'raw/2026-12-01/x.json', env: { source: 'x.json', status: 'failed', error: 'Unreadable JSON' } }]), []);
});

test('ingest reports a suspect source and keeps its status and every row', () => {
  const envelopes = [cloudflare('2026-12-13', '2026-12-01', busy), cloudflare('2026-12-14', '2026-12-13', [[0, 0]])];
  withStore(envelopes, (dir, command) => {
    const run = command('ingest');
    assert.equal(run.status, 0, run.stderr);
    const lines = run.stdout.trim().split('\n');
    assert.match(lines[0], /^2 raw files, \d+ rows in /);
    assert.equal(lines[1], join(dir, 'summary.md'));
    assert.deepEqual(lines.slice(2), ['suspect: cloudflare: newest day 2026-12-13 is zero, but 0 of the 12 days before were']);
    const csv = readFileSync(join(dir, 'metrics.csv'), 'utf8');
    assert.equal(csv.replaceAll(/raw\/[^,\n]*/g, ''), toCsv(buildRows(envelopes)).replaceAll(/raw\/[^,\n]*/g, ''));
    assert.ok(fromCsv(csv).some((r) => r.source === 'cloudflare' && r.metric === 'visits' && r.period_start === '2026-12-13' && r.value === 0));
    const md = readFileSync(join(dir, 'summary.md'), 'utf8');
    assert.match(md, /\| cloudflare \| 2026-12-14 \| ok \| suspect, see Data quality/);
    assert.match(md, /- Suspect source — cloudflare: newest day 2026-12-13 is zero.*Its figures are included as collected/);
  });
  withStore(envelopes.slice(0, 1), (dir, command) => {
    assert.equal(command('ingest').stdout.trim().split('\n').length, 2);
    assert.doesNotMatch(readFileSync(join(dir, 'summary.md'), 'utf8'), /suspect|self-check/i);
  });
});

test('the check runs on its own and writes nothing', () => {
  withStore([cloudflare('2026-12-14', '2026-12-01', [...busy, [0, 0]]), ga4('2026-12-14', [['2026-12-07', '2026-12-13', 7, 5]])], (dir, command) => {
    const run = command('selfcheck');
    assert.equal(run.status, 0, run.stderr);
    assert.equal(run.stderr, '');
    assert.deepEqual(run.stdout.trim().split('\n'), ['suspect  cloudflare: newest day 2026-12-13 is zero, but 0 of the 12 days before were', 'pass     ga4-download-last7+prev7']);
    assert.deepEqual(readdirSync(dir), ['raw']);
  });
});

test('a failing check is reported and does not block the summary', () => {
  // No parser reads this source, so only the check meets the damaged collection time.
  const damaged = { env: { source: 'other', name: 'other', status: 'ok', collected_at: 1780000000000, data: [] } };
  assert.throws(() => selfcheck([damaged]), TypeError);
  withStore([cloudflare('2026-12-13', '2026-12-01', busy), damaged], (dir, command) => {
    writeFileSync(join(dir, 'summary.md'), 'old summary');
    const run = command('ingest');
    assert.equal(run.status, 0, run.stderr);
    const failure = run.stdout.trim().split('\n').slice(2);
    assert.equal(failure.length, 1);
    assert.match(failure[0], /^self-check failed: .+/);
    const md = readFileSync(join(dir, 'summary.md'), 'utf8');
    assert.match(md, /^# Louppe usage and discovery summary/);
    assert.ok(md.includes(`- ${failure[0]}`));
    assert.ok(fromCsv(readFileSync(join(dir, 'metrics.csv'), 'utf8')).length > 0);
  });
});
