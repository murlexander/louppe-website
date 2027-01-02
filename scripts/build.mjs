// Builds every page and the sitemap in place, or with --preview the whole site and the drafts into _preview/.
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { blogPages } from './blog-pages.mjs';
import { addToHead, connectLanguages, jsonScript, languages, localizedPath, origin, translateHTML, translator } from './localize.mjs';
import { missingPage } from './missing-page.mjs';
import { loadPosts } from './posts.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const preview = process.argv.includes('--preview');
const out = preview ? resolve(root, '_preview') : root;
const read = path => readFile(resolve(root, path), 'utf8');
const json = async path => JSON.parse(await read(path));
const ifMissing = value => error => { if (error.code !== 'ENOENT') throw error; return value; };

/** Reads a template and puts in its shared parts, such as {{> consent}}, at the indentation of their line. */
async function readTemplate(name) {
  let html = await read(`templates/${name}.html`);
  for (const [line, indent, part] of html.matchAll(/^( *)\{\{> (\w+)\}\}\n/gm)) {
    const content = (await read(`templates/${part}.html`)).replace(/^(?=.)/gm, indent);
    html = html.replace(line, () => content);
  }
  return html;
}

/** Adds a key made from its content to each stylesheet and script, so that visitors never run an old one. site.js loads try.js with its own key. */
async function readVersions() {
  const versions = {};
  for (const name of (await readdir(root)).filter(name => /\.(?:css|js)$/.test(name))) {
    const content = await read(name) + (name === 'site.js' ? await read('try.js') : '');
    versions[name] = createHash('sha256').update(content).digest('hex').slice(0, 8);
  }
  return html => html.replace(/(?<=(?:href|src)="\/)[\w-]+\.(?:css|js)(?=")/g, name => `${name}?v=${versions[name]}`);
}

const addVersions = await readVersions();
const translate = translator(await json('content/translations.json'));
const sizes = await json('content/media-dimensions.json');
const published = await loadPosts(await json('content/posts.json'), { root, directory: 'content/posts', sizes });
published.sort((a, b) => b.date.localeCompare(a.date));
const drafts = preview ? await loadPosts(await json('.drafts/posts.json').catch(ifMissing([])), { root, directory: '.drafts', sizes, draft: true }) : [];
const posts = [...drafts, ...published];
if (new Set(posts.map(post => post.slug)).size !== posts.length) throw new Error('Duplicate post slugs');

const home = await readTemplate('home');
const privacy = await readTemplate('privacy');
const scriptTexts = await json('content/translation-ui-keys.json');
const blog = blogPages({ template: await readTemplate('blog'), sizes, translate });

function homePage(language) {
  const t = text => translate(text, language);
  return translateHTML(home, language, translate).replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/, (_, data) => {
    const app = JSON.parse(data);
    return jsonScript({ ...app, description: t(app.description), featureList: app.featureList.map(t) });
  });
}

// The scripts ask for the English text, so only translations are sent.
const scriptTranslations = language => jsonScript(Object.fromEntries(scriptTexts.map(text => [text, translate(text, language)])), 'id="site-translations" type="application/json"');

const articlePage = post => ({ path: post.path, date: post.date, draft: post.draft, languages: post.translations ? languages : languages.slice(0, 1), render: language => blog.article(post, language) });
const pages = [
  { path: '/', languages, render: homePage },
  { path: '/privacy/', languages, render: language => translateHTML(privacy, language, translate) },
  { path: '/blog/', date: published[0]?.date, languages, render: language => blog.list(posts, language) },
  ...posts.filter(post => post.translations).map(articlePage),
  ...posts.filter(post => !post.translations).map(articlePage),
];
const localizedPaths = new Set(pages.filter(page => page.languages.length > 1).map(page => page.path));

const files = new Map([['404.html', addVersions(missingPage(await readTemplate('404'), { localizedPaths, translate }))]]);
for (const page of pages) {
  for (const language of page.languages) {
    let html = page.render(language);
    if (localizedPaths.has(page.path)) html = connectLanguages(html, { path: page.path, language, localizedPaths, translate });
    if (page.path === '/' && language.path) html = addToHead(html, scriptTranslations(language));
    if (preview) html = addToHead(html.replace(/<meta name="robots"[^>]*>/g, ''), '<meta name="robots" content="noindex, nofollow">');
    files.set(`${localizedPath(page.path, language).slice(1)}index.html`, addVersions(html).replace(/^[ \t]+$/gm, ''));
  }
}

// The homepage and the privacy policy have no reliable content date, so they have no lastmod.
const addresses = pages.filter(page => !page.draft).flatMap(page => page.languages.map(language => `
  <url><loc>${origin}${localizedPath(page.path, language)}</loc>${page.date ? `<lastmod>${page.date}</lastmod>` : ''}</url>`));
files.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${addresses.join('')}\n</urlset>\n`);

if (preview) {
  files.set('robots.txt', 'User-agent: *\nDisallow: /\n');
  const assets = (await readdir(root)).filter(name => /\.(?:css|js|ico|png)$/.test(name));
  for (const name of ['media', ...assets]) await cp(resolve(root, name), resolve(out, name), { recursive: true });
}
for (const [path, content] of files) {
  await mkdir(dirname(resolve(out, path)), { recursive: true });
  await writeFile(resolve(out, path), content);
}

// These folders hold built pages only, so a page that was not built now belongs to a withdrawn article.
for (const folder of ['blog', ...languages.slice(1).map(language => language.path)]) {
  for (const name of await readdir(resolve(out, folder), { recursive: true })) {
    const path = `${folder}/${name}`;
    if (path.endsWith('/index.html') && !files.has(path)) await rm(resolve(out, path));
  }
}

const englishOnly = posts.filter(post => !post.translations).map(post => post.slug);
console.log(`${preview ? 'Private preview' : 'Public site'}: ${files.size} files, ${published.length} articles, ${drafts.length} drafts → ${out}`);
if (englishOnly.length) console.log(`In English only: ${englishOnly.join(', ')}`);
