# someonce — a book of songs

An album you read. The book is the album, each page is a song, and turning the
page changes the music.

Frontend only: React + TypeScript + Vite, no backend, no database, no accounts.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build into dist/
npm run lint
```

## How it behaves

- The book starts closed on a dark table. Nothing plays until you tap the cover —
  that first gesture opens the book and unlocks browser audio in one move.
- Desktop shows a real two-page spread: artwork and title on the left, lyrics on
  the right, with a centre crease, page thickness and paper grain.
- Phones show one page at a time — artwork, title and lyrics on a single sheet,
  sized to fill the screen rather than a shrunken desktop book.
- Turning: click or tap the left/right half, click the edge hints, swipe, or use
  the ← and → keys. A drag follows your finger and snaps back if you let go early.
  Only one turn can run at a time.
- Changing song fades the current track out, swaps the file, and fades the new one
  in (~800 ms). Only one audio element ever exists, so tracks never overlap, and
  rapid page turns resolve to whatever page you land on.
- Closing the book (the button on the last page, or Escape) fades the audio out.
- Space plays/pauses, `m` mutes. The last page and the volume are remembered in
  `localStorage`.
- `prefers-reduced-motion` replaces the page flip with a short cross-fade.

## Where things live

```
src/
  components/
    Book.tsx           turn state machine, gestures, keyboard, edge hints
    BookCover.tsx      the closed book and the opening animation
    BookSpread.tsx     picks what goes on a page face (intro / song / closing)
    PageTurn.tsx       the leaf that rotates at the spine
    Paper.tsx          one sheet: colour, grain, gutter shading
    ArtworkPage.tsx    artwork plate, title, note, date
    LyricsPage.tsx     verses, scrolling lyrics area
    AudioControls.tsx  play/pause, time, seek, volume, mute
  hooks/
    useAudioPlayer.ts  all playback: fades, track swaps, errors, cleanup
    useSwipe.ts        pointer drag → turn preview / commit / cancel
    useMediaQuery.ts   compact layout + reduced motion
    usePersistentState.ts
  data/
    songs.ts           the album — edit this
    book.ts            album meta, intro page, closing page, page order
  styles/
    globals.css        room, type, controls
    book.css           book geometry, paper, the turn
```

Audio state and page-turn state never touch: `Book` reports a committed turn
upward, and `App` decides what that means for the music.

## Editing the album

Everything you are likely to change is in **`src/data/songs.ts`**:

| What | Field |
| --- | --- |
| Title, subtitle | `title`, `subtitle` |
| Lyrics | `lyrics` — blank line = new verse, single newlines are kept |
| Audio file | `audioSrc` |
| Artwork | `artworkSrc` (optional) |
| Aside on the page | `note` (optional) |
| Release date | `releaseDate` (optional, `YYYY-MM-DD`) |
| Colours | `theme.paper`, `theme.text`, `theme.accent`, `theme.background` |
| Song order | the order of the `songs` array |

`theme` is handed to the page as CSS variables, and `theme.background` also
recolours the room around the book, so each song changes the light a little.

`src/data/book.ts` holds the artist name, the year, the inside-cover text and the
closing page.

## Where to put files

| Files | Folder | Referenced as |
| --- | --- | --- |
| MP3s | `public/audio/` | `/audio/01-rak-mai-pen.mp3` |
| Artwork | `public/artwork/` | `/artwork/whatever.jpg` |
| Fonts (if self-hosting) | `public/fonts/` | `/fonts/whatever.woff2` |

Each of those folders has a README with the exact filenames and the steps.

## Placeholders still to replace

- **All ten sets of lyrics.** Every `lyrics` block in `src/data/songs.ts` is
  marked `[ placeholder lyrics — replace this block in src/data/songs.ts ]`.
- **All ten audio files.** Nothing ships in `public/audio/`; pages without a file
  show "audio unavailable" and still turn.
- **Artwork.** No `artworkSrc` is set, so every song draws a generated mark from
  its accent colour. Real images go in `public/artwork/`.
- **`public/og-cover.png`** and **`public/apple-touch-icon.png`** — generated
  gradients, fine as stand-ins, worth replacing with the real cover.
- **`public/favicon.svg`** — a plain drawn book.
- **Credits and inside-cover text** in `src/data/book.ts`, and the release dates
  in `src/data/songs.ts`.
