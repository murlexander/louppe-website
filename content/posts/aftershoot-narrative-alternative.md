Aftershoot and Narrative (formerly Narrative Select) cull with AI. They flag blinks and soft focus, group similar frames, and pick or rank photos for you, on a monthly or yearly plan. Louppe is a free, open-source Mac app for the other approach. You look at each photo and decide yourself, with focus peaking, groups of duplicates and bursts, and automatic advance to the next photo after each decision

I make Louppe, so this comparison comes from one side. Aftershoot details come from its [home page](https://aftershoot.com/), [culling page](https://aftershoot.com/selects/), [editing page](https://aftershoot.com/edit/), and [downloads page](https://aftershoot.com/downloads/). Narrative details come from its [culling page](https://narrative.so/select), [pricing page](https://narrative.so/pricing), and [system requirements](https://help.narrative.so/en/articles/7337411-what-are-the-minimum-system-requirements-for-narrative). All were checked on 8 December 2026. Louppe details match version 1.16

## Louppe vs Aftershoot vs Narrative at a glance

| | Louppe | Aftershoot | Narrative |
| --- | --- | --- | --- |
| Price for culling | Free, with MIT-licensed source code | $10 a month billed yearly, or $15 monthly | From $10 a month billed yearly, or $15 monthly. Scenes and ranking start with Standard, at $20 a month billed yearly or $29 monthly |
| Free option | The whole app | 30-day trial with full access | Free trial of its top plan; no permanent free plan |
| Platforms | Apple silicon Macs with macOS 14 or later | Mac (Intel and Apple silicon, macOS Catalina or later) and Windows | macOS 12 or later and Windows 11 |
| Who picks | You mark each photo | AI picks keepers to a target count and flags blur, closed eyes, and duplicates | AI checks eyes and focus; from Standard, it groups Scenes and ranks each photo in its Scene |
| Duplicates and bursts | Groups exact duplicates, likely similar photos, and bursts on your Mac; never marks them | AI groups duplicates | From Standard, Scenes group similar photos from the same moment |
| Handoff to Lightroom Classic | XMP sidecars with decisions, stars, and colour labels, or Open With | Exports selects with star ratings and colour labels | Ships selected photos to Lightroom Classic in one click |
| Editing | None | AI editing in a separate plan, from $30 a month billed yearly | AI editing included in plans from Standard |
| Video | Reviewed alongside photos | Not mentioned on the pages I checked | No video formats in its supported file list |

Both services say they process photos on your computer. Narrative also ships to Lightroom, Photoshop, and Capture One on Mac. Some Narrative features need Apple silicon and macOS 14

## When AI culling is worth paying for

If you shoot weddings or events, a single day can produce thousands of frames of people. AI culling earns its price there. It finds closed eyes, missed focus on faces, and near-identical frames faster than you can. Louppe has no face or eye detection and doesn't rank photos

Both services also edit. If you want one subscription to cull and apply your style before Lightroom, Louppe doesn't offer that

## When choosing yourself works better

Some shoots don't have a face to check: landscapes, street, architecture, products, or a walk with a phone. Others have frames that differ in ways an algorithm can't weigh, such as timing, gesture, or which version you like. Then you are making every decision anyway, and the job is to make it quickly

Louppe is free to download from the [Mac App Store](https://apps.apple.com/app/louppe/id6820131477) or [GitHub](https://github.com/murlexander/louppe-media-culler), with public source code under the MIT licence. There's no subscription or account, and local folders work offline

<!-- try-louppe -->

## A fast manual pass in Louppe

1. Open a folder, a memory card, or a camera on a USB cable. Large folders open while details load
2. Press **F** for Yes and **D** for No. By default, Louppe moves to the next photo after each decision. Leave uncertain frames Unmarked
3. Press **P** for focus peaking to see where focus landed without zooming, and **S** for true 100%
4. For burst-heavy shoots, choose **Sort → Review groups → Analyze Folder Locally** to review exact duplicates, likely similar photos, and bursts together
5. Filter for Yes, check the shortlist in Grid, then open Export to copy your keepers or write XMP sidecars

If you shoot RAW + JPEG, **Filter → Treat matching RAW + JPEG as one photo** lets one decision cover both files. Video, audio, and read-only text can share the same review, so the clips from a shoot don't need a second app

**Marking No never trashes a file.** Clean Up is a separate command that sends the files you choose to the macOS Trash

## Hand the selection to your editor

Export → **Metadata (XMP)** writes decisions, stars, and colour labels to sidecars for Lightroom Classic, Capture One, Adobe Bridge, or darktable, and leaves the originals unchanged. In Lightroom Classic, choose **Read Metadata from Files** after writing. **File → Open With** opens the chosen originals in Lightroom Classic, Capture One, Photoshop, or Preview. The [guide to culling before Lightroom](/blog/cull-photos-mac-before-lightroom/) walks through it

## Real limits

- Apple silicon and macOS 14 or later only. No Intel Macs, Windows, or iPad
- No AI scoring, face detection, or eye detection. You choose every keeper
- No editing

If you already pay for AI culling, try Louppe on a shoot without people and see whether a manual pass takes longer than checking the AI's picks. You can [watch the short walkthrough](/#review-demo) first
