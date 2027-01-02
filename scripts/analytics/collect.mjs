#!/usr/bin/env node
// Collects the command-line sources into <analytics>/raw/<date>/<source>.json (see lib.mjs).
// Usage: node scripts/analytics/collect.mjs [github] [cloudflare] [itunes] [app-store-reports] [app-counts]   (default: all)
// A failed or skipped source is still written, with its status and reason, so
// ingest and the summary report it instead of treating it as zero.
import { envelope, writeRaw } from './lib.mjs';
import { sources } from './sources.mjs';

const known = Object.keys(sources).filter((name) => sources[name].collect);
const names = process.argv.slice(2).length ? process.argv.slice(2) : known;
for (const name of names) {
  if (!known.includes(name)) throw new Error(`Unknown source ${name}; use ${known.join(', ')}`);
  let payload;
  try {
    payload = await sources[name].collect();
  } catch (error) {
    payload = envelope(name, { status: 'failed', error: String(error.message || error).split('\n')[0] });
  }
  if (payload.status !== 'ok') process.exitCode = 1;
  console.log(`${name}: ${payload.status}${payload.error ? ` (${payload.error})` : ''} -> ${writeRaw(payload)}`);
}
