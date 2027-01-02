// Search Console reports, read by browser/search-console.js as visible page text.
import { addDays } from '../lib.mjs';
import { icons, parseLongDate, parseNumber, parseShortDate, rowMaker, slug } from '../rows.mjs';

const scDimensions = { QUERIES: 'query', PAGES: 'page', COUNTRIES: 'country', DEVICES: 'device', DAYS: 'date' };

// Search Console table text -> { metrics, rows: [[value, ...numbers]] }
function parseSearchConsoleTable(text) {
  const t = text.replace(icons, '');
  const end = t.indexOf('Rows per page');
  const body = end < 0 ? t : t.slice(0, end);
  const blocks = body.split(/\n\n/);
  const headerIdx = blocks.findIndex((b) => /\n\t\nClicks/.test(b) || /^\s*[^\n]+\n\t\nClicks/.test(b));
  const header = (blocks[headerIdx] || '').trim().split(/\n\t\n/).map((h) => h.trim());
  const metrics = header.slice(1).map(slug);
  const rows = [];
  for (const line of blocks.slice(headerIdx + 1).join('\n').split('\n')) {
    const cells = line.split('\t');
    if (cells.length < metrics.length + 1) continue;
    const values = cells.slice(-metrics.length);
    rows.push([cells.slice(0, -metrics.length).join('\t'), ...values.map(parseNumber)]);
  }
  return { metrics, rows };
}

export function parseSearchConsole(env, origin) {
  const make = rowMaker({ ...env, source: 'search_console' }, origin);
  const rows = [];
  const view = env.options?.view;
  const day = env.collected_at.slice(0, 10);
  for (const part of env.data || []) {
    const text = (part.text || '').replace(icons, '');
    if (view === 'sitemaps') {
      for (const line of text.split('\n')) {
        const c = line.split('\t');
        if (!/^https?:\/\//.test(c[0]) || c.length < 6) continue;
        const base = { granularity: 'snapshot', period_start: day, period_end: day, dimension: 'sitemap', dimension_value: c[0] };
        rows.push(make({ ...base, metric: 'sitemap_fetch_ok', value: /success/i.test(c[4]) ? 1 : 0 }));
        rows.push(make({ ...base, metric: 'sitemap_discovered_pages', value: parseNumber(c[5]) ?? 0 }));
      }
    } else if (view === 'indexing') {
      const updated = parseShortDate(/Last update:\s*([\d/]+)/.exec(text)?.[1] || '') || day;
      const base = { granularity: 'snapshot', period_start: updated, period_end: updated };
      const indexed = /\nIndexed\n(\d+)/.exec(text);
      const notIndexed = /\nNot indexed\n(\d+)/.exec(text);
      if (indexed) rows.push(make({ ...base, metric: 'indexed_pages', value: Number(indexed[1]) }));
      if (notIndexed) rows.push(make({ ...base, metric: 'not_indexed_pages', value: Number(notIndexed[1]) }));
      for (const m of text.matchAll(/\n([^\n\t]+)\t(Website|Google systems|Google)\t[\s\S]*?\n\t\t(\d+)/g)) {
        rows.push(make({ ...base, metric: 'not_indexed_pages', dimension: 'reason', dimension_value: m[1].trim(), value: Number(m[3]) }));
      }
    }
  }
  if (view !== 'performance') return rows;
  const totals = (env.data || []).find((p) => p.tab === 'TOTALS');
  const caption = /from ([A-Z][a-z]+ \d{1,2}, \d{4}) to ([A-Z][a-z]+ \d{1,2}, \d{4})/.exec(totals?.text || '');
  const range = { granularity: 'range', period_start: parseLongDate(caption?.[1] || ''), period_end: parseLongDate(caption?.[2] || '') };
  if (!range.period_start) Object.assign(range, { granularity: 'approx_range', period_start: addDays(day, -92), period_end: addDays(day, -2) });
  const t = (totals?.text || '').replace(icons, '');
  for (const [label, metric] of [['Total clicks', 'clicks'], ['Total impressions', 'impressions'], ['Average CTR', 'ctr'], ['Average position', 'position']]) {
    const m = new RegExp(`${label}\\n+([\\d.,]+[KMB]?%?)`).exec(t);
    if (m) rows.push(make({ ...range, metric, value: parseNumber(m[1]) }));
  }
  for (const part of env.data || []) {
    const dim = scDimensions[part.tab];
    if (!dim) continue;
    const seen = new Set();
    for (const page of part.pages || []) {
      const table = parseSearchConsoleTable(page);
      for (const [value, ...nums] of table.rows) {
        if (seen.has(value)) continue;
        seen.add(value);
        table.metrics.forEach((metric, i) => {
          if (nums[i] == null) return;
          if (dim === 'date') {
            const d = parseLongDate(value);
            if (d) rows.push(make({ granularity: 'day', period_start: d, period_end: d, metric, value: nums[i] }));
          } else rows.push(make({ ...range, metric, dimension: dim, dimension_value: value, value: nums[i] }));
        });
      }
    }
  }
  return rows;
}
