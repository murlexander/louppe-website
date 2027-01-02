You can cull photos for free on a Mac with Louppe, Flipic Lens, Imagin Raw, OpenCull, or Sift if you work from folders, or with Apple Photos if your shoot is already in its library. digiKam and darktable are free options if you also want to catalog or edit your photos

Culling means choosing which files to keep. I make Louppe for a manual first pass through photos and video. The checks below cover price, file support, and what happens to your ratings

## Which Mac photo culling apps are free?

Several apps have an ongoing free option. Palomino limits free exports, RawCull.com charges to unlock exports after its trial, and Keeper's free access is a trial

Prices are in US dollars where shown. Versions and requirements are based on the public releases and developer pages available on 23 December 2026, except Louppe, which I updated on 2 January 2027, and Adobe Bridge, which I last checked on 18 November 2026

| App | Price and license | Mac requirement | Latest public update |
| --- | --- | --- | --- |
| Louppe | Free, MIT | Apple silicon, macOS 14+ | 1.16.0, 2 Jan 2027 |
| Flipic Lens | Free, MIT. Pro adds features for $12.99 once | Apple silicon or Intel, macOS 12+ for the direct download | 1.1.3, 23 Dec on GitHub |
| Sift | Free, GPL-3.0 | Apple silicon or Intel | 0.20.1, 23 Dec |
| RawCull (rsyncOSX) | Free, MIT | Apple silicon, macOS 27+ | 3.5.4, 20 Dec |
| OpenCull | Free, GPL-3.0 or later | Apple silicon, macOS 11+ build minimum | 0.8.0, 12 Dec |
| Palomino | Exports up to 50 photos per session for free. Pro is $29.99 once. Proprietary | Apple silicon or Intel, macOS 15+ | 2.4, 28 Nov |
| Keeper | 30-day trial, $30 one-time license ($15 early access when checked), proprietary | macOS 15+, Apple silicon optimized | 1.1.5, 20 Jul |
| digiKam | Free, open source under the GPL | Apple silicon or Intel, macOS 11.3+ | 9.2.0, 29 Nov |
| darktable | Free, GPL-3.0 or later | Official Mac build for Apple silicon, macOS 13.5+ | 5.8.0, 21 Dec |
| Apple Photos | Included with macOS, proprietary | Ships with macOS. Features and RAW support vary by OS version | Updated with macOS |
| Imagin Raw | Free, MIT | Apple silicon or Intel, macOS 14.6+ | 1.1.1, 31 Jul on the Mac App Store |
| Adobe Bridge | Free download, proprietary | macOS 14, 15, 26, or 27 on supported Apple silicon and Intel Macs | 17.0, Nov |
| RawCull.com | Culling stays free after 7 days. Export needs a proprietary lifetime supporter license. No fixed price listed | Apple silicon or Intel, macOS 12+ | No release date found |

<!-- try-louppe -->

## Which apps handle RAW files, video, and XMP?

Louppe, OpenCull, digiKam, Apple Photos, Imagin Raw, and Bridge handle both photos and supported video. If you need to pass ratings to an editor, check how the app writes them. An XMP sidecar is a small metadata file that sits beside a photo

| App | RAW and video | XMP | Folder or library workflow |
| --- | --- | --- | --- |
| Louppe | Common RAW formats, Mac-supported video playback | Separate ratings export for folders | Open a folder, a card, or a camera on a USB cable directly. Review Apple Photos in place with permission |
| Flipic Lens | RAW previews. Plays Live Photo clips, other video unverified | Writes ratings to RAW sidecars and into JPEG, HEIC, and TIFF files | Opens a photo and pages through its folder |
| Sift | RAW previews and Live Photos, other video unverified | Writes ratings to the photo, including some RAW files, or to a sidecar | Opens folders directly |
| RawCull (rsyncOSX) | Focused on Sony ARW. Video unverified | Unverified | Open a RAW folder as a catalog |
| OpenCull | RAW previews and supported video, including MOV and MP4 | Reads and writes sidecars. Optional writes to JPEGs | Opens folders directly |
| Palomino | RAW previews and standalone photos. Video unverified | Writes ratings to XMP sidecars | Opens folders and cards directly |
| Keeper | RAW photos. Video unverified | Copies matching XMP with keepers | Opens a shoot folder as a project |
| digiKam | RAW and video management and playback | Configurable XMP sidecar reads and writes | Catalogs existing folders as collections. Also imports from cards |
| darktable lighttable | Supported RAW images. Movie playback is outside its image workflow | XMP sidecars for ratings and edit history | Add files to its database in place or copy and import |
| Apple Photos | Supported RAW photos and video | Can export IPTC metadata as XMP with unmodified originals | Import into the library. Originals can be copied in or referenced on disk |
| Imagin Raw | RAW previews and supported video playback | RAW sidecars. Embeds ratings and labels in JPEGs | Folder browsing without import |
| Adobe Bridge | RAW previews and supported video playback | XMP metadata stored in files or sidecars | Browse folders directly. Card import is optional |
| RawCull.com | RAW and JPEG, with dcraw required for full RAW decoding. Video unverified | Unverified | Opens existing shoot folders directly |

## When should you use something other than Louppe?

Use another app if you need Intel support, automatic suggestions about which photos to keep, a searchable catalog, or RAW editing. Louppe 1.16 runs on Apple silicon and leaves the keeper decisions to you

- **Intel Mac or two-destination card ingest.** Flipic Lens and Sift also run on Intel. Imagin Raw runs on Intel with macOS 14.6 or later and can copy a card to two destinations in one pass
- **Burst or portrait comparison.** Try Flipic Lens for two or four photos side by side and closed-eye checks, RawCull for ranked Sony bursts, OpenCull for face sharpness and blink checks, or Palomino for side-by-side comparison and a suggested frame from a burst. Keeper offers side-by-side groups and closed-eye checks during its trial
- **Catalog or edit an archive.** Choose digiKam for searches across collections and tags, or darktable when you want to go from rating in lighttable to developing RAW files in darkroom. Bridge is a folder-based option if you need keyword and metadata tools
- **An existing Apple Photos library.** Use Photos if you want your selections to appear as native Favorites. Louppe can add reviewed items to an album or move the ones you don't want to Recently Deleted, and its own ratings stay local without changing Favorites

## How do you choose a culler for your next shoot?

Try a small backed-up folder with the same files you'll use on a real shoot. Include a few photos from your camera and a clip if video matters to you

1. Open the folder or add it to the app's catalog. Check one RAW at full size and play one video if you shoot clips
2. Mark a few keepers and rejects. In Louppe, the default keys are **F** for Yes and **D** for No. No records a decision and leaves the file alone
3. Copy or export your keepers to a test folder. If your editor needs ratings, check whether they arrive with the files or through a separate XMP step

If you mostly shoot JPEG, start with [the guide to sorting JPEG photos on Mac](/blog/sort-jpeg-photos-mac/). For matching files from the same shot, see [how RAW + JPEG pairing changes the review and the export](/blog/cull-raw-jpeg-pairs-mac/)
