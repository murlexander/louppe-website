// Guards the raw files of scripts/analytics/: a wrong or lost one can't be collected again, while everything
// else is rebuilt from them. Fixtures are synthetic.
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { normalizeStatus, writeRaw } from './analytics/lib.mjs';
import { collectAppCounts, countsUrl } from './analytics/sources/app-counts.mjs';
import { collectCloudflare, exactCloudflareDays } from './analytics/sources/cloudflare.mjs';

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
  const env = await collectCloudflare({ now: new Date('2026-11-08T23:30:00Z'), post, token: 't', siteTag: 's' });
  assert.deepEqual([env.options.start, env.options.end], ['2026-11-04', '2026-11-07']);
  assert.ok(filters.every(([a, b]) => a === b), 'one day per query');
  assert.equal(filters.length, 4);
  assert.equal(env.status, 'partial');
  assert.match(env.error, /2026-11-06: sampled/);
  const known = exactCloudflareDays([{ env }]);
  assert.deepEqual([...known].sort(), ['2026-11-04', '2026-11-05', '2026-11-07']);
  filters.length = 0;
  const again = await collectCloudflare({ now: new Date('2026-11-08T23:30:00Z'), post, token: 't', siteTag: 's', exact: known });
  assert.deepEqual(filters.map(([a]) => a), ['2026-11-06'], 'days already held exactly are not queried again');
  const done = await collectCloudflare({ now: new Date('2026-11-08T23:30:00Z'), post, token: 't', siteTag: 's', exact: new Set(['2026-11-04', '2026-11-05', '2026-11-06', '2026-11-07']) });
  assert.equal(done.status, 'ok');
  assert.equal(again.status, 'partial');
  const failing = await collectCloudflare({ now: new Date('2026-11-08T23:30:00Z'), post: async () => { throw new Error('offline'); }, token: 't', siteTag: 's' });
  assert.equal(failing.status, 'failed');
  assert.equal((await collectCloudflare({ token: null, siteTag: 's' })).status, 'skipped');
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

test('collectAppCounts reads the Worker with the Keychain token and keeps only the four count fields', async () => {
  const calls = [];
  const get = async (url, opts) => {
    calls.push({ url, auth: opts.headers.Authorization });
    return new Response(JSON.stringify({ read_at: '2026-12-20T06:00:00.000Z', counts: [{ event: 'first_mark', channel: 'store', cohort: '2026-W51', n: 3, extra: 'x' }] }));
  };
  const env = await collectAppCounts({ get, token: 't0ken' });
  assert.deepEqual(calls, [{ url: countsUrl, auth: 'Bearer t0ken' }]);
  assert.equal(env.status, 'ok');
  assert.deepEqual(env.data.counts, [{ event: 'first_mark', channel: 'store', cohort: '2026-W51', n: 3 }]);
  assert.equal((await collectAppCounts({ get, token: null })).status, 'skipped');
  await assert.rejects(collectAppCounts({ get: async () => new Response('', { status: 401 }), token: 'bad' }), /HTTP 401/);
});
