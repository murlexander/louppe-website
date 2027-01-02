When you shoot RAW + JPEG, one shutter press creates two files. In Louppe, you can review a matching pair as one photo, apply a decision to both files, and copy the pair together. Turn pairing off when you want to judge the RAW and JPEG separately

Louppe is a free, open-source media culler for Apple silicon Macs running macOS 14 or later. Your review stays on your Mac and works offline

## What counts as a RAW + JPEG pair?

A camera might produce `DSCF0123.RAF` and `DSCF0123.JPG`: a RAW file and a JPEG with the same filename stem. These are two versions of one shot, rather than two copies of the same file

Louppe pairs files by their filename stem. If there’s no matching JPEG, it looks in the RAW’s folder for a same-named HEIC/HEIF, then JPEG XL. Hasselblad .3FR files can pair too. If the match is ambiguous, the files stay separate. The pair shows its formats, such as RAW + HEIC

Start with a folder copied from your camera card, with a backup kept separately. Keeping the camera filenames makes the relationship easier to follow

## Review each shot once

The shortcuts in this guide are the defaults. In Settings → Keyboard shortcuts, you can customise review keys and choose physical positions for layouts such as Dvorak

1. Open the folder in Louppe
2. Open **Filter** and enable **Treat matching RAW + JPEG as one photo**. This also groups eligible HEIC/HEIF and JPEG XL pairs. The change applies immediately
3. Review in Gallery, or press **G** for Grid
4. Press **F** for Yes or **D** for No as you move through the shoot

With pairing enabled, a rating or item action applies to both files. That includes Yes/No decisions, stars, and colour labels. Marking No doesn't trash either file

![Matching RAW + JPEG files grouped into one thumbnail per shot](/media/2026-10-22-canada/pairs-grouped.webp)

*Pairing on: one thumbnail per shot, captured in Louppe 1.9*

Grouping changes how you review the pair. The RAW and JPEG remain separate files on disk, and Louppe retains their individual ratings

<!-- try-louppe -->

## Decide whether you want both versions

Sometimes the camera JPEG is ready to share, while the RAW is worth keeping for a later edit. Sometimes only one version belongs in your selection

For those cases, turn **Treat matching RAW + JPEG as one photo** off. Review the files separately and give each the decision you want. For example, mark the JPEG Yes for an immediate selection and leave the RAW Unmarked for a later pass

Turning pairing back on doesn't erase those separate decisions. If the two files disagree, the pair can show a **Mixed** decision. Review it before exporting rather than assuming both files have the same mark

If you want to keep independent decisions, continue in separate mode. Applying a new decision to a grouped pair applies it to both files again

![RAW and JPEG files shown as separate thumbnails with their filename extensions](/media/2026-10-22-canada/pairs-separate.webp)

*Pairing off: each file has its own thumbnail, captured in Louppe 1.9*

## Check focus and the preview source

A RAW file and its camera JPEG can look different. The JPEG contains the camera's rendering; a RAW decoder makes its own rendering

In Louppe's Fast display, RAW photos use previews below 100% and Apple RAW rendering at 100% and above. Press **S** to inspect at centred 100%; press it again for Fit. RAW display preferences are in Settings → General → RAW display. In Fit and Phone size, a loading indicator shows when the photo preview is still loading

For a decision about the camera JPEG's colour or look, switch to separate mode and open the JPEG itself. Leave the final RAW edit for your editor, whose rendering may differ from Louppe's

## Copy the files you actually want

Open Export with **E** or **⌘E**, choose **Copy**, and check the scope, decisions, and matching count

When you include a grouped pair, both files are copied. One photo in the review can therefore mean two files at the destination

For a selection containing only one version, use separate mode and select or filter the files you want first. Check Export again: an active selection starts with **All selected**, while no selection starts with filtered **Keepers (Yes)**

To send someone just the JPEG, choose **File → Share…**, then **JPEG Only…**. **RAW + JPEG…** sends both files

Try the workflow with a few pairs first, then open the destination in Finder and check that the filenames and formats match your intention. Keep the source folder and backup until you've verified the result

![Louppe Copy export preview with seven keepers and fourteen paired files](/media/2026-10-22-canada/copy-keepers.webp)

*Copy preview in Louppe 1.9: seven paired photos mean fourteen files. No export has run*

## Pairing isn't duplicate removal

A RAW and JPEG with a shared name aren't interchangeable duplicates. Keep both if you need the camera's finished image and the flexibility of a RAW edit

You don't need Clean Up to finish a cull. Leave unwanted files marked No if you're still deciding what to archive. Clean Up is a separate action that sends files to macOS Trash; review its scope before confirming it

For the next step, [copy your keepers into a folder for editing](/blog/cull-photos-mac-before-lightroom/). The guide covers Lightroom Classic, Capture One (C1), and darktable.

[Watch Louppe's short walkthrough](/#review-demo), or [tell me how you work with RAW + JPEG](mailto:alex@louppe.eu)
