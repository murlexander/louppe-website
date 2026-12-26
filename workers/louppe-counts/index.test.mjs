// Tests the Worker's request handler with a fake D1 and rate limiter (no Cloudflare runtime needed).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { channels, events, handle, isoWeek, readSql, upsertSql, validCohort } from './src/index.js';

const now = new Date('2026-12-16T12:00:00Z'); // ISO week 2026-W51
const url = 'https://louppe-counts.alex-markin.com';

function fakeEnv({ allow = true } = {}) {
  const table = new Map();
  const calls = [];
  const limits = [];
  const DB = {
    prepare(sql) {
      return {
        bind(...args) {
          return {
            async run() {
              calls.push({ sql, args });
              assert.equal(sql, upsertSql);
              const key = args.join('|');
              table.set(key, (table.get(key) || 0) + 1);
              return { success: true };
            },
          };
        },
        async all() {
          calls.push({ sql, args: [] });
          assert.equal(sql, readSql);
          return { results: [...table].sort().map(([k, n]) => { const [event, channel, cohort] = k.split('|'); return { event, channel, cohort, n }; }) };
        },
      };
    },
  };
  const LIMITER = { async limit(opts) { limits.push(opts); return { success: allow }; } };
  return { env: { DB, LIMITER, LAUNCH_WEEK: '2026-W50', READ_TOKEN_SHA256: '364c654dcb00148e3f3e82a87a1540a094e874a50ee97b9ea1f30547a8425ab9' }, table, calls, limits };
}

const post = (body, headers = {}) => new Request(`${url}/v1/count`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '192.0.2.1', ...headers },
  body: typeof body === 'string' ? body : JSON.stringify(body),
});

test('isoWeek follows ISO 8601 at year boundaries', () => {
  assert.equal(isoWeek(new Date('2026-12-08T00:00:00Z')), '2026-W50');
  assert.equal(isoWeek(new Date('2027-01-01T00:00:00Z')), '2026-W53');
  assert.equal(isoWeek(new Date('2026-01-01T00:00:00Z')), '2026-W01');
  assert.equal(isoWeek(new Date('2025-12-29T00:00:00Z')), '2026-W01');
});

test('validCohort accepts existing and weeks from launch to the week after now', () => {
  assert.ok(validCohort('existing', '2026-W50', now));
  assert.ok(validCohort('2026-W50', '2026-W50', now));
  assert.ok(validCohort('2026-W51', '2026-W50', now));
  assert.ok(!validCohort('2026-W49', '2026-W50', now), 'before launch');
  assert.ok(validCohort('2026-W52', '2026-W50', now), 'next week, for a fast clock');
  assert.ok(!validCohort('2026-W53', '2026-W50', now), 'two weeks ahead');
  assert.ok(!validCohort('2026-W00', '2026-W00', now), 'week 0');
  const later = new Date('2027-02-01T00:00:00Z');
  assert.ok(validCohort('2026-W53', '2026-W50', later), '2026 has 53 ISO weeks');
  assert.ok(!validCohort('2027-W53', '2026-W50', new Date('2028-06-01T00:00:00Z')), '2027 has 52');
  assert.ok(!validCohort('2026-w51', '2026-W50', now));
  assert.ok(!validCohort('Existing', '2026-W50', now));
});

test('a Mac a minute fast at the week boundary is counted', async () => {
  const f = fakeEnv();
  const sundayNight = new Date('2026-12-20T23:59:30Z'); // last minute of 2026-W51 in UTC
  const res = await handle(post({ event: 'first_mark', channel: 'direct', cohort: '2026-W52' }), f.env, sundayNight);
  assert.equal(res.status, 204);
  assert.deepEqual([...f.table], [['first_mark|direct|2026-W52', 1]]);
});

test('a valid count is stored as a running total and answers 204', async () => {
  const f = fakeEnv();
  const body = { event: 'first_mark', channel: 'store', cohort: '2026-W51' };
  for (let i = 0; i < 2; i++) {
    const res = await handle(post(body), f.env, now);
    assert.equal(res.status, 204);
    assert.equal(await res.text(), '');
  }
  assert.equal((await handle(post({ event: 'second_day', channel: 'direct', cohort: 'existing' }), f.env, now)).status, 204);
  assert.equal((await handle(post({ event: 'opted_in', channel: 'store', cohort: '2026-W50' }), f.env, now)).status, 204);
  assert.deepEqual([...f.table], [['first_mark|store|2026-W51', 2], ['second_day|direct|existing', 1], ['opted_in|store|2026-W50', 1]]);
  assert.ok(f.calls.every((c) => c.args.length === 3), 'only event, channel, and cohort reach the database');
  assert.deepEqual(f.limits[0], { key: '192.0.2.1' }, 'the rate limit is keyed by IP');
});

test('every event is accepted from Mac and iOS channels', async () => {
  const f = fakeEnv();
  for (const event of ['opted_in', 'first_mark', 'second_day', 'first_finish', 'first_camera', 'first_photos']) {
    for (const channel of ['store', 'direct', 'ios']) {
      assert.equal((await handle(post({ event, channel, cohort: '2026-W51' }), f.env, now)).status, 204, `${event} ${channel}`);
    }
  }
  assert.equal(f.table.size, 18);
});

test('the table allows exactly the events and channels the handler accepts', () => {
  const schema = readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');
  const list = (column) => [...schema.match(new RegExp(`CHECK \\(${column} IN \\(([^)]*)`))[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(list('event'), [...events]);
  assert.deepEqual(list('channel'), [...channels]);
});

test('bad input answers 400 and stores nothing', async () => {
  const f = fakeEnv();
  const ok = { event: 'first_mark', channel: 'store', cohort: '2026-W51' };
  const bad = [
    'not json',
    '[]',
    'null',
    JSON.stringify({ ...ok, event: 'opened' }),
    JSON.stringify({ ...ok, event: 'opted_out' }),
    JSON.stringify({ ...ok, channel: 'homebrew' }),
    JSON.stringify({ ...ok, cohort: '2026-W53' }),
    JSON.stringify({ ...ok, cohort: '2026-W49' }),
    JSON.stringify({ ...ok, cohort: 51 }),
    JSON.stringify({ ...ok, version: '1.15' }),
    JSON.stringify({ event: 'first_mark', channel: 'store' }),
    JSON.stringify({ ...ok, cohort: `2026-W51${' '.repeat(300)}` }),
  ];
  for (const body of bad) assert.equal((await handle(post(body), f.env, now)).status, 400, body.slice(0, 60));
  assert.equal((await handle(post(ok, { 'Content-Type': 'text/plain' }), f.env, now)).status, 400, 'browser-simple content type');
  const bytes = new Uint8Array([0x7b, 0xff, 0x7d]);
  assert.equal((await handle(new Request(`${url}/v1/count`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: bytes }), f.env, now)).status, 400, 'not UTF-8');
  assert.equal(f.table.size, 0);
});

test('bodies over 256 bytes are rejected, with or without Content-Length', async () => {
  const f = fakeEnv();
  const big = JSON.stringify({ event: 'first_mark', channel: 'store', cohort: '2026-W51', pad: 'x'.repeat(260) });
  assert.equal((await handle(post(big), f.env, now)).status, 400);
  const stream = new ReadableStream({ start(c) { c.enqueue(new TextEncoder().encode(big)); c.close(); } });
  const req = new Request(`${url}/v1/count`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: stream, duplex: 'half' });
  assert.equal((await handle(req, f.env, now)).status, 400);
  assert.equal(f.table.size, 0);
});

test('other methods and paths are refused; the rate limit answers 429', async () => {
  const f = fakeEnv();
  assert.equal((await handle(new Request(`${url}/v1/count`), f.env, now)).status, 405);
  assert.equal((await handle(new Request(`${url}/v1/count`, { method: 'OPTIONS' }), f.env, now)).status, 405);
  assert.equal((await handle(new Request(`${url}/`), f.env, now)).status, 404);
  const limited = fakeEnv({ allow: false });
  assert.equal((await handle(post({ event: 'first_mark', channel: 'store', cohort: '2026-W51' }), limited.env, now)).status, 429);
  assert.equal(limited.table.size, 0);
});

test('GET /v1/counts needs the read token and returns only the totals', async () => {
  const f = fakeEnv();
  await handle(post({ event: 'first_mark', channel: 'direct', cohort: '2026-W50' }), f.env, now);
  const get = (auth) => new Request(`${url}/v1/counts`, { headers: auth ? { Authorization: auth } : {} });
  assert.equal((await handle(get(), f.env, now)).status, 401);
  assert.equal((await handle(get('Bearer wrong'), f.env, now)).status, 401);
  const res = await handle(get('Bearer secret-read-token'), f.env, now);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await res.json(), { read_at: now.toISOString(), counts: [{ event: 'first_mark', channel: 'direct', cohort: '2026-W50', n: 1 }] });
  assert.equal((await handle(new Request(`${url}/v1/counts`, { method: 'POST' }), f.env, now)).status, 405);
});

test('missing configuration fails loudly instead of rejecting every count', async () => {
  const f = fakeEnv();
  await assert.rejects(handle(post({ event: 'first_mark', channel: 'store', cohort: 'existing' }), { ...f.env, LAUNCH_WEEK: undefined }, now), /LAUNCH_WEEK/);
  await assert.rejects(handle(new Request(`${url}/v1/counts`, { headers: { Authorization: 'Bearer x' } }), { ...f.env, READ_TOKEN_SHA256: undefined }, now), /READ_TOKEN_SHA256/);
});
