// The app's optional usage counts (workers/louppe-counts): running totals per event, channel, and cohort.
// Only people who chose Share are counted.
import { envelope, keychain } from '../lib.mjs';
import { rowMaker } from '../rows.mjs';

export const countsUrl = 'https://louppe-counts.alex-markin.com/v1/counts';
const service = 'louppe-counts';

// Reads the totals through the Worker's token-protected GET. The Cloudflare analytics token can't read D1.
export async function collectAppCounts({ get = fetch, token = keychain(service, 'read-token') } = {}) {
  if (!token) return envelope('app-counts', { status: 'skipped', error: `Keychain service "${service}" lacks account "read-token"` });
  const res = await get(countsUrl, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error(`app counts HTTP ${res.status}`);
  const body = await res.json();
  if (!Array.isArray(body.counts)) throw new Error('app counts response has no counts list');
  const counts = body.counts.map(({ event, channel, cohort, n }) => ({ event, channel, cohort, n }));
  return envelope('app-counts', { options: { url: countsUrl }, data: { read_at: body.read_at, counts } });
}

// Totals at read time: one row per event and "<channel> <cohort>", plus each event's total.
export function parseAppCounts(env, origin) {
  const make = rowMaker({ ...env, source: 'app_counts' }, origin);
  const day = (env.data.read_at || env.collected_at).slice(0, 10);
  const snap = { granularity: 'snapshot', period_start: day, period_end: day };
  const rows = [];
  const totals = new Map();
  for (const { event, channel, cohort, n } of env.data.counts) {
    rows.push(make({ ...snap, metric: event, dimension: 'channel_cohort', dimension_value: `${channel} ${cohort}`, value: n }));
    totals.set(event, (totals.get(event) || 0) + n);
  }
  for (const [metric, value] of totals) rows.push(make({ ...snap, metric, value }));
  return rows;
}
