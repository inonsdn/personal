import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, MouseEvent as ReactMouseEvent } from 'react';
import type { Spread } from '../types';
import { useSwipe } from '../hooks/useSwipe';
import type { TurnDirection } from '../hooks/useSwipe';
import { PageTurn } from './PageTurn';
import { BlankFace, SpreadFace } from './BookSpread';

export const TURN_MS = 860;
const FADE_MS = 190;

type TurnState = {
  direction: TurnDirection;
  from: number;
  to: number;
  progress: number;
  animating: boolean;
  /** Once committed the turn cannot be cancelled and no other turn may start. */
  committed: boolean;
};

type Props = {
  spreads: Spread[];
  totalSongs: number;
  initialIndex: number;
  compact: boolean;
  reducedMotion: boolean;
  active: boolean;
  /** Fired the moment a turn is committed, so the music can start changing at once. */
  onSpreadChange: (index: number) => void;
  onClose: () => void;
};

export function Book({
  spreads,
  totalSongs,
  initialIndex,
  compact,
  reducedMotion,
  active,
  onSpreadChange,
  onClose,
}: Props) {
  const [index, setIndex] = useState(() => Math.min(Math.max(initialIndex, 0), spreads.length - 1));
  const [turn, setTurn] = useState<TurnState | null>(null);
  const [fade, setFade] = useState<'none' | 'out' | 'in'>('none');
  const [bounce, setBounce] = useState<TurnDirection | null>(null);

  const indexRef = useRef(index);
  const turnRef = useRef<TurnState | null>(null);
  const busyRef = useRef(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const frameRef = useRef<number | null>(null);
  const bookRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  const later = useCallback((ms: number, fn: () => void) => {
    const id = setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(
    () => () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    },
    [],
  );

  const applyTurn = useCallback((next: TurnState | null) => {
    turnRef.current = next;
    setTurn(next);
  }, []);

  const canTurn = useCallback(
    (direction: TurnDirection) => {
      const to = indexRef.current + direction;
      return active && to >= 0 && to < spreads.length;
    },
    [active, spreads.length],
  );

  const settle = useCallback(
    (to: number) => {
      indexRef.current = to;
      setIndex(to);
      applyTurn(null);
      busyRef.current = false;
    },
    [applyTurn],
  );

  /** Start a turn from a tap, a key, or a swipe that never previewed. */
  const requestTurn = useCallback(
    (direction: TurnDirection) => {
      if (busyRef.current || !active) return;
      const from = indexRef.current;
      const to = from + direction;
      if (to < 0 || to >= spreads.length) {
        setBounce(direction);
        later(420, () => setBounce(null));
        return;
      }

      busyRef.current = true;
      onSpreadChange(to);

      if (reducedMotion) {
        setFade('out');
        later(FADE_MS, () => {
          indexRef.current = to;
          setIndex(to);
          setFade('in');
          frameRef.current = requestAnimationFrame(() => setFade('none'));
          later(FADE_MS + 40, () => {
            busyRef.current = false;
          });
        });
        return;
      }

      applyTurn({ direction, from, to, progress: 0, animating: false, committed: true });
      // Two frames: one to mount the leaf flat, one to let the transition run.
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = requestAnimationFrame(() => {
          const current = turnRef.current;
          if (!current) return;
          applyTurn({ ...current, progress: 1, animating: true });
        });
      });
      later(TURN_MS + 60, () => settle(to));
    },
    [active, applyTurn, later, onSpreadChange, reducedMotion, settle, spreads.length],
  );

  const handlePreview = useCallback(
    (direction: TurnDirection, progress: number) => {
      if (busyRef.current || reducedMotion || !active) return;
      const from = indexRef.current;
      const to = from + direction;
      if (to < 0 || to >= spreads.length) return;
      applyTurn({ direction, from, to, progress, animating: false, committed: false });
    },
    [active, applyTurn, reducedMotion, spreads.length],
  );

  const handleCommit = useCallback(
    (direction: TurnDirection) => {
      const current = turnRef.current;
      if (!current || current.committed) {
        requestTurn(direction);
        return;
      }
      busyRef.current = true;
      onSpreadChange(current.to);
      const remaining = Math.max(240, TURN_MS * (1 - current.progress));
      applyTurn({ ...current, progress: 1, animating: true, committed: true });
      later(remaining + 40, () => settle(current.to));
    },
    [applyTurn, later, onSpreadChange, requestTurn, settle],
  );

  const handleCancel = useCallback(() => {
    const current = turnRef.current;
    if (!current || current.committed) return;
    busyRef.current = true;
    const back = Math.max(200, TURN_MS * current.progress * 0.7);
    applyTurn({ ...current, progress: 0, animating: true });
    later(back + 40, () => {
      applyTurn(null);
      busyRef.current = false;
    });
  }, [applyTurn, later]);

  const { isDragging, consumeDrag, handlers } = useSwipe({
    onPreview: handlePreview,
    onCommit: handleCommit,
    onCancel: handleCancel,
    canTurn,
    enabled: active,
  });

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        requestTurn(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        requestTurn(-1);
      } else if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active, onClose, requestTurn]);

  const onBookClick = useCallback(
    (event: ReactMouseEvent<HTMLDivElement>) => {
      if (consumeDrag()) return;
      const target = event.target as HTMLElement;
      if (target.closest('[data-no-turn]')) return;
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed) return;

      const explicit = target.closest('[data-turn]') as HTMLElement | null;
      if (explicit) {
        requestTurn(explicit.dataset.turn === 'next' ? 1 : -1);
        return;
      }
      const rect = event.currentTarget.getBoundingClientRect();
      requestTurn(event.clientX - rect.left < rect.width / 2 ? -1 : 1);
    },
    [consumeDrag, requestTurn],
  );

  // Which spread each static half shows while a leaf is in the air.
  const base = useMemo(() => {
    if (!turn) return { left: index, right: index, single: index };
    if (turn.direction === 1) return { left: turn.from, right: turn.to, single: turn.to };
    return { left: turn.to, right: turn.from, single: turn.from };
  }, [index, turn]);

  const faceProps = { total: totalSongs, onClose };
  const mode = compact ? 'single' : 'spread';

  let faceA = null;
  let faceB = null;
  if (turn) {
    if (compact) {
      const leafSpread = turn.direction === 1 ? spreads[turn.from] : spreads[turn.to];
      faceA = <SpreadFace spread={leafSpread} side="single" {...faceProps} />;
      faceB = <BlankFace spread={leafSpread} />;
    } else if (turn.direction === 1) {
      faceA = <SpreadFace spread={spreads[turn.from]} side="right" {...faceProps} />;
      faceB = <SpreadFace spread={spreads[turn.to]} side="left" {...faceProps} />;
    } else {
      faceA = <SpreadFace spread={spreads[turn.from]} side="left" {...faceProps} />;
      faceB = <SpreadFace spread={spreads[turn.to]} side="right" {...faceProps} />;
    }
  }

  const stack = spreads.length > 1 ? index / (spreads.length - 1) : 0;
  const shellStyle = { '--stack': stack } as CSSProperties;

  return (
    <div
      className={`book book--${mode}${isDragging ? ' book--dragging' : ''}${
        bounce ? ` book--bounce-${bounce === 1 ? 'next' : 'prev'}` : ''
      }`}
      style={shellStyle}
      ref={bookRef}
      onClick={onBookClick}
      {...handlers}
      role="group"
      aria-roledescription="หนังสือเพลง"
      aria-label="หนังสือเพลงของ someonce · ใช้ลูกศรซ้ายขวาเพื่อเปลี่ยนหน้า"
      tabIndex={0}
    >
      <div className="book__thickness book__thickness--left" aria-hidden="true" />
      <div className="book__thickness book__thickness--right" aria-hidden="true" />

      <div className="book__pages" data-fade={fade}>
        {compact ? (
          <div className="book__half book__half--single">
            <SpreadFace spread={spreads[base.single]} side="single" {...faceProps} />
          </div>
        ) : (
          <>
            <div className="book__half book__half--left">
              <SpreadFace spread={spreads[base.left]} side="left" {...faceProps} />
            </div>
            <div className="book__half book__half--right">
              <SpreadFace spread={spreads[base.right]} side="right" {...faceProps} />
            </div>
          </>
        )}

        {turn && (
          <>
            <div
              className={`book__cast book__cast--${turn.direction === 1 ? 'forward' : 'backward'}`}
              style={
                {
                  '--lift': Math.abs(
                    mode === 'spread'
                      ? turn.progress
                      : turn.direction === 1
                        ? turn.progress
                        : 1 - turn.progress,
                  ),
                  transitionDuration: turn.animating ? `${TURN_MS}ms` : '0ms',
                } as CSSProperties
              }
              aria-hidden="true"
            />
            <PageTurn
              mode={mode}
              direction={turn.direction}
              progress={turn.progress}
              animating={turn.animating}
              durationMs={turn.animating ? TURN_MS : 0}
              faceA={faceA}
              faceB={faceB}
            />
          </>
        )}

        {!compact && <div className="book__crease" aria-hidden="true" />}
      </div>

      <button
        type="button"
        className="book__edge book__edge--prev"
        data-turn="prev"
        disabled={index === 0}
        aria-label="หน้าก่อนหน้า"
      >
        <span className="book__edge-hint" aria-hidden="true" />
      </button>
      <button
        type="button"
        className="book__edge book__edge--next"
        data-turn="next"
        disabled={index === spreads.length - 1}
        aria-label="หน้าถัดไป"
      >
        <span className="book__edge-hint" aria-hidden="true" />
      </button>
    </div>
  );
}
