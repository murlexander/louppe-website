# Blog illustrations, 22 October 2026

Five Canada photographs: 800px and 1600px WebP covers and 1200 × 630 JPEG sharing
crops. These are camera-preview derivatives from Alex Markin's RAF archive.
No color adjustments or generated content. Public exports contain no EXIF/GPS.
The streetcar, garden, maple, and morning glory covers also have 400px index
thumbnails, resized from their 1600px deliveries with
`cwebp -q 82 -m 6 -resize 400 0` (maple and morning glory on 8 December 2026).
`media/2026-11-04/grid-400.webp` was made the same way from `grid.webp`.

Six workflow illustrations reuse authentic Louppe 1.9.0 (11) screenshots:
Gallery with Info, 100% detail, paired and separate thumbnail rows, a Yes
shortlist, and a Copy preview. Captions identify the historical interface.
The Copy illustration is a preview, not evidence of a completed export.

`website-manifest.json` in the private media library records source paths relative to the shared workspace, source
hashes, delivery hashes, and crops. Selected RAFs, embedded previews, full
capture inputs, and editable export scripts stay outside the public repository
in `media-library/2026-10-22-canada/`. No new Canada app screenshots were
captured: background capture failed with ScreenCaptureKit error -3811.

`glass-blocks-*` (23 December 2026) is a 3:2 crop of the portrait `glass-light`
master, made with `cwebp -q 82 -m 6`, so the cover matches the other landscapes.
`media/2026-11-04/gallery-400.webp` was resized from `gallery.webp` the same way.

Every article cover also has a 1200px copy for phones at 3x (24 December 2026),
resized from its largest delivery with `cwebp -q 82 -m 6 -resize 1200 0`. That
includes the covers in `media/2026-10-22-interface/`, `media/2026-11-04/`, and
`media/2026-09-26/`.
