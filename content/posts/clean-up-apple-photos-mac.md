To clean up Apple Photos on a Mac, start with the copies Photos finds by itself: open **Duplicates** under Utilities in the sidebar and merge them. Then clear out the screenshots, and go through the rest one month or album at a time. Deleted photos usually stay in **Recently Deleted** for 30 days, so you can bring one back

Hey, Alex here. Merging duplicates is the easy part. The long part is choosing between hundreds of photos that are all a little different. I made Louppe, a free photo viewer and sorter for Mac, to make that quicker. Since version 1.16, it can also delete from Apple Photos

## Know this before you delete

- **iCloud Photos deletes everywhere.** If it's on, a photo you delete on the Mac also leaves your iPhone, your iPad, and iCloud
- **You usually have 30 days.** After that, Recently Deleted removes the photo for good. If your iCloud storage is over its limit, the photos you delete are removed at once and you can't bring them back
- **Shared Library.** In an iCloud Shared Library, a photo you delete disappears for everyone, and only the person who added it can recover it
- **Albums.** If you delete a photo from an ordinary album in Photos, it only leaves the album. In a Smart Album, or in Favorites or Videos, it leaves your library. In a shared album, it's deleted at once, so save a copy to your library first
- **Space.** Photos in Recently Deleted don't count towards your iCloud storage. If only your Mac is full, you may not need to delete anything: in Photos → Settings → iCloud, **Optimize Mac Storage** keeps smaller versions on the Mac when space is low, and the originals in iCloud
- **Keep a backup.** iCloud Photos isn't one, because a deletion reaches it too

## Merge the duplicates first

1. Open Photos and click **Duplicates** under Utilities in the sidebar. If it isn't there, hold the pointer over Utilities and click the arrow
2. Select the duplicates you want to merge, or press **⌘A** for all of them
3. Click **Merge Items**, and confirm. The button also shows how many

Photos keeps one of each and moves the others to Recently Deleted. In a large library, it can take a while until all the duplicates show up

## Clear out screenshots in Photos

1. Click **Screenshots** under Media Types in the sidebar. If it isn't there, hold the pointer over Media Types and click the arrow
2. Select the ones you don't need and press **Delete**
3. Click **Delete** to confirm

You can delete any other photo in your library the same way

## Choose what to delete in Louppe, one month at a time

A whole library is a lot to go through at once, so take a part you can finish

1. Open Louppe, choose **File → Open Apple Photos…**, and allow access to Photos
2. Under **Source**, choose All Photos and Videos or an album. Under **Dates**, choose **Chosen dates** and set the first and last day, such as one month
3. Click **Open**. The photos and videos appear one at a time in Gallery
4. Press **D** for No on what you don't want, and Louppe moves to the next one. Press **→** to pass everything else. You can also press **F** for Yes on the ones you want to keep for sure
5. When a video has loaded, → moves through it, so press **L** to go to the next item

Nothing is deleted while you do this. Louppe remembers your marks, so you can stop and go on another day

If some photos are only in iCloud, leave **Download from iCloud** on when you open them. Louppe then downloads each one as you look at it. If you have several Photos libraries, Louppe opens your System Photo Library

<!-- try-louppe -->

## Check your choice

Press **⌘F**, choose **No** under Decision, and press **Esc**. Then press **G** for Grid. You now see everything you marked No, side by side. If you find one you want to keep, select it and press **F**. It becomes a Yes and leaves this view

Louppe shows the original without the edits you made in Photos, so check an edited photo in Photos before you delete it

## Delete them all at once

1. Open **File → Clean Up** and check what it covers: **All Media** you opened, the **Filtered** items, or the **Selected** ones
2. Choose **Trash No…**. It leaves photos you didn't mark alone
3. Louppe shows how many items it will delete. Confirm, and then confirm once more when macOS asks

The photos and videos go to Recently Deleted in Photos. They leave your whole library, even if you opened only an album. **⌘Z** in Louppe can't bring them back. While they are in Recently Deleted, you can open it in Photos, select them, and click **Recover**

## Keep a few and delete the rest

If you want to keep only a few, you can mark just those and let Louppe delete everything else. That includes photos you skipped or never looked at, and stars and colors don't protect them, so go step by step

1. Press **⌘F**, click **Reset** to clear the filter, and press **Esc**
2. Press **F** on each photo you want to keep. Press it only once: a second F takes the Yes away, and the photo would be deleted
3. Press **⌘F**, choose **Yes** under Decision, and check that they're all there. Then click **Reset** again and press **Esc**
4. In **File → Clean Up**, choose **All Media**, then **Trash No + Unmarked…**. Read the count before you confirm

## Or put the best in an album and delete nothing

Mark the ones you want Yes, filter to Yes, and choose **File → Add to Album…**. Set **Scope** to **Filtered**, or only the current photo is added. You can add them to an album you have or make a new one. Your library stays as it is

## What to know about Louppe and Apple Photos

- **Live Photos and RAW+JPEG pairs.** Louppe shows a Live Photo as a still, and a RAW+JPEG pair as one item. Deleting removes both parts
- **Bursts.** Louppe usually can't delete these, because Photos could delete the rest of the burst with them. In Photos, double-click the burst, click **Make a Selection**, choose the shots to keep, and click **Done**, then **Keep Only Selection**. Deleting the burst itself deletes every shot
- **Shared and synced photos.** Photos can't delete some of these, so Louppe leaves them out and tells you how many
- **Hidden photos** don't appear in Louppe
- **Duplicates and similar photos.** Louppe finds these in folders, but not in Apple Photos

## Which version you need

Deleting from Apple Photos needs Louppe 1.16 or later. The button on this page downloads it from GitHub. The App Store version is still 1.15, which can't delete from Apple Photos

Louppe is free and open source, and runs on Apple silicon Macs with macOS 14 or later

If your photos are in folders, start with [the fastest way to cull photos](/blog/fastest-way-to-cull-photos-mac/) instead. To select and copy a few photos without another app, read [how to select multiple photos on Mac](/blog/sort-jpeg-photos-mac/)
