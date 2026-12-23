// The playable session's rules, checked against Louppe 1.15 behaviour, and its photo set, checked against the files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { languages } from './build-locales.mjs';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = await readFile(resolve(site, 'try.js'), 'utf8');
const window = {};
vm.runInNewContext(source, { window, document: { getElementById: () => null }, Intl });
const { createSession, formatDuration, sampleFrames } = window.LouppeTry;
// Results come from another realm; compare them as plain data.
const plain = value => value == null ? value : JSON.parse(JSON.stringify(value));
const keyAction = (event, view) => plain(window.LouppeTry.keyAction(event, view));
const key = (name, fields = {}) => ({ key: name, ...fields });

test('a new mark moves to the next photo and stops at the last one', () => {
  const session = createSession(3);
  assert.deepEqual(plain(session.rate('yes', 100)), { marked: true, moved: true, last: false });
  assert.equal(session.state.current, 1);
  session.rate('no', 200);
  assert.deepEqual(plain(session.rate('yes', 300)), { marked: true, moved: false, last: true });
  assert.equal(session.state.current, 2, 'never wraps to the first photo');
  assert.deepEqual([...session.state.ratings], ['yes', 'no', 'yes']);
  assert.deepEqual(plain(session.counts()), { yes: 2, no: 1, unmarked: 0, total: 3 });
});

test('the same key again unmarks and stays; the other key changes the mark and moves on', () => {
  const session = createSession(4);
  session.rate('yes', 0);
  session.step(-1, 0);
  assert.deepEqual(plain(session.rate('yes', 0)), { marked: false, moved: false });
  assert.equal(session.state.ratings[0], null);
  assert.equal(session.state.current, 0);
  session.rate('no', 0);
  session.step(-1, 0);
  assert.deepEqual(plain(session.rate('yes', 0)), { marked: true, moved: true, last: false });
  assert.equal(session.state.ratings[0], 'yes');
  assert.equal(session.state.current, 1);
});

test('arrows stop at both ends', () => {
  const session = createSession(3);
  session.step(-1, 0);
  assert.equal(session.state.current, 0);
  session.step(1, 0);
  session.step(1, 0);
  session.step(1, 0);
  assert.equal(session.state.current, 2);
  assert.deepEqual(plain(session.position()), { index: 3, of: 3 });
});

test('the Yes filter hides other photos and a decision that hides the current one moves to the next shown', () => {
  const session = createSession(6);
  for (const rating of ['yes', 'no', 'yes', 'yes', 'no', 'yes']) session.rate(rating, 0);
  session.setFilter('yes');
  assert.deepEqual(plain(session.visible()), [0, 2, 3, 5]);
  assert.equal(session.state.current, 5, 'the current photo stays when the filter still shows it');
  session.select(2, 0);
  assert.deepEqual(plain(session.position()), { index: 2, of: 4 });
  // No on a Yes photo: it leaves the filter and the next Yes takes its place.
  assert.deepEqual(plain(session.rate('no', 0)), { marked: true, moved: true, last: false });
  assert.equal(session.state.current, 3);
  // F again on a Yes photo unmarks it, so it leaves the filter too.
  assert.deepEqual(plain(session.rate('yes', 0)), { marked: false, moved: true });
  assert.equal(session.state.current, 5);
  // Hidden at the end: fall back to the nearest photo before it.
  session.rate('no', 0);
  assert.equal(session.state.current, 0);
  session.rate('yes', 0);
  assert.equal(session.state.current, -1, 'nothing is left to show');
  assert.deepEqual(plain(session.position()), { index: 0, of: 0 });
  assert.deepEqual(plain(session.rate('yes', 0)), { marked: false, moved: false });
  session.step(1, 0);
  assert.equal(session.state.current, -1);
  session.setFilter('all');
  assert.equal(session.state.current, 0);
  assert.equal(session.visible().length, 6);
});

test('switching the filter keeps the place: the next shown photo, else the last', () => {
  const session = createSession(5);
  session.select(1, 0);
  session.rate('yes', 0);
  session.select(3, 0);
  session.rate('yes', 0);
  session.select(2, 0);
  session.setFilter('yes');
  assert.equal(session.state.current, 3);
  session.setFilter('all');
  session.select(4, 0);
  session.setFilter('yes');
  assert.equal(session.state.current, 3);
});

test('Grid rows keep the column and stop at the first and last rows', () => {
  const session = createSession(24);
  session.setView('grid');
  session.select(8, 0);
  session.row(1, 6, 0);
  assert.equal(session.state.current, 14);
  session.row(1, 6, 0);
  session.row(1, 6, 0);
  assert.equal(session.state.current, 20, 'no row below the last');
  session.row(-1, 6, 0);
  session.row(-1, 6, 0);
  session.row(-1, 6, 0);
  session.row(-1, 6, 0);
  assert.equal(session.state.current, 2, 'no row above the first');
  // A short last row takes its last photo.
  const short = createSession(8);
  short.select(5, 0);
  short.row(1, 6, 0);
  assert.equal(short.state.current, 7);
});

test('a Grid mark cycles Unmarked, Yes, No without moving on', () => {
  const session = createSession(4);
  session.cycle(2, 0);
  assert.equal(session.state.ratings[2], 'yes');
  assert.equal(session.state.current, 2);
  session.cycle(2, 0);
  assert.equal(session.state.ratings[2], 'no');
  session.cycle(2, 0);
  assert.equal(session.state.ratings[2], null);
  assert.equal(session.state.current, 2);
  session.cycle(1, 0);
  session.setFilter('yes');
  session.cycle(1, 0);
  assert.equal(session.state.current, -1, 'the only Yes photo left the filter');
});

test('the clock runs from the first action to the end and stops while the result is shown', () => {
  const session = createSession(2);
  session.setFilter('yes');
  session.setFilter('all');
  session.setView('grid');
  assert.equal(session.state.startedAt, null, 'looking at the controls does not start it');
  assert.equal(session.finish(5000).ms, 0);
  session.resume(9000);
  assert.equal(session.state.startedAt, null);
  session.step(1, 10000);
  session.rate('yes', 12000);
  assert.deepEqual(plain(session.finish(58000)), { yes: 1, no: 0, unmarked: 1, total: 2, ms: 48000 });
  session.resume(68000);
  assert.equal(session.state.finishedAt, null);
  assert.equal(session.finish(70000).ms, 50000, 'the ten seconds on the result do not count');
});

test('keys: review keys only, never browser shortcuts, Tab, or a held F or D', () => {
  assert.deepEqual(keyAction(key('f'), 'gallery'), { type: 'rate', rating: 'yes' });
  assert.deepEqual(keyAction(key('D'), 'gallery'), { type: 'rate', rating: 'no' });
  assert.deepEqual(keyAction(key('f', { repeat: true }), 'gallery'), { type: 'none' });
  assert.deepEqual(keyAction(key('ArrowLeft'), 'grid'), { type: 'step', delta: -1 });
  assert.deepEqual(keyAction(key('ArrowRight'), 'grid'), { type: 'step', delta: 1 });
  assert.deepEqual(keyAction(key('j'), 'gallery'), { type: 'step', delta: -1 });
  assert.deepEqual(keyAction(key('l'), 'gallery'), { type: 'step', delta: 1 });
  assert.deepEqual(keyAction(key(' '), 'gallery'), { type: 'step', delta: 1 });
  assert.deepEqual(keyAction(key('ArrowDown'), 'gallery'), { type: 'step', delta: 1 });
  assert.deepEqual(keyAction(key('ArrowDown'), 'grid'), { type: 'row', delta: 1 });
  assert.deepEqual(keyAction(key('ArrowUp'), 'grid'), { type: 'row', delta: -1 });
  assert.deepEqual(keyAction(key('g'), 'gallery'), { type: 'view' });
  for (const modifier of ['metaKey', 'ctrlKey', 'altKey', 'shiftKey']) {
    for (const name of ['f', 'd', 'ArrowLeft', 'g', ' ']) assert.equal(keyAction(key(name, { [modifier]: true }), 'gallery'), null, `${modifier}+${name}`);
  }
  // Keys Louppe uses for features this page does not have stay with the browser.
  for (const name of ['Tab', 'Escape', 'Enter', 'r', 'e', 'z', 's', 'p', 'x', '1', 'PageDown', 'Home']) assert.equal(keyAction(key(name), 'gallery'), null, name);
});

test('durations read naturally in every site language, with Western digits', () => {
  assert.equal(formatDuration(48000, 'en'), '48 seconds');
  assert.equal(formatDuration(72000, 'en'), '1 minute 12 seconds');
  assert.equal(formatDuration(120000, 'en'), '2 minutes');
  assert.equal(formatDuration(200, 'en'), '1 second');
  for (const language of languages) {
    const text = formatDuration(312000, language.code);
    assert.match(text, /5\D+12/, language.code);
    assert.doesNotMatch(text, /[\u0660-\u0669\u0966-\u096f]/, language.code);
  }
  assert.equal(formatDuration(72000, 'not a language tag'), '1:12');
});

test('the sample set matches its files, and every description is translated', async () => {
  const folder = resolve(site, 'media/2026-12-23-try');
  const manifest = JSON.parse(await readFile(resolve(folder, 'manifest.json'), 'utf8'));
  const translations = JSON.parse(await readFile(resolve(site, 'content/translations.json'), 'utf8'));
  const uiKeys = JSON.parse(await readFile(resolve(site, 'content/translation-ui-keys.json'), 'utf8'));
  assert.equal(sampleFrames.length, 24);
  assert.equal(manifest.length, 24);
  for (const [index, frame] of sampleFrames.entries()) {
    const file = manifest[index];
    assert.equal(file.file, `${String(index + 1).padStart(2, '0')}.webp`);
    assert.deepEqual([frame.width, frame.height, Boolean(frame.small)], [file.width, file.height, file.small], file.file);
    assert.ok((await stat(resolve(folder, file.file))).size > 0);
    if (file.small) for (const width of [640, 960]) assert.ok((await stat(resolve(folder, file.file.replace('.webp', `-${width}.webp`)))).size > 0);
    // An altered copy says so, names a real original made from the same source, and describes its change.
    assert.equal(frame.of === undefined, file.kind === 'original', file.file);
    if (frame.of !== undefined) {
      assert.equal(sampleFrames[frame.of].of, undefined);
      assert.equal(manifest[frame.of].source, file.source);
      assert.equal(file.kind, `copy: ${frame.change}`);
    }
    const text = frame.alt ?? frame.change;
    assert.ok(uiKeys.includes(text), `${text} is sent to the page`);
    for (const language of languages) assert.ok(translations[text]?.[language.code]?.trim(), `${language.code}: ${text}`);
  }
  assert.equal(sampleFrames.filter(frame => frame.of !== undefined).length, 8, 'the page says eight are altered copies');
  for (const sheet of ['thumbs-1.webp', 'thumbs-2.webp']) assert.ok((await stat(resolve(folder, sheet))).size > 0);
  // Every phrase the session script asks for reaches each homepage.
  for (const [, text] of source.matchAll(/\bt\('([^']+)'/g)) assert.ok(uiKeys.includes(text), `${text} is sent to the page`);
});
