I'm making Louppe for iPhone and iPad so that I can plug a memory card into my phone, choose the good photos and videos, and import only those. Two screens decide whether that works, the grid and the full-screen viewer. Here's what I tried on both, what I dropped, and what replaced it

Louppe is a free app for choosing which photos and videos to keep. It's on the Mac today, and the iPhone and iPad app is coming. It isn't out yet, so details can still change. The pictures below come from test builds with my own photos in them. Where frames look almost identical, they're slightly shifted copies of one photo, made for testing

## Show the whole grid first

The first version opened a card as stacks of similar shots, so 45 photos and a video became 16 tiles. After trying it on my phone, I didn't think I needed that, at least not by default. I'd rather see the whole grid first, then decide how to filter and group it. The stacks also made mistakes, because grouping often split one scene into several

![Two photo grids on iPhone. The left one shows 16 tiles with small numbers for stacked photos, the right one shows every photo and a row of filters](/media/2026-12-26-mobile/grid-stacks-and-plain.webp)

*An earlier version on the left opened with similar photos stacked. Now every photo has its own tile*

What I missed was a way to filter. The row above the grid now filters by photos, videos, or file type, and by what's unmarked, kept, or rejected. Grouping is still there for when you want it. Pinch to change how many photos stand in a row, down to one, and the grid becomes a feed

## Make going back as fast as going forward

On the Mac, I often flick between the next photo and the previous one to weed out duplicates and similar shots. I wanted the same on the phone, so going back had to be as fast as going forward

The photo changes in place, without a slide animation, and the zoom stays on the same spot. In simulator tests, the new photo appeared about 40 milliseconds after the touch, in either direction

![Two frames of the same autumn leaf at the same zoom, photo 1 of 46 on the left and photo 2 of 46 on the right](/media/2026-12-26-mobile/same-spot.webp)

*Photo 1 and photo 2 in an earlier version. The zoom stays on the same leaf*

When similar shots are grouped, two of them can also stand side by side. **Only This** keeps the one you choose and rejects the others you've looked at

![Two similar photos of a shadow on an orange wall side by side on iPad, with Yes, No, and Only This buttons](/media/2026-12-26-mobile/two-shots.webp)

*Two similar shots on an iPad mini*

<!-- try-louppe -->

## Try more than one way to keep or reject a photo

The first viewer had two buttons under the photo. They were fine but a bit direct, and I wasn't sure they were the best choice. I was looking for something creative that stays minimal, so the next build had three more ways to try

- **Dial.** A strip under the photo has one tick for each photo. Slide along it to move, and push up for yes or down for no
- **Tap.** Tap the right side of the photo for the next one and the left side to go back. Push the photo up or down to mark it
- **Swipe.** Slide the photo sideways to move. Push it up or down to mark it, and the next one appears

![Three earlier viewers on iPhone. In the first a finger pushes down from the strip for No, in the second it taps the right side, and in the third it pushes the photo up for Yes](/media/2026-12-26-mobile/three-trials.webp)

*Dial, Tap, and Swipe in one earlier version. The gray circle is the finger*

Tap and Swipe lasted one build. I kept Dial and the buttons as two modes, then merged those too, because one view with both is simpler and easier to understand. A button marks the photo and moves to the next one, and pressing a lit button takes the mark away

![An earlier viewer with only No and Yes buttons, and the current viewer with a strip of ticks above the buttons](/media/2026-12-26-mobile/buttons-then-both.webp)

*The buttons on their own in an earlier version, and the merged view on the right*

## Measure a swipe from where the finger lands

The gestures took the most rounds, because sometimes I swiped up or down and the photo changed by accident. A thumb often drifts sideways as it sets off, and the viewer took that for a step to the next photo. In a simulation, that version got 13 to 24 out of every 100 swipes wrong

Now a photo that appeared less than 0.18 seconds before the push doesn't count, and the viewer goes back to the one you were looking at. After that change, none of 2,160 simulated swipes went wrong. The cost is that a very diagonal swipe often does nothing

The second problem was where a push could start. It only counted on the narrow strip, and yes and no were measured from the strip too. I wanted to scroll and mark from any place, so the distance is now measured from the point where the finger landed

![Two iPhone viewers with purple areas drawn on top. On the left only the strip is purple, on the right the whole photo area is](/media/2026-12-26-mobile/where-a-push-counted.webp)

*The purple area shows where a push could start in an earlier version, and where it can start now*

Sliding straight down already closed the photo, so a mark on the photo needs a sideways slide first. In one touch, slide to a photo, then push up about 1 cm for yes, or down a little less for no. The photo shows what will happen before you lift your finger, and moving back cancels it

![Diagram of three finger paths. Sideways then up gives a green check, sideways then down gives a red cross, and straight down leads to the grid](/media/2026-12-26-mobile/three-strokes.webp)

*The gray circle is where the finger lands. Slide and push up for yes, slide and push down for no, or go straight down to return to the grid*

<!-- try-louppe -->

## Take things off the screen

I marked up screenshots in red with what I wanted gone. The hints went first, because nobody needs to see them all the time. In the viewer, I crossed out the line behind the strip and the close button, since sliding down closes the photo anyway

![Two cropped screenshots with red handwriting. A hint is circled, and notes say remove the line and remove, slide down](/media/2026-12-26-mobile/red-notes.webp)

*My notes on two earlier versions*

![The same photo of leaves in two viewers, one gray with a close button and a line, one black without them](/media/2026-12-26-mobile/gray-then-black.webp)

*An earlier version on the left. Then the background turned black, and the line and the close button were gone*

Holding a photo in the grid used to open a separate screen for marking it. I dropped that as well, so a long press now simply opens the photo in the viewer. It has a cost, because you can't reject a photo straight from the grid anymore

![An earlier full-screen overlay with a check at the top and a cross at the bottom, beside the viewer that opens now](/media/2026-12-26-mobile/hold-overlay-and-viewer.webp)

*What a long press opened in an earlier version, and what it opens now*

## Move the buttons on iPad

On an iPad held sideways, Yes and No used to be at the bottom, under the photo. They're at the right edge now, which leaves more height for the photo

![Two iPad viewers held sideways, the first with No and Yes below the photo, the second with them in a column on the right](/media/2026-12-26-mobile/ipad-buttons.webp)

*An earlier version on an 11-inch iPad, and the next one on an iPad mini*

On the grid, an empty column for chosen photos used to take a third of an upright iPad. Now the photos get the full width

![Photo grid on an upright iPad with eight photos in each row and filters above them](/media/2026-12-26-mobile/ipad-grid.webp)

*An earlier grid on an upright iPad mini*

On a half-open iPhone Duo, the photo stays above the fold and the controls stay below it. The same photo stays open while you fold the phone

![An iPhone Duo viewer when closed, and when half open with the photo in the upper half](/media/2026-12-26-mobile/foldable.webp)

*An earlier version in the simulator, closed on the left and half open on the right*

## Sort RAW, JPEG, and videos from a memory card

A card opens in the same grid and the same viewer as the photo library. My test card had 215 RAW and JPEG pairs and 8 videos, and the list came up almost instantly through a card reader. The previews took about 15 seconds. Louppe imports the photos you marked yes and never changes the card

A pair can count as one photo, or each file can have its own mark, like in [Louppe for Mac](/blog/cull-raw-jpeg-pairs-mac/). A camera on a USB-C cable works too, but so far I've only tried a Fujifilm X-T50

![A menu of file types with counts, and a grid where the RAW and the JPEG of each photo have their own tiles](/media/2026-12-26-mobile/raw-and-jpeg.webp)

*The Type menu, and a card with RAW and JPEG files shown separately in a slightly earlier version*

## What to check in your own photo gallery

If you're designing a gallery or a viewer, I'd start with these checks

1. Open with every photo visible, and let people choose the filters and groups
2. Keep the zoom and the spot when the photo changes, and make going back as quick as going forward
3. Put several gestures into one test build and use them on a real phone before you pick one
4. Measure a push from where the finger lands, and let it start anywhere on the photo
5. Swipe up and down quickly, and watch for photos that change by accident
6. Turn the iPad sideways and look at where the buttons are

## When is Louppe coming to iPhone and iPad?

There's no release date yet, but you can [test it now with TestFlight](https://testflight.apple.com/join/tZEeJQRD). It's a beta, so expect a few bugs and tell me about them

![The current viewer on an iPad mini held sideways, with a photo marked Yes and the buttons at the right edge](/media/2026-12-26-mobile/ipad-both.webp)

*The viewer on an iPad mini, as it is now*

Until then, Louppe for Mac is free on the App Store. It's for Macs with Apple silicon and macOS 14 or later, and [this guide shows how to go through a full card with it](/blog/fastest-way-to-cull-photos-mac/). What would you expect a swipe to do? [Send me a note](mailto:a@alex-markin.com)
