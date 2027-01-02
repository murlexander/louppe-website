// Reads the article records and their Markdown, and stops the build on anything incomplete.
import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { languages } from './localize.mjs';
import { storeUrl } from './store-link.mjs';

const defaultCta = { label: 'Try Louppe', href: storeUrl };
const isText = value => typeof value === 'string' && value.trim() !== '';
const isSize = value => Number.isInteger(value) && value > 0;
const isPicture = path => typeof path === 'string' && /^\/media\/[a-zA-Z0-9/_-]+\.(?:jpg|png|webp)$/.test(path);
const isDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value ?? '') && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().startsWith(value);

function check(valid, problem) {
  if (!valid) throw new Error(problem);
}

/** Loads the articles that `records` lists. `directory` holds their Markdown, and `sizes` the sizes of their pictures. */
export function loadPosts(records, { root, directory, sizes, draft = false }) {
  const source = { root, directory, sizes };
  return Promise.all(records.map(async record => {
    const post = { cta: defaultCta, ...record };
    const { slug, cta } = post;
    check(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && !['feed', 'index'].includes(slug), `Invalid post slug: ${slug}`);
    check(post.status === (draft ? 'draft' : 'published'), `Wrong publication status for ${slug}`);
    check(draft || isDate(post.date), `Published posts need a real calendar date: ${slug}`);
    check(isText(cta?.label), `Missing call to action for ${slug}`);
    check(/^(https:\/\/|mailto:)/.test(cta.href ?? ''), `Invalid CTA URL for ${slug}`);
    return {
      ...post, draft, path: `/blog/${slug}/`,
      ...await loadContent(post, source, slug),
      translations: post.translations === undefined ? undefined : await loadTranslations(post, source),
    };
  }));
}

async function loadTranslations({ slug, translations }, source) {
  check(translations && typeof translations === 'object' && !Array.isArray(translations), `Invalid translations for ${slug}`);
  const codes = languages.slice(1).map(language => language.code);
  for (const code of Object.keys(translations)) check(codes.includes(code), `Unknown translation ${code} for ${slug}`);
  return Object.fromEntries(await Promise.all(codes.map(async code => {
    const translation = translations[code];
    check(translation, `Missing ${code} article translation: ${slug}`);
    return [code, { ...translation, ...await loadContent(translation, source, `${slug} (${code})`) }];
  })));
}

async function loadContent({ file, title, description, image, cover }, { root, directory, sizes }, name) {
  check(/^[a-z0-9-]+\.md$/.test(file), `Invalid file for ${name}`);
  check(isText(title), `Missing title for ${name}`);
  check(isText(description), `Missing description for ${name}`);
  const pictures = [];
  if (image !== undefined) {
    check(isPicture(image?.src) && isText(image.alt), `Invalid article image for ${name}`);
    pictures.push(image.src);
  }
  if (cover !== undefined) {
    check(isPicture(cover?.src) && isPicture(cover.small) && isText(cover.alt) && isSize(cover.width) && isSize(cover.height), `Invalid article cover for ${name}`);
    check(cover.caption === undefined || isText(cover.caption), `Invalid cover caption for ${name}`);
    pictures.push(cover.src, cover.small);
    for (const path of [cover.thumbnail, cover.medium].filter(path => path !== undefined)) {
      check(isPicture(path) && path.endsWith('.webp') && isSize(sizes[path]?.width) && isSize(sizes[path].height), `Invalid cover copy for ${name}: ${path}`);
      pictures.push(path);
    }
  }
  await Promise.all(pictures.map(path => access(resolve(root, path.slice(1)))));
  const sections = (await readFile(resolve(root, directory, file), 'utf8')).split('<!-- try-louppe -->');
  check(sections.length > 1 && sections.every(isText), `Add a Try Louppe button between article sections: ${name}`);
  return { sections };
}
