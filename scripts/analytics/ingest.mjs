#!/usr/bin/env node
// Rebuilds metrics.csv from every <analytics>/raw/<date>/*.json (see lib.mjs; deduplicated, newest
// collection wins) and regenerates summary.md. Raw files are the record: metrics.csv is derived, so a
// parser fix applies to all earlier collections. Usage: node scripts/analytics/ingest.mjs
import { join } from 'node:path';
import { dataDir, readRaw, writeAtomic } from './lib.mjs';
import { columns } from './rows.mjs';
import { describeSuspect, selfcheck } from './selfcheck.mjs';
import { parseEnvelope } from './sources.mjs';
import { finishStoreReports } from './sources/app-store-reports.mjs';
import { finishCloudflare } from './sources/cloudflare.mjs';
import { summarize } from './summary.mjs';

function toCsv(rows) {
  const cell = (v) => {
    const s = v == null ? '' : String(v);
    return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  return [columns.join(','), ...rows.map((r) => columns.map((c) => cell(r[c])).join(','))].join('\n') + '\n';
}

const rowKey = (r) => [r.source, r.granularity, r.period_start, /range/.test(r.granularity) ? r.period_end : '', r.metric, r.dimension, r.dimension_value].join('\u0001');

// One row per key: the newest collection wins.
function merge(rows) {
  const best = new Map();
  for (const r of rows) {
    const k = rowKey(r);
    const prev = best.get(k);
    if (!prev || r.collected_at >= prev.collected_at) best.set(k, r);
  }
  return [...best.values()].sort((a, b) => a.source.localeCompare(b.source) || a.metric.localeCompare(b.metric)
    || a.dimension.localeCompare(b.dimension) || a.period_start.localeCompare(b.period_start) || String(a.dimension_value).localeCompare(String(b.dimension_value)));
}

// All raw envelopes -> the rows of metrics.csv.
function buildRows(envelopes) {
  return merge(finishCloudflare(finishStoreReports(merge(envelopes.flatMap(({ path, env }) => parseEnvelope(env, path))))));
}

// The self-check only advises, so a failure in it must not stop the summary.
function runSelfcheck(envelopes) {
  try {
    return { suspects: selfcheck(envelopes).filter((r) => r.reasons.length) };
  } catch (error) {
    return { suspects: [], error: error.message };
  }
}

const envelopes = readRaw();
const rows = buildRows(envelopes);
const csvPath = join(dataDir, 'metrics.csv');
writeAtomic(csvPath, toCsv(rows));
const check = runSelfcheck(envelopes);
writeAtomic(join(dataDir, 'summary.md'), summarize(rows, envelopes, new Date(), check));
console.log(`${envelopes.length} raw files, ${rows.length} rows in ${csvPath}`);
console.log(join(dataDir, 'summary.md'));
for (const r of check.suspects) console.log(`suspect: ${describeSuspect(r)}`);
if (check.error) console.log(`self-check failed: ${check.error}`);
