// Collection tests for scripts/analytics/: the raw files are the record, and everything else is rebuilt from them.
// Fixtures are synthetic; no real visitor data.
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { appCounts, cloudflare, countsUrl, exactCloudflareDays } from './analytics/collect.mjs';
import { fromCsv, isoWeekEnd, isoWeekOf, merge, pickRange, poolWeeks, summarize, toCsv } from './analytics/ingest.mjs';
import { normalizeStatus, writeRaw } from './analytics/lib.mjs';
import {
  finishCloudflare, parseAppCounts,
  parseAppStoreConnect, parseCloudflare, parseDiscoveryReview, parseGa4, parseGa4EventDashboard,
  parseGa4Table, parseGithub, parseItunes, parseLongDate, parseNumber, parseSearchConsole,
} from './analytics/parsers.mjs';

const at = '2026-11-04T02:00:00.000Z';
const find = (rows, q) => rows.filter((r) => Object.entries(q).every(([k, v]) => r[k] === v));

test('cloudflare collector queries each complete UTC day and flags sampling', async () => {
  const filters = [];
  const post = async (url, req) => {
    const { filter } = JSON.parse(req.body).variables;
    const day = filter.AND[0].date_geq;
    filters.push([day, filter.AND[0].date_leq]);
    const si = day === '2026-11-06' ? 10 : 1;
    return { ok: true, status: 200, json: async () => ({ data: { viewer: { accounts: [{ byDate: [{ count: 1, sum: { visits: 1 }, avg: { sampleInterval: si }, dimensions: { date: day } }], byCountry: [], byReferer: [], byPath: [], byDevice: [] }] } } }) };
  };
  // 00:30 CET on 9 November is still 8 November in UTC, so the last complete day is 7 November.
  const env = await cloudflare({ now: new Date('2026-11-08T23:30:00Z'), post, token: 't', siteTag: 's' });
  assert.deepEqual([env.options.start, env.options.end], ['2026-11-04', '2026-11-07']);
  assert.ok(filters.every(([a, b]) => a === b), 'one day per query');
  assert.equal(filters.length, 4);
  assert.equal(env.status, 'partial');
  assert.match(env.error, /2026-11-06: sampled/);
  const known = exactCloudflareDays([{ env }]);
  assert.deepEqual([...known].sort(), ['2026-11-04', '2026-11-05', '2026-11-07']);
  filters.length = 0;
  const again = await cloudflare({ now: new Date('2026-11-08T23:30:00Z'), post, token: 't', siteTag: 's', exact: known });
  assert.deepEqual(filters.map(([a]) => a), ['2026-11-06'], 'days already held exactly are not queried again');
  const done = await cloudflare({ now: new Date('2026-11-08T23:30:00Z'), post, token: 't', siteTag: 's', exact: new Set(['2026-11-04', '2026-11-05', '2026-11-06', '2026-11-07']) });
  assert.equal(done.status, 'ok');
  assert.equal(again.status, 'partial');
  const failing = await cloudflare({ now: new Date('2026-11-08T23:30:00Z'), post: async () => { throw new Error('offline'); }, token: 't', siteTag: 's' });
  assert.equal(failing.status, 'failed');
  assert.equal((await cloudflare({ token: null, siteTag: 's' })).status, 'skipped');
});

test('writeRaw never replaces an earlier collection and is idempotent', () => {
  const root = mkdtempSync(join(tmpdir(), 'louppe-raw-'));
  try {
    const first = { source: 'github', name: 'github', collected_at: '2026-11-04T02:14:17.520Z', status: 'ok', data: 1 };
    const later = { ...first, collected_at: '2026-11-04T22:48:20.205Z', status: 'failed', data: null };
    assert.equal(writeRaw(first, '2026-11-04', root), writeRaw(first, '2026-11-04', root));
    writeRaw(later, '2026-11-04', root);
    writeRaw(later, '2026-11-04', root);
    assert.deepEqual(readdirSync(join(root, '2026-11-04')).sort(), ['github.json', 'github@224820Z.json']);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('normalizeStatus marks truncated or incomplete snippets partial', () => {
  assert.equal(normalizeStatus({ status: 'ok', truncated: true, data: [] }).status, 'partial');
  assert.match(normalizeStatus({ status: 'ok', data: [{ tab: 'PAGES', error: 'tab not found' }] }).error, /PAGES: tab not found/);
  assert.equal(normalizeStatus({ status: 'ok', data: [{ tab: 'TOTALS' }] }).status, 'ok');
  assert.equal(normalizeStatus({ status: 'signed_out', truncated: true }).status, 'signed_out');
});
test('appCounts reads the Worker with the Keychain token and keeps only the four count fields', async () => {
  const calls = [];
  const get = async (url, opts) => {
    calls.push({ url, auth: opts.headers.Authorization });
    return new Response(JSON.stringify({ read_at: '2026-12-20T06:00:00.000Z', counts: [{ event: 'first_mark', channel: 'store', cohort: '2026-W51', n: 3, extra: 'x' }] }));
  };
  const env = await appCounts({ get, token: 't0ken' });
  assert.deepEqual(calls, [{ url: countsUrl, auth: 'Bearer t0ken' }]);
  assert.equal(env.status, 'ok');
  assert.deepEqual(env.data.counts, [{ event: 'first_mark', channel: 'store', cohort: '2026-W51', n: 3 }]);
  assert.equal((await appCounts({ get, token: null })).status, 'skipped');
  await assert.rejects(appCounts({ get: async () => new Response('', { status: 401 }), token: 'bad' }), /HTTP 401/);
});

const countsEnv = (read_at, counts) => ({ source: 'app-counts', name: 'app-counts', collected_at: read_at, status: 'ok', data: { read_at, counts } });
const c = (event, channel, cohort, n) => ({ event, channel, cohort, n });

test('parseAppCounts emits snapshot rows per channel and cohort plus event totals', () => {
  const rows = parseAppCounts(countsEnv('2026-12-20T06:00:00.000Z', [c('first_mark', 'store', '2026-W51', 3), c('first_mark', 'direct', 'existing', 2), c('opted_in', 'store', '2026-W51', 4)]), 'x');
  assert.equal(find(rows, { source: 'app_counts', metric: 'first_mark', dimension_value: 'store 2026-W51' })[0].value, 3);
  assert.equal(find(rows, { metric: 'first_mark', dimension: '' })[0].value, 5);
  assert.equal(find(rows, { metric: 'opted_in', dimension: '' })[0].value, 4);
  assert.ok(rows.every((r) => r.granularity === 'snapshot' && r.period_start === '2026-12-20'));
  assert.deepEqual(parseAppCounts({ ...countsEnv(at, []), status: 'failed' }, 'x'), []);
});

test('isoWeekEnd gives the Sunday of an ISO week', () => {
  assert.equal(isoWeekEnd('2026-W50'), '2026-12-13');
  assert.equal(isoWeekEnd('2026-W53'), '2027-01-03');
  assert.equal(isoWeekEnd('2027-W01'), '2027-01-10');
  assert.equal(isoWeekOf('2027-01-03'), '2026-W53');
  assert.equal(isoWeekOf('2027-01-04'), '2027-W01');
  // 2027-02-15 minus 31 days is 2027-01-15, inside W02 (ends 01-17), so the pool ends at W01.
  assert.deepEqual(poolWeeks('2027-02-15'), ['2027-W01', '2026-W53', '2026-W52', '2026-W51']);
  // 2027-02-17 minus 31 days is 2027-01-17, the last day of W02.
  assert.deepEqual(poolWeeks('2027-02-17'), ['2027-W02', '2027-W01', '2026-W53', '2026-W52']);
});

test('summary shows activation and the 30-day repeat rate only for old enough cohorts, with numerator and denominator', () => {
  // Read on 2027-02-15. W50 ends 2026-12-13 (64 days), W51 12-20, W52 12-27, W53 2027-01-03 (43 days),
  // W01 ends 01-10 (36 days), W02 01-17 (29 days: too young for repeat), W07 ends 02-21 (not ended).
  const counts = [];
  for (const [w, opt, first, again] of [['2026-W50', 9, 9, 9], ['2026-W51', 2, 1, 1], ['2026-W52', 4, 2, 1], ['2026-W53', 4, 3, 1], ['2027-W01', 5, 4, 2], ['2027-W02', 6, 5, 5], ['2027-W07', 3, 1, 0]]) {
    counts.push(c('opted_in', 'store', w, opt), c('first_mark', 'store', w, first));
    if (again) counts.push(c('second_day', 'store', w, again));
  }
  counts.push(c('opted_in', 'direct', '2027-W01', 2), c('first_mark', 'direct', '2027-W01', 1));
  counts.push(c('opted_in', 'direct', 'existing', 10), c('first_mark', 'direct', 'existing', 7), c('second_day', 'direct', 'existing', 3));
  const envs = [{ path: 'raw/2027-02-15/app-counts.json', env: countsEnv('2027-02-15T06:00:00.000Z', counts) }];
  const rows = merge(envs.flatMap(({ path, env }) => parseAppCounts(env, path)));
  const md = summarize(rows, envs, new Date('2027-02-15T08:00:00Z'));
  assert.match(md, /## App usage counts/);
  assert.match(md, /Participants are people who chose Share in the app, not all users/);
  assert.match(md, /\| 2027-W01 \| 5 \| 2 \| 4 \| 1 \| 2 \| 0 \|/);
  assert.match(md, /\| existing \| 0 \| 10 \| 0 \| 7 \| 0 \| 3 \|/);
  // Both rates pool W51…W01 (W02 is too young): activation store 10/15, direct 1/2; repeat store 5/10.
  assert.match(md, /- Activation \(first marks ÷ opt-ins\), cohort weeks 2026-W51…2027-W01 \(4 calendar weeks; empty weeks count as zero\): store 10\/15 \(67%\), direct 1\/2 \(50%\), both 11\/17 \(65%\)/);
  assert.match(md, /- 30-day repeat rate \(marked again ÷ first marks\), cohort weeks 2026-W51…2027-W01 \(4 calendar weeks; empty weeks count as zero\): store 5\/10 \(50%\), direct 0\/1 \(0%\), both 5\/11 \(45%\)/);
  assert.match(md, /A mark can come before the opt-in.*weeks at the edges of the pool are approximate/);
  assert.match(md, /Existing installs .*activation store 0\/0, direct 7\/10 \(70%\); marked again ÷ first marks store 0\/0, direct 3\/7 \(43%\)/);
});

test('summary shows first uses against all opt-ins, and iPhone and iPad once they have counts', () => {
  const counts = [c('opted_in', 'store', '2026-W51', 6), c('opted_in', 'store', 'existing', 4), c('first_finish', 'store', '2026-W52', 5), c('first_camera', 'store', 'existing', 2),
    c('first_photos', 'store', '2026-W51', 1)];
  const read = (list) => {
    const envs = [{ path: 'raw/2027-02-15/app-counts.json', env: countsEnv('2027-02-15T06:00:00.000Z', list) }];
    return summarize(parseAppCounts(envs[0].env, 'x'), envs, new Date('2027-02-15T08:00:00Z'));
  };
  const mac = read(counts);
  assert.match(mac, /- Finished a job at least once ÷ all opt-ins, every week together: store 5\/10 \(50%\), direct 0\/0\./);
  assert.match(mac, /- Used a camera or card .*: store 2\/10 \(20%\), direct 0\/0\./);
  assert.doesNotMatch(mac, /Opt-ins ios/);
  const all = read([...counts, c('opted_in', 'ios', '2026-W52', 3), c('first_camera', 'ios', '2026-W52', 2)]);
  assert.match(all, /\| Cohort week \| Opt-ins store \| Opt-ins direct \| Opt-ins ios \|/);
  assert.match(all, /- Used a camera or card .*, ios 2\/3 \(67%\)\./);
  assert.match(all, /- Used Apple Photos .*: store 1\/10 \(10%\), direct 0\/0\./);
});

test('summary says when no cohort is old enough and when no counts exist', () => {
  const envs = [{ path: 'raw/2026-12-20/app-counts.json', env: countsEnv('2026-12-20T06:00:00.000Z', [c('opted_in', 'store', '2026-W51', 1)]) }];
  const md = summarize(parseAppCounts(envs[0].env, 'x'), envs, new Date('2026-12-20T08:00:00Z'));
  assert.match(md, /- Activation \(first marks ÷ opt-ins\): no cohort week with counts ended 31 or more days before 2026-12-20 yet\./);
  assert.match(md, /- 30-day repeat rate \(marked again ÷ first marks\): no cohort week with counts ended 31 or more days before 2026-12-20 yet\./);
  assert.match(summarize([], [], new Date(at)), /## App usage counts\n\nNo app counts collected yet\./);
});

test('GitHub downloads read per asset, so installs and Sparkle updates show apart', () => {
  const gh = (collected_at, releases) => ({ source: 'github', collected_at, status: 'ok', data: { repos: { 'murlexander/louppe-media-culler': { releases } } } });
  const before = gh('2026-12-01T06:00:00Z', [{ tag: 'v1.14.1', assets: [{ name: 'Louppe.zip', download_count: 100 }] }]);
  const after = gh('2026-12-09T06:00:00Z', [
    { tag: 'v1.15.0', assets: [{ name: 'Louppe.zip', download_count: 6 }, { name: 'Louppe-update.zip', download_count: 40 }] },
    { tag: 'v1.14.1', assets: [{ name: 'Louppe.zip', download_count: 104 }] },
  ]);
  const rows = merge([before, after].flatMap((e) => parseGithub(e, 'x')));
  assert.equal(find(rows, { metric: 'asset_downloads', dimension: 'asset', dimension_value: 'Louppe.zip', period_start: '2026-12-09' })[0].value, 110);
  assert.equal(find(rows, { metric: 'asset_downloads', dimension: 'release_asset', dimension_value: 'v1.15.0 Louppe-update.zip' })[0].value, 40);
  const ga = (s, e, v) => ({ collected_at: at, source: 'ga4', granularity: 'range', period_start: s, period_end: e, metric: 'sessions', dimension: '', dimension_value: '', value: v, origin: 'x' });
  const md = summarize([...rows, ga('2026-12-02', '2026-12-08', 5)], [], new Date('2026-12-09T08:00:00Z'));
  assert.match(md, /\| GitHub Louppe.zip downloads \(installs; updates too before v1.15.0\) \| 10 \(snapshots 2026-12-01→2026-12-09\) \|/);
  assert.match(md, /\| GitHub Louppe-update.zip downloads \(Sparkle updates\) \| 40 \(snapshots 2026-12-01→2026-12-09\) \|/, 'absent from the earlier snapshot counts as zero');
  assert.match(md, /\| GitHub Louppe-update.zip downloads since v1.11 \| 40 \| 2026-12-09 \|/);
  assert.match(md, /v1.15.0 Louppe-update.zip 40, Louppe.zip 6 · v1.14.1 104/);
  assert.match(md, /from v1.15.0, Sparkle auto-updates fetch Louppe-update.zip/);
});

test('pooling uses the 4 latest eligible calendar weeks, counting empty weeks as zero', () => {
  // Rows only in W50 and W53. Read 2027-02-15: the pool is W51…W01, so W50 stays out even though it is
  // among the 4 latest weeks with rows.
  const counts = [c('opted_in', 'store', '2026-W50', 9), c('first_mark', 'store', '2026-W50', 9), c('second_day', 'store', '2026-W50', 9),
    c('opted_in', 'store', '2026-W53', 4), c('first_mark', 'store', '2026-W53', 2), c('second_day', 'store', '2026-W53', 1)];
  const envs = [{ path: 'raw/2027-02-15/app-counts.json', env: countsEnv('2027-02-15T06:00:00.000Z', counts) }];
  const md = summarize(parseAppCounts(envs[0].env, 'x'), envs, new Date('2027-02-15T08:00:00Z'));
  assert.match(md, /- Activation \(first marks ÷ opt-ins\), cohort weeks 2026-W51…2027-W01 [^:]*: store 2\/4 \(50%\), direct 0\/0, both 2\/4 \(50%\)/);
  assert.match(md, /- 30-day repeat rate \(marked again ÷ first marks\), cohort weeks 2026-W51…2027-W01 [^:]*: store 1\/2 \(50%\), direct 0\/0, both 1\/2 \(50%\)/);
});
