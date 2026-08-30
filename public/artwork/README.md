# public/artwork

Optional per-song artwork. Drop images here and point `artworkSrc` at them in
`src/data/songs.ts`, e.g. `artworkSrc: '/artwork/03-lap.jpg'`.

Square images work best — the plate on the page is 1:1 and the image is cropped
to fill it. Around 1000×1000 is plenty.

If `artworkSrc` is omitted, or the file fails to load, the page falls back to a
mark drawn from that song's accent colour. That fallback is a placeholder.
