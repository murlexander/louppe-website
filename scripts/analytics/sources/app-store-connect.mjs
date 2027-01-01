// The App Store Connect dashboard, read by browser/app-store-connect.js.
import { addDays } from '../lib.mjs';
import { rowMaker, snake } from '../rows.mjs';

// Apple returns zeros for days it has not processed yet (1–2 days). The last processed day is the last
// day with any non-zero daily total in that family; later days are left out (unknown, not zero) and
// ranges end there. Store-funnel figures and opt-in usage figures are processed separately.
const usageMeasures = new Set(['installs', 'sessions', 'activeDevices', 'rollingActiveDevices', 'uninstalls', 'crashes']);
const familyOf = (measure) => (usageMeasures.has(measure) ? 'usage' : 'store');

function lastProcessedDays(env) {
  const { end } = env.options || {};
  const last = {};
  for (const resp of env.data || []) {
    if (resp.error || !resp.results || resp.request.group || resp.request.frequency !== 'day') continue;
    const family = familyOf(resp.request.measures[0]);
    for (const r of resp.results) {
      for (const [date, value] of r.data || []) {
        if (value && (!end || date < end) && !(date <= (last[family] || ''))) last[family] = date;
      }
    }
  }
  const fallback = end ? addDays(end, -1) : null;
  last.store ||= fallback;
  last.usage ||= last.store;
  return last;
}

export function parseAppStoreConnect(env, origin) {
  const make = rowMaker({ ...env, source: 'app_store' }, origin);
  const rows = [];
  const { start } = env.options || {};
  const processed = lastProcessedDays(env);
  for (const resp of env.data || []) {
    if (resp.error || !resp.results) continue;
    const measure = resp.request.measures[0];
    const metric = snake(measure);
    const last = processed[familyOf(measure)];
    const dimension = resp.request.group ? snake(resp.request.group.dimension) : '';
    const freq = resp.request.frequency;
    for (const r of resp.results) {
      const dv = r.group?.title ?? '';
      for (const [date, value] of r.data || []) {
        if (value == null || (last && date > last)) continue;
        let periodEnd = freq === 'week' ? addDays(date, 6) : date;
        if (freq === 'month') periodEnd = new Date(Date.UTC(+date.slice(0, 4), +date.slice(5, 7), 0)).toISOString().slice(0, 10);
        if (last && periodEnd > last) periodEnd = last;
        const periodStart = start && date < start ? start : date;
        rows.push(make({ granularity: freq, period_start: periodStart, period_end: periodEnd, metric, dimension, dimension_value: dv, value }));
      }
      if (r.totals?.type === 'COUNT' && start && last) {
        rows.push(make({ granularity: 'range', period_start: start, period_end: last, metric, dimension, dimension_value: dv, value: r.totals.value }));
      }
      if (r.meetsThreshold === false) {
        rows.push(make({ granularity: 'range', period_start: start, period_end: last, metric: `${metric}_below_threshold`, dimension, dimension_value: dv, value: 1 }));
      }
    }
  }
  return rows;
}
