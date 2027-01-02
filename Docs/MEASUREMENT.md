# Discovery measurement

What the site and the app count, where the figures go, and how to judge an article. Never treat missing access or a failed source as zero, or a one-week change as proof of a cause.

## Website

GA4 **Louppe Media Culler**, property `555464552`, measurement ID `G-9P9KKLZ5BN`, loads only after consent on HTTPS `louppe.eu`, so previews can't collect. Enhanced measurement keeps page loads only. Google signals and ad personalization are off in the property and in the tag config. Older visits are in the property `alex-markin-personal`, under the saved comparison `louppe.eu historical traffic`. Visitors may be in both, so never add up their user counts.

| Measurement | Fields |
| --- | --- |
| Page view | Canonical page location, `page_language`, built-in `content_group` |
| Download-link intent | `louppe_download`, `download_method`, `download_placement` |
| Internal article-link intent | `louppe_article_open`, `article_path`, `link_placement` |

`download_method` is `app_store`, `github`, or `homebrew`. Placements are the homepage hero and footer, the end of the playable session (`home_try`), article body and end, blog index, navigation, and other links. Page locations exclude query strings and fragments, and referrers keep only their origin. Labels are public paths or fixed values, never link text. Don't rename an event, or older figures can't be compared. Don't add campaign tags to internal links, or the original referrer is lost.

`page_language`, `download_method`, `download_placement`, `article_path`, and `link_placement` are event-scoped [custom dimensions](https://support.google.com/analytics/answer/14240153). A new one starts empty and takes 24 to 48 hours to appear.

Cloudflare Web Analytics counts page views and visits for all visitors, without cookies, by path, referrer, country, and browser. Previews load its beacon too, so filter reports to host `louppe.eu`. It differs from GA4 by design. Never sum the two.

## App Store campaigns

Website App Store links carry Apple campaign tokens, which `scripts/store-link.mjs` adds in the build: `pt=128797295` and a `ct` of `home-hero`, `home-try`, `home-footer`, or `blog-<slug>`. App Store Connect → Analytics → Campaigns reports page views and first-time downloads per token, without consent, so these are the install figures. GA4 clicks are intent. Structured data and `llms.txt` keep the plain Store URL. A link shared elsewhere can use its own `ct`, such as `reddit`.

## Stats collection

All figures go to a private store outside this repository, `../analytics/` in Alex's workspace (`LOUPPE_ANALYTICS_DIR` overrides it). Its `README.md` describes the layout. `raw/<date>/<name>.json` holds each payload with its status and is never overwritten. `metrics.csv` and `summary.md` are rebuilt from all raw files on every ingest, and the newest collection wins.

```sh
node scripts/analytics/collect.mjs      # GitHub, Cloudflare, App Store lookup, App Store Connect API reports, app counts
node scripts/analytics/due.mjs          # browser sources missing, not ok, or 5+ days old
node scripts/analytics/snippet.mjs ga4 '{"report":"traffic","ranges":["last7","prev7"]}'
node scripts/analytics/save.mjs --downloads   # import browser snippet results
node scripts/analytics/ingest.mjs       # rebuild metrics.csv and summary.md
node scripts/analytics/selfcheck.mjs    # the suspect check alone; writes nothing
```

The `louppe-stats` skill runs these unattended every 48 hours, because GitHub keeps traffic for only 14 days. Each source has one file in `scripts/analytics/sources/`, which collects it and turns it into rows. Browser snippets are in `scripts/analytics/browser/` and run in a signed-in agent browser tab and download their result for `save.mjs`. A failed, partial, skipped, or signed-out source is saved with its reason and reported as unknown.

A collection can report ok and still be wrong, so ingest marks a source suspect in `summary.md` when its window stopped advancing, every figure is a multiple of 10 (sampling), or its newest day is zero although zero days are rare for it. Suspect rows stay in `metrics.csv`.

What the figures mean:

- Cloudflare: exact page loads and visits per UTC day, queried one day at a time because longer windows come back 10% sampled. Sampled days are rejected. Days before 2026-11-04 are unknown.
- App Store Connect: first-time downloads (`units`) are Store installs. Ranges end at the last day Apple has processed, one to two days back. The API reports (`app_store_reports`) replace the dashboard snippet in the summary when they reach a later day. Only the dashboard has referrers and campaigns, so `due.mjs` lists its snippet as optional.
- GitHub downloads are not first-time installs. Through v1.15.0, `Louppe.zip` counts installs and Sparkle updates together. From the first release that also carries `Louppe-update.zip`, that file counts the updates, and `Louppe.zip` counts direct and Homebrew installs plus one fetch per release by the Homebrew workflow. Downloads before v1.11 are unknown.
- GA4: `louppe_download` is the only key event that fires, so key events by source and landing page show download intent.

## App usage counts

The app sends six optional counts, and only after the user chooses Share. The [Worker's README](../workers/louppe-counts/README.md) lists the events, what is stored, and how to deploy.

People agree to the counts the question names. A new count needs a new question, so never add one without asking again.

`summary.md` shows two rates per channel, always with numerator and denominator:

- Activation: `first_mark` ÷ `opted_in` in the same cohort week
- 30-day repeat rate: `second_day` ÷ `first_mark`

Both pool the 4 latest calendar weeks that ended at least 31 days before the read, so every first mark had its full 30 days. Weeks without counts are zero. A mark made before the opt-in is sent on Share, so weeks at the edges of the pool are approximate. The `existing` cohort is shown apart. Participants chose to share, so the counts are lower than real use and may not represent all users.

## Privacy rules

- Collect only aggregate counts the services already show Alex: no IP addresses, user or client IDs, raw event logs, or GitHub usernames (stargazers keep only the date).
- Store usage figures come from Apple's analytics for users who share with developers, above Apple's privacy threshold.
- A new source or kind of visitor data needs a matching privacy-policy update in all six languages first.
- The store stays on this Mac, outside both public repositories. Publish only headline figures, and never put visitor data in this file.

## Article reviews

Scheduled reviews read the sections below by their headings and add one dated conclusion line to each. Keep the headings. Receipts with the exact figures go to `../analytics/receipts/`.

### 22 October article experiment

The JPEG guide and the RAW preview guide tested whether one concrete task and one troubleshooting question reach readers beyond the general culling guides. These rules apply to every article, counted from its own publication date:

- At day 14, investigate the discovery, canonical, and indexing status of pages that aren't indexed
- At day 28, continue an angle if relevant non-brand impressions occur in both final weeks and yield at least three organic clicks
- Below 100 relevant impressions, CTR comparisons are inconclusive. At 100 or more with no clicks, review the title and intent fit
- At 30 or more article visits with no download intent, review the product connection before writing more articles of that kind
- If old and new guides compete for the same queries without combined growth, clarify their scopes or merge them before writing another variant

Compare complete days with an equal earlier period, without the publication day. Report counts beside rates. The conversion rate is sessions with a download event divided by sessions. Don't infer installs or AI citations from clicks. Keep low-sample outcomes inconclusive.

Day-28 review (19 November 2026): both guides stay indexed but remain low-sample and are inconclusive, not continued. The JPEG guide drew a few dozen non-brand impressions across English and translations (average position about 8) and no organic clicks. The RAW guide drew a handful of impressions and no clicks, and neither showed article download intent. Write no new variant of these angles yet.

### 8 December 2026 comparison pages and title rewrite

Published 9 December. Due for its day-28 review on 6 January 2027.

- Three comparison pages: `/blog/photo-mechanic-alternative-mac/`, `/blog/fastrawviewer-alternative-mac/`, and `/blog/aftershoot-narrative-alternative/`. The last one was English only at first. Count searches that name Photo Mechanic, FastRawViewer, Aftershoot, or Narrative as relevant non-brand queries. Competitor facts come from each vendor's pages on 8 December, so recheck prices before any edit
- New titles and descriptions for the JPEG guide (all languages, “how to select photos on Mac”), the Lightroom guide (all languages, “cull photos for Lightroom” and “Lightroom 前置选片”), and the English ApolloOne guide. URLs are unchanged. Compare clicks and impressions per language in the 28 days after publication with the 28 days before. Below 100 impressions the result is inconclusive

Hypotheses: people searching for an alternative to a named culling app click an honest comparison and try Louppe, and titles that answer the shown query raise the click rate of the existing guides.

### 23 December 2026 culling workflow and free apps comparison

Due for review on 6 and 20 January 2027.

- `/blog/fastest-way-to-cull-photos-mac/` in six languages: the picks-only workflow, checked against Louppe 1.15.0
- `/blog/free-photo-culling-apps-mac/` in English: 13 apps compared. Facts were rechecked on 23 December, except Adobe Bridge (18 November). Recheck versions and prices before any edit, and translate it only if the English page earns relevant non-brand impressions

Hypotheses: people searching for how to cull faster, or for free culling software, have no other Louppe page that answers them, and assistants can quote the tables.
