import { useEffect, useMemo, useRef } from 'react';
import type { Song } from '../types';

/** Blank lines separate verses; single newlines are real line breaks and are kept. */
function toVerses(lyrics: string) {
  return lyrics
    .replace(/\r\n/g, '\n')
    .trim()
    .split(/\n{2,}/)
    .map((verse) => verse.split('\n'));
}

type Props = { song: Song; compact?: boolean };

export function LyricsPage({ song, compact = false }: Props) {
  const verses = useMemo(() => toVerses(song.lyrics), [song.lyrics]);
  const scrollRef = useRef<HTMLDivElement>(null);

  // The page beneath is reused between songs, so its scroll has to be rewound.
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [song.id]);

  return (
    <div className={`lyrics-face${compact ? ' lyrics-face--compact' : ''}`}>
      {!compact && (
        <h3 className="lyrics-face__heading">
          <span>เนื้อเพลง</span>
          <span className="lyrics-face__heading-title">{song.title}</span>
        </h3>
      )}
      {/* Scrollable and selectable: the book only turns on a clean tap, never on a
          selection or a scroll drag. */}
      <div className="lyrics" ref={scrollRef} tabIndex={0} aria-label={`เนื้อเพลง ${song.title}`}>
        {verses.map((lines, index) => (
          <p className="lyrics__verse" key={index}>
            {lines.map((line, lineIndex) => (
              <span className="lyrics__line" key={lineIndex}>
                {line}
                {lineIndex < lines.length - 1 && <br />}
              </span>
            ))}
          </p>
        ))}
      </div>
    </div>
  );
}
