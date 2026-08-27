/** Colours a song lends to the paper and to the room around the book. */
export type SongTheme = {
  /** Page stock colour. */
  paper: string;
  /** Ink colour used for lyrics and titles. */
  text: string;
  /** Quiet highlight: rules, marks, the seek line. */
  accent: string;
  /** Ambient colour behind the book — a CSS colour or gradient. */
  background: string;
};

export type Song = {
  id: string;
  title: string;
  subtitle?: string;
  /** Plain text. Blank lines separate verses; single newlines are kept. */
  lyrics: string;
  audioSrc: string;
  artworkSrc?: string;
  /** A short handwritten aside printed under the artwork. */
  note?: string;
  releaseDate?: string;
  theme: SongTheme;
};

/** A leaf of the book. Songs are the middle; the book opens and closes around them. */
export type Spread =
  | { kind: 'intro'; key: string; theme: SongTheme }
  | { kind: 'song'; key: string; theme: SongTheme; song: Song; songNumber: number }
  | { kind: 'closing'; key: string; theme: SongTheme };
