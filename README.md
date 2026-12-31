# Louppe website

[Louppe](https://louppe.eu/) helps you quickly choose which photos and videos to keep when you have more than you need. It is a free, open-source photo viewer and sorter for Mac. This site uses static HTML, CSS, and JavaScript. Generate the blog locally from Markdown before publishing. GitHub Pages serves `main`; `CNAME` sets the domain.

## Files

- `index.html`: homepage and metadata
- `privacy/index.html`: app and website privacy policy
- `styles.css`: shared design and grain animation
- `site.js`: try it/Gallery/Grid/Demo viewer, screenshot enlargement, and the loader for `try.js`
- `try.js`, `try.css`: the playable review session on the homepage
- `keyboard.js`: review, Command, and Shift shortcuts
- `analytics-consent.js`: consent and download events
- `favicon.ico`, `favicon.png`: app artwork icons
- `media/grain.svg`: background texture
- `media/2026-11-04/`: 1.13 Gallery/Grid screenshots and sharing image
- `media/2026-12-23-try/`: the session's 24 photos; its README lists sources and altered copies
- `media/2026-09-26/`: 1.9 screenshots (used by articles) and the captioned walkthrough
- `CNAME`: domain
- `robots.txt`, `sitemap.xml`, and `llms.txt`: crawler discovery
- `DESIGN-SYSTEM.md`: design rules
- `workers/louppe-counts/`: Cloudflare Worker for the app’s optional usage counts
- [BACKLOG.md](BACKLOG.md): open work

## Navigation prefetch

`prefetch.js` fetches internal HTML after 100 ms of hover or keyboard focus, or immediately on an unmodified primary pointer press (including touch). It uses Speculation Rules when available, then supported `rel=prefetch` hints; other browsers keep ordinary navigation. It does not render pages or execute their scripts. Each page requests at most eight unique destinations, skips external links, downloads, assets, same-page anchors, redirect routes, and query parameters other than `look` and `seed`, and respects offline state, data saver, and 2G connections. Add `data-no-prefetch` to a link or ancestor to opt out.

This starts loading the next document early; it does not fetch page images, fonts, or API data. Benefits depend on hover time, network latency, and browser caching. No measured speedup is claimed. The independently hosted sites keep the same script.

Sources: [Chrome navigation prefetch guidance](https://developer.chrome.com/docs/web-platform/prerender-pages#prefetch) and [web.dev resource prefetch guidance](https://web.dev/articles/link-prefetch).

Local verification, 8 October 2026: Chromium 151 confirmed hover requests and navigation cache reuse (`deliveryType: navigational-prefetch`); keyboard focus also exercised the resource-hint fallback. Louppe checks included an Arabic article. No Safari or Firefox browser run was performed.

## Rendering and media

Demo media and screenshot enlargement load on demand. Closing enlargement
removes its image source; playback pauses when offscreen or hidden. Gallery
and Grid use responsive images, and blog entries have compact 400px candidates.
The stepped grain animation moves a painted layer instead of repainting its
background; reduced motion remains supported.

The playable session loads one photo and eight thumbnails with the page.
`try.js` and the other photos load on the first pointer, touch, focus, or
F or D press. Local measurement on 23 December 2026 of a visit that does not
play, counting HTML, CSS, JavaScript, and images with text gzipped: 106.1 KB
before and 104.9 KB after on a 2x desktop, 57.1 KB before and 56.8 KB after on
a 2x phone, with one more request on a phone and two on a desktop. A visitor
who plays loads 8.4 KB of script and the photos they look at, up to 1.1 MB for
all 24 at full size. The photo on screen loads first, then the nearest ones,
one at a time. Real-network times were not measured.

Article covers have 400, 800, 1200, and 1600px copies. On 24 December 2026 the
1200px size cut the blog index on a 3x phone, scrolled to the end, from
1,596 KB of covers to 754 KB. The two 3024px article screenshots have 1360px
copies, 647 KB down to 129 KB for the pair.

[22 October performance checks](Docs/Archive/2026-10-22/WEBSITE_PERFORMANCE.md):
80% fewer homepage media bytes on a phone, 73% fewer desktop blog media bytes,
and no repeated idle paint/raster work in the sampled Chromium trace. These
are local measurements; total browser RAM and real-network times were not measured.

## Analytics

GA4 `G-9P9KKLZ5BN` loads only on HTTPS `louppe.eu` after consent. Previews and copied deployments cannot load it. The `louppe_download` key event in the `Louppe Media Culler` property measures link intent, not installation. `download_method` distinguishes `app_store`, `github`, and `homebrew`; Homebrew clicks open installation instructions.

Page views use canonical paths without queries or fragments, site language, and the built-in content group. Referrers retain only their origin. `download_placement` distinguishes homepage and article buttons. `louppe_article_open` records internal article-link intent using `article_path` and `link_placement`; a page view confirms the subsequent visit. The event-scoped dimensions `page_language`, `download_placement`, `article_path`, `link_placement`, and `download_method` are configured in GA4. See [MEASUREMENT.md](MEASUREMENT.md) for comparisons and limits. Figures from GA4, Search Console, App Store Connect, Cloudflare, GitHub, and the app’s optional usage counts are collected daily by `scripts/analytics/` into a private store outside this repository; see its "Stats collection" section.

Withdrawal, missing consent, and expiry disable collection across tabs. The script rechecks on focus, visibility, and download clicks. Run `npm run test:consent` or `npm test`.

Older visits are in `alex-markin-personal`, under the saved `louppe.eu historical traffic` comparison. Visitors may overlap; do not sum user counts across properties.

## Preview

```sh
python3 -m http.server 8787
```

See [BLOG.md](BLOG.md) for drafting and publishing. Drafts stay local. The generator includes `/privacy/` in previews and the sitemap.

## Readiness evidence

Current feature copy follows the [Louppe 1.14.1 user guide](https://github.com/murlexander/louppe-media-culler/blob/v1.14.1/Docs/USER_GUIDE.md) and the changes shipped in [1.14.0 and 1.14.1](https://github.com/murlexander/louppe-media-culler/blob/v1.14.1/CHANGELOG.md). Gallery and Grid stills are native 1.13 captures from `media-library/2026-11-04-store/`. The Demo video, the 1.9 introduction, and its media remain historical.

Dated reports stay in [Docs/Archive](Docs/Archive/); current work is in the backlog.

[7 October 2026 review](Docs/Archive/2026-10-07/READINESS_2026-10-07.md): release alignment, privacy sources, tests, and browser coverage limits.

[22 October 2026 acceptance](Docs/Archive/2026-10-22/SITE_ACCEPTANCE.md): expandable privacy disclosures, shared stylesheet versions, keyboard interaction, and production consent reconciliation. The full policy details remain available in all six languages.

## Languages and search

Run `npm run build` after content changes; it generates the homepage, privacy policy, blog, and sitemap in English, Spanish (`/es/`), Simplified Chinese (`/zh/`), Hindi (`/hi/`), Portuguese (`/pt/`), and Arabic (`/ar/`). Arabic uses a right-to-left page with the physical Mac keyboard kept left-to-right. No language redirects or browser-language detection are used.

Edit `templates/home.html` and `templates/privacy.html`, not their generated pages. Keep `content/translations.json` aligned with visible text and accessible labels; missing homepage or policy translations stop the build. `content/translation-ui-keys.json` selects the interactive labels whose translations are embedded in each non-English homepage. App screenshots and video captions remain English; translating the website does not change the app's language.

Published blog posts with complete translations get localized article URLs. New untranslated posts remain English, are labeled English on localized indexes, and receive no translated alternate links. For new articles, provide complete translated Markdown and metadata as described in [BLOG.md](BLOG.md); the existing shared catalog remains supported. Drafts stay in private previews. The output manifest removes withdrawn translations; blog rebuilds preserve the language sitemap.

Every translated page has its own canonical URL, reciprocal `hreflang` links, an English `x-default`, localized metadata, and WebPage language data. Homepage SoftwareApplication data describes the free app without invented reviews. Public copy leads with the task, choosing the good photos quickly. The words people search for stay in the title, the description, and the first lines: photo viewer and sorter for Mac, photo culling (explained as choosing keepers), photo browser, JPEG/RAW folders, and ApolloOne alternative where those tasks are described. Use natural equivalents in each language. Keep hardware requirements, limits, and file-safety conditions alongside the workflow; search wording must match released behavior.

`npm test` covers analytics consent, saving and labeling collected statistics, drafts staying private, article withdrawal, and working links and pictures on every built page. `npm run preview:blog` includes all languages. GitHub Pages publishes only after changes are committed and pushed to `main`.

The sitemap gives each article and blog index a `lastmod` from post dates; the homepage and privacy policy omit it. After a deployment is live, run `npm run indexnow` to submit sitemap URLs to IndexNow search engines (Bing, Yandex, Seznam, Naver, and Yep), or `npm run indexnow -- /blog/<slug>/` for specific pages. The key file at the site root must stay published. Google ignores IndexNow; request indexing in Search Console.

After publication, use Search Console to inspect localized URLs and monitor impressions, clicks, and download intent by landing page. SEO changes do not guarantee traffic or indexing. Implementation follows [Google's multilingual guidance](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites) and [alternate-language guidance](https://developers.google.com/search/docs/specialty/international/localized-versions).
