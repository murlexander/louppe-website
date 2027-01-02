# Discovery measurement

The 21 October 2026 experiment adds a six-language ApolloOne comparison and updates current feature/search copy to Louppe 1.12. The hypothesis is that people looking for a Mac photo viewer, folder-based photo sorting, or an ApolloOne alternative will find a relevant page and try the app.

## Collection

Use GA4 **Louppe Media Culler**, property `555464552`, measurement ID `G-9P9KKLZ5BN`. Analytics loads only after consent on HTTPS `louppe.eu`. Local previews cannot collect. GA4 measures no app usage or confirmed installations; see “App usage counts” below for the app’s optional counts. Enhanced measurement keeps page loads only; browser-history views, automatic outbound/file clicks, search, form, scroll, and video events are disabled. Explicit site events supply the article and download measurements. Checked 4 November: the stream measures page views only. The 14 `scroll`, 2 `click`, and 2 `file_download` events in lifetime reports all fall between 1 September and 21 October, before enhanced measurement was narrowed; none have arrived since 22 October. The remaining automatic events (`page_view`, `session_start`, `first_visit`, `user_engagement`) are GA4's standard page-view and session events, covered by the privacy policy. Google signals and ad personalization are off in the property and in the tag config.

| Measurement | Fields |
| --- | --- |
| Page view | Canonical page location, `page_language`, built-in `content_group` |
| Download-link intent | `louppe_download`, `download_method`, `download_placement` |
| Internal article-link intent | `louppe_article_open`, `article_path`, `link_placement` |

`download_method` is `app_store`, `github`, or `homebrew`. Placements distinguish homepage hero/footer, the end of the homepage's playable session (`home_try`), article body/end, blog index, navigation, and other links. Query strings and fragments are excluded from configured page locations; referrers retain only their origin. Custom labels use bounded public paths or fixed values, never arbitrary link text.

Event-scoped custom dimensions are configured for `page_language`, `download_method`, `download_placement`, `article_path`, and `link_placement`. Page path, landing page, source/medium, and content group use GA4's built-in dimensions. New custom dimensions are not retrospective and can take 24 to 48 hours to appear in reports. See [GA4 custom dimensions](https://support.google.com/analytics/answer/14240153) and [page views](https://developers.google.com/analytics/devguides/collection/ga4/views).

## Cloudflare Web Analytics

Since 4 November 2026, every page loads the cookieless Cloudflare Web Analytics
beacon (site `louppe.eu`, JS snippet; DNS stays off Cloudflare). It counts page
views and visits by path, referrer, country, and browser, plus load timing, for
all visitors regardless of GA consent. Query strings are not logged. Local
previews also load the beacon; filter reports to host `louppe.eu`. Data is in
the Cloudflare dashboard (Analytics → Web analytics) and the private collector,
which reads the read-only API token and site tag from Keychain service
`louppe-cloudflare-analytics`. Cloudflare and GA counts differ by design; don't sum them.

## App Store campaigns

Since 4 November 2026, website App Store links carry Apple campaign tokens
(`pt=128797295`, provider SAMO DANNI EOOD). `ct` is `home-hero`, `home-try` (the
button at the end of the playable session), `home-footer`, or `blog-<slug>` for every link in that article; language comes from GA4. App Store
Connect → Analytics → Campaigns reports page views and first-time downloads per
token, with no consent dependency, so these are the install figures; GA4 click
counts remain intent. Structured data and `llms.txt` keep the plain Store URL.
`scripts/store-link.mjs` adds the tokens at build time. Links shared off-site
can use their own `ct` (for example `reddit` or `awesome-mac`).

## Stats collection

All usage and discovery figures land in a private store outside this repository:
`../analytics/` in Alex's Louppe workspace (`LOUPPE_ANALYTICS_DIR` overrides it;
its `README.md` describes the layout). `raw/<date>/<name>.json` holds each collected
payload with its status; raw files are never overwritten (another collection on the
same day gets a time suffix). `metrics.csv` is rebuilt from all raw files on every
ingest (one row per source, window, metric, and dimension value; the newest
collection wins), and `summary.md` is regenerated with totals, a funnel over one
shared 7-day window, week-over-week changes, top lists, and data-quality notes.
Scripts live in `scripts/analytics/`; collection tests in `scripts/analytics.test.mjs`.

Download intent by source/medium and landing page comes from GA4 key events
(`louppe_download` is the only key event that fires), listed in `summary.md`.

```sh
node scripts/analytics/collect.mjs      # GitHub, Cloudflare, App Store lookup, App Store Connect API reports, app counts
node scripts/analytics/due.mjs          # browser sources missing, not ok, or 5+ days old
node scripts/analytics/snippet.mjs ga4 '{"report":"traffic","ranges":["last7","prev7"]}'
node scripts/analytics/save.mjs --downloads   # import browser snippet results
node scripts/analytics/ingest.mjs       # rebuild metrics.csv and summary.md
```

Browser snippets (`browser/ga4.js`, `search-console.js`, and
`app-store-connect.js`) run in a signed-in agent browser tab and download
their result as JSON for `save.mjs`. A T3 schedule repeating every 48 hours (it
catches up on wake after a missed run) runs the `louppe-stats` skill unattended:
command-line sources every run (GitHub keeps traffic for only 14 days) and browser
sources when `due.mjs` lists them, so they refresh every third run and failures
retry on the next run. Only an expired Google sign-in in the agent browser, or an
App Store Connect one while the API reports are stale, needs Alex; the snippet then saves status `signed_out`. A failed,
partial, skipped, or signed-out source is saved with its reason and reported as
unknown, never as zero. Earlier receipts were copied in as the first data points.

A collection can report ok and still be wrong, so `ingest.mjs` runs `selfcheck.mjs`.
It marks a source suspect in `summary.md` and in its own output when the window has
stopped advancing, every figure is a multiple of 10 (sampling), or the newest day is
zero although zero days are rare for that source. Suspect rows stay in `metrics.csv`
unchanged. If the check itself fails, both places say so and the summary is still written. GA4 has no daily rows, so an empty GA4 range is never suspect. To run the
check alone, use `node scripts/analytics/selfcheck.mjs`, which writes nothing.

Metric definitions:

- Cloudflare: exact page loads and visits per UTC day, queried one day at a time
  because longer windows come back 10% sampled; sampled days are rejected. The
  beacon went live on 2026-11-04, so earlier days are unknown.
- App Store Connect: first-time downloads (`units`) are Store installs. Days Apple
  has not processed yet (one to two days) are left out, so ranges end at the last
  processed day.
- App Store Connect API (`app-store-reports`, source `app_store_reports`): Apple's
  Analytics Reports through a read-only team key (Sales and Reports) in Keychain
  service `louppe-asc-api`. Each run downloads only daily report instances no
  earlier raw file holds; ingest keeps the newest file per day and derives the
  since-release totals. The summary uses it instead of the dashboard snippet when
  it reaches a later day, and `due.mjs` skips the snippet while it is at most
  5 days old.
- GitHub release downloads are recorded per asset. From the next release, each
  release carries the same ZIP twice: `Louppe.zip` for the website and Homebrew,
  and `Louppe-update.zip` for the Sparkle appcast. `Louppe.zip` then counts new
  direct and Homebrew installs plus one fetch per release by the Homebrew
  workflow; `Louppe-update.zip` counts Sparkle auto-updates. In earlier releases
  `Louppe.zip` counts both. Neither is a count of first-time installs. Assets
  before v1.11 were deleted; those downloads are unknown.
- App usage counts (`app-counts`, source `app_counts`): see below.

## App usage counts

Since the app version that ships them, Louppe sends six optional counts to the
`louppe-counts` Cloudflare Worker (`workers/louppe-counts/`, deployed at
`louppe-counts.alex-markin.com`): `opted_in` when the user chooses Share,
`first_mark` for the first Yes or No mark, `second_day` for a later mark on
another day within 30 days of the first, `first_finish` for the first job that
finished cleanly (Copy, Move, Clean Up, or an Apple Photos change), `first_camera`
for the first photos opened from a camera or card, and `first_photos` for the first
opened from Apple Photos. The app sends nothing until the user
chooses Share and nothing while the counts are off in Settings. The app keeps its
milestones locally either way, so turning the counts on later sends what already
happened: the first uses at any time, a repeat mark only within 30 days of the
first. Each install sends each
event at most once. A request holds only the event, the channel (`store`,
`direct`, or `ios` for iPhone and iPad, which has no `first_photos`), and a cohort:
the UTC ISO week it happened, the week of the first mark for `second_day`, or
`existing` for installs that used Louppe before the counting version.

People agree to the counts the question names. A new count needs a new question,
so don't add one to this list later without asking again.

The Worker adds one to a running total per event, channel, and cohort in D1 and
keeps those totals indefinitely. It stores nothing else: no IP address, device ID, version, time, or request log.
Workers Logs and Logpush are off. Its README lists the deploy steps. The
collector reads the totals through the Worker's `GET /v1/counts` with the token in
Keychain service `louppe-counts`, account `read-token`; the Cloudflare analytics
token can't read D1.

`summary.md` shows opt-ins, first marks, and repeat marks per channel and cohort
week, and two rates, always with numerator and denominator:

- Activation: first marks ÷ opt-ins in the same cohort week and channel.
- 30-day repeat rate: `second_day` ÷ `first_mark`.

It also shows `first_finish`, `first_camera`, and `first_photos` against all opt-ins
of the channel, every week together, because these can come weeks after the opt-in.

The two rates pool the 4 most recent calendar weeks whose last day is at least 31 days
before the read, so every first mark had its full 30 days; weeks without counts
are zero. A mark can come before the opt-in and is then sent on Share, so a first
mark and its opt-in can fall in different cohort weeks. Weeks at the edges of the
pool are approximate.

The `existing` cohort is shown apart and never pooled. Participants are people who
chose to share, not all users, so the counts undercount and may differ from the
whole user base.

Privacy rules for the store:

- Collect only aggregate counts the services already publish to Alex: no IP
  addresses, user IDs, client IDs, raw event logs, or GitHub usernames
  (stargazers keep only the date).
- The app sends only the six optional counts above, and only after the user
  chooses Share; the privacy policy describes them in all six languages. Store
  usage figures (installs, sessions, deletions, crashes, active devices) come
  from Apple's analytics for users who opted in to share with developers, above
  Apple's privacy threshold.
- Website figures come from consented GA4 and cookieless Cloudflare Web
  Analytics, as the privacy policy describes. Adding a source or a new kind of
  visitor data needs a matching privacy-policy update in all six languages first.
- The store stays on this Mac, outside both public repositories; publish only
  headline figures.

## First review

Review on 28 October at 10:00 Europe/Copenhagen. Compare all complete days after deployment with an equal prior period; exclude the deployment day and unfinished day. Save exact dates, property timezone, deployment commit/time, and any verification visits with the results.

Check users, sessions, landing-page views, source/medium, article navigation, and download intent by page, site language, route, and placement. Report counts alongside rates; calculate a session conversion rate using sessions with a download event divided by sessions, rather than dividing repeated click counts by users. Inspect Search Console queries, impressions, clicks, and indexing when available. Check AI referral hosts, while recognizing that missing referrers can appear as direct traffic.

Consent, blockers, small samples, indexing delays, and missing attribution limit conclusions. Never treat missing report access as zero traffic or a one-week change as proof of causality. Do not combine overlapping user counts from the historical personal-site property. Preserve the existing event name for comparisons.

Record actual traffic and experiment receipts privately in `../analytics/receipts/` (starting with `discovery-baseline-2026-10-21.json`); keep visitor data out of the public repository. Choose one or two small follow-up changes, record the hypothesis and publication time, and keep all six languages aligned. Keep original acquisition referrers: do not add campaign tags to internal links.

## 22 October article experiment

Two English articles test different needs: `/blog/sort-jpeg-photos-mac/` teaches
a JPEG-only selection and Copy workflow; `/blog/why-raw-photos-change-when-you-zoom/`
explains preview/rendering changes at 100%. Localized indexes label them English;
no untranslated page is presented as a translation. A separate contribution to
Kirill Markin's website explains the folder-based handoff. Its review/merge and
publication date must be recorded independently of the owned-site deployment.

The hypothesis is that a concrete task and a concrete troubleshooting question
can reach relevant readers beyond the existing general culling guides. Titles,
headings, descriptions, and image alt text use the terms needed to explain those
jobs. Search results suggested mixed organization/selection intent for JPEG
queries and troubleshooting intent for RAW preview queries; no keyword-volume
or rank estimates were obtained.

Use existing page views and `louppe_download` events by landing path; guest-site
referrals appear by origin when supplied. The guest article links to the JPEG
guide, creating a route into that workflow. Record original sources, raw counts,
and sessions with download intent. Don't infer installs or AI citations from
clicks. Consent and missing referrers limit attribution.

On 22 October the available Executor catalog exposed no Analytics/Search Console
reporting tool, and the agent browser required Google sign-in. A fresh 28-day
baseline and indexing status were unavailable, not zero. Retrieve the complete
28 days before deployment when reporting access returns. The existing 28 October
review can check discovery, but it is too early to judge these articles.

The 22 October browser acceptance deliberately accepted consent in two agent
tabs and generated verification page views. It generated no `louppe_download`
events. Exclude these visits from acquisition conclusions; the deployment day
is already excluded from the experiment comparison. Consent test receipts are
private in `../analytics/receipts/site-wrap-up-consent-2026-10-22.json`.

Evaluate each URL 14 and 28 days after its own publication. These are provisional
experiment rules, not industry benchmarks:

- At day 14, investigate unindexed pages' discovery and canonical/indexing status
- At day 28, continue an angle if relevant non-brand impressions occur in both
  final weeks and yield at least three organic clicks
- Below 100 relevant impressions, treat CTR comparisons as inconclusive; at
  100 or more with no clicks, review the title and intent fit
- At 30 or more article visits with no download intent, review the product
  connection before expanding the article set
- If old and new guides compete for the same queries without combined growth,
  clarify their scopes or consolidate them before writing another variant

Keep low-sample outcomes inconclusive. Similar wording, extra screenshots, and
keyword repetition don't establish original value or guarantee ranking. See
[Google's content guidance](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
and [AI search guidance](https://developers.google.com/search/docs/appearance/ai-features):
Google's AI features require no special optimization beyond search eligibility.

Day-28 review (19 November 2026): both guides stay indexed but remain low-sample and are inconclusive, not continued. The JPEG guide drew a few dozen non-brand impressions across English and translations (average position about 8) and no organic clicks. The RAW guide drew a handful of impressions and no clicks, and neither showed article download intent. Neither threshold for a title or product-connection review was reached, and no query overlap with older guides was observed. Write no new variant of these angles yet.

## 8 December 2026 comparison pages and title rewrite

Search Console's first three months showed most of the site's Google impressions
on the blog guides, while almost every click with a known query was a search for
Louppe by name. The English JPEG guide passed 100 impressions without a click,
which the day-28 rules above treat as a title and intent problem. China was the
second-largest website audience and a top-three App Store country.

Changes, committed locally on 8 December and published only after Alex approves:

- Three comparison pages for apps people already search for when culling on a Mac:
  `/blog/photo-mechanic-alternative-mac/` and `/blog/fastrawviewer-alternative-mac/`
  in all six languages, and `/blog/aftershoot-narrative-alternative/` in English.
  Competitor facts come from each vendor's own pages, checked on 8 December;
  re-check prices before any later edit.
- New titles and descriptions for the JPEG guide (all languages, aimed at
  "how to select photos on Mac" searches, with a new section on selecting several
  photos), the Lightroom guide (all languages, aimed at "cull photos for Lightroom"
  and "Lightroom 前置选片", with the 1.15 XMP and Open With handoff), and the
  English ApolloOne guide. URLs are unchanged.

Hypotheses: people searching for an alternative to a named culling app click an
honest comparison and try Louppe; titles that answer the shown query raise the
click rate of the existing guides. Evaluate each new URL 14 and 28 days after
publication with the rules above, counting searches that name Photo Mechanic,
FastRawViewer, Aftershoot, or Narrative as relevant non-brand queries. For the
retitled guides, compare clicks and impressions per language in the 28 days after
publication with the 28 days before; below 100 impressions the result is
inconclusive. Request indexing for the new URLs after publication.

## 23 December 2026 culling workflow and free apps comparison

Published after Alex's approval:

- `/blog/fastest-way-to-cull-photos-mac/` in six languages: the picks-only workflow,
  checked against Louppe 1.15.0
- `/blog/free-photo-culling-apps-mac/` in English: 13 apps compared. Facts were
  rechecked on 23 December, except Adobe Bridge (18 November)

Hypotheses: people searching for how to cull faster, or for free culling software,
have no other Louppe page that answers them, and assistants can quote the tables.
Evaluate each URL 14 and 28 days after publication (6 and 20 January 2027) with
the rules above. Recheck the comparison's versions and prices before any edit, and
translate it only if the English page earns relevant non-brand impressions.

## 2 January 2027 rewrite of the photo selection guide

`/blog/sort-jpeg-photos-mac/` in English, Spanish, and Portuguese. The 8 December
title aimed at people searching for how to select photos, but the page opened with
Louppe and explained selection four sections down. In three months the three
versions had 797 Google impressions and 2 clicks. The visible queries ask how to
select several photos (“como seleccionar varias fotos en mac”).

Changed: the title, description, and opening now answer that question for Finder and
Apple Photos first, with steps checked against Apple's help pages. Choosing the best
photos in Louppe follows. The URL is unchanged. The Chinese, Hindi, and Arabic
versions are unchanged: Chinese searches ask how to choose photos, which that version
already answers.

Hypothesis: a page that answers the search first gets more clicks. Compare clicks and
impressions per language for the 28 days after the push with the 28 days before. The
8 December title test for these three versions ends on the day of the push.

## 2 January 2027 Apple Photos cleanup article

`/blog/clean-up-apple-photos-mac/` in six languages, the first article about a whole
workflow. Steps were checked against the Louppe 1.16.0 source and Apple's help pages,
not run on a real library. Its button downloads from GitHub, because the App Store
still has 1.15, so count downloads there as GitHub downloads.

Hypothesis: people searching for how to clean up or delete photos in Apple Photos on
a Mac have no other Louppe page that answers them. Evaluate it 14 and 28 days after
publication (16 and 30 January 2027) with the rules above.
