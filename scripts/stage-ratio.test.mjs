// The homepage Gallery, Grid, and Demo views share one 24:13 stage. A still, poster, or video with another
// ratio is cropped or shifts the layout between tabs, so this reads the real dimensions from the files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { languages } from './build-locales.mjs';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pages = languages.map(language => join(language.path, 'index.html'));

function webpSize(b) {
  const type = b.toString('latin1', 12, 16);
  if (type === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  if (type === 'VP8L') { const bits = b.readUInt32LE(21); return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1]; }
  if (type === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}

function jpegSize(b) {
  for (let i = 2; i + 9 < b.length && b[i] === 0xff;) {
    const marker = b[i + 1];
    // Start-of-frame markers, without the Huffman, JPEG extension, and arithmetic tables that share the range.
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
}

function* boxes(b, start = 0, end = b.length) {
  while (start + 8 <= end) {
    let size = b.readUInt32BE(start), head = 8;
    if (size === 1) { size = Number(b.readBigUInt64BE(start + 8)); head = 16; }
    if (size === 0) size = end - start;
    if (size < head) return;
    yield { type: b.toString('latin1', start + 4, start + 8), start: start + head, end: Math.min(start + size, end) };
    start += size;
  }
}

// The video track's display size: what the browser lays out, after any non-square pixels.
function mp4Size(b) {
  const inside = (box, type) => [...boxes(b, box.start, box.end)].find(child => child.type === type);
  const moov = [...boxes(b)].find(box => box.type === 'moov');
  for (const trak of moov ? boxes(b, moov.start, moov.end) : []) {
    if (trak.type !== 'trak') continue;
    const handler = inside(inside(trak, 'mdia'), 'hdlr');
    if (b.toString('latin1', handler.start + 8, handler.start + 12) !== 'vide') continue;
    const header = inside(trak, 'tkhd');
    return [b.readUInt32BE(header.end - 8) / 65536, b.readUInt32BE(header.end - 4) / 65536];
  }
}

function mediaSize(b) {
  const size = b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP' ? webpSize(b)
    : b[0] === 0xff && b[1] === 0xd8 ? jpegSize(b)
    : b.toString('latin1', 4, 8) === 'ftyp' ? mp4Size(b) : undefined;
  if (!size) throw new Error('unknown media format');
  return size;
}

// The image sources, widths, and heights site.js sets for each view and its enlargement.
function scriptedViews(source) {
  const element = (fields = {}) => ({ dataset: {}, listeners: {}, addEventListener(type, callback) { this.listeners[type] = callback; }, setAttribute() {}, removeAttribute() {}, pause() {}, load() {}, showModal() {}, querySelectorAll: () => [], ...fields });
  const video = element();
  const elements = { 'app-image': element(), 'image-link': element(), 'image-dialog': element(), 'dialog-image': element(), 'image-panel': element(), 'review-demo': element({ querySelector: () => video }), 'try-panel': element() };
  const buttons = ['gallery', 'grid'].map(view => element({ dataset: { view } }));
  const document = element({ body: { style: { setProperty() {} } }, getElementById: id => elements[id], querySelectorAll: selector => selector === '[data-view]' ? buttons : [] });
  vm.runInNewContext(source, { document, window: element(), location: { hash: '' }, IntersectionObserver: class { observe() {} } });
  return buttons.map(button => {
    button.listeners.click();
    elements['image-link'].listeners.click({ button: 0, preventDefault() {} });
    const { src, srcset, height } = elements['app-image'];
    const { src: large, height: largeHeight } = elements['dialog-image'];
    return { view: button.dataset.view, src, srcset, height, link: elements['image-link'].href, large, largeHeight };
  });
}

const tag = (html, pattern, name) => {
  const found = html.match(pattern)?.[0];
  if (!found) throw new Error(`${name} not found`);
  return Object.fromEntries([...found.matchAll(/\s([\w-]+)="([^"]*)"/g)].map(([, key, value]) => [key, value]));
};
const candidates = srcset => srcset.split(',').map(candidate => candidate.trim().split(/\s+/)).map(([src, width]) => ({ src, width: parseInt(width, 10) }));

// Returns every file and attribute that breaks the shared stage, and the media files it checked.
async function checkStage(root) {
  const problems = [];
  const sizes = new Map();
  const check = async (where, src, { width, height } = {}) => {
    if (!sizes.has(src)) sizes.set(src, await readFile(join(root, src)).then(mediaSize).catch(error => error));
    const size = sizes.get(src);
    if (size instanceof Error) return problems.push(`${where}: ${src}: ${size.message}`);
    const [w, h] = size;
    // Exact, apart from the whole-pixel rounding a scaled-down candidate needs.
    if (Math.round(w * 13 / 24) !== h) problems.push(`${where}: ${src} is ${w}×${h}, not 24:13`);
    if (width != null && Number(width) !== w) problems.push(`${where}: ${src} is ${w} px wide, but the page says ${width}`);
    if (height != null && Number(height) !== h) problems.push(`${where}: ${src} is ${h} px high, but the page says ${height}`);
  };
  const views = scriptedViews(await readFile(join(root, 'site.js'), 'utf8'));
  for (const page of pages) {
    const html = await readFile(join(root, page), 'utf8');
    const image = tag(html, /<img id="app-image"[^>]*>/, 'app-image');
    const dialog = tag(html, /<img id="dialog-image"[^>]*>/, 'dialog-image');
    const link = tag(html, /<a\b[^>]*id="image-link"[^>]*>/, 'image-link');
    const video = tag(html, /<video\b[^>]*data-poster=[^>]*>/, 'Demo video');
    const sources = (html.match(/<video\b[^>]*data-poster=[^>]*>[\s\S]*?<\/video>/)?.[0].match(/<source\b[^>]*>/g) ?? []).map(source => tag(source, /.+/s, 'Demo source'));
    if (!sources.length) problems.push(`${page} Demo video: no source`);
    // The stills load when their view is chosen, so the page names them in data attributes.
    await check(`${page} #app-image`, image['data-src'], { width: image.width, height: image.height });
    for (const { src, width } of candidates(image['data-srcset'])) await check(`${page} #app-image srcset`, src, { width });
    await check(`${page} #image-link`, link.href, { width: dialog.width, height: dialog.height });
    await check(`${page} Demo poster`, video['data-poster'], { width: video.width, height: video.height });
    for (const source of sources) await check(`${page} Demo video`, source['data-src'] ?? source.src, { width: video.width, height: video.height });
    // Switching views changes src and height only, so the page's width attribute stays in force.
    for (const { view, src, srcset, height, link: href, large, largeHeight } of views) {
      await check(`${page} ${view} view`, src, { width: image.width, height });
      for (const candidate of candidates(srcset)) await check(`${page} ${view} view srcset`, candidate.src, { width: candidate.width });
      await check(`${page} ${view} link`, href);
      await check(`${page} ${view} enlargement`, large, { width: dialog.width, height: largeHeight });
    }
  }
  return { problems, files: [...sizes.keys()].sort() };
}

test('every homepage stage image, poster, and video is 24:13 in every language', async () => {
  const { problems, files } = await checkStage(site);
  assert.deepEqual(problems, []);
  for (const pattern of [/gallery\.webp$/, /gallery-small\.webp$/, /grid\.webp$/, /grid-small\.webp$/, /poster\.jpg$/, /\.mp4$/]) assert.ok(files.some(file => pattern.test(file)), `${pattern} was not checked`);
  const css = await readFile(join(site, 'styles.css'), 'utf8');
  for (const stage of ['app-image-stage', 'video-stage']) assert.match(css, new RegExp(`\\.${stage}\\{[^}]*aspect-ratio:24/13[;}]`));
});

test('the stage check fails on a swapped asset or a wrong attribute', async () => {
  const root = await mkdtemp(join(tmpdir(), 'louppe-stage-'));
  try {
    const { files } = await checkStage(site);
    for (const file of [...pages, 'site.js', ...files.map(file => file.slice(1))]) {
      await mkdir(dirname(join(root, file)), { recursive: true });
      await cp(join(site, file), join(root, file));
    }
    assert.deepEqual((await checkStage(root)).problems, []);
    const read = file => readFile(join(site, file));
    // 1920 × 1040 in the video track header, as 16.16 fixed point, rewritten to 1920 × 1080.
    const video = await read(files.find(name => /\.mp4$/.test(name)));
    const size = video.indexOf(Buffer.from('0780000004100000', 'hex'));
    assert.ok(size > 0, 'the Demo has a 1920 × 1040 track header');
    video.writeUInt32BE(1080 * 65536, size + 4);
    const swaps = [
      [/grid\.webp$/, await read('media/2026-10-22-canada/morning-glory-1600.webp')],
      [/gallery-small\.webp$/, await read('media/2026-10-22-canada/morning-glory-800.webp')],
      [/poster\.jpg$/, await read('media/2026-11-04/social-preview.jpg')],
      [/\.mp4$/, video],
    ];
    for (const [pattern, replacement] of swaps) {
      const file = files.find(name => pattern.test(name));
      await writeFile(join(root, file), replacement);
      const { problems } = await checkStage(root);
      for (const page of pages) assert.ok(problems.some(problem => problem.startsWith(`${page} `) && problem.includes(file) && problem.includes('not 24:13')), `${file} on ${page}`);
      await cp(join(site, file), join(root, file));
    }
    const arabic = await readFile(join(root, 'ar/index.html'), 'utf8');
    await writeFile(join(root, 'ar/index.html'), arabic.replace(/(<img id="app-image"[^>]*height=")\d+/, '$11200'));
    const { problems } = await checkStage(root);
    assert.ok(problems.length > 0 && problems.every(problem => problem.startsWith('ar/index.html #app-image: ') && problem.endsWith('the page says 1200')), problems.join('\n'));
    await cp(join(site, 'ar/index.html'), join(root, 'ar/index.html'));
    // A second format for the Demo, after a correct first one.
    await writeFile(join(root, 'media/second.mp4'), video);
    const english = await readFile(join(root, 'index.html'), 'utf8');
    await writeFile(join(root, 'index.html'), english.replace(/<source\b[^>]*data-src=[^>]*>/, '$&<source data-src="/media/second.mp4" type="video/mp4">'));
    const { problems: second } = await checkStage(root);
    assert.ok(second.every(problem => problem.startsWith('index.html Demo video: /media/second.mp4 is ')) && second.some(problem => problem.endsWith('not 24:13')), second.join('\n') || 'the second source was not checked');
  } finally { await rm(root, { recursive: true, force: true }); }
});
