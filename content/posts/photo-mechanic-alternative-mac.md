Louppe is a free, open-source photo viewer and culling app for Mac. If you mostly use Photo Mechanic to look through a shoot and pick keepers, Louppe can do that part without a licence fee. If you ingest cards, caption pictures, and send them on deadline, Photo Mechanic still does more of that job

I make Louppe, so this comparison comes from one side. Photo Mechanic details come from Camera Bits' own [store](https://home.camerabits.com/get-photomechanic/), [feature tour](https://home.camerabits.com/tour-photo-mechanic/), and [system requirements](https://docs.camerabits.com/support/solutions/articles/48001080502-system-recommendations-compatibility), checked on 8 December 2026. Louppe details match version 1.16

## Louppe vs Photo Mechanic at a glance

| | Louppe | Photo Mechanic |
| --- | --- | --- |
| Price | Free, with MIT-licensed source code | $299 once with a year of updates, or a subscription at $14.99 a month or $149 a year |
| Mac requirements | Apple silicon and macOS 14 or later | macOS 13.1 or later |
| Windows | No | Windows 10 or later, 64-bit |
| Licence and account | No account or licence check | Needs internet access from time to time to validate the licence |
| Marking keepers | Yes/No decisions, stars, and colour labels | Ratings and tags |
| Memory cards | Open a card or a camera on a USB cable directly, then copy keepers with Export | Ingest from several cards at once and add metadata while copying |
| Captions and keywords | Not available | Captions, keywords, and copyright, singly or in batches, with code replacements |

Camera Bits also offers a 30-day trial. Sales tax or VAT may apply, and the licence covers one user on up to two computers

## When Photo Mechanic is the better choice

Choose Photo Mechanic if your selection ends with captions. Its ingest copies several cards at once and adds metadata on the way. Code replacements turn a few keystrokes into whole sentences in a caption. Louppe doesn't write IPTC captions or keywords

Photo Mechanic also runs on Windows, and on Macs with macOS 13.1. Louppe needs an Apple silicon Mac with macOS 14 or later

## What Louppe does differently

Louppe is free to download from the [Mac App Store](https://apps.apple.com/app/louppe/id6820131477) or [GitHub](https://github.com/murlexander/louppe-media-culler), where the source code is public under the MIT licence. There's no subscription, account, or licence check, and local folders work offline

If you shoot RAW + JPEG, turn on **Filter → Treat matching RAW + JPEG as one photo**. Each shutter press then takes one place in the review, and one decision covers both files. Turn it off when the RAW and the JPEG need different answers. The [RAW + JPEG guide](/blog/cull-raw-jpeg-pairs-mac/) shows how

Photos, video, audio, and read-only text can share one review. The same Yes/No decisions, stars, and colour labels work for a clip as for a still

For a second look, **Sort → Review groups → Analyze Folder Locally** groups exact duplicates, likely similar photos, and bursts on your Mac. It never marks a photo for you

<!-- try-louppe -->

## Cull one shoot in Louppe

1. Copy the card to a folder and keep a backup, or open the card or a connected camera from Louppe's start screen
2. Press **F** for Yes and **D** for No. Leave a frame Unmarked if you aren't sure; Unmarked is a normal state, not unfinished work
3. Press **G** for Grid to compare neighbouring frames, then **S** in Gallery for 100%
4. Press **P** for focus peaking to see where focus landed without zooming, and **X** for the clipping overlay
5. Open Export with **E**, keep **Copy**, check the matching count, and copy your keepers to a new folder

**Marking No never trashes a file.** Clean Up is a separate command that sends files to the macOS Trash, and **⌘Z** restores the batch while the folder is open and the files are still in the Trash

## Hand the selection to your editor

Export → **Metadata (XMP)** writes decisions, stars, and colour labels to XMP sidecars and leaves the originals unchanged. It has settings for Lightroom Classic, Capture One, Adobe Bridge, and darktable. In Lightroom Classic, choose **Read Metadata from Files** after writing

To open the chosen originals in your editor, use **File → Open With**. It lists Lightroom Classic, Capture One, Photoshop, and Preview when they're installed. You can also drag photos from Grid into Finder or another app to copy them. The [guide to culling before Lightroom](/blog/cull-photos-mac-before-lightroom/) covers the handoff step by step

## Real limits

- Apple silicon and macOS 14 or later only. No Intel Macs, Windows, or iPad
- No IPTC captions, keywords, or multi-card ingest
- No editing. Louppe doesn't change how a photo looks
- No automatic picks. You choose every keeper
- For RAW files, Louppe shows previews below 100% and Apple's RAW rendering at 100% and above. That rendering can differ from your camera JPEG or your editor

If those limits fit, try Louppe on a copy of your next shoot next to Photo Mechanic. You can [watch the short walkthrough](/#review-demo) first
