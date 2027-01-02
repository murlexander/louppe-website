// The public App Store lookup: version and ratings.
import { envelope } from '../lib.mjs';
import { rowMaker } from '../rows.mjs';

export async function collectItunes() {
  const url = 'https://itunes.apple.com/lookup?id=6820131477';
  const res = await fetch(url);
  if (!res.ok) throw new Error(`iTunes lookup HTTP ${res.status}`);
  const body = await res.json();
  const app = body.results?.[0];
  if (!app) throw new Error('iTunes lookup returned no app');
  const keep = ['trackName', 'version', 'currentVersionReleaseDate', 'releaseDate', 'userRatingCount',
    'averageUserRating', 'userRatingCountForCurrentVersion', 'averageUserRatingForCurrentVersion',
    'price', 'minimumOsVersion', 'primaryGenreName', 'trackViewUrl'];
  return envelope('itunes', { options: { url }, data: Object.fromEntries(keep.filter((k) => k in app).map((k) => [k, app[k]])) });
}

export function parseItunes(env, origin) {
  const make = rowMaker({ ...env, source: 'itunes' }, origin);
  const day = env.collected_at.slice(0, 10);
  const snap = { granularity: 'snapshot', period_start: day, period_end: day };
  const a = env.data;
  const rows = [make({ ...snap, metric: 'user_rating_count', value: a.userRatingCount ?? 0 })];
  if (a.userRatingCount > 0 && a.averageUserRating != null) rows.push(make({ ...snap, metric: 'average_user_rating', value: a.averageUserRating }));
  if (a.version) rows.push(make({ ...snap, metric: 'current_version', dimension: 'version', dimension_value: a.version, value: 1 }));
  return rows;
}
