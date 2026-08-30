import type { Spread } from '../types';
import { Paper } from './Paper';
import type { PaperSide } from './Paper';
import { ArtworkPage } from './ArtworkPage';
import { LyricsPage } from './LyricsPage';
import { album, closing, intro } from '../data/book';

type Props = {
  spread: Spread;
  side: PaperSide;
  /** Number of songs, printed as the second half of "03 / 10". */
  total: number;
  onClose: () => void;
};

function IntroTitleFace() {
  return (
    <div className="title-face">
      <p className="title-face__mark">{album.artist}</p>
      <p className="title-face__sub">{album.title}</p>
      <span className="title-face__rule" aria-hidden="true" />
      <p className="title-face__year">{album.year}</p>
    </div>
  );
}

function IntroNoteFace() {
  return (
    <div className="note-face">
      <h2 className="note-face__heading">{intro.heading}</h2>
      <div className="note-face__lines">
        {intro.lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <p className="note-face__aside">{intro.aside}</p>
    </div>
  );
}

function CreditsFace() {
  return (
    <div className="note-face">
      <h2 className="note-face__heading">เครดิต</h2>
      <div className="note-face__lines note-face__lines--small">
        {album.credits.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <p className="note-face__aside">
        {album.artist} · {album.year}
      </p>
    </div>
  );
}

function ClosingFace({ onClose }: { onClose: () => void }) {
  return (
    <div className="closing-face">
      <h2 className="closing-face__heading">{closing.heading}</h2>
      <p className="closing-face__line">{closing.line}</p>
      <button type="button" className="closing-face__button" data-no-turn data-no-drag onClick={onClose}>
        ปิดเล่ม · close the book
      </button>
    </div>
  );
}

/** One face of one leaf: whichever half of the spread belongs on this side. */
export function SpreadFace({ spread, side, total, onClose }: Props) {
  const single = side === 'single';

  if (spread.kind === 'intro') {
    return (
      <Paper side={side} theme={spread.theme}>
        {single ? (
          <div className="stacked-face">
            <IntroTitleFace />
            <IntroNoteFace />
          </div>
        ) : side === 'left' ? (
          <IntroTitleFace />
        ) : (
          <IntroNoteFace />
        )}
      </Paper>
    );
  }

  if (spread.kind === 'closing') {
    return (
      <Paper side={side} theme={spread.theme}>
        {single ? (
          <div className="stacked-face">
            <ClosingFace onClose={onClose} />
            <CreditsFace />
          </div>
        ) : side === 'left' ? (
          <CreditsFace />
        ) : (
          <ClosingFace onClose={onClose} />
        )}
      </Paper>
    );
  }

  const { song, songNumber } = spread;

  if (single) {
    return (
      <Paper side={side} theme={spread.theme}>
        <div className="song-face-compact">
          <ArtworkPage song={song} songNumber={songNumber} total={total} compact />
          <LyricsPage song={song} compact />
        </div>
      </Paper>
    );
  }

  return (
    <Paper side={side} theme={spread.theme}>
      {side === 'left' ? (
        <ArtworkPage song={song} songNumber={songNumber} total={total} />
      ) : (
        <LyricsPage song={song} />
      )}
    </Paper>
  );
}

/** A blank leaf back — what you actually see mid-turn on a single-page book. */
export function BlankFace({ spread }: { spread: Spread }) {
  return <Paper side="single" theme={spread.theme} className="paper--blank"><span /></Paper>;
}
