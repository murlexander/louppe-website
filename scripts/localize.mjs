// The site's languages, the translation catalog, and what every page in six languages shares.
export const languages = [
  { code: 'en', path: '', label: 'English', og: 'en_US' },
  { code: 'es', path: 'es', label: 'Español', og: 'es_ES' },
  { code: 'zh-Hans', path: 'zh', label: '简体中文', og: 'zh_CN' },
  { code: 'hi', path: 'hi', label: 'हिन्दी', og: 'hi_IN' },
  { code: 'pt', path: 'pt', label: 'Português', og: 'pt_BR' },
  { code: 'ar', path: 'ar', label: 'العربية', og: 'ar_AR' },
];
export const origin = 'https://louppe.eu';
export const localizedPath = (path, language) => language.path ? `/${language.path}${path}` : path;

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const characters = Object.fromEntries(Object.entries(entities).map(([character, entity]) => [entity, character]));
export const escape = value => String(value).replace(/[&<>"']/g, character => entities[character]);
const decode = value => value.replace(/&(?:amp|lt|gt|quot|#39);/g, entity => characters[entity]);

export const jsonScript = (value, attributes = 'type="application/ld+json"') => `<script ${attributes}>${JSON.stringify(value).replaceAll('<', '\\u003c')}</script>`;
export const addToHead = (html, content) => html.replace('</head>', () => `${content}\n</head>`);

/** Looks text up in the catalog, whose keys are the English text. Unknown text stops the build, so English never ships as a translation. */
export const translator = catalog => (text, language) => {
  if (language.code === 'en') return text;
  const translated = catalog[text]?.[language.code];
  if (typeof translated !== 'string' || !translated.trim()) throw new Error(`Missing ${language.code} translation: ${text}`);
  return translated;
};

const invariant = /^(?:[A-Z0-9+\-=]|·|×|louppe|Alex Markin|alex@louppe\.eu|alex-markin\.com|English)$/;

/** Translates text, accessible labels, and descriptions, never URLs, keys, code, or scripts. */
export function translateHTML(html, language, translate) {
  const t = value => {
    const text = decode(value.trim());
    if (!text || invariant.test(text) || /\{\{\w+\}\}/.test(text)) return value;
    return value.replace(value.trim(), () => escape(translate(text, language)));
  };
  let skip = 0;
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>|<[^>]+>|[^<]+/g, token => {
    if (token.startsWith('<script')) return token;
    if (!token.startsWith('<')) return skip ? token : t(token);
    if (/^<\/(?:kbd|code)\b/.test(token)) skip--;
    if (/^<(?:kbd|code)\b/.test(token)) skip++;
    return token
      .replace(/\b(alt|aria-label)="([^"]*)"/g, (_, name, value) => `${name}="${t(value)}"`)
      .replace(/(<meta\b[^>]*(?:name|property)="(?:description|og:title|og:description|og:image:alt|twitter:title|twitter:description|twitter:image:alt)"[^>]*content=")([^"]*)/g, (_, start, value) => start + t(value));
  });
}

export const languageAttributes = language => `lang="${language.code}"${language.code === 'ar' ? ' dir="rtl"' : ''}`;

/** Points links at the same language, and adds the language picker to the navigation. */
export function keepLanguage(html, { path, language, localizedPaths, translate }) {
  return html
    .replace(/href="(\/[^"#]*)(#[^"]*)?"/g, (link, target, hash = '') => localizedPaths.has(target) ? `href="${localizedPath(target, language)}${hash}"` : link)
    .replace('</nav>\n  </header>', `${languagePicker(path, language, translate)}</nav>\n  </header>`);
}

/** Adds what a page in six languages needs: its language, links that stay in it, its addresses for search engines, and the language picker. */
export function connectLanguages(html, { path, language, localizedPaths, translate }) {
  const url = origin + localizedPath(path, language);
  const alternates = languages.map(other => `<link rel="alternate" hreflang="${other.code}" href="${origin}${localizedPath(path, other)}">`);
  const discovery = [
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:locale" content="${language.og}">`,
    ...alternates,
    `<link rel="alternate" hreflang="x-default" href="${origin}${path}">`,
  ];
  const webPage = {
    '@context': 'https://schema.org', '@type': 'WebPage', '@id': `${url}#webpage`, url, inLanguage: language.code,
    name: decode(html.match(/<title>(.*?)<\/title>/s)[1]),
    ...(path === '/' && { mainEntity: { '@id': `${origin}/#app` } }),
  };
  html = html.replace('<html lang="en">', `<html ${languageAttributes(language)}>`);
  return addToHead(keepLanguage(html, { path, language, localizedPaths, translate }), `  ${discovery.join('\n  ')}\n${jsonScript(webPage)}`);
}

function languagePicker(path, current, translate) {
  const links = languages.map(language => `<li><a href="${localizedPath(path, language)}" hreflang="${language.code}" lang="${language.code}" dir="${language.code === 'ar' ? 'rtl' : 'ltr'}"${language === current ? ' aria-current="page"' : ''}>${language.label}</a></li>`).join('');
  const globe = '<svg class="language-globe" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>';
  return `<details class="language-switch"><summary>${globe}<span>${escape(translate('languages', current))}</span></summary><ul>${links}</ul></details>`;
}
