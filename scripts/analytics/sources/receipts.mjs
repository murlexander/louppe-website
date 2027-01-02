import { addDays } from '../lib.mjs';

// Hand-written discovery-review receipts (analytics/receipts/discovery-review-*.json) recorded before the collectors existed.
export function parseDiscoveryReview(json, origin) {
  const date = json.recorded_at.slice(0, 10);
  const collected_at = `${date}T00:00:00.000Z`;
  const rows = [];
  const add = (source, granularity, period_start, period_end, metric, value, dimension = '', dimension_value = '') => {
    if (typeof value === 'number') rows.push({ collected_at, source, granularity, period_start, period_end, metric, dimension, dimension_value, value, origin });
  };
  const sm = (k) => k.replace(/\s*\/\s*/, ' / ');
  const g = json.ga4 || {};
  const span = (s) => /(\d{4}-\d{2}-\d{2}) to (\d{4}-\d{2}-\d{2})/.exec(s || '')?.slice(1);
  const r1 = span(g.range);
  if (r1) {
    for (const k of ['sessions', 'engaged_sessions', 'key_events']) add('ga4', 'range', ...r1, k, g[k]);
    for (const [k, v] of Object.entries(g.channels || {})) add('ga4', 'range', ...r1, 'sessions', v, 'session_primary_channel_group', k);
    for (const [k, v] of Object.entries(g.views_by_page || {})) add('ga4', 'range', ...r1, 'views', v, 'page_path_and_screen_class', k);
  }
  const life = span(g.range_lifetime);
  if (life) {
    add('ga4', 'range', ...life, 'total_users', g.users);
    add('ga4', 'range', ...life, 'sessions', g.sessions);
    add('ga4', 'range', ...life, 'views', g.page_views);
    for (const [k, v] of Object.entries(g.source_medium_sessions || {})) add('ga4', 'range', ...life, 'sessions', v, 'session_source_medium', sm(k));
    const dl = g.louppe_download || {};
    add('ga4', 'range', ...life, 'louppe_download_event_count', dl.events);
    add('ga4', 'range', ...life, 'louppe_download_total_users', dl.users);
    for (const [card, dim] of [['method', 'download_method'], ['placement', 'download_placement'], ['country', 'country']]) {
      for (const [k, v] of Object.entries(dl[card] || {})) add('ga4', 'range', ...life, 'louppe_download_event_count', v, dim, k);
    }
    for (const [k, v] of Object.entries(g.users_by_country_top || {})) add('ga4', 'range', ...life, 'active_users', v, 'country', k);
  }
  const r28 = /^(\d{4}-\d{2}-\d{2}) to (\d{4}-\d{2}-\d{2}): (\d+) sessions, (\d+) users, (\d+) key events/.exec(g.range_28d || '');
  if (r28) {
    add('ga4', 'range', r28[1], r28[2], 'sessions', Number(r28[3]));
    add('ga4', 'range', r28[1], r28[2], 'total_users', Number(r28[4]));
    add('ga4', 'range', r28[1], r28[2], 'key_events', Number(r28[5]));
  }
  const sc = json.search_console || {};
  const approx = (days) => [addDays(date, -days - 1), addDays(date, -2)];
  for (const [k, days] of [['last_3_months', 92], ['last_28_days', 28]]) {
    const b = sc[k];
    if (!b) continue;
    for (const m of ['clicks', 'impressions']) add('search_console', 'approx_range', ...approx(days), m, b[m]);
    add('search_console', 'approx_range', ...approx(days), 'position', b.avg_position);
  }
  for (const [page, [clicks, impressions]] of Object.entries(sc.pages_with_impressions || {})) {
    const url = `https://louppe.eu${page}`;
    add('search_console', 'approx_range', ...approx(92), 'clicks', clicks, 'page', url);
    add('search_console', 'approx_range', ...approx(92), 'impressions', impressions, 'page', url);
  }
  const gh = json.github || {};
  const repo = 'github/louppe-media-culler';
  for (const k of ['stars', 'forks']) add(repo, 'snapshot', date, date, k, gh[k]);
  add(repo, 'approx_range', addDays(date, -14), addDays(date, -1), 'views', gh.views_14d);
  add(repo, 'approx_range', addDays(date, -14), addDays(date, -1), 'unique_visitors', gh.unique_14d);
  for (const [k, v] of Object.entries(gh.referrers || {})) add(repo, 'approx_range', addDays(date, -14), addDays(date, -1), 'referrer_views', v, 'referrer', k);
  const tags = Object.entries(gh).filter(([k, v]) => /^v[\d.]+_zip_downloads$/.test(k) && v > 0);
  for (const [k, v] of tags) add(repo, 'snapshot', date, date, 'release_downloads', v, 'release', k.replace('_zip_downloads', ''));
  if (tags.length) add(repo, 'snapshot', date, date, 'release_downloads', tags.reduce((n, [, v]) => n + v, 0));
  const as = json.app_store || {};
  const ar = span(as.range?.replace(/ \(.*/, ''));
  if (ar) {
    const m = { first_time_downloads: 'units', redownloads: 'redownloads', updates: 'updates', impressions: 'impressions_total', product_page_views: 'page_view_count' };
    for (const [k, metric] of Object.entries(m)) add('app_store', 'range', ...ar, metric, as[k]);
    for (const [k, v] of Object.entries(as.by_source || {})) add('app_store', 'range', ...ar, 'units', v.downloads, 'source', k);
    for (const [k, v] of Object.entries(as.web_referrer_domains || {})) add('app_store', 'range', ...ar, 'units', v, 'domain_referrer', k);
    for (const [k, v] of Object.entries(as.top_storefronts || {})) add('app_store', 'range', ...ar, 'units', v, 'storefront', k);
  }
  if (typeof as.ratings === 'number') add('itunes', 'snapshot', date, date, 'user_rating_count', as.ratings);
  return rows;
}
