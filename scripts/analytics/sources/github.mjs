// GitHub: stars, traffic, referrers, and release downloads, through the signed-in `gh`.
import { execFileSync } from 'node:child_process';
import { addDays, envelope } from '../lib.mjs';
import { rowMaker } from '../rows.mjs';

const githubRepos = ['murlexander/louppe-media-culler', 'murlexander/louppe-website'];

function gh(path, accept) {
  const args = ['api', '--paginate', '--slurp', path];
  if (accept) args.push('-H', `Accept: ${accept}`);
  const pages = JSON.parse(execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 64 << 20 }));
  return pages.length === 1 && !Array.isArray(pages[0]) ? pages[0] : pages.flat();
}

export async function collectGithub() {
  const repos = {};
  for (const repo of githubRepos) {
    const info = gh(`repos/${repo}`);
    const releases = gh(`repos/${repo}/releases?per_page=100`);
    repos[repo] = {
      stars: info.stargazers_count,
      forks: info.forks_count,
      watchers: info.subscribers_count,
      open_issues: info.open_issues_count,
      views: gh(`repos/${repo}/traffic/views`),
      clones: gh(`repos/${repo}/traffic/clones`),
      referrers: gh(`repos/${repo}/traffic/popular/referrers`),
      paths: gh(`repos/${repo}/traffic/popular/paths`),
      stargazers: gh(`repos/${repo}/stargazers?per_page=100`, 'application/vnd.github.star+json')
        .map((s) => ({ starred_at: s.starred_at })), // dates only; no usernames
      releases: releases.map((r) => ({
        tag: r.tag_name,
        published_at: r.published_at,
        assets: r.assets.map((a) => ({ name: a.name, download_count: a.download_count })),
      })),
    };
  }
  return envelope('github', { data: { repos } });
}

// Accepts the collector envelope ({data: {repos}}) and the older snapshot ({recorded_at, repos}).
export function parseGithub(env, origin) {
  const collected = env.collected_at || env.recorded_at;
  const repos = env.data?.repos || env.repos || {};
  const day = collected.slice(0, 10);
  const rows = [];
  for (const [full, r] of Object.entries(repos)) {
    const make = rowMaker({ collected_at: collected, source: `github/${full.split('/')[1]}` }, origin);
    const snap = { granularity: 'snapshot', period_start: day, period_end: day };
    for (const k of ['stars', 'forks', 'watchers']) if (r[k] != null) rows.push(make({ ...snap, metric: k, value: r[k] }));
    // Releases whose assets were deleted (v1.0–v1.10) have unknown downloads, not zero; the legacy
    // snapshot recorded those as 0, so its zeros are skipped too.
    const releases = r.releases
      ? r.releases.filter((x) => x.assets.length).map((x) => [x.tag, x.assets.reduce((n, a) => n + a.download_count, 0)])
      : Object.entries(r.release_downloads || {}).filter(([, v]) => v > 0);
    if (releases.length) {
      rows.push(make({ ...snap, metric: 'release_downloads', value: releases.reduce((n, [, v]) => n + v, 0) }));
      for (const [tag, v] of releases) rows.push(make({ ...snap, metric: 'release_downloads', dimension: 'release', dimension_value: tag, value: v }));
    }
    // Per asset, so installs (Louppe.zip) and Sparkle updates (Louppe-update.zip, from the release that
    // adds it) read apart. Legacy snapshots have no asset names.
    if (r.releases) {
      const perAsset = new Map();
      for (const x of r.releases) {
        for (const a of x.assets) {
          perAsset.set(a.name, (perAsset.get(a.name) || 0) + a.download_count);
          rows.push(make({ ...snap, metric: 'asset_downloads', dimension: 'release_asset', dimension_value: `${x.tag} ${a.name}`, value: a.download_count }));
        }
      }
      for (const [name, v] of perAsset) rows.push(make({ ...snap, metric: 'asset_downloads', dimension: 'asset', dimension_value: name, value: v }));
    }
    for (const [key, list, count, unique] of [['views', 'views', 'views', 'unique_visitors'], ['clones', 'clones', 'clones', 'unique_cloners']]) {
      const series = r[key]?.[list] || [];
      for (const p of series) {
        const d = p.timestamp.slice(0, 10);
        rows.push(make({ granularity: 'day', period_start: d, period_end: d, metric: count, value: p.count }));
        rows.push(make({ granularity: 'day', period_start: d, period_end: d, metric: unique, value: p.uniques }));
      }
    }
    // GitHub's 14 days are the days its views series lists (UTC, ending yesterday or earlier), not today-13…today.
    const listed = (r.views?.views || []).map((p) => p.timestamp.slice(0, 10)).sort();
    const window = { granularity: 'range', period_start: listed[0] || addDays(day, -14), period_end: listed.at(-1) || addDays(day, -1) };
    if (r.views?.count != null) {
      rows.push(make({ ...window, metric: 'views', value: r.views.count }));
      rows.push(make({ ...window, metric: 'unique_visitors', value: r.views.uniques }));
    }
    for (const ref of r.referrers || []) {
      rows.push(make({ ...window, metric: 'referrer_views', dimension: 'referrer', dimension_value: ref.referrer, value: ref.count }));
      rows.push(make({ ...window, metric: 'referrer_unique_visitors', dimension: 'referrer', dimension_value: ref.referrer, value: ref.uniques }));
    }
    for (const p of r.paths || []) rows.push(make({ ...window, metric: 'path_views', dimension: 'path', dimension_value: p.path, value: p.count }));
    if (r.stargazers) {
      const perDay = {};
      for (const s of r.stargazers) if (s.starred_at) perDay[s.starred_at.slice(0, 10)] = (perDay[s.starred_at.slice(0, 10)] || 0) + 1;
      for (const [d, n] of Object.entries(perDay)) rows.push(make({ granularity: 'day', period_start: d, period_end: d, metric: 'new_stars', value: n }));
    }
  }
  return rows;
}
