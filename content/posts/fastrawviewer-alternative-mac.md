Louppe is a free, open-source photo viewer and culling app for Mac. It can replace FastRawViewer when you want to choose keepers from RAW, JPEG, or RAW + JPEG folders, and you judge each frame by what you see on screen. If you judge exposure from the RAW data itself, FastRawViewer is built for that and Louppe isn't

I make Louppe, so this comparison comes from one side. FastRawViewer details come from LibRaw's [home page](https://www.fastrawviewer.com/), [purchase page](https://www.fastrawviewer.com/purchase), and [download page](https://www.fastrawviewer.com/download), checked on 8 December 2026. Louppe details match version 1.15

## Louppe vs FastRawViewer at a glance

| | Louppe | FastRawViewer |
| --- | --- | --- |
| Price | Free, with MIT-licensed source code | $23.99 on 8 December 2026, listed as a special price until that day. One licence covers up to two computers, Mac and Windows on the same key, with a 30-day fully functional trial |
| Mac requirements | Apple silicon and macOS 14 or later | macOS 10.13 or later, one build for Intel and Apple silicon |
| Windows | No | Windows 7 to 11, 64-bit |
| What the photo shows | Previews below 100%, Apple's RAW rendering at 100% and above | Renders the RAW data; switches between the RAW, its embedded JPEG, and a paired JPEG |
| Exposure checks | A histogram measured from the RAW, and a clipping overlay on the displayed image | RAW histogram, and over- and underexposure indication from the RAW data |
| Focus checks | True 100% and focus peaking | Focus peaking for edges and fine detail |
| Marking keepers | Yes/No decisions, stars, and colour labels | Ratings and labels, written to XMP |
| Rejects | Clean Up sends chosen files to the macOS Trash | Moves rejects to a _Rejected subfolder |
| File types | RAW, JPEG, TIFF, PNG, HEIC, JPEG XL, WebP, AVIF, video, audio, and text | RAW, JPEG, TIFF, and PNG |

FastRawViewer lists support for 1,316 cameras and phones. It doesn't show RAW data from Sigma Foveon cameras

## When FastRawViewer is the better choice

FastRawViewer reads exposure from the RAW file, not from a processed preview. If you expose to the right and want to know how much headroom the RAW has before editing, its RAW histogram and clipping statistics answer that. Louppe's clipping overlay measures the image as displayed, so it tells you what the rendering clips

It also runs on Intel Macs, older macOS versions, and Windows. Louppe needs an Apple silicon Mac with macOS 14 or later

## What Louppe does differently

Louppe is free to download from the [Mac App Store](https://apps.apple.com/app/louppe/id6820131477) or [GitHub](https://github.com/murlexander/louppe-media-culler), where the source code is public under the MIT licence. There's no account or licence key, and local folders work offline

You choose with Yes and No, then add stars or colour labels only if you want a second level. Nothing moves when you mark No. When you're ready, Clean Up sends the files you choose to the Trash, and Export copies your keepers to a new folder

If you shoot RAW + JPEG, **Filter → Treat matching RAW + JPEG as one photo** gives each shutter press one place in the review. One decision covers both files, and Export copies both. A RAW without a JPEG pairs with a same-named HEIC/HEIF or JPEG XL file. The [RAW + JPEG guide](/blog/cull-raw-jpeg-pairs-mac/) explains when to split them

Video, audio, and read-only text can share the review with your photos. Louppe can also open your Apple Photos library without exporting it first

<!-- try-louppe -->

## Check focus and exposure in Louppe

1. Open a folder and review in Gallery. Press **F** for Yes and **D** for No
2. Press **P** for focus peaking. It outlines sharp edges at Fit and 100%, so a soft frame shows few outlines
3. Press **S** for true 100% when focus is close. Fit measures a downsized preview, which looks sharper than 100%
4. Press **X** for the clipping overlay. In Info, the histogram switches from Preview to RAW once Louppe has measured the RAW file
5. Turn on **Filter → Quality cues** to find high ISO, slow shutter speeds, and near-white or near-black areas. Cues never mark a photo for you

In **Settings → General → RAW display**, you can use Apple's RAW rendering at every zoom level instead of previews. The [guide to RAW photos changing at 100%](/blog/why-raw-photos-change-when-you-zoom/) explains the difference

## Hand the selection to your editor

Export → **Metadata (XMP)** writes decisions, stars, and colour labels to XMP sidecars, with settings for Lightroom Classic, Capture One, Adobe Bridge, and darktable. The originals stay unchanged. **File → Open With** opens the chosen originals in Lightroom Classic, Capture One, Photoshop, or Preview

## Real limits

- Apple silicon and macOS 14 or later only. No Intel Macs, Windows, or iPad
- No exposure statistics from the RAW data, and no display of the embedded JPEG on demand
- No editing, and no automatic picks
- Apple's RAW rendering can differ from your camera JPEG or your editor

Try both on a copy of the same shoot. If you mostly judge focus, timing, and expression, Louppe may already cover your culling pass. You can [watch the short walkthrough](/#review-demo) first
