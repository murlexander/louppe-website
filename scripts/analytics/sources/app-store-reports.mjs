// App Store Connect API: Apple's Analytics Reports for Louppe (aggregate counts only, no user data).
// Uses the read-only team key "louppe-stats-read" (Sales and Reports access) from Keychain service
// "louppe-asc-api": accounts "private-key" (PKCS#8 DER, base64, one line), "key-id", and "issuer-id".
// Apple generates one daily instance per report; each run downloads only instances that no earlier
// raw file holds, so every raw file is incremental and finishStoreReports combines them.
import { createHash, createPrivateKey, sign } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { addDays, envelope, keychain } from '../lib.mjs';
import { parseShortDate, rowMaker, slug, sumDays } from '../rows.mjs';

const service = 'louppe-asc-api';
const ascAppId = '6820131477';
// Standard reports only: Detailed variants add dimensions Apple thresholds away for an app this size.
const wantedReports = [
  'App Downloads Standard',
  'App Store Discovery and Engagement Standard',
  'App Store Installation and Deletion Standard',
  'App Sessions Standard',
  'App Crashes',
  'App Store Purchases Standard',
];
// Columns that identify the app, not the data; dropped before saving.
const dropColumns = new Set(['App Name', 'App Apple Identifier']);
const api = 'https://api.appstoreconnect.apple.com';

function readKey() {
  const [der, keyId, issuerId] = ['private-key', 'key-id', 'issuer-id'].map((account) => keychain(service, account));
  return der && keyId && issuerId ? { der, keyId, issuerId } : null;
}

// ES256 JWT, valid 15 minutes.
function makeToken({ der, keyId, issuerId }, now = Date.now()) {
  const key = createPrivateKey({ key: Buffer.from(der, 'base64'), format: 'der', type: 'pkcs8' });
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const iat = Math.floor(now / 1000);
  const input = `${b64({ alg: 'ES256', kid: keyId, typ: 'JWT' })}.${b64({ iss: issuerId, iat, exp: iat + 900, aud: 'appstoreconnect-v1' })}`;
  return `${input}.${sign('sha256', Buffer.from(input), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}

// Tab-separated report text -> objects, without the app-identifying columns.
function parseTsv(text) {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length) return [];
  const header = lines[0].split('\t').map((h) => h.trim().replace(/^"|"$/g, ''));
  return lines.slice(1).map((l) => {
    const cells = l.split('\t');
    const row = {};
    header.forEach((h, i) => { if (!dropColumns.has(h)) row[h] = (cells[i] ?? '').trim().replace(/^"|"$/g, ''); });
    return row;
  });
}

// Earlier raw files' instance IDs, so each instance is downloaded once.
export function knownInstances(envelopes) {
  const ids = new Set();
  for (const { env } of envelopes) {
    if (env.source !== 'app-store-reports') continue;
    for (const i of env.data?.instances || []) ids.add(i.instance_id);
  }
  return ids;
}

export async function collectAppStoreReports({ key = readKey(), get = fetch, known = new Set(), now = Date.now() } = {}) {
  if (!key) return envelope('app-store-reports', { status: 'skipped', error: `Keychain service "${service}" lacks the API key` });
  let token = makeToken(key, now);
  let tokenAt = Date.now();
  const call = async (pathOrUrl, raw = false) => {
    if (Date.now() - tokenAt > 600000) { token = makeToken(key); tokenAt = Date.now(); }
    const url = pathOrUrl.startsWith('http') ? pathOrUrl : `${api}${pathOrUrl}`;
    // Segment URLs are pre-signed and reject an Authorization header.
    const res = await get(url, raw ? {} : { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      throw new Error(`HTTP ${res.status} ${url.replace(/\?.*/, '')}${body?.errors?.[0]?.detail ? `: ${body.errors[0].detail}` : ''}`);
    }
    return raw ? Buffer.from(await res.arrayBuffer()) : res.json();
  };
  const all = async (path) => {
    const out = [];
    for (let next = path; next;) {
      const page = await call(next);
      out.push(...(page.data || []));
      next = page.links?.next || null;
    }
    return out;
  };

  const requests = await all(`/v1/apps/${ascAppId}/analyticsReportRequests`);
  if (!requests.length) return envelope('app-store-reports', { status: 'failed', error: 'No analytics report requests exist for the app; an Admin key must create them' });
  const options = { app: ascAppId, requests: requests.map((r) => ({ id: r.id, access_type: r.attributes.accessType, stopped: r.attributes.stoppedDueToInactivity })) };
  const instances = [];
  const problems = [];
  let seen = 0;
  for (const req of requests) {
    if (req.attributes.stoppedDueToInactivity) problems.push(`${req.attributes.accessType} request stopped due to inactivity`);
    const reports = (await all(`/v1/analyticsReportRequests/${req.id}/reports?limit=200`)).filter((r) => wantedReports.includes(r.attributes.name));
    for (const report of reports) {
      const list = await all(`/v1/analyticsReports/${report.id}/instances?filter[granularity]=DAILY&limit=200`);
      seen += list.length;
      for (const inst of list.filter((i) => !known.has(i.id))) {
        try {
          const rows = [];
          for (const seg of await all(`/v1/analyticsReportInstances/${inst.id}/segments`)) {
            const body = await call(seg.attributes.url, true);
            if (seg.attributes.checksum && createHash('md5').update(body).digest('hex') !== seg.attributes.checksum) throw new Error('segment checksum mismatch');
            rows.push(...parseTsv((body[0] === 0x1f && body[1] === 0x8b ? gunzipSync(body) : body).toString('utf8')));
          }
          instances.push({
            report: report.attributes.name,
            access_type: req.attributes.accessType,
            instance_id: inst.id,
            processing_date: inst.attributes.processingDate,
            rows,
          });
        } catch (error) {
          problems.push(`${report.attributes.name} ${inst.attributes.processingDate}: ${error.message}`);
        }
      }
    }
  }
  const data = { instances, available: seen, already_saved: seen - instances.length - problems.filter((p) => /\d{4}-\d{2}-\d{2}:/.test(p)).length };
  if (!seen) {
    return envelope('app-store-reports', { status: 'pending', options, error: 'Apple has not generated any report instances yet (they appear 1–2 days after a request)', data });
  }
  return envelope('app-store-reports', { status: problems.length ? 'partial' : 'ok', options, ...(problems.length ? { error: problems.slice(0, 5).join('; ') } : {}), data });
}

// Rows use the source `app_store_reports`, apart from the dashboard's `app_store`, so neither silently
// replaces the other; the summary reads whichever has the later processed day. Day rows only, because each
// raw file holds only new days; finishStoreReports adds the since-release ranges.
const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });
const territory = (code) => { try { return /^[A-Z]{2}$/.test(code) ? regionNames.of(code) : code; } catch { return code; } };
const count = (v) => { const n = Number(String(v ?? '').replaceAll(',', '')); return v !== '' && Number.isFinite(n) ? n : null; };
const cellOf = (row, re) => { const k = Object.keys(row).find((h) => re.test(h)); return k ? row[k] : ''; };
const isoDay = (s) => (/^\d{4}-\d{2}-\d{2}/.test(s || '') ? s.slice(0, 10) : parseShortDate(s || ''));

const storeReports = {
  'App Downloads Standard': {
    zeros: ['units', 'redownloads', 'updates'],
    metrics: (r) => [[{ first_time_download: 'units', redownload: 'redownloads', manual_update: 'updates', auto_update: 'updates', restore: 'restores' }[slug(r['Download Type'])] || `downloads_${slug(r['Download Type']) || 'unknown'}`, count(r.Counts)]],
    split: ['units', 'redownloads'],
  },
  'App Store Discovery and Engagement Standard': {
    zeros: ['impressions_total', 'page_view_count'],
    // The dashboard's product page views are Page view events on the product page only; screenshot and
    // video views (Page Type "Media view", source Unavailable) and other pages get their own metrics.
    metrics: (r) => {
      const event = slug(r.Event || '');
      const page = slug(r['Page Type'] || '');
      if (event === 'page_view' && page !== 'product_page') return [[`${page.replace(/_view$/, '') || 'unknown'}_view_count`, count(r.Counts)]];
      return [[{ impression: 'impressions_total', page_view: 'page_view_count' }[event] || `${event || 'unknown'}_count`, count(r.Counts)]];
    },
    split: ['impressions_total', 'page_view_count'],
  },
  'App Store Installation and Deletion Standard': {
    zeros: ['installs', 'uninstalls'],
    metrics: (r) => [[{ install: 'installs', delete: 'uninstalls' }[slug(r.Event)] || `${slug(r.Event) || 'unknown'}_count`, count(r.Counts)]],
  },
  'App Sessions Standard': {
    zeros: ['sessions'],
    metrics: (r) => [['sessions', count(r.Sessions)], ['session_duration_seconds', count(cellOf(r, /session duration/i))]],
  },
  'App Crashes': { zeros: ['crashes'], metrics: (r) => [['crashes', count(r.Crashes)]] },
  'App Store Purchases Standard': {
    zeros: ['iap'],
    metrics: (r) => [['iap', count(cellOf(r, /^purchases$/i))], ['proceeds_usd', count(cellOf(r, /proceeds.*usd/i))]],
  },
};

// Breakdowns kept for the split metrics, named like the dashboard's.
function storeDimensions(r) {
  const type = r['Source Type'] || '';
  const info = r['Source Info'] || '';
  return [
    ['source', type],
    ['storefront', territory(r.Territory || '')],
    ['device', r.Device || ''],
    ['campaign_id', r.Campaign || ''],
    [/web/i.test(type) ? 'domain_referrer' : /app ref/i.test(type) ? 'app_referrer' : '', info],
  ].filter(([d, v]) => d && v && !/^(none|null|unavailable)$/i.test(v));
}

export function parseAppStoreReports(env, origin) {
  const make = rowMaker({ ...env, source: 'app_store_reports' }, origin);
  // The newest instance per report and day wins (ONGOING over the one-time snapshot on the same date).
  const order = (i) => `${i.processing_date}|${i.access_type === 'ONGOING' ? 1 : 0}`;
  const instances = [...(env.data?.instances || [])].filter((i) => storeReports[i.report]).sort((a, b) => order(a).localeCompare(order(b)));
  const owner = new Map();
  const daysOf = (i) => {
    const d = [...new Set(i.rows.map((r) => isoDay(r.Date)).filter(Boolean))];
    if (d.length || !i.processing_date) return d;
    // An empty instance is a processed day with nothing to count. A daily (ONGOING) instance's rows end
    // the day before its processing_date (it restates the last 2–3 days); a snapshot's include that day.
    if (i.access_type !== 'ONGOING') return [i.processing_date];
    return [addDays(i.processing_date, -1)];
  };
  for (const i of instances) for (const d of daysOf(i)) owner.set(`${i.report}|${d}`, i.instance_id);
  const sums = new Map();
  const add = (d, metric, dimension, dv, v) => {
    const k = [d, metric, dimension, dv].join('\u0001');
    sums.set(k, (sums.get(k) || 0) + v);
  };
  for (const i of instances) {
    const spec = storeReports[i.report];
    for (const d of daysOf(i)) {
      if (owner.get(`${i.report}|${d}`) !== i.instance_id) continue;
      for (const m of spec.zeros) add(d, m, '', '', 0);
    }
    for (const r of i.rows) {
      const d = isoDay(r.Date);
      if (!d || owner.get(`${i.report}|${d}`) !== i.instance_id) continue;
      for (const [metric, v] of spec.metrics(r)) {
        if (v == null) continue;
        add(d, metric, '', '', v);
        if (spec.split?.includes(metric)) for (const [dim, dv] of storeDimensions(r)) add(d, metric, dim, dv, v);
      }
    }
  }
  return [...sums].map(([k, value]) => {
    const [d, metric, dimension, dv] = k.split('\u0001');
    return make({ granularity: 'day', period_start: d, period_end: d, metric, dimension, dimension_value: dv, value });
  });
}

// Two raw files can hold the same day (the snapshot and the ongoing feed); keep only the newest file's
// rows for each metric and day, so a breakdown only the older file has is not counted twice. Then add
// since-first-day totals.
export function finishStoreReports(rows) {
  const newest = new Map();
  const key = (r) => `${r.metric}|${r.period_start}`;
  for (const r of rows) if (r.source === 'app_store_reports' && r.granularity === 'day' && !(r.collected_at <= (newest.get(key(r)) || ''))) newest.set(key(r), r.collected_at);
  const kept = rows.filter((r) => !(r.source === 'app_store_reports' && r.granularity === 'day' && r.collected_at !== newest.get(key(r))));
  return [...kept, ...deriveStoreReportRanges(kept)];
}

// Since-first-day totals over the merged day rows, per metric and breakdown. A breakdown with no rows
// on a day counted zero, so it sums over the same window as its metric's total.
function deriveStoreReportRanges(rows) {
  const days = rows.filter((r) => r.source === 'app_store_reports' && r.granularity === 'day');
  const spans = new Map();
  for (const { metric, period_start: day } of days.filter((r) => !r.dimension)) {
    const span = spans.get(metric) || { start: day, end: day };
    spans.set(metric, { start: day < span.start ? day : span.start, end: day > span.end ? day : span.end });
  }
  return sumDays(days, (r) => spans.get(r.metric));
}
