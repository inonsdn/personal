import { useState } from 'react';
import type { CSSProperties } from 'react';
import type { Song } from '../types';

/** Small deterministic hash so each song's drawn plate is its own, but never random. */
function seedOf(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h;
}

/** Stand-in artwork drawn from the song's accent colour, used until a real image exists. */
function DrawnPlate({ song }: { song: Song }) {
  const seed = seedOf(song.id);
  const cx = 30 + (seed % 40);
  const cy = 26 + ((seed >> 3) % 22);
  const r = 12 + ((seed >> 6) % 9);
  const horizon = 62 + ((seed >> 9) % 14);

  return (
    <svg className="plate__drawing" viewBox="0 0 100 100" role="img" aria-label={`ปกเพลง ${song.title}`}>
      <defs>
        <radialGradient id={`glow-${song.id}`} cx="50%" cy="42%" r="62%">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.34" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#glow-${song.id})`} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--accent)" strokeWidth="0.7" opacity="0.75" />
      <circle cx={cx} cy={cy} r={r * 0.62} fill="var(--accent)" opacity="0.12" />
      <path
        d={`M4 ${horizon} C 26 ${horizon - 5}, 42 ${horizon + 5}, 62 ${horizon - 1} S 88 ${horizon + 4}, 96 ${horizon - 2}`}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="0.7"
        opacity="0.6"
      />
      <path
        d={`M4 ${horizon + 8} C 30 ${horizon + 3}, 48 ${horizon + 12}, 96 ${horizon + 6}`}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="0.5"
        opacity="0.32"
      />
    </svg>
  );
}

function formatReleaseDate(value?: string) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  try {
    return new Intl.DateTimeFormat('th-TH', { year: 'numeric', month: 'long' }).format(date);
  } catch {
    return value;
  }
}

type Props = { song: Song; songNumber: number; total: number; compact?: boolean };

export function ArtworkPage({ song, songNumber, total, compact = false }: Props) {
  const [artworkFailed, setArtworkFailed] = useState(false);
  const showImage = Boolean(song.artworkSrc) && !artworkFailed;
  const released = formatReleaseDate(song.releaseDate);

  return (
    <div className={`song-face${compact ? ' song-face--compact' : ''}`}>
      <p className="page-eyebrow">
        <span className="page-eyebrow__num">{String(songNumber).padStart(2, '0')}</span>
        <span className="page-eyebrow__rule" aria-hidden="true" />
        <span className="page-eyebrow__total">{String(total).padStart(2, '0')}</span>
      </p>

      <figure className="plate" style={{ '--plate-seed': seedOf(song.id) } as CSSProperties}>
        {showImage ? (
          <img
            className="plate__image"
            src={song.artworkSrc}
            alt={`ปกเพลง ${song.title}`}
            loading="lazy"
            decoding="async"
            onError={() => setArtworkFailed(true)}
          />
        ) : (
          <DrawnPlate song={song} />
        )}
        <figcaption className="plate__caption">someonce</figcaption>
      </figure>

      <div className="song-face__titles">
        <h2 className="song-title">{song.title}</h2>
        {song.subtitle && <p className="song-subtitle">{song.subtitle}</p>}
      </div>

      {song.note && <p className="song-note">{song.note}</p>}
      {released && <p className="song-date">{released}</p>}
    </div>
  );
}
