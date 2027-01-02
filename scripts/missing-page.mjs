// 404.html. GitHub Pages serves this one page for every missing address, so it holds all six languages.
import { keepLanguage, languageAttributes, languages, translateHTML } from './localize.mjs';

// The first part of the address names the language. Without JavaScript the page stays in English.
const showLanguage = `
  const shown = document.getElementById(location.pathname.split('/')[1]);
  if (shown) {
    document.getElementById('en').hidden = true;
    shown.hidden = false;
    document.documentElement.lang = shown.lang;
    document.documentElement.dir = shown.dir;
    document.title = \`\${shown.querySelector('h1').textContent} — Louppe\`;
  }
`;

export function missingPage(template, { localizedPaths, translate }) {
  return template.replace(/(?<=<body>\n)[\s\S]*(?=<\/body>)/, english => {
    const parts = languages.map(language => {
      const html = keepLanguage(translateHTML(english, language, translate), { path: '/', language, localizedPaths, translate });
      // This page isn't the homepage that the picker links to.
      return `<div id="${language.path || 'en'}" ${languageAttributes(language)}${language.path ? ' hidden' : ''}>\n${html.replace(' aria-current="page"', '')}</div>\n`;
    });
    return `${parts.join('')}<script>${showLanguage}</script>\n`;
  });
}
