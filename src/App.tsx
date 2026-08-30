import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Book } from './components/Book';
import { BookCover } from './components/BookCover';
import { AudioControls } from './components/AudioControls';
import { album, spreads, trackForSpread } from './data/book';
import { songs } from './data/songs';
import { useAudioPlayer } from './hooks/useAudioPlayer';
import { useIsCompact, usePrefersReducedMotion } from './hooks/useMediaQuery';
import { usePersistentState } from './hooks/usePersistentState';

type Phase = 'closed' | 'opening' | 'open' | 'closing';

const OPEN_MS = 1150;
const CLOSE_MS = 800;
const FADE_MS = 800;

const PAGE_KEY = 'someonce:last-page';
const VOLUME_KEY = 'someonce:volume';

export default function App() {
  const compact = useIsCompact();
  const reducedMotion = usePrefersReducedMotion();

  const [storedPage, setStoredPage] = usePersistentState(PAGE_KEY, 0, (raw) => {
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed >= 0 && parsed < spreads.length ? parsed : null;
  });
  const [storedVolume, setStoredVolume] = usePersistentState(VOLUME_KEY, 0.8, (raw) => {
    const parsed = Number.parseFloat(raw);
    return Number.isFinite(parsed) && parsed >= 0 && parsed <= 1 ? parsed : null;
  });

  const [phase, setPhase] = useState<Phase>('closed');
  const [index, setIndex] = useState(storedPage);
  /** The spread the book is heading to, so rapid turns never fight over the track. */
  const desiredTrackRef = useRef<string | null>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const { state, playTrack, stop, toggle, seek, setVolume, toggleMute } = useAudioPlayer({
    fadeMs: FADE_MS,
    initialVolume: storedVolume,
    onVolumeChange: setStoredVolume,
  });

  const later = useCallback((ms: number, fn: () => void) => {
    timersRef.current.push(setTimeout(fn, ms));
  }, []);

  useEffect(
    () => () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    },
    [],
  );

  const spread = spreads[index] ?? spreads[0];
  const theme = spread.theme;

  const playSpread = useCallback(
    (nextIndex: number) => {
      const target = spreads[nextIndex];
      if (!target) return;
      const track = trackForSpread(target);
      if (!track) {
        if (desiredTrackRef.current !== null) {
          desiredTrackRef.current = null;
          void stop({ fade: true });
        }
        return;
      }
      if (track.id === desiredTrackRef.current) return;
      desiredTrackRef.current = track.id;
      void playTrack({ id: track.id, src: track.audioSrc, title: track.title });
    },
    [playTrack, stop],
  );

  const handleSpreadChange = useCallback(
    (nextIndex: number) => {
      setIndex(nextIndex);
      setStoredPage(nextIndex);
      playSpread(nextIndex);
    },
    [playSpread, setStoredPage],
  );

  /** The first interaction: it opens the book and unlocks audio in one gesture. */
  const handleOpen = useCallback(() => {
    if (phase !== 'closed') return;
    setPhase('opening');
    later(reducedMotion ? 240 : OPEN_MS, () => {
      setPhase('open');
      playSpread(index);
    });
  }, [index, later, phase, playSpread, reducedMotion]);

  const handleClose = useCallback(() => {
    if (phase !== 'open') return;
    setPhase('closing');
    desiredTrackRef.current = null;
    void stop({ fade: true });
    later(reducedMotion ? 200 : CLOSE_MS, () => setPhase('closed'));
  }, [later, phase, reducedMotion, stop]);

  // Space plays and pauses; m mutes. Both stay out of the way of real controls.
  useEffect(() => {
    if (phase !== 'open') return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && target.closest('input, button, [contenteditable="true"]')) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.code === 'Space') {
        event.preventDefault();
        void toggle();
      } else if (event.key.toLowerCase() === 'm') {
        toggleMute();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, toggle, toggleMute]);

  const indicator = useMemo(() => {
    if (spread.kind === 'song') {
      return `${String(spread.songNumber).padStart(2, '0')} / ${String(songs.length).padStart(2, '0')}`;
    }
    return spread.kind === 'intro' ? 'หน้าปกใน' : 'ปิดเล่ม';
  }, [spread]);

  const stageStyle = {
    '--ambient': theme.background,
    '--accent': theme.accent,
    '--paper': theme.paper,
    '--ink': theme.text,
  } as CSSProperties;

  const nowPlaying =
    spread.kind === 'song'
      ? `กำลังเล่น เพลงที่ ${spread.songNumber} ${spread.song.title}`
      : spread.kind === 'intro'
        ? 'หน้าปกใน'
        : 'หน้าสุดท้าย';

  return (
    <div className={`stage stage--${phase}`} style={stageStyle}>
      <div className="stage__ambient" aria-hidden="true" />
      <div className="stage__vignette" aria-hidden="true" />
      <div className="stage__grain" aria-hidden="true" />

      <main className="shell">
        <header className="shell__head">
          <p className="wordmark">{album.artist}</p>
        </header>

        <div className="shell__body">
          {phase !== 'open' && <BookCover phase={phase} onOpen={handleOpen} />}
          {phase !== 'closed' && (
            <Book
              spreads={spreads}
              totalSongs={songs.length}
              initialIndex={index}
              compact={compact}
              reducedMotion={reducedMotion}
              active={phase === 'open'}
              onSpreadChange={handleSpreadChange}
              onClose={handleClose}
            />
          )}
        </div>

        <footer className="shell__foot" data-visible={phase === 'open' || phase === 'closing'}>
          <AudioControls
            state={state}
            onToggle={() => void toggle()}
            onSeek={seek}
            onVolume={setVolume}
            onToggleMute={toggleMute}
          />
          <p className="indicator" aria-hidden="true">
            {indicator}
          </p>
        </footer>
      </main>

      <p className="sr-only" role="status">
        {phase === 'open' ? nowPlaying : ''}
      </p>
    </div>
  );
}
