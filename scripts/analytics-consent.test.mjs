import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../analytics-consent.js', import.meta.url), 'utf8');
const key = 'louppe.analytics-consent.v1';
const disableKey = 'ga-disable-G-9P9KKLZ5BN';
const lifetime = 180 * 24 * 60 * 60 * 1000;

function browser(initial = null) {
  const storage = new Map(initial === null ? [] : [[key, JSON.stringify(initial)]]);
  const tabs = [];
  const clock = { now: Date.now() };
  function page({ writeBlocked = false, removeBlocked = false, hostname = 'louppe.eu', protocol = 'https:', pathname = '/', query = '', hash = '', canonical, referrer = '' } = {}) {
    const handlers = new Map();
    const scripts = [];
    const timers = new Map();
    let nextTimer = 0;
    let reloads = 0;
    const banner = { hidden: true };
    const settings = { focus() {}, addEventListener(type, fn) { handlers.set('settings:' + type, fn); } };
    const choices = ['rejected', 'accepted'].map(value => ({ focus() {}, getAttribute() { return value; }, addEventListener(type, fn) { handlers.set(value + ':' + type, fn); } }));
    const document = {
      cookie: '', visibilityState: 'visible', referrer, activeElement: { blur() {} },
      getElementById() { return banner; },
      querySelector(selector) {
        if (selector === 'link[rel="canonical"]') return canonical === null ? null : { getAttribute() { return canonical ?? protocol + '//' + hostname + pathname; } };
        return settings;
      },
      querySelectorAll() { return choices; },
      createElement() { return {}; }, head: { appendChild(script) { scripts.push(script); } },
      addEventListener(type, fn) { handlers.set('document:' + type, fn); }
    };
    const location = { hostname, protocol, href: protocol + '//' + hostname + pathname + query + hash, reload() { reloads++; } };
    const context = {
      document, location, JSON, Number, URL,
      Date: class extends Date { static now() { return clock.now; } },
      localStorage: {
        getItem(k) { return storage.get(k) ?? null; },
        setItem(k, value) { if (writeBlocked) throw Error('blocked'); storage.set(k, value); },
        removeItem(k) { if (removeBlocked) throw Error('blocked'); storage.delete(k); }
      },
      addEventListener(type, fn) { handlers.set('window:' + type, fn); },
      setTimeout(fn, delay) { const id = ++nextTimer; timers.set(id, { fn, at: clock.now + delay }); return id; },
      clearTimeout(id) { timers.delete(id); }
    };
    context.window = context;
    vm.runInNewContext(source, context, { filename: 'analytics-consent.js' });
    const tab = {
      context, scripts, banner, timers,
      get reloads() { return reloads; },
      choose(value) { handlers.get(value + ':click')(); },
      event(type, event = {}) { handlers.get(type)?.(event); },
      download(href = 'https://github.com/murlexander/louppe-media-culler/releases/latest/download/Louppe.zip') {
        const link = { href, closest() { return null; } };
        handlers.get('document:click')({ defaultPrevented: false, button: 0, target: { closest() { return link; } } });
      },
      configs() { return Array.from(context.dataLayer ?? []).filter(args => args[0] === 'config').map(args => JSON.parse(JSON.stringify(args[2]))); },
      downloads() { return Array.from(context.dataLayer ?? []).filter(args => args[0] === 'event' && args[1] === 'louppe_download').map(args => args[2].download_method); },
      fireTimers() { for (const [id, timer] of [...timers]) if (timer.at <= clock.now) { timers.delete(id); timer.fn(); } }
    };
    tabs.push(tab);
    return tab;
  }
  function notifyStorage(origin = null) {
    for (const tab of tabs) if (tab !== origin) tab.event('window:storage', { key });
  }
  return { storage, clock, page, notifyStorage };
}

function accepted() { return { value: 'accepted', at: Date.now() }; }

test('nothing is tracked before opt-in or on a copy of the site; after it each download is recorded once', () => {
  const routes = [
    ['https://apps.apple.com/us/app/louppe/id6820131477?mt=12', 'app_store'],
    ['https://github.com/murlexander/louppe-media-culler/releases/latest/download/Louppe.zip', 'github'],
    ['https://github.com/murlexander/louppe-media-culler/blob/main/Docs/HOMEBREW.md', 'homebrew'],
  ];
  const tab = browser().page();
  for (const [url] of routes) tab.download(url);
  assert.equal(tab.banner.hidden, false);
  assert.equal(tab.scripts.length, 0);
  assert.equal(tab.context.dataLayer, undefined);
  tab.choose('accepted');
  for (const [url] of routes) tab.download(url);
  tab.download('https://apps.apple.com/app/id1234567890'); // another app
  assert.equal(tab.scripts.length, 1);
  assert.deepEqual(tab.downloads(), routes.map(([, method]) => method));
  for (const options of [{ hostname: 'localhost' }, { hostname: 'copy.example.org' }, { protocol: 'http:' }]) {
    const copy = browser(accepted()).page(options);
    copy.download();
    assert.equal(copy.scripts.length, 0);
    assert.equal(copy.context.dataLayer, undefined);
    assert.equal(copy.context[disableKey], true);
  }
});

test('withdrawal in one tab stops every tab, even when the storage event was missed', () => {
  for (const notice of ['storage', 'focus', 'download']) {
    const b = browser(accepted());
    const tab = b.page(); const other = b.page();
    other.choose('rejected');
    if (notice === 'storage') b.notifyStorage(other);
    if (notice === 'focus') tab.event('window:focus');
    if (notice === 'download') tab.download();
    assert.equal(tab.context[disableKey], true, notice); // Before any click could have checked it.
    tab.download(); other.download();
    assert.equal(other.context[disableKey], true, notice);
    assert.deepEqual([...tab.downloads(), ...other.downloads()], [], notice);
  }
});

test('removed, corrupt, expired and future consent count as no consent', () => {
  for (const replacement of [null, 'broken JSON', JSON.stringify({ value: 'accepted', at: Date.now() - lifetime - 1 }), JSON.stringify({ value: 'accepted', at: Date.now() + 100000 })]) {
    const b = browser(accepted()); const tab = b.page();
    if (replacement === null) b.storage.delete(key); else b.storage.set(key, replacement);
    b.notifyStorage();
    tab.download();
    assert.equal(tab.context[disableKey], true);
    assert.deepEqual(tab.downloads(), []);
    assert.equal(b.page().scripts.length, 0);
  }
  // Consent that runs out while a tab stays open.
  const b = browser({ value: 'accepted', at: Date.now() - lifetime + 100 });
  const tab = b.page();
  b.clock.now += 101;
  tab.fireTimers();
  assert.equal(tab.context[disableKey], true);
});

test('a refusal the browser cannot save still holds', () => {
  const b = browser(accepted());
  b.page({ writeBlocked: true }).choose('rejected');
  assert.equal(b.storage.has(key), false);
  assert.equal(b.page({ writeBlocked: true }).scripts.length, 0);

  const stuck = browser(accepted());
  const tab = stuck.page({ writeBlocked: true, removeBlocked: true });
  tab.choose('rejected');
  assert.equal(tab.reloads, 0); // A reload would read the old acceptance again.
  stuck.notifyStorage();
  tab.event('window:focus'); tab.download();
  assert.equal(tab.context[disableKey], true);
  assert.deepEqual(tab.downloads(), []);
});

test('a page view is sent once and never carries a query, fragment, unknown path or full referrer', () => {
  const noise = { query: '?email=private@example.com', hash: '#private', referrer: 'https://www.perplexity.ai/search/private-question?secret=value#private' };
  for (const [options, path] of [
    [{ pathname: '/es/blog/cull-raw-jpeg-pairs-mac/' }, '/es/blog/cull-raw-jpeg-pairs-mac/'],
    [{ canonical: 'https://louppe.eu/privacy/?secret=private#private' }, '/privacy/'],
    [{ canonical: null }, '/'],
    [{ canonical: 'https://example.org/private' }, '/404.html'],
    [{ pathname: '/private@example.com', canonical: null }, '/404.html'],
  ]) {
    const tab = browser(accepted()).page({ ...noise, ...options });
    tab.event('window:focus'); tab.choose('accepted');
    assert.equal(tab.configs().length, 1);
    const [config] = tab.configs();
    assert.equal(config.page_location, 'https://louppe.eu' + path);
    assert.equal(config.page_referrer, 'https://www.perplexity.ai/');
    assert.equal(JSON.stringify(tab.context.dataLayer).includes('private'), false);
  }
});
