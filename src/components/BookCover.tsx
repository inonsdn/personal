import { album } from '../data/book';

type Props = {
  phase: 'closed' | 'opening' | 'closing';
  onOpen: () => void;
};

/** The book as you first meet it: shut, on a dark table, waiting to be picked up. */
export function BookCover({ phase, onOpen }: Props) {
  const interactive = phase === 'closed';

  return (
    <div className={`cover cover--${phase}`}>
      <div className="cover__shadow" aria-hidden="true" />
      <div className="cover__block">
        <div className="cover__leaves" aria-hidden="true" />
        <button
          type="button"
          className="cover__board"
          onClick={interactive ? onOpen : undefined}
          disabled={!interactive}
          aria-label={`เปิดหนังสือ ${album.artist} — ${album.title}`}
        >
          <span className="cover__spine" aria-hidden="true" />
          <span className="cover__grain" aria-hidden="true" />
          <span className="cover__plate">
            <span className="cover__mark">{album.artist}</span>
            <span className="cover__rule" aria-hidden="true" />
            <span className="cover__sub">{album.title}</span>
          </span>
        </button>
      </div>
      <p className="cover__hint" aria-hidden={!interactive}>
        แตะเพื่อเปิด · tap to open
      </p>
    </div>
  );
}
