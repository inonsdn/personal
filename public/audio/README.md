# public/audio

Put the MP3 files here. Filenames must match `audioSrc` in `src/data/songs.ts`:

```
public/audio/01-rak-mai-pen.mp3
public/audio/02-chuang-wela.mp3
public/audio/03-lap.mp3
public/audio/04-long-luea-yu.mp3
public/audio/05-khit-thueng.mp3
public/audio/06-ni-khwam-jing-mai-phon.mp3
public/audio/07-sanya-kap-chan.mp3
public/audio/08-lae-fon-ko-tok-ik-khrang.mp3
public/audio/09-cry-to-the-moon.mp3
public/audio/10-nangsue-lem-mai.mp3
```

A path here is served from the site root, so `public/audio/01-….mp3` is `/audio/01-….mp3`.

No audio ships with this repository. Until a file exists the book still turns, and
that song's page shows a quiet "audio unavailable" line instead of playing.
