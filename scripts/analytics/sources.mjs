// Every source by the name in its raw files: `collect` runs from the command line (collect.mjs), `parse` turns
// a raw envelope into rows. Sources without `collect` come from the browser snippets (snippet.mjs, save.mjs).
import { readRaw } from './lib.mjs';
import { collectAppCounts, parseAppCounts } from './sources/app-counts.mjs';
import { parseAppStoreConnect } from './sources/app-store-connect.mjs';
import { collectAppStoreReports, knownInstances, parseAppStoreReports } from './sources/app-store-reports.mjs';
import { collectCloudflare, exactCloudflareDays, parseCloudflare } from './sources/cloudflare.mjs';
import { parseGa4 } from './sources/ga4.mjs';
import { collectGithub, parseGithub } from './sources/github.mjs';
import { collectItunes, parseItunes } from './sources/itunes.mjs';
import { parseDiscoveryReview } from './sources/receipts.mjs';
import { parseSearchConsole } from './sources/search-console.mjs';

export const sources = {
  github: { collect: collectGithub, parse: parseGithub },
  cloudflare: { collect: () => collectCloudflare({ exact: exactCloudflareDays(readRaw()) }), parse: parseCloudflare },
  itunes: { collect: collectItunes, parse: parseItunes },
  'app-store-reports': { collect: () => collectAppStoreReports({ known: knownInstances(readRaw()) }), parse: parseAppStoreReports },
  'app-counts': { collect: () => collectAppCounts(), parse: parseAppCounts },
  'app-store-connect': { parse: parseAppStoreConnect },
  ga4: { parse: parseGa4 },
  'search-console': { parse: parseSearchConsole },
};

// origin: the raw file's path in the store.
export function parseEnvelope(env, origin) {
  // Hand-written receipts and GitHub snapshots from before the collectors have no source or status.
  if (env.recorded_at && (env.ga4 || env.search_console || env.app_store)) return parseDiscoveryReview(env, origin);
  if (env.recorded_at && env.repos) return parseGithub(env, origin);
  if (!['ok', 'partial'].includes(env.status)) return [];
  return sources[env.source]?.parse(env, origin) ?? [];
}
