// The long-format rows of metrics.csv, and the helpers that the parsers in sources/ share.
// Row: { collected_at, source, granularity, period_start, period_end, metric, dimension, dimension_value, value, origin }
// granularity: day | week | month | range | snapshot | approx_range (receipt figures whose exact window is unknown).
// Percentages stay 0-100; durations are seconds.

export const columns = ['collected_at', 'source', 'granularity', 'period_start', 'period_end', 'metric', 'dimension', 'dimension_value', 'value', 'origin'];

const months = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
export const icons = /[-]/g;

export const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
export const snake = (s) => String(s).replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();

// "Nov 1, 2026" or "September 22, 2026" -> 2026-11-01
export function parseLongDate(s) {
  const m = /([A-Za-z]{3})[a-z]*\.? (\d{1,2}), (\d{4})/.exec(s);
  if (!m || !months[m[1].toLowerCase()]) return null;
  return `${m[3]}-${String(months[m[1].toLowerCase()]).padStart(2, '0')}-${m[2].padStart(2, '0')}`;
}

// "10/23/26" -> 2026-10-23
export function parseShortDate(s) {
  const m = /(\d{1,2})\/(\d{1,2})\/(\d{2,4})/.exec(s);
  if (!m) return null;
  const y = m[3].length === 2 ? `20${m[3]}` : m[3];
  return `${y}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`;
}

// GA/SC cell -> number: "24 (80%)" 24, "46.67%" 46.67, "1m 5s" 65, "1,234" 1234, "1.52K" 1520, "—" null.
const scale = { K: 1e3, M: 1e6, B: 1e9 };
export function parseNumber(cell) {
  const s = String(cell ?? '').replace(icons, '').trim();
  if (!s || /^[—–-]$/.test(s)) return null;
  const dur = /^(?:(\d+)h\s*)?(?:(\d+)m\s*)?(?:(\d+(?:\.\d+)?)s)?$/.exec(s);
  if (dur && (dur[1] || dur[2] || dur[3])) return Number(dur[1] || 0) * 3600 + Number(dur[2] || 0) * 60 + Number(dur[3] || 0);
  const m = /^[^\d-]*(-?[\d,]*\.?\d+)\s*([KMB](?![a-z]))?/.exec(s);
  return m ? Math.round(Number(m[1].replaceAll(',', '')) * (scale[m[2]] || 1) * 1e6) / 1e6 : null;
}

// Range rows that add up day rows per metric and breakdown; windowOf(row) gives the range's { start, end }.
export function sumDays(days, windowOf) {
  const sums = new Map();
  for (const r of days) {
    const key = [r.metric, r.dimension, r.dimension_value].join('\u0001');
    const sum = sums.get(key);
    if (sum) {
      sum.value += r.value;
      if (r.collected_at > sum.collected_at) sum.collected_at = r.collected_at;
    } else {
      const { start, end } = windowOf(r);
      sums.set(key, { ...r, granularity: 'range', period_start: start, period_end: end, origin: `derived from ${r.source} day rows` });
    }
  }
  return [...sums.values()];
}

export function rowMaker(env, origin) {
  return (r) => ({ collected_at: env.collected_at, source: env.source, dimension: '', dimension_value: '', origin, ...r });
}
