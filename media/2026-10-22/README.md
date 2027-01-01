# Article media, 22 October 2026

Four distinct WebP deliveries from preserved native captures. No UI, ratings,
photo content, or counts were generated or changed. Conversion used `cwebp -q 85`
at native dimensions, without cropping or resizing. `website-manifest.json` in the private media library records
source paths relative to the shared Louppe workspace, capture versions,
checksums, and delivery sizes.

`jpeg-grid-1360.webp` and `raw-histogram-1360.webp` (24 December 2026) are copies
at twice the 680px article column, made from these deliveries with
`cwebp -q 85 -m 6 -resize 1360 0`. Articles show them and link to the 3024px
delivery.

- `jpeg-grid.webp`: JPEG-only workflow; 16 JPEGs, with the current item selected
- `raw-histogram.webp`: RAW rendering explanation; a RAW+JPEG pair with Info
- `guest-gallery.webp`: Kirill's proposed folder-workflow article; Gallery
- `guest-copy.webp`: same guest article; preview of one keeper, not a completed export

The JPEG and guest captures are from Louppe 1.10.0 (12), captured on 13 October.
The RAW capture is from 1.9.0 (11), captured on 26 September. Article captions
identify these historical interfaces. Current behavior was checked against the
published 1.12.0 documentation, not the installed 1.13 development build.
No new app session, file operation, or native launch test was performed here.

Masters and accessibility records remain in `media-library/2026-09-26/` and
`media-library/2026-10-13/dark-store/`. Follow their capture/provenance guides.
Guest images are hosted here so the contribution can reference public images
without adding prohibited raster blobs to Kirill's repository. Its new cover is
a source SVG; no Blob upload credential is available in the contribution clone.
