# Louppe website

The source of [louppe.eu](https://louppe.eu/). [Louppe](https://github.com/murlexander/louppe-media-culler) helps you quickly choose which photos and videos to keep when you have more than you need. It is a free, open-source photo viewer and sorter for Mac.

The site is static HTML, CSS, and JavaScript in six languages. `npm run build` makes the pages from templates, Markdown, and translations. They are committed, and GitHub Pages serves `main` as it is, so a push publishes the site.

## Work on it

```sh
npm ci
npm run build          # every page and the sitemap
npm test
npm run preview:blog   # the whole site with drafts, in _preview/
python3 -m http.server 8787 --bind 127.0.0.1
```

[AGENTS.md](AGENTS.md) has the source map: what to edit for each kind of change, and which files the build overwrites. The rest is in `Docs/`:

- [DESIGN-SYSTEM.md](Docs/DESIGN-SYSTEM.md): voice, look, and controls
- [BLOG.md](Docs/BLOG.md): write, preview, and publish an article
- [MEASUREMENT.md](Docs/MEASUREMENT.md): what is counted, and how to judge an article
- [BACKLOG.md](Docs/BACKLOG.md): open work

## What loads when

- A homepage visit loads one photo and eight thumbnails of the playable session. `try.js` and the other photos wait for the first pointer, touch, focus, or F or D
- Gallery, Grid, the Demo, and enlarged screenshots load when opened. Playback pauses when offscreen or hidden
- `prefetch.js` loads the HTML of the next page after 100 ms of hover or keyboard focus, or on a press. It skips slow connections and data saver. Add `data-no-prefetch` to a link or its parent to leave it out. alex-markin.com keeps the same script
- Google Analytics loads only after consent, and only on HTTPS `louppe.eu`

## Languages

English is at `/`, and Spanish, Simplified Chinese, Hindi, Portuguese, and Arabic are at `/es/`, `/zh/`, `/hi/`, `/pt/`, and `/ar/`. There are no language redirects, and the browser's language isn't read. Each page has its own canonical address and links to its other languages. Arabic pages run right to left, apart from the Mac keyboard.

- `content/translations.json` must hold all visible text and accessible labels. A missing translation stops the build
- `content/translation-ui-keys.json` lists the texts that scripts show, which the build puts into each translated homepage
- An article needs Markdown in all six languages, or it stays English and is marked so on the other lists
- Screenshots and video captions stay English. Translating the site doesn't change the app's language

## Search

Public copy leads with the task: choosing the good photos quickly. The words people search for stay in the title, the description, and the first lines: photo viewer and sorter for Mac, photo culling (explained as choosing keepers), photo browser, JPEG/RAW folders, and ApolloOne alternative where those tasks are described. Use natural equivalents in each language. Requirements, limits, and file safety stay beside the workflow, and every claim must match the [released app](https://github.com/murlexander/louppe-media-culler/blob/main/mac/CHANGELOG.md).

The sitemap dates articles and the blog list by their post dates. Once a deployment is live, `npm run indexnow` sends the sitemap's addresses to Bing and other IndexNow engines, and `npm run indexnow -- /blog/<slug>/` sends one page. Google ignores IndexNow, so request indexing in Search Console.
