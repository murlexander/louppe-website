import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../site.js', import.meta.url), 'utf8');

function setup(hash = '') {
  function element(attributes = {}) {
    const listeners = new Map();
    return {
      ...attributes,
      addEventListener(type, callback) {
        const handlers = listeners.get(type) ?? [];
        handlers.push(callback);
        listeners.set(type, handlers);
      },
      fire(type, event = {}) { for (const callback of listeners.get(type) ?? []) callback(event); },
      setAttribute(name, value) { this[name] = value; },
      removeAttribute(name) { delete this[name]; },
      getBoundingClientRect() { return {left: 0, top: 0, right: 100, bottom: 100}; },
    };
  }
  const appImage = element();
  const dialogImage = element();
  const imageLink = element();
  const imageDialog = element({open: false});
  imageDialog.showModal = () => { imageDialog.open = true; };
  imageDialog.close = () => { imageDialog.open = false; imageDialog.fire('close'); };
  const imagePanel = element({hidden: false});
  const media = [element({dataset: {src: '/media/showcase.mp4'}}), element({dataset: {src: '/media/showcase.vtt'}})];
  const video = element({
    dataset: {poster: '/media/showcase-poster.jpg'},
    loads: 0, pauses: 0,
    load() { this.loads++; },
    pause() { this.pauses++; },
    querySelectorAll() { return media; },
  });
  const demoPanel = element({hidden: true, scrolls: 0, querySelector: () => video, scrollIntoView() { this.scrolls++; }});
  const buttons = ['try', 'gallery', 'grid', 'demo'].map(view => element({dataset: {view}}));
  // The playable session: shown first, with the stills hidden until chosen.
  const tryPanel = element({hidden: false});
  const trySession = element({dataset: {}, bounds: {top: 300, bottom: 800}, contains: target => target?.inSession === true});
  trySession.getBoundingClientRect = () => trySession.bounds;
  // The keys' row ends 100px below the session's top edge.
  trySession.querySelector = () => ({getBoundingClientRect: () => ({bottom: trySession.bounds.top + 100})});
  const elements = {'app-image': appImage, 'image-link': imageLink, 'image-dialog': imageDialog, 'dialog-image': dialogImage, 'image-panel': imagePanel, 'review-demo': demoPanel, 'try-panel': tryPanel, 'try-session': trySession};
  const scripts = [];
  const body = {style: {setProperty(name, value) { this[name] = value; }}};
  const document = element({
    hidden: false,
    getElementById: id => elements[id],
    querySelectorAll: selector => selector === 'dialog' ? [imageDialog] : buttons,
    createElement: () => ({remove() {}}),
    head: {append: script => scripts.push(script)},
    body,
    activeElement: body,
  });
  let intersection;
  const window = element({IntersectionObserver: true, innerHeight: 800});
  const context = {document, window, location: {hash}, IntersectionObserver: class {
    constructor(callback) { intersection = callback; }
    observe() {}
  }};
  vm.runInNewContext(source, context);
  const select = view => buttons.find(button => button.dataset.view === view).fire('click');
  return {appImage, dialogImage, imageLink, imageDialog, imagePanel, demoPanel, tryPanel, trySession, scripts, video, media, buttons, document, window, select, intersect: visible => intersection([{isIntersecting: visible}])};
}

test('ordinary visits leave demo media and full-size enlargement unloaded', () => {
  const page = setup();
  assert.equal(page.video.loads, 0);
  assert.equal(page.video.poster, undefined);
  assert.ok(page.media.every(media => media.src === undefined));
  assert.equal(page.dialogImage.src, undefined);
  page.select('grid');
  assert.equal(page.video.loads, 0);
  assert.equal(page.dialogImage.src, undefined);
});

test('Gallery and Grid use root-relative image candidates in every language', () => {
  const page = setup();
  for (const view of ['grid', 'gallery']) {
    page.select(view);
    assert.ok(page.appImage.src.startsWith('/media/'));
    assert.ok(page.appImage.srcset.split(',').every(candidate => candidate.trim().startsWith('/media/')));
    assert.equal(page.imageLink.href, page.appImage.src);
    assert.equal(page.imagePanel.hidden, false);
    assert.equal(page.demoPanel.hidden, true);
    assert.equal(page.imagePanel.inert, false);
    assert.equal(page.demoPanel.inert, true);
    assert.equal(page.buttons.find(button => button.dataset.view === view)['aria-pressed'], 'true');
  }
});

test('Demo attaches its poster, source, and captions once, without autoplay', () => {
  const page = setup();
  page.select('demo');
  assert.equal(page.video.poster, page.video.dataset.poster);
  assert.ok(page.media.every(media => media.src === media.dataset.src));
  assert.equal(page.video.loads, 1);
  assert.equal(page.imagePanel.hidden, true);
  assert.equal(page.demoPanel.hidden, false);
  assert.equal(page.imagePanel.inert, true);
  assert.equal(page.demoPanel.inert, false);
  page.select('grid');
  assert.ok(page.video.pauses > 0);
  page.select('demo');
  assert.equal(page.video.loads, 1);
});

test('written demo links load the selected view directly', () => {
  for (const hash of ['#review-demo', '#walkthrough']) {
    const page = setup(hash);
    assert.equal(page.video.loads, 1);
    assert.equal(page.demoPanel.hidden, false);
    assert.equal(page.demoPanel.scrolls, 1);
  }
  assert.equal(setup('#main').video.loads, 0);
});

test('enlargement releases its image on close and preserves modified navigation', () => {
  const page = setup();
  page.select('grid');
  let prevented = false;
  const click = overrides => page.imageLink.fire('click', {button: 0, preventDefault() { prevented = true; }, ...overrides});
  for (const overrides of [{metaKey: true}, {ctrlKey: true}, {shiftKey: true}, {altKey: true}, {button: 1}]) click(overrides);
  assert.equal(prevented, false);
  assert.equal(page.imageDialog.open, false);
  click();
  assert.equal(prevented, true);
  assert.equal(page.imageDialog.open, true);
  assert.equal(page.dialogImage.src, page.appImage.src);
  page.imageDialog.close();
  assert.equal(page.dialogImage.src, undefined);
  // A delayed close event must not clear a newly reopened image.
  click();
  page.imageDialog.fire('close');
  assert.equal(page.dialogImage.src, page.appImage.src);
});

test('leaving the viewport or page pauses playback; returning never resumes it', () => {
  const page = setup();
  page.select('demo');
  page.intersect(false);
  assert.equal(page.video.pauses, 1);
  page.intersect(true);
  assert.equal(page.video.pauses, 1);
  page.document.hidden = true;
  page.document.fire('visibilitychange');
  assert.equal(page.video.pauses, 2);
  assert.equal(page.document.body.style['--grain-play-state'], 'paused');
  page.document.hidden = false;
  page.document.fire('visibilitychange');
  assert.equal(page.video.pauses, 2);
  assert.equal(page.document.body.style['--grain-play-state'], 'running');
  page.window.fire('pagehide');
  assert.equal(page.video.pauses, 3);
});

test('the playable session shares the stage with the stills and the Demo', () => {
  const page = setup();
  assert.equal(page.appImage.src, undefined, 'no still is requested while the session is shown');
  page.select('grid');
  assert.equal(page.tryPanel.hidden, true);
  assert.equal(page.tryPanel.inert, true);
  assert.equal(page.imagePanel.hidden, false);
  assert.ok(page.appImage.src.endsWith('/grid.webp'));
  page.select('try');
  assert.equal(page.tryPanel.hidden, false);
  assert.equal(page.tryPanel.inert, false);
  assert.equal(page.imagePanel.hidden, true);
  assert.equal(page.imagePanel.inert, true);
  assert.equal(page.demoPanel.hidden, true);
  assert.equal(page.buttons.find(button => button.dataset.view === 'try')['aria-pressed'], 'true');
  page.select('demo');
  assert.equal(page.tryPanel.hidden, true);
  assert.equal(page.video.loads, 1);
});

test('the session script waits for a sign of interest and is requested once', () => {
  for (const sign of ['pointerenter', 'touchstart', 'focusin', 'dragenter']) {
    const page = setup();
    assert.equal(page.scripts.length, 0);
    page.trySession.fire(sign);
    page.trySession.fire(sign);
    assert.equal(page.scripts.length, 1, sign);
    assert.match(page.scripts[0].src, /^\/try\.js\?v=\d{8}-\d+$/);
    assert.equal(page.window.louppeTryEarly.length, 0);
  }
  // Controls pressed before the script arrives are kept, in order, for it to replay.
  const page = setup();
  const [first, second] = [{}, {}];
  page.trySession.fire('click', {target: {closest: () => first}});
  page.trySession.fire('click', {target: {closest: () => null}});
  page.trySession.fire('click', {target: {closest: () => second}});
  assert.equal(page.scripts.length, 1);
  assert.equal(page.window.louppeTryEarly.length, 2);
  assert.equal(page.window.louppeTryEarly[0].click, first);
  assert.equal(page.window.louppeTryEarly[1].click, second);
  // A failed load is tried again on the next sign of interest.
  page.scripts[0].onerror();
  page.trySession.fire('pointerenter');
  assert.equal(page.scripts.length, 2);
  // Once the session runs it handles its own clicks.
  page.trySession.dataset.ready = 'true';
  page.trySession.fire('click', {target: {closest: () => first}});
  assert.equal(page.window.louppeTryEarly.length, 2);
});

test('F and D start the session only where it cannot take a key from anything else', () => {
  const press = (page, event = {}) => {
    let prevented = false;
    page.document.fire('keydown', {key: 'f', preventDefault() { prevented = true; }, ...event});
    return prevented;
  };
  let page = setup();
  assert.equal(press(page), true);
  assert.equal(page.scripts.length, 1);
  assert.equal(press(page, {key: 'D'}), true);
  // By position on other layouts: Russian, Arabic and Dvorak type other letters with the F and D keys.
  assert.equal(press(page, {key: 'а', code: 'KeyF'}), true);
  assert.equal(press(page, {key: 'ي', code: 'KeyD'}), true);
  assert.equal(press(page, {key: 'u', code: 'KeyF'}), true);
  assert.equal(page.window.louppeTryEarly.map(entry => entry.rating).join(' '), 'yes no yes no yes', 'every early key is kept, in order');
  assert.equal(page.scripts.length, 1);
  // Once the session runs, the same test still decides, and the session takes the queue.
  let replays = 0;
  page.trySession.dataset.ready = 'true';
  page.window.LouppeTry = {replay() { replays++; }};
  assert.equal(press(page), true);
  assert.equal(replays, 1);
  // A view tab above the session may hold focus, as after choosing "try it".
  page.document.activeElement = {closest: selector => selector === '.view-picker' ? {} : null};
  assert.equal(press(page), true);
  assert.equal(replays, 2);
  // A short window: the session's top edge is in the lower half and most of it is below the screen.
  page = setup();
  page.window.innerHeight = 700;
  page.trySession.bounds = {top: 520, bottom: 1083};
  assert.equal(press(page), true);
  // Shorter still: only the top bar and the keys fit on screen.
  page = setup();
  page.window.innerHeight = 620;
  page.trySession.bounds = {top: 520, bottom: 1083};
  assert.equal(press(page), true);

  const ignored = [
    ['another key', page => press(page, {key: 'g'})],
    ['an arrow', page => press(page, {key: 'ArrowRight'})],
    ['Space', page => press(page, {key: ' '})],
    ['Command', page => press(page, {metaKey: true})],
    ['Control', page => press(page, {ctrlKey: true})],
    ['Option', page => press(page, {altKey: true})],
    ['Shift', page => press(page, {shiftKey: true})],
    ['a held key', page => press(page, {repeat: true})],
    ['a key another script handled', page => press(page, {defaultPrevented: true})],
    ['another view', page => { page.select('gallery'); return press(page); }],
    ['the letter f on Dvorak, which is another key', page => press(page, {key: 'f', code: 'KeyY'})],
    ['focus elsewhere on the page', page => { page.document.activeElement = {inSession: false, closest: () => null}; return press(page); }],
    ['the session below the screen', page => { page.trySession.bounds = {top: 701, bottom: 1200}; return press(page); }],
    ['the session above the screen', page => { page.trySession.bounds = {top: -600, bottom: 100}; return press(page); }],
  ];
  for (const [name, attempt] of ignored) {
    page = setup();
    assert.equal(attempt(page), false, name);
    assert.equal(page.scripts.length, 0, name);
    assert.equal(page.window.louppeTryEarly.length, 0, name);
  }
  // Focus inside the session counts as the session.
  page = setup();
  page.document.activeElement = {inSession: true};
  assert.equal(press(page), true);
});
