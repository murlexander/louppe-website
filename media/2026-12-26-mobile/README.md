# Designing Louppe for iPhone and iPad, 26 December 2026

Pictures for the article about the photo grid and viewer on iPhone and iPad.
The app wasn't released when they were made. All captures are of test builds
from 24 to 26 December 2026 in the iOS Simulator, except `red-notes.webp`,
which holds two cropped screenshots with Alex Markin's own handwriting.

The photos in the captures are by Alex Markin and were already public: they
come from the public Flickr album snapshot in the `alex-markin-website`
repository (`flickr-photos/<id>.jpg`). Similar frames are slightly shifted
copies of one photo, made for testing, and the article says so. No photo shows
a recognizable person. Card names, dates, and photo counts belong to the test
set, except in the lower half of `red-notes.webp`, where the photo itself is cut off.

| File | What it shows |
| --- | --- |
| `cover-*.webp`, `cover-social.jpg` | the grid, the earlier Dial viewer, and the current viewer |
| `grid-stacks-and-plain.webp` | the first grid with stacks, and every photo with its own tile |
| `same-spot.webp` | two frames at the same zoom in an earlier version |
| `two-shots.webp` | two similar shots side by side on iPad mini |
| `three-trials.webp` | Dial, Tap, and Swipe in the build of 25 December |
| `buttons-then-both.webp` | the buttons alone, and the merged view |
| `where-a-push-counted.webp` | captures with purple areas drawn on top |
| `three-strokes.webp` | a drawn diagram, not a capture |
| `red-notes.webp` | handwritten notes on two earlier versions |
| `gray-then-black.webp` | the viewer before and after those notes |
| `hold-overlay-and-viewer.webp` | what a long press opened before, and now |
| `ipad-buttons.webp` | buttons below the photo on an 11-inch iPad, then at the right edge on iPad mini |
| `ipad-grid.webp`, `ipad-both.webp` | the grid upright and the viewer sideways on iPad mini |
| `foldable.webp` | iPhone Duo closed and half open, earlier version |
| `raw-and-jpeg.webp` | the Type menu, and RAW and JPEG files shown separately |

Captures are scaled and set on a gray ground. The iPad status bar is painted
over. `website-manifest.json` in the private media library lists each picture's captures with their hashes. The
captures and the script that arranges them stay in the private media library.
All files are WebP quality 84, plus one JPEG for sharing, without metadata.
