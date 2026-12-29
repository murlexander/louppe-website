// Louppe usage counts: a Cloudflare Worker that keeps running totals in D1 and nothing else.
// POST /v1/count  {"event","channel","cohort"} from the app, only after the user chose Share.
// Events: opted_in (chose Share), first_mark (first Yes/No), second_day (marked again on a later day within 30 days),
// first_finish (first finished job), first_camera (first camera or card), first_photos (first Apple Photos, Mac only).
// GET  /v1/counts with "Authorization: Bearer <read token>" for the private stats collector; the Worker stores only its SHA-256.
// The request's IP address, headers, and time are never stored; the per-IP rate limit is kept by
// Cloudflare's rate-limiting binding, not here. See README.md.

export const events = new Set(['opted_in', 'first_mark', 'second_day', 'first_finish', 'first_camera', 'first_photos']);
export const channels = new Set(['store', 'direct', 'ios']);
export const maxBodyBytes = 256;

const pad = (n) => String(n).padStart(2, '0');

// ISO 8601 week of a date in UTC, as "YYYY-Www".
export function isoWeek(date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const year = d.getUTCFullYear();
  const week = Math.ceil(((d - Date.UTC(year, 0, 1)) / 86400000 + 1) / 7);
  return `${year}-W${pad(week)}`;
}

const weeksInYear = (year) => Number(isoWeek(new Date(Date.UTC(year, 11, 28))).slice(6));

// A cohort is "existing" or a real ISO week from the launch week to the week after the current UTC week,
// so a Mac whose clock runs a little fast at a week boundary is still counted.
export function validCohort(cohort, launchWeek, now) {
  if (cohort === 'existing') return true;
  const m = /^(\d{4})-W(\d{2})$/.exec(cohort);
  if (!m) return false;
  const week = Number(m[2]);
  if (week < 1 || week > weeksInYear(Number(m[1]))) return false;
  return cohort >= launchWeek && cohort <= isoWeek(new Date(now.getTime() + 7 * 86400000));
}

// Reads at most `limit` bytes; returns null when the body is longer.
async function readCapped(request, limit) {
  const declared = request.headers.get('content-length');
  if (declared !== null && Number(declared) > limit) return null;
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const c of chunks) {
    bytes.set(c, offset);
    offset += c.byteLength;
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

// Returns {event, channel, cohort} or null. Exactly these three keys, each a valid value.
export function parseCount(text, launchWeek, now) {
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return null;
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const keys = Object.keys(body).sort();
  if (keys.join(',') !== 'channel,cohort,event') return null;
  const { event, channel, cohort } = body;
  if (!events.has(event) || !channels.has(channel) || typeof cohort !== 'string') return null;
  if (!validCohort(cohort, launchWeek, now)) return null;
  return { event, channel, cohort };
}

// The Worker holds only the SHA-256 of the read token (var READ_TOKEN_SHA256, lowercase hex),
// so the token itself never leaves the stats Mac. Constant-time compare of the two digests.
async function tokenMatches(token, expectedHex) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token)));
  const hex = [...digest].map((b) => b.toString(16).padStart(2, '0')).join('');
  if (hex.length !== expectedHex.length) return false;
  let diff = 0;
  for (let i = 0; i < hex.length; i++) diff |= hex.charCodeAt(i) ^ expectedHex.charCodeAt(i);
  return diff === 0;
}

const empty = (status, headers = {}) => new Response(null, { status, headers: { 'Cache-Control': 'no-store', ...headers } });

export const upsertSql = 'INSERT INTO counts (event, channel, cohort, n) VALUES (?1, ?2, ?3, 1) '
  + 'ON CONFLICT (event, channel, cohort) DO UPDATE SET n = n + 1';
export const readSql = 'SELECT event, channel, cohort, n FROM counts ORDER BY event, channel, cohort';

export async function handle(request, env, now = new Date()) {
  const { pathname } = new URL(request.url);

  if (pathname === '/v1/count') {
    if (request.method !== 'POST') return empty(405, { Allow: 'POST' });
    if (!/^\d{4}-W\d{2}$/.test(env.LAUNCH_WEEK || '')) throw new Error('LAUNCH_WEEK var must be YYYY-Www');
    // A browser can't send application/json cross-origin without a CORS preflight, which this Worker
    // never answers, so web pages can't inflate the counts.
    if ((request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase() !== 'application/json') return empty(400);
    const { success } = await env.LIMITER.limit({ key: request.headers.get('cf-connecting-ip') || 'unknown' });
    if (!success) return empty(429);
    let text;
    try {
      text = await readCapped(request, maxBodyBytes);
    } catch {
      return empty(400); // not UTF-8
    }
    if (text === null) return empty(400);
    const count = parseCount(text, env.LAUNCH_WEEK, now);
    if (!count) return empty(400);
    await env.DB.prepare(upsertSql).bind(count.event, count.channel, count.cohort).run();
    return empty(204);
  }

  if (pathname === '/v1/counts') {
    if (request.method !== 'GET') return empty(405, { Allow: 'GET' });
    if (!/^[0-9a-f]{64}$/.test(env.READ_TOKEN_SHA256 || '')) throw new Error('READ_TOKEN_SHA256 var must be 64 lowercase hex characters');
    const auth = request.headers.get('authorization') || '';
    if (!auth.startsWith('Bearer ') || !(await tokenMatches(auth.slice(7), env.READ_TOKEN_SHA256))) return empty(401);
    const { results } = await env.DB.prepare(readSql).all();
    return new Response(JSON.stringify({ read_at: now.toISOString(), counts: results }), {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });
  }

  return empty(404);
}

export default {
  fetch: (request, env) => handle(request, env),
};
