#!/usr/bin/env node
// Lists the browser-collected sources that are missing, not ok (failed, partial, signed_out), truncated,
// or at least --days old (default 5, in local days). The run every 48 h therefore refreshes them every
// third run (about 6 days, never more than 7) and retries failures on the next run.
// Optional sources (the App Store Connect dashboard) are listed apart: try them once, and a signed_out
// result is expected. The API reports cover the Store funnel; only the dashboard adds web referrer, app
// referrer, and campaign (ct) breakdowns, which aren't worth a daily sign-in (Alex, 2026-12-08).
// Usage: node scripts/analytics/due.mjs [--days 5]   → JSON {due:[{name,reason,run}], optional:[…], fresh:[…]}
import { daysBetween, localDate } from './lib.mjs';
import { readRaw } from './ingest.mjs';

// Each expected raw file and the snippet call that produces it.
export const browserSources = {
  'app-store-connect': ['app-store-connect', {}],
  'ga4-traffic-last7+prev7': ['ga4', { report: 'traffic', ranges: ['last7', 'prev7'] }],
  'ga4-traffic-last28+lifetime': ['ga4', { report: 'traffic', ranges: ['last28', 'lifetime'] }],
  // The download dashboard loads its custom-parameter cards slowly (two ranges took 20–30 s on 28–30 Nov).
  'ga4-download-last7+prev7': ['ga4', { report: 'download', ranges: ['last7', 'prev7'], budgetMs: 45000 }],
  'ga4-download-last28+lifetime': ['ga4', { report: 'download', ranges: ['last28', 'lifetime'], budgetMs: 45000 }],
  'ga4-landing-last28': ['ga4', { report: 'landing', ranges: ['last28'] }],
  'ga4-countries-last28': ['ga4', { report: 'countries', ranges: ['last28'] }],
  'ga4-events-last28': ['ga4', { report: 'events', ranges: ['last28'] }],
  'ga4-pages-last28': ['ga4', { report: 'pages', ranges: ['last28'] }],
  'ga4-search-queries-last28': ['ga4', { report: 'search-queries', ranges: ['last28'] }],
  // 60+ country rows page past 12 s, so this one runs longer than a single evaluate (see the skill).
  'search-console-performance-3m-queries-pages-countries': ['search-console', { tabs: ['QUERIES', 'PAGES', 'COUNTRIES'], budgetMs: 40000 }],
  // 90+ day rows page past 12 s too (truncated on 14 Dec).
  'search-console-performance-3m-days': ['search-console', { tabs: ['DAYS'], budgetMs: 40000 }],
  'search-console-sitemaps': ['search-console', { view: 'sitemaps' }],
  'search-console-indexing': ['search-console', { view: 'indexing' }],
};

export const optionalSources = new Set(['app-store-connect']);

export function dueSources(envelopes, today = localDate(), maxAge = 5) {
  const latest = new Map();
  for (const { env } of envelopes) {
    const name = env.name || env.source;
    const prev = latest.get(name);
    if (!prev || (env.collected_at || '') >= (prev.collected_at || '')) latest.set(name, env);
  }
  const due = [], optional = [], fresh = [];
  for (const [name, [snippet, options]] of Object.entries(browserSources)) {
    const env = latest.get(name);
    const run = `node scripts/analytics/snippet.mjs ${snippet} '${JSON.stringify(options)}'`;
    const age = env?.collected_at ? daysBetween(localDate(new Date(env.collected_at)), today) : null;
    const reason = !env ? 'missing' : env.status !== 'ok' ? env.status : env.truncated ? 'truncated' : age >= maxAge ? `${age} days old` : null;
    if (!reason) fresh.push(name);
    else (optionalSources.has(name) ? optional : due).push({ name, reason, run });
  }
  return { today, maxAge, due, optional, fresh };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const i = process.argv.indexOf('--days');
  const maxAge = i > 0 ? Number(process.argv[i + 1]) : 5;
  console.log(JSON.stringify(dueSources(readRaw(), localDate(), maxAge), null, 2));
}
