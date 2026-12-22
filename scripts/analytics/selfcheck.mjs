#!/usr/bin/env node
// Marks a source suspect when a collection that reported ok still looks wrong:
//   - its window stopped advancing (a cached page, or a parser that no longer reads the dates);
//   - every figure is a multiple of 10 (the service returned a 10% sample);
//   - its newest day is zero although zero days are rare for it (the day is not processed yet).
// It only reports: no row is dropped or changed. ingest.mjs adds the result to summary.md.
// Usage: node scripts/analytics/selfcheck.mjs   → one line per source; reads the raw files, writes nothing.
import { daysBetween } from './lib.mjs';
import { parseEnvelope } from './parsers.mjs';

// Most days a healthy window may end before its collection date. Collections from November and December
// 2026 reached 1 (GA4, Cloudflare), 2 (App Store), and 3 (GitHub, Search Console); each has a day to spare,
// except GitHub, whose window kept advancing at 3.
const normalLag = { ga4: 2, cloudflare: 2, app_store: 3, app_store_reports: 3, github: 3, search_console: 4 };
// Google refreshes the page indexing report irregularly; healthy ones were up to 12 days old.
const indexingLag = 14;
const lagOf = (name, source) => (name === 'search-console-indexing' ? indexingLag : normalLag[source.split('/')[0]] ?? 3);

// Averages, ratios, and durations say nothing about sampling or empty days. new_stars has rows only for
// days with a star, and a rolling count covers 30 days.
const notCounts = /rate|ratio|ctr|position|average|duration|time|proceeds|_per_|^rolling_|^new_stars$|_below_threshold$|_ok$/;
const isCount = (r) => !notCounts.test(r.metric);

// Newest date the rows cover. Ordinary snapshots carry the collection date, so they always look current;
// the indexing snapshot carries Google's own update date. approx_range dates are derived from the
// collection date too.
const windowEnd = (rows) => rows
  .filter((r) => ['day', 'week', 'month', 'range'].includes(r.granularity) && r.metric !== 'new_stars' || /indexed_pages$/.test(r.metric))
  .reduce((end, r) => (r.period_end > end ? r.period_end : end), '');

// collections: [{ day, rows }], oldest first. The end reached so far, because some collectors save only new days.
function stalled(collections, lag) {
  const newest = collections.at(-1).day;
  let end = '', since = '';
  for (const { day, rows } of collections) {
    const e = windowEnd(rows);
    if (e > end) [end, since] = [e, day];
  }
  // Two runs within a day can meet the same window, and a late window is normal while it is within the lag.
  if (!end || daysBetween(since, newest) < 2 || daysBetween(end, newest) <= lag) return null;
  return `window has not advanced since ${since}: still ends ${end}, ${daysBetween(end, newest)} days before the ${newest} collection`;
}

// Real counts can be round by chance, so this needs five non-zero figures and four different metric and
// value pairs: a day with one visitor repeats a single number in every breakdown. Zeros prove nothing.
function sampled({ rows }) {
  const figures = rows.filter((r) => r.granularity !== 'snapshot' && isCount(r) && r.value !== 0);
  if (figures.length < 5 || new Set(figures.map((r) => `${r.metric}|${r.value}`)).size < 4) return null;
  return figures.every((r) => r.value % 10 === 0) ? `all ${figures.length} non-zero figures are multiples of 10, which suggests sampling` : null;
}

// The chance that a run of `run` zero days is real, from up to 28 earlier days: the larger of the share of
// days with 0 or 1 and what the median day predicts (Poisson). Where one event a day is ordinary, so is none,
// and a few busy days don't change that. Such a source needs several zero days in a row.
function zeroChance(earlier, run) {
  const quiet = earlier.filter((v) => v <= 1).length;
  const sorted = [...earlier].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  return Math.max((quiet + 0.5) / (earlier.length + 1), Math.exp(-median)) ** run;
}

function emptyNewestDay(collections) {
  const metrics = new Map();
  for (const { day, rows } of collections) {
    for (const r of rows) {
      // The collection date itself is an unfinished day.
      if (r.granularity !== 'day' || r.dimension || !isCount(r) || r.period_start >= day) continue;
      if (!metrics.has(r.metric)) metrics.set(r.metric, new Map());
      metrics.get(r.metric).set(r.period_start, r.value); // the newest collection wins
    }
  }
  const newest = [...metrics.values()].flatMap((days) => [...days.keys()]).sort().at(-1);
  const current = [...metrics.values()].filter((days) => days.has(newest));
  // One non-zero total shows the day was processed.
  if (!newest || current.some((days) => days.get(newest) !== 0)) return null;
  for (const days of current) {
    const values = [...days].sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => v);
    const run = values.length - 1 - values.findLastIndex((v) => v !== 0);
    const earlier = values.slice(0, -run).slice(-28);
    if (earlier.length >= 7 && zeroChance(earlier, run) < 0.05) {
      return `newest day ${newest} is zero${run > 1 ? ` (${run} zero days in a row)` : ''}, but ${earlier.filter((v) => v === 0).length} of the ${earlier.length} days before were`;
    }
  }
  return null;
}

// All raw envelopes → [{ name, source, reasons }], one entry per raw file name and metrics source; no
// reasons means pass. A name whose newest collection failed is left out: its status already says so. One-off
// custom ranges (dates in the name) and hand-written receipts are never collected again, so they are left out too.
export function selfcheck(envelopes) {
  const names = new Map();
  for (const { path, env } of envelopes) {
    const name = env.name || env.source;
    if (!name || !env.status || !env.collected_at || /\d{4}-\d{2}-\d{2}_\d{4}-\d{2}-\d{2}/.test(name)) continue;
    if (!names.has(name)) names.set(name, []);
    names.get(name).push({ path, env });
  }
  const results = [];
  for (const [name, list] of [...names].sort(([a], [b]) => a.localeCompare(b))) {
    list.sort((a, b) => a.env.collected_at.localeCompare(b.env.collected_at));
    const usable = (env) => ['ok', 'partial'].includes(env.status);
    if (!usable(list.at(-1).env)) continue;
    const collections = list.filter(({ env }) => usable(env)).map(({ path, env }) => ({ day: env.collected_at.slice(0, 10), rows: parseEnvelope(env, path) }));
    for (const source of [...new Set(collections.flatMap(({ rows }) => rows.map((r) => r.source)))].sort()) {
      const own = collections.map(({ day, rows }) => ({ day, rows: rows.filter((r) => r.source === source) }));
      results.push({ name, source, reasons: [stalled(own, lagOf(name, source)), sampled(own.at(-1)), emptyNewestDay(own)].filter(Boolean) });
    }
  }
  return results;
}

// "github (louppe-website): window has…", naming the repository when a raw file holds more than one.
export const describeSuspect = ({ name, source, reasons }) => `${name}${source.includes('/') ? ` (${source.split('/')[1]})` : ''}: ${reasons.join('; ')}`;

if (import.meta.url === `file://${process.argv[1]}`) {
  const { readRaw } = await import('./ingest.mjs');
  for (const r of selfcheck(readRaw())) console.log(r.reasons.length ? `suspect  ${describeSuspect(r)}` : `pass     ${describeSuspect({ ...r, reasons: [] }).replace(/: $/, '')}`);
}
