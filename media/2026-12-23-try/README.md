# Playable session photos, 23 December 2026

The 24 photos of the homepage's “try it” session. All are by Alex Markin and
were public before this set: five Canada covers from `media/2026-10-22-canada/`
and eleven photos from the public Flickr album snapshot in the
`alex-markin-website` repository (`flickr-photos/<id>.jpg`, 640px).

Sixteen frames are those photos, resized. Eight are altered copies of one of
the sixteen, made so that a visitor has near-identical frames to choose
between. The page says so below the session, and each copy's description
names its change.

| Frame | Made from | Change |
| --- | --- | --- |
| 02 | 01, streetcar wires | tighter crop |
| 03 | 01, streetcar wires | sideways blur |
| 05 | 04, umbrellas | sideways blur |
| 06 | 07, maple leaves | out of focus |
| 08 | 07, maple leaves | tighter crop |
| 10 | 09, morning glory | overexposed |
| 13 | 12, St. George train | underexposed |
| 18 | 19, garden light | underexposed |

No photo is a portrait: people appear from behind, in silhouette, or small
in a street scene. `website-manifest.json` in the private media
library lists every frame's source and kind; keep it in step with the page's descriptions.

## Files

- `NN.webp`: at most 1280 × 960, WebP quality 78
- `NN-960.webp` and `NN-640.webp`: narrower copies of the twelve 1280px frames
- `thumbs-1.webp`: 168 × 112 thumbnails of frames 01 to 08 in one row, loaded with the page
- `thumbs-2.webp`: frames 09 to 24 in two rows, loaded with the session's script

`make-try-photos.sh` in the private media library rebuilds the folder with ffmpeg and cwebp. It
writes no metadata and fails if exiftool finds EXIF, XMP, or GPS in any output.
