# Blog publishing

Markdown posts live at https://louppe.eu/blog/ with permanent `/blog/<slug>/` URLs. `npm run build` turns them into HTML before publishing. RSS, comments, subscriptions, and newsletters are out of scope.

## Files

- `content/posts.json`: one record per published article
- `content/posts/<file>.md`: articles and their translations
- `content/media-dimensions.json`: picture sizes, which reserve space on the page
- `templates/blog.html` and `blog.css`: the page around an article, and article styles
- `scripts/posts.mjs` checks the records, and `scripts/blog-pages.mjs` writes the article and list HTML
- `blog/` and `<language>/blog/`: built pages. Commit them, but edit their sources
- `.drafts/`: gitignored drafts and their `posts.json`
- `_preview/`: gitignored preview of the whole site with drafts

This repository is public. Keep unapproved drafts in `.drafts/` and back them up separately. The Markdown is not sanitized, so never publish text from visitors.

## Write and preview

```sh
npm ci
npm run preview:blog
python3 -m http.server 8766 --bind 127.0.0.1 --directory _preview
```

Open `http://127.0.0.1:8766/blog/`. Previews are noindex and never load Google Analytics.

A record:

```json
{
  "slug": "a-permanent-slug",
  "title": "An article title",
  "description": "A short subtitle for the index and sharing previews",
  "file": "article.md",
  "status": "draft"
}
```

- **Buttons.** Put `<!-- try-louppe -->` on its own line between body sections, at least once. The build adds the button there and at the end, and adds the article's campaign to the Store link. It says “Try Louppe” and opens the Mac App Store. For another one, add `"cta": {"label": "…", "href": "…"}`, with the label in `content/translations.json`
- **Translations.** Add `translations` with `es`, `zh-Hans`, `hi`, `pt`, and `ar`, each with its own `title`, `description`, and `file`, such as `article-es.md`. Translate the button markers and image alt text along with the article. All five must be complete, or the build stops. An article without `translations` stays English and is labeled so on the other languages' lists
- **Cover.** Add `cover` with `src`, `small` (800px), `alt`, and the full picture's `width` and `height`. `thumbnail` (400px WebP, for the list) and `medium` (1200px WebP, for 3x phones) are optional and need an entry in `media-dimensions.json`. An optional `caption` names an old app version or an edited composition. Put translations of `alt` and `caption` in `content/translations.json`
- **Sharing picture.** Add `"image": {"src": "/media/YYYY-MM-DD/example.jpg", "alt": "What it shows"}`. A translation can have its own `image` with a translated `alt`. Without `image`, the article uses the default picture
- **Pictures in the text.** Add their size to `media-dimensions.json`. For a screenshot much wider than 1360px, add `"column"` with the path of a 1360px copy. Articles show the copy and link to the full picture
- **Sources.** Record in the media folder's README who made a picture and with which app version. Originals and editable files stay in the private media library

Write a descriptive subtitle. Use natural sentence case, contractions, and Oxford commas, and no period at the end of a heading or paragraph.

## Publish an approved article

1. Check the wording against the released app
2. Move the Markdown to `content/posts/` and the record to `content/posts.json`. Set `status` to `published` and add `date` as `YYYY-MM-DD`. The date doesn't schedule anything. Remove the draft record
3. Run `npm run build` and `npm test`, then look at the pages
4. Commit the sources and every built file on `main`, then push. GitHub Pages serves the files as they are
5. Check the live article and its links, then run `npm run indexnow -- /blog/<slug>/`

To withdraw an article, remove its record and build again. The build deletes its pages and updates the sitemap.

## Shared changes

The consent banner is `templates/consent.html`, and the footer of articles and the privacy policy is `templates/footer.html`. `analytics-consent.js` owns the banner's behavior. When a CSS or JavaScript file changes, raise its `?v=` key in every template that loads it, and in `site.js` for `try.js`.
