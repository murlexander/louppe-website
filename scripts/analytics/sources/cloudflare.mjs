// Cloudflare Web Analytics: every website visit, without cookies.
import { addDays, daysBetween, envelope, keychain, utcDate } from '../lib.mjs';
import { rowMaker, sumDays } from '../rows.mjs';

// The beacon went live on this day, about 05:50 CET; earlier days are unknown, not zero.
export const cloudflareSince = '2026-11-04';
const accountTag = 'f273a35c8f99d5f15f12fc44a35f150b';
const service = 'louppe-cloudflare-analytics';

// Asks the GraphQL Analytics API for the last 28 complete UTC days since the
// beacon went live. Windows longer than about a week come back 10% sampled (estimates in steps of 10 that
// can drop whole days), so each day is queried on its own and the parser rejects sampled groups.
function cloudflareQuery() {
  const group = (alias, dims, orderBy) => `
      ${alias}: rumPageloadEventsAdaptiveGroups(filter: $filter, limit: 1000, orderBy: [${orderBy}]) {
        count
        sum { visits }
        avg { sampleInterval }
        dimensions { ${dims} }
      }`;
  return `query LouppeWebAnalytics($account: String!, $filter: AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject!) {
  viewer {
    accounts(filter: { accountTag: $account }) {${group('byDate', 'date', 'date_ASC')}${group('byCountry', 'countryName', 'count_DESC')}${group('byReferer', 'refererHost', 'count_DESC')}${group('byPath', 'requestPath', 'count_DESC')}${group('byDevice', 'deviceType', 'count_DESC')}
    }
  }
}`;
}

// Days an earlier raw file already holds unsampled. Cloudflare samples older days even when queried alone,
// so those days are not queried again.
export function exactCloudflareDays(envelopes) {
  const exact = new Set();
  for (const { env } of envelopes) {
    if (env.source !== 'cloudflare' || !Array.isArray(env.data?.days)) continue;
    for (const d of env.data.days) {
      const groups = Object.values(d).filter(Array.isArray).flat();
      if (groups.length && groups.every((g) => g?.avg?.sampleInterval === 1)) exact.add(d.date);
    }
  }
  return exact;
}

export async function collectCloudflare({ now = new Date(), days = 28, post = fetch, token = keychain(service, 'api-token'), siteTag = keychain(service, 'site-tag'), exact = new Set() } = {}) {
  if (!token || !siteTag) {
    return envelope('cloudflare', {
      status: 'skipped',
      error: `Keychain service "${service}" lacks ${token ? '' : 'account "api-token" '}${siteTag ? '' : 'account "site-tag"'}`.trim(),
    });
  }
  const end = addDays(utcDate(now), -1);
  const start = [addDays(end, -(days - 1)), cloudflareSince].sort().at(-1);
  const options = { start, end, host: 'louppe.eu', per: 'utc-day' };
  const queryDay = async (date) => {
    try {
      const res = await post('https://api.cloudflare.com/client/v4/graphql', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: cloudflareQuery(), variables: {
          account: accountTag,
          filter: { AND: [{ date_geq: date, date_leq: date }, { siteTag }, { requestHost: 'louppe.eu' }, { bot: 0 }] },
        } }),
      });
      const body = await res.json().catch(() => ({ errors: [{ message: `HTTP ${res.status}, non-JSON body` }] }));
      const account = body.data?.viewer?.accounts?.[0];
      if (!res.ok || body.errors?.length || !account) {
        return { date, error: (body.errors || []).map((e) => e.message).join('; ') || (account ? `HTTP ${res.status}` : 'account not visible to token') };
      }
      return { date, ...account };
    } catch (error) {
      return { date, error: String(error.message || error) };
    }
  };
  const dates = [];
  for (let day = start; day <= end; day = addDays(day, 1)) if (!exact.has(day)) dates.push(day);
  const all = [];
  for (let i = 0; i < dates.length; i += 7) all.push(...await Promise.all(dates.slice(i, i + 7).map(queryDay)));
  const ok = all.filter((d) => !d.error);
  const sampled = ok.filter((d) => Object.values(d).flat().some((g) => (g?.avg?.sampleInterval ?? 1) !== 1)).map((d) => d.date);
  const problems = [...all.filter((d) => d.error).map((d) => `${d.date}: ${d.error}`), ...sampled.map((d) => `${d}: sampled`)];
  const status = dates.length && !ok.length ? 'failed' : problems.length ? 'partial' : 'ok';
  return envelope('cloudflare', { status, options, ...(problems.length ? { error: problems.slice(0, 5).join('; ') } : {}), data: { days: ok } });
}

const breakdowns = [['byCountry', 'country', 'countryName'], ['byReferer', 'referrer', 'refererHost'], ['byPath', 'path', 'requestPath'], ['byDevice', 'device', 'deviceType']];

// Envelopes from before 2026-11-09 held one 28-day query that Cloudflare answered with 10% sampled
// estimates, so they are ignored; the per-day collector (data.days) supersedes them. Day rows only, with
// their breakdowns: Cloudflare later samples even single days, so each raw file holds only days not yet
// collected exactly, and finishCloudflare derives the ranges from the merged days.
export function parseCloudflare(env, origin) {
  if (!Array.isArray(env.data?.days)) return [];
  const make = rowMaker({ ...env, source: 'cloudflare' }, origin);
  const start = [env.options.start, cloudflareSince].sort().at(-1);
  const { end } = env.options;
  const rows = [];
  for (const d of env.data.days) {
    if (d.date < start || d.date > end) continue;
    const groups = [d.byDate, ...breakdowns.map(([k]) => d[k])].flat().filter(Boolean);
    if (groups.some((g) => (g.avg?.sampleInterval ?? 0) !== 1)) continue; // sampled or unknown sampling
    const day = { granularity: 'day', period_start: d.date, period_end: d.date };
    const pv = (d.byDate || []).reduce((n, g) => n + g.count, 0);
    const v = (d.byDate || []).reduce((n, g) => n + (g.sum?.visits ?? 0), 0);
    rows.push(make({ ...day, metric: 'page_views', value: pv }), make({ ...day, metric: 'visits', value: v }));
    for (const [key, dim, field] of breakdowns) {
      const byValue = new Map();
      for (const g of d[key] || []) {
        const k = g.dimensions[field] || '(none)';
        const t = byValue.get(k) || { page_views: 0, visits: 0 };
        t.page_views += g.count;
        t.visits += g.sum?.visits ?? 0;
        byValue.set(k, t);
      }
      for (const [dimension_value, t] of byValue) for (const [metric, value] of Object.entries(t)) rows.push(make({ ...day, metric, dimension: dim, dimension_value, value }));
    }
  }
  return rows;
}

// Range totals and breakdowns over the latest up-to-28 merged Cloudflare days, only when every day of the
// window is exact; a gap ends the window just after it.
export function finishCloudflare(rows) {
  const totals = rows.filter((r) => r.source === 'cloudflare' && r.granularity === 'day' && !r.dimension && r.metric === 'visits');
  const days = new Set(totals.map((r) => r.period_start));
  const end = [...days].sort().at(-1);
  if (!end) return rows;
  let start = end;
  while (daysBetween(start, end) < 27 && addDays(start, -1) >= cloudflareSince && days.has(addDays(start, -1))) start = addDays(start, -1);
  const exact = rows.filter((r) => r.source === 'cloudflare' && r.granularity === 'day' && r.period_start >= start && r.period_start <= end);
  return [...rows, ...sumDays(exact, () => ({ start, end }))];
}
