// The HTML of the articles and of their list.
import { marked } from 'marked';
import { escape, jsonScript, localizedPath, origin, translateHTML } from './localize.mjs';
import { tagStoreLinks } from './store-link.mjs';

const defaultImage = { src: '/media/2026-11-04/social-preview.jpg', alt: 'Louppe reviewing a local media folder on Mac' };
const person = { '@type': 'Person', name: 'Alex Markin', url: 'https://alex-markin.com/' };
const byline = '<div class="post-meta"><a href="https://alex-markin.com/" rel="author">Alex Markin</a></div>';

/** Returns the two page renderers. `template` is the page around an article, and `sizes` has the width and height of each picture. */
export function blogPages({ template, sizes, translate }) {
  marked.use({ renderer: { image: ({ href, title, text }) => articleImage(href, title, text) } });

  function articleImage(src, title, alt) {
    const size = sizes[src];
    // A copy at twice the 680px column, for screenshots much larger than that; the link keeps the full delivery.
    const copies = size?.column ? ` srcset="${escape(size.column)} ${sizes[size.column].width}w, ${escape(src)} ${size.width}w" sizes="(max-width: 680px) calc(100vw - 40px), (max-width: 744px) calc(100vw - 64px), 680px"` : '';
    return `<a class="article-image-link" href="${escape(src)}"><img src="${escape(src)}"${copies} alt="${escape(alt)}"${size ? ` width="${size.width}" height="${size.height}"` : ''} loading="lazy" decoding="async"${title ? ` title="${escape(title)}"` : ''}></a>`;
  }

  function coverImage(cover, { thumbnail = false } = {}) {
    const copies = [
      cover.thumbnail && [cover.thumbnail, sizes[cover.thumbnail].width],
      [cover.small, sizes[cover.small]?.width ?? 800],
      cover.medium && [cover.medium, sizes[cover.medium].width],
      [cover.src, cover.width],
    ].filter(Boolean).map(([path, width]) => `${escape(path)} ${width}w`).join(', ');
    const [start, fit, alt, end] = thumbnail
      ? [` class="post-thumbnail" src="${escape(cover.thumbnail ?? cover.small)}"`, '(max-width: 600px) calc(100vw - 40px), 172px', '', ' loading="lazy"']
      : [` src="${escape(cover.src)}"`, '(max-width: 680px) calc(100vw - 40px), (max-width: 1104px) calc(100vw - 64px), 1040px', escape(cover.alt), ' fetchpriority="high"'];
    return `<img${start} srcset="${copies}" sizes="${fit}" alt="${alt}" width="${cover.width}" height="${cover.height}"${end} decoding="async">`;
  }

  function page({ title, description, content, post, language }) {
    const image = post?.image ?? { ...defaultImage, alt: translate(defaultImage.alt, language) };
    const url = post && origin + localizedPath(post.path, language);
    const values = {
      title: escape(title),
      description: escape(description),
      image: escape(origin + image.src),
      imageAlt: escape(image.alt),
      type: post ? 'article' : 'website',
      current: post ? 'false' : 'page',
      // Pages in six languages get their addresses in connectLanguages.
      discovery: post && !post.translations ? `<link rel="canonical" href="${url}"><meta property="og:url" content="${url}">` : '',
      structured: post && !post.draft ? jsonScript({
        '@context': 'https://schema.org', '@type': 'BlogPosting', headline: title, description, url,
        datePublished: post.date, author: person, image: origin + image.src, mainEntityOfPage: url, inLanguage: language.code,
      }) : '',
      content,
    };
    return translateHTML(template, language, translate).replace(/\{\{(\w+)\}\}/g, (_, key) => values[key]);
  }

  function article(post, language) {
    const { title, description, image, sections } = { ...post, ...post.translations?.[language.code] };
    const label = escape(translate(post.cta.label, language));
    const button = `<aside class="article-cta" aria-label="${label}"><a class="download-button" href="${escape(post.cta.href)}">${label}</a></aside>`;
    const cover = post.cover && { ...post.cover, alt: translate(post.cover.alt, language), caption: post.cover.caption && translate(post.cover.caption, language) };
    const figure = cover ? `<figure class="article-cover"><a href="${escape(cover.src)}">${coverImage(cover)}</a>${cover.caption ? `<figcaption>${escape(cover.caption)}</figcaption>` : ''}</figure>` : '';
    const header = `<header class="post-header"><h1>${escape(title)}</h1><p class="post-deck">${escape(description)}</p><div class="article-author">${byline}</div></header>`;
    const body = sections.map(section => marked.parse(section)).join(button);
    const content = `<a class="article-back" href="/blog/">${escape(translate('all notes', language))}</a><article>${header}${figure}<div class="article-body">${body}</div>${button}</article>`;
    return page({ title, description, post: { ...post, image }, language, content: tagStoreLinks(content, `blog-${post.slug}`) });
  }

  function listItem(post, language) {
    const { title, description } = { ...post, ...post.translations?.[language.code] };
    const english = !post.translations && language.code !== 'en';
    return `<li${english ? ' lang="en"' : ''}><h2><a href="${post.path}">${escape(title)}</a>${english ? ' <span class="small">(English)</span>' : ''}</h2>${post.cover ? coverImage(post.cover, { thumbnail: true }) : ''}<p>${escape(description)}</p></li>`;
  }

  function list(posts, language) {
    const t = text => escape(translate(text, language));
    const items = posts.length
      ? `<ol class="post-list">${posts.map(post => listItem(post, language)).join('')}</ol>`
      : `<section class="blog-empty"><h2>${t('no posts yet')}</h2><p>${t('notes will appear here')}</p><a href="/">${t('explore Louppe')}</a></section>`;
    return page({
      title: translate('Photo culling guides and Louppe news', language),
      description: translate('Photo culling guides for Mac, RAW + JPEG workflows, and Louppe development notes by Alex Markin.', language),
      language,
      content: `<header class="blog-heading"><h1>${t('notes on Louppe')}</h1><p>${t('photo culling guides and development notes')}</p></header>${items}`,
    });
  }

  return { article, list };
}
