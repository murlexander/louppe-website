# Louppe website design system: quiet darkroom

Static HTML, CSS, and JavaScript; Markdown-generated blog. Approved 26 September 2026.

## Voice

- One task: getting from too many photos and videos to the good ones, quickly. Each heading and line says how a feature helps with that, before it names the feature
- Alex speaks as “I”, and greets once per page (“hey, Alex here”). Never “we”. Requirements, limits, file safety, and privacy stay plain and exact
- Display all website text in lowercase, including proper nouns, technical names, blog articles, and privacy copy. Preserve source spelling and case-sensitive examples
- Use Oxford commas, including headings and metadata
- Use periods between sentences; omit trailing periods in headings, lines, and paragraphs
- Keep copy practical and concise; omit repeated hints and captions
- Close with “made by Alex”: why he made Louppe, that it’s free, and that people can support his work if it saves them time

## Appearance

- Background #080808; primary text #f3f3f3; secondary #b0b0b0
- Download purple #9853a6; readable purple and focus #c691d2
- System sans-serif; no external fonts
- Large real app view; open, unboxed feature sections
- Media width 1040px; reading width 920px; compact centered introduction
- Single column on phones; visible keyboard focus
- Section gaps 88px, or 72px on phones; block gaps 24px; related copy gaps 12px. Split the section gap around the closing divider

## Grain

- Monochrome 512px SVG at `media/grain.svg`
- Screen blend, opacity 0.12, frequency 0.78, three octaves, gamma 2.1
- Discrete position changes every 840ms, behind content
- Keep media and text crisp; disable animation for reduced motion
- No mesh blobs or extra background colors

## Content and controls

- Header: wordmark, blog, source links, and a native language picker that keeps the current page
- Hero: the task as the headline, Alex’s own line under it with the search words (“photo viewer and sorter for Mac”), primary Mac App Store download, and Apple-silicon/macOS requirements. Place “or: github, homebrew” directly below the button, before hardware requirements
- One viewer with lowercase try it/Gallery/Grid/Demo controls; no autoplay
- “Try it” is the first view: a real review of 24 photos in a 24:13 window drawn in the page. F and D mark Yes and No, the same key again unmarks, and a new mark moves on, as in the released app. Show only what the released app does
- The session's keys sit above the photo so they are on screen before any scrolling. F and D work from anywhere on the page only while the session or its F and D keys are on screen and focus is on the page, the session, or the view tabs; arrows, Space, and G need focus inside it; Tab, Escape, and browser shortcuts stay with the browser. Keys match by position on the keyboard, as in the app, so they work on every layout. Arrows keep their direction in Arabic, as in the app
- The first key may scroll the session into view; a click never moves the page
- The session ends when nothing is unmarked, or on “done”. The end shows what the visitor kept, the time spent reviewing, and the Mac App Store button. Leave the time out when nothing was done. No scores, praise, or confetti
- Sample photos are Alex's own public photos. Say on the page which are altered copies. A visitor's own JPEGs are read in the page and never sent anywhere; keep that sentence true
- An ordinary visit loads one photo and eight thumbnails. The session's script and the other photos wait for a pointer, touch, focus, or F or D
- Gallery and Grid enlarge; Demo uses native controls and English captions
- The session window, Gallery, Grid, and Demo share one 24:13 stage (the native window ratio of the stills); switching views never changes the section height. On phones only, “try it” has its own height: a full-width 3:2 photo with the controls under it. Render Demo at that ratio rather than cropping or padding it; pause it when switching views
- Preserve `#review-demo` and the written walkthrough; no video/caption download buttons
- Three short workflow descriptions, interactive Mac keyboard, and expandable features
- Keyboard: clickable review, Command, and Shift keys; one concise explanation, allowing longer media-dependent actions
- Above 600px: proportional 15-unit keyboard; below: compact pad. No horizontal scrolling or key captions
- Keys sit on the page with uniform 1px borders, no backing panel, and no raised edges
- Closing Mac App Store download with GitHub and Homebrew alternatives, then Alex’s own section with contact, portfolio, and support links
- No “how it works” navigation, installation instructions, or visible release-preview notices
- Preserve canonical/search/social metadata. Primary download metadata points to the Mac App Store; GitHub alternatives retain the latest-release URL
- Translate page copy, accessible labels, and interactive descriptions. Arabic pages use right-to-left flow; the physical Mac keyboard stays left-to-right
- Language pages have distinct URLs, self-canonicals, and reciprocal language links. App screenshots and English video captions stay as captured
- Analytics require consent; the footer control reopens it. On the homepage the banner never covers the session: from 1280px it is a card beside the headline, and below that it sits in the flow under the session

## Assets and publishing

Use optimized public derivatives in dated `media/` folders. Preserve capture notes. Keep original shoot files outside the public repo.

GitHub Pages publishes `main` at louppe.eu. Change dated `?v=YYYYMMDD-N` keys for changed CSS/JavaScript. Preserve CNAME, crawler metadata, and download URLs.

## Blog

- Simple `/blog/` list; no card grid or categories
- Small photo thumbnails beside list entries; full-width thumbnails on phones
- Articles: 680px left-aligned column, system type, and shared grain
- Mix photography and authentic app-interface covers, up to 1040px. Preserve complete interface thumbnails; inline workflow screenshots stay at reading width and link to their full delivery. Identify historical app versions and editorial screenshot compositions in captions
- Lowercase presentation, contractions, first-person voice, and no trailing periods
- One byline below the subtitle, linked to Alex's site; none on the index
- One divider above the footer; no others
- At least two centered “Try Louppe” buttons per article: within the body and at the end. No CTA small print
- Descriptive subtitles with natural search terms
- No RSS or subscriptions
- Unapproved drafts stay in local previews
