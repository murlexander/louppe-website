// GA4 reports, read by browser/ga4.js as visible page text.
import { icons, parseNumber, rowMaker, slug } from '../rows.mjs';

const skipHeader = (h) => /revenue|^actions$/i.test(h);

// GA4 explorer table text (one page) -> { dimension, metrics, totals, rows: [{ value, values }] }
function parseGa4Table(text) {
  const t = text.replace(icons, '');
  const idx = t.indexOf('\nIndex\n');
  const totalsAt = t.indexOf('Empty Summary Totals cell for Index column');
  if (idx < 0 || totalsAt < 0) return null;
  const headText = t.slice(idx + 7, t.lastIndexOf('Empty Summary Totals cell for', totalsAt - 1) > idx ? t.lastIndexOf('Empty Summary Totals cell for', totalsAt - 1) : totalsAt);
  const headers = headText.split(/\n\t\n/).map((seg) => seg.split('\n').map((l) => l.trim()).find(Boolean)).filter(Boolean);
  const [dimension, ...metrics] = headers;
  const afterTotals = t.slice(totalsAt);
  const rowStart = afterTotals.search(/\n\n\t?1\t/);
  const totalsText = (rowStart < 0 ? afterTotals : afterTotals.slice(0, rowStart)).replace(/^.*?\tTotal\t/s, '');
  const totals = totalsText.split(/\n\t\n/).map((seg) => {
    const lines = seg.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines[0]?.startsWith('Empty Summary Totals cell for')) return lines[1] ?? null;
    return lines[0] ?? null;
  });
  const rows = [];
  if (rowStart >= 0) {
    for (const chunk of afterTotals.slice(rowStart).split(/\n\s*\n(?=\t?\d+\t)/)) {
      const row = chunk.replace(/^\n+/, '');
      if (!/^\t?\d+\t/.test(row)) continue;
      let value, cells;
      if (/^\t?\d+\t\n/.test(row)) {
        const lines = row.split('\n');
        value = lines[1].trim();
        cells = lines.slice(2).join('\t').replace(/^\t/, '').split('\t');
      } else {
        const parts = row.replace(/^\t/, '').split('\n')[0].split('\t');
        value = parts[1];
        cells = parts.slice(2);
      }
      rows.push({ value: value === '' ? '(empty)' : value, values: cells });
    }
  }
  return { dimension, metrics, totals, rows };
}

// GA4 event dashboard text -> { event, totals: {event_count, total_users}, cards: [{ dimension, rows: [[value, count, users]] }] }
function parseGa4EventDashboard(text) {
  const t = text.replace(icons, '');
  const lines = t.split('\n');
  const head = /\n([a-z0-9_]+)\nEvent count\n([\d.,]+)\nTotal users\n([\d.,]+)/.exec(t);
  const out = { event: head?.[1] || null, totals: head ? { event_count: parseNumber(head[2]), total_users: parseNumber(head[3]) } : {}, cards: [] };
  for (let i = 0; i < lines.length; i++) {
    const custom = lines[i] === 'CUSTOM PARAMETER\tEVENT COUNT\tTOTAL USERS';
    const country = lines[i] === 'COUNTRY\tEVENT COUNT';
    if (!custom && !country) continue;
    let title = country ? 'Country' : null;
    for (let j = i - 1; j >= 0 && !title; j--) if (lines[j] && !lines[j].startsWith('This card uses')) title = lines[j].trim();
    const card = { dimension: slug(title), rows: [] };
    let started = false;
    for (let j = i + 1; j < lines.length; j++) {
      const m = custom ? /^([^\t]+)\t([\d.,]+)\t([\d.,]+)$/.exec(lines[j]) : /^([^\t]+)\t([\d.,]+)$/.exec(lines[j]);
      if (m && !m[1].startsWith('(total)')) { started = true; card.rows.push([m[1], parseNumber(m[2]), custom ? parseNumber(m[3]) : null]); }
      else if (started && !lines[j].trim()) break;
    }
    out.cards.push(card);
  }
  return out;
}

export function parseGa4(env, origin) {
  const make = rowMaker({ ...env, source: 'ga4' }, origin);
  const rows = [];
  const dashboard = env.options?.report === 'download';
  for (const part of env.data || []) {
    const { start, end } = part.range;
    const base = { granularity: 'range', period_start: start, period_end: end };
    if (dashboard) {
      const d = parseGa4EventDashboard(part.pages.join('\n'));
      if (!d.event) continue;
      for (const [k, v] of Object.entries(d.totals)) if (v != null) rows.push(make({ ...base, metric: `${d.event}_${k}`, value: v }));
      for (const card of d.cards) {
        for (const [value, count, users] of card.rows) {
          rows.push(make({ ...base, metric: `${d.event}_event_count`, dimension: card.dimension, dimension_value: value, value: count }));
          if (users != null) rows.push(make({ ...base, metric: `${d.event}_total_users`, dimension: card.dimension, dimension_value: value, value: users }));
        }
      }
      continue;
    }
    const seen = new Set();
    for (const [p, page] of part.pages.entries()) {
      const table = parseGa4Table(page);
      if (!table) continue;
      const dim = slug(table.dimension);
      table.metrics.forEach((m, i) => {
        if (p > 0 || skipHeader(m)) return;
        const v = parseNumber(table.totals[i]);
        if (v != null) rows.push(make({ ...base, metric: slug(m), value: v }));
      });
      for (const r of table.rows) {
        if (seen.has(r.value)) continue;
        seen.add(r.value);
        table.metrics.forEach((m, i) => {
          if (skipHeader(m)) return;
          const v = parseNumber(r.values[i]);
          if (v != null) rows.push(make({ ...base, metric: slug(m), dimension: dim, dimension_value: r.value, value: v }));
        });
      }
    }
  }
  return rows;
}
