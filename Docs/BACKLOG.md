# Website backlog

Open work only. Git keeps finished work. Claims must match the released app, and nothing here authorizes publishing. [App backlog](https://github.com/murlexander/louppe-media-culler/blob/main/BACKLOG.md)

## After publishing the 1.16 pages

- [ ] Run `npm run indexnow` once the pages are live
- [ ] Review the es, zh, hi, pt, and ar strings, including the playable session's, with a native reader; an agent wrote them
- [ ] Add focus peaking (P) to the homepage keyboard. The app has had it since 1.15, and the key shows as unused

## On the day the iPhone and iPad app is public

Each step needs Alex's yes.

- [ ] Put the App Store link in place of the TestFlight links: in `designing-photo-viewer-iphone-ipad` and `fastest-way-to-cull-photos-mac`, with their translations, and on the privacy page
- [ ] Publish the nine English camera guides from the branch `camera-guides`, then translate them
- [ ] Check that the privacy page fits the released app, above all tips and Guess Location

## Playable session

- [ ] Run it in Safari and Firefox, with VoiceOver, and on a real phone
- [ ] Decide whether to count how many visitors play. That needs new privacy text in six languages. Today only the end screen's App Store button is counted: `ct=home-try` in App Store Connect and `home_try` in GA4
- [ ] Compare the consent rate by device. Phones and windows narrower than 1280px meet the banner only after scrolling past the session, so fewer visitors there answer it

## Accessibility and reading

Found on 1 January 2027 in headless Chromium.

- [ ] On phones, “github” and “homebrew” are 15px high, “open your own JPEGs” 16px, and the links under “made by Alex” 22px. Give each at least 24px, better 48px
- [ ] Wide tables in articles scroll sideways on phones, but not from the keyboard
- [ ] Some keys are announced with another name than they show, such as “Escape” for “esc”, so voice control can't find them
- [ ] An article's two button areas share one name, “Try Louppe”
- [ ] Text sizes are in px, so a larger text size set in the browser changes nothing. Page zoom works
- [ ] Articles print with the grain, header, and footer
- [ ] `/blog/free-photo-culling-apps-mac/` has no language picker, because English-only articles skip that step
- [ ] The privacy page's sharing picture has no description, and `llms.txt` leaves out the iPhone and iPad article

## Pictures

Keep the 24:13 frame. Article screenshots name the version they show and can stay.

- [ ] Gallery, Grid, and the sharing picture in `media/2026-11-04/` show 1.13. Their toolbar has no Map view, and the Browser button isn't beside Info
- [ ] The Demo in `media/2026-11-05/` shows 1.9. Record it again at 1920 × 1040 with an active window. Six staged scenes from 5 November are in the private media library, and several need a new capture. Foreground capture needs Alex to hand over the unlocked Mac
- [ ] The site has no picture of Map, a camera on the start screen, or a custom accent color
- [ ] Captures of the app with the Canada photos

## Search indexing

- [ ] Check Search Console again. On 6 November it had 39 pages indexed and 10 not. The sitemap said “Couldn't fetch” although it loads, so it was sent again on 11 November. Still to request: the ar ApolloOne guide, then the RAW+JPEG guide, blog list, `a-proper-hello`, and privacy page in five languages each

## Release and publicity follow-up

- [ ] **MacNative badge.** Louppe was submitted to
  [MacNative](https://macnative.io/) on 23 December 2026 on the free plan
  (listing 10042). The badge code unlocks at
  `macnative.io/profile/apps/10042/badge` after approval, and a free listing goes
  live only once the badge is on louppe.eu. Alex approved a small badge in the
  footer and publishing it. Self-host the image if their terms allow it, so visitors’
  browsers don’t contact MacNative, and check 1440 and 390 px widths first.
- [ ] **Listings waiting for maintainers.** Answer their reviews: [open-source-mac-os-apps #1938](https://github.com/serhii-londar/open-source-mac-os-apps/pull/1938), [AndrewSB/awesome-macOS #80](https://github.com/AndrewSB/awesome-macOS/pull/80), [awesome-native-macosx-apps #285](https://github.com/open-saas-directory/awesome-native-macosx-apps/pull/285), [Does It ARM #1151](https://github.com/ThatGuySam/doesitarm/pull/1151), [xyNNN/awesome-mac #95](https://github.com/xyNNN/awesome-mac/pull/95), [sraodev/awesome-macOS #25](https://github.com/sraodev/awesome-macOS/pull/25), [Awesome Photography #8](https://github.com/rogersilvasouza/awesome-photography/pull/8), [mikeqle/awesome-macos-apps #9](https://github.com/mikeqle/awesome-macos-apps/pull/9), [awesome-native-macos-apps #7](https://github.com/native-macos-apps/awesome-native-macos-apps/pull/7), [xlvisuals/awesome-macos #6](https://github.com/xlvisuals/awesome-macos/pull/6), and MacUpdate
- Already listed: awesome-swift-macos-apps, awesome-swiftui, Awesome Mac, abordage/awesome-mac, and LibHunt
- Don't submit before Louppe has enough stars: matteocrippa/awesome-swift needs 15, the official Homebrew cask about 75, onmyway133/awesome-open-source-mac-apps 100, and OpenAlternative 250. Don't submit at all: Softpedia excludes apps with AI-written code, iCHAIT/awesome-macOS takes changes from collaborators only, and European Alternatives, OpenSourceAlternative.to, and MacMenuBar don't fit
- [ ] **Counts Worker, with its next deploy.** Limit IPv6 callers by /64 prefix, not by single address (`workers/louppe-counts/src/index.js`)
- [ ] **Dependency review** with the next website release (AUD-20)
