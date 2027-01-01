The fastest photo-culling workflow in Louppe is to mark only the photos you want: press **F** on each keeper, pass everything else, then let Clean Up move the rest to the Trash. You decide on each keeper and never stop to reject a photo

Louppe is a free, open-source photo viewer and sorter for Apple silicon Macs running macOS 14 or later. It reviews photos and video in local folders, offline, without an account or a catalog import. These steps use Louppe 1.16 and its default shortcuts

## What does “picks only” mean?

Picks only means you mark Yes on the photos you want and leave the rest Unmarked. Passing a photo takes one key, the same as marking it No, so you don't save key presses that way. You save a decision: you never have to ask whether a photo is bad enough to reject

Unmarked is a normal state, not unfinished work. The toolbar counts your picks, as in **Item 12 of 340 · 18 Yes**, and adds a No count only when something is marked No. No is still there when you want it, for example to flag a frame you're sure about while you keep looking at similar ones

## How do you cull photos with picks only?

Video clips in the same folder take the same decisions as photos

1. Copy the shoot to a folder on your Mac and keep a backup. A review decision isn't a backup
2. Open the folder in Louppe, or drop it onto the Dock icon. Gallery shows one item at a time
3. Press **F** to mark a keeper Yes. With **Advance after a decision** on in Settings → General, which is the default, Louppe moves to the next item
4. Press **→** or **Space** to pass a photo you don't want. It stays Unmarked. On a video, → seeks and Space plays, so press **L** to move on
5. Changed your mind? Press **F** again on a Yes photo to make it Unmarked. **⌘Z** also undoes
6. Keep going to the end of the folder. Louppe stops on the last item rather than wrapping back to the start

When the keepers are easy to spot, Grid saves key presses too. Press **G**, select the photos you want, and press **F** once to mark them all Yes. You don't have to pass the rest one by one

In a 17,000-photo folder on an M2 Pro Mac, with an arrow key held down, the next photo follows about 10 ms after each press

<!-- try-louppe -->

## How do you check your picks before cleaning up?

Filter to Unmarked and look through what you passed: together with anything marked No, that's what Clean Up will move to the Trash. Press **⌘F** and choose **Unmarked** under Decision, then press **G** for Grid to see them side by side

If you spot a keeper, press **F**. Then filter to Yes and check whether you kept several near-identical frames. Press **S** in Gallery to check focus at true 100%

## How does Clean Up remove everything you didn't pick?

Clean Up moves every No and Unmarked item in its scope to the macOS Trash and leaves Yes in place, after a confirmation that lists both counts

1. Open **File → Clean Up** and check the scope: **Current Folder** (or **Entire Archive** at All Media), **Filtered**, or **Selected**
2. Choose **Trash No + Unmarked…**
3. Read the confirmation. It shows how many items are marked No and how many are Unmarked
4. Confirm. **⌘Z** restores the batch while the session is open and the files are still in the Trash

Check these before confirming:

- Stars and color labels don't protect a photo. An Unmarked photo with five stars still goes to the Trash
- A RAW + JPEG pair with Mixed decisions stays in the folder until you decide
- In a folder, nothing is deleted permanently. Files go to the macOS Trash, which you empty yourself. A camera connected by USB may not let a computer delete photos. If it does, Louppe copies each photo to the Trash and then deletes it from the camera, and **⌘Z** can't put it back there
- In Apple Photos, Clean Up moves items to Recently Deleted instead. Louppe asks first, then macOS asks too. You can bring them back in Photos for about 30 days, but **⌘Z** can't

If you'd rather not move anything, skip Clean Up. Press **E** to open Export: with nothing selected, it starts with filtered **Keepers (Yes)**. Choose **Copy** to put your picks in a new folder and leave the source folder as it was

## Where do stars and color labels fit in?

Yes and No answer one question, whether a photo stays, while stars and color labels describe the photos you've kept. They're independent: five stars doesn't mark a photo Yes, and Yes doesn't add a star

Stars (**1–5**, with **0** to clear) and color labels never advance, so you can rate a keeper and stay on it. You can also cull first and rate the keepers later, when they become part of your archive

To cull a folder again from the start, press **R** (**Edit → Clear All Decisions…**). Every item in the current folder scope becomes Unmarked, and stars and labels stay. Louppe asks first above 15 items, and **⌘Z** undoes it in one step

## Which keyboard shortcuts do you need?

A picks-only cull needs two keys: **F** to pick and **→** to move on. These are the defaults; you can change them in **Settings → Keyboard shortcuts**

| Key | What it does |
| --- | --- |
| **F** | Mark Yes; press again to make it Unmarked |
| **D** | Mark No; press again to make it Unmarked |
| **→ / ←** | Next / previous item; seeks in Gallery video |
| **L / J** | Next / previous item, including video |
| **Space** | Next photo; plays or pauses video and audio |
| **G** | Switch between Gallery and Grid |
| **S** | True 100% zoom in Gallery |
| **⌘F** | Open Filter |
| **E** | Open Export |
| **Z / ⌘Z** | Undo the latest review or file action |

## When is picks only the wrong choice?

Picks only works when you trust your first look, because Clean Up treats every frame you passed as unwanted. If you keep most of a shoot, turn it around: mark the few rejects No and choose **Trash No…**, which leaves Unmarked photos alone. A frame you passed by mistake then stays in the folder

Louppe doesn't edit photos or choose keepers for you, and it doesn't run on Intel Macs or Windows. The iPhone and iPad version is [in beta](https://testflight.apple.com/join/tZEeJQRD)

If you shoot RAW + JPEG, the [RAW + JPEG guide](/blog/cull-raw-jpeg-pairs-mac/) covers pairing. If you edit next, [copy your keepers for Lightroom, Capture One, or darktable](/blog/cull-photos-mac-before-lightroom/)
