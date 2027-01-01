import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, cp, writeFile, readFile, readdir, stat, symlink, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { languages, localizedPath } from './build-locales.mjs';

const source = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const origin = 'https://louppe.eu';

/** Runs `check` on a throwaway copy of the site's sources, without the private drafts folder. */
async function withCopy(check) {
  const root = await mkdtemp(resolve(tmpdir(), 'louppe-blog-'));
  try {
    for (const name of ['scripts','templates','content','privacy','index.html','styles.css','try.css','prefetch.js','site.js','try.js','keyboard.js','analytics-consent.js','blog.css','favicon.ico','favicon.png']) await cp(resolve(source,name),resolve(root,name),{recursive:true});
    for (const name of ['media','node_modules']) await symlink(resolve(source,name),resolve(root,name),'dir');
    await check({
      root,
      save: (name,body) => writeFile(resolve(root,name),body),
      load: name => readFile(resolve(root,name),'utf8'),
      run: (...args) => spawnSync(process.execPath,['scripts/build-blog.mjs',...args],{cwd:root,encoding:'utf8'}),
    });
  } finally { await rm(root,{recursive:true,force:true}); }
}

const page = (route,language) => localizedPath(route,language).slice(1)+'index.html';

test('a draft stays out of the public build in every language, and a bad record changes nothing that is live', () => withCopy(async ({root,save,load,run}) => {
  const build = (...args) => { const result = run(...args); assert.equal(result.status,0,result.stderr); };
  const routes = languages.map(language => page('/blog/unreleased/',language));
  const draft = {slug:'unreleased',title:'SECRET title',description:'SECRET description',file:'unreleased.md',status:'draft',cta:{label:'Try Louppe',href:'https://louppe.eu/'},translations:{}};
  await mkdir(resolve(root,'.drafts'));
  for (const {path,code} of languages) {
    const file = path ? `unreleased-${path}.md` : draft.file;
    await save(`.drafts/${file}`,`SECRET ${code} body\n\n<!-- try-louppe -->\n\nThe end`);
    if (path) draft.translations[code] = {file,title:`SECRET ${code} title`,description:`SECRET ${code} description`};
  }
  await save('.drafts/posts.json',JSON.stringify([draft]));
  await save('content/posts.json','[]');

  build();
  const publicFiles = async () => (await readdir(root,{recursive:true})).filter(file => /\.(?:html|xml|json)$/.test(file) && !/^(?:node_modules|\.drafts|content)\b/.test(file));
  for (const file of await publicFiles()) assert.doesNotMatch(await load(file),/SECRET|unreleased/,file);
  const publicIndex = await load('blog/index.html');
  build('--preview');
  for (const route of routes) assert.match(await load('_preview/'+route),/noindex, nofollow/);
  assert.equal(await load('blog/index.html'),publicIndex);

  // Publishing is a separate, explicit step.
  await cp(resolve(root,'.drafts'),resolve(root,'content/posts'),{recursive:true});
  await save('.drafts/posts.json','[]');
  const post = {...draft,status:'published',date:'2026-10-12'};
  await save('content/posts.json',JSON.stringify([post]));
  build();
  const live = await load(routes.at(-1));
  for (const [index,language] of languages.entries()) {
    const html = await load(routes[index]);
    assert.ok(html.includes(`SECRET ${language.code} body`));
    assert.doesNotMatch(html,/noindex/);
  }

  const {[languages.at(-1).code]:_, ...incomplete} = post.translations;
  for (const invalid of [{status:'draft'},{date:'2026-02-30'},{slug:'../escape'},{file:'../escape.md'},{cta:null},{translations:incomplete}]) {
    await save('content/posts.json',JSON.stringify([{...post,...invalid}]));
    assert.notEqual(run().status,0,JSON.stringify(invalid));
    assert.equal(await load(routes.at(-1)),live);
  }

  await save('content/posts.json','[]');
  build();
  for (const route of routes) await assert.rejects(load(route),{code:'ENOENT'});
  assert.doesNotMatch(await load('sitemap.xml'),/unreleased/);
}));

test('every page of the real site builds, its links and pictures resolve, and Google Analytics waits for consent', () => withCopy(async ({root,load,run}) => {
  const result = run();
  assert.equal(result.status,0,result.stderr);
  const published = JSON.parse(await load('content/posts.json'));
  const paths = [...(await load('sitemap.xml')).matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]).pathname);
  for (const post of published) assert.ok(paths.includes(`/blog/${post.slug}/`),post.slug);
  for (const route of ['/','/blog/','/privacy/']) for (const language of languages) assert.ok(paths.includes(localizedPath(route,language)),route);
  for (const path of paths) {
    const html = await load(path.slice(1)+'index.html');
    assert.ok(html.includes(`<link rel="canonical" href="${origin}${path}">`),path);
    assert.doesNotMatch(html,/<script[^>]+googletagmanager/,path);
    assert.ok(html.includes('data-analytics-choice="rejected"') && html.includes('data-analytics-settings'),path);
    const links = [...html.matchAll(/\b(?:href|src|poster)="([^"]+)"/g)].map(match => match[1]);
    const candidates = [...html.matchAll(/\bsrcset="([^"]+)"/g)].flatMap(match => match[1].split(',').map(candidate => candidate.trim().split(' ')[0]));
    for (const link of [...links,...candidates]) {
      const url = new URL(link,origin+path);
      if (url.origin !== origin) continue;
      const target = resolve(root,url.pathname.slice(1),url.pathname.endsWith('/') ? 'index.html' : '');
      assert.ok((await stat(target)).isFile(),`${path} → ${url.pathname}`);
      if (url.hash && target.endsWith('.html')) assert.ok((await readFile(target,'utf8')).includes(`id="${url.hash.slice(1)}"`),`${path} → ${url.hash}`);
    }
  }
}));
