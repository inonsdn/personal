import { useCallback, useEffect, useRef, useState } from 'react';

export type AudioStatus = 'idle' | 'loading' | 'ready' | 'error';

export type AudioTrack = { id: string; src: string; title: string };

export type AudioState = {
  trackId: string | null;
  trackTitle: string | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  status: AudioStatus;
  /** True when the browser refused playback and the listener must press play. */
  blocked: boolean;
};

type Options = {
  /** Cross-fade length between songs, in ms. */
  fadeMs?: number;
  initialVolume?: number;
  onVolumeChange?: (volume: number) => void;
};

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export function useAudioPlayer({ fadeMs = 800, initialVolume = 0.8, onVolumeChange }: Options = {}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const frameRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fadeDoneRef = useRef<(() => void) | null>(null);
  /** Bumped on every navigation so that stale async work can bail out. */
  const requestRef = useRef(0);
  const volumeRef = useRef(clamp01(initialVolume));
  const mutedRef = useRef(false);
  const unmountedRef = useRef(false);

  const [state, setState] = useState<AudioState>({
    trackId: null,
    trackTitle: null,
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: clamp01(initialVolume),
    muted: false,
    status: 'idle',
    blocked: false,
  });

  const patch = useCallback((next: Partial<AudioState>) => {
    if (unmountedRef.current) return;
    setState((prev) => ({ ...prev, ...next }));
  }, []);

  const cancelFade = useCallback(() => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    frameRef.current = null;
    timerRef.current = null;
    const done = fadeDoneRef.current;
    fadeDoneRef.current = null;
    done?.();
  }, []);

  /**
   * Ramps element volume over `ms`. A timeout backs up rAF because rAF is frozen
   * in background tabs, and a fade that never resolves would strand a track change.
   */
  const fadeTo = useCallback(
    (target: number, ms: number) =>
      new Promise<void>((resolve) => {
        const audio = audioRef.current;
        if (!audio) return resolve();
        cancelFade();
        const from = audio.volume;
        const to = clamp01(target);
        if (ms <= 0 || Math.abs(to - from) < 0.001) {
          audio.volume = to;
          return resolve();
        }
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
          if (timerRef.current !== null) clearTimeout(timerRef.current);
          frameRef.current = null;
          timerRef.current = null;
          fadeDoneRef.current = null;
          resolve();
        };
        fadeDoneRef.current = finish;
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / ms);
          const eased = t * (2 - t);
          audio.volume = clamp01(from + (to - from) * eased);
          if (t < 1) frameRef.current = requestAnimationFrame(step);
          else {
            audio.volume = to;
            finish();
          }
        };
        frameRef.current = requestAnimationFrame(step);
        timerRef.current = setTimeout(() => {
          audio.volume = to;
          finish();
        }, ms + 250);
      }),
    [cancelFade],
  );

  const ensureAudio = useCallback(() => {
    if (audioRef.current) return audioRef.current;
    const audio = new Audio();
    audio.preload = 'auto';
    audio.volume = mutedRef.current ? 0 : volumeRef.current;
    audio.muted = mutedRef.current;
    audio.addEventListener('loadedmetadata', () =>
      patch({ duration: Number.isFinite(audio.duration) ? audio.duration : 0, status: 'ready' }),
    );
    audio.addEventListener('timeupdate', () => patch({ currentTime: audio.currentTime }));
    audio.addEventListener('durationchange', () =>
      patch({ duration: Number.isFinite(audio.duration) ? audio.duration : 0 }),
    );
    audio.addEventListener('playing', () => patch({ isPlaying: true, status: 'ready', blocked: false }));
    audio.addEventListener('pause', () => patch({ isPlaying: false }));
    audio.addEventListener('waiting', () => patch({ status: 'loading' }));
    audio.addEventListener('ended', () => patch({ isPlaying: false }));
    audio.addEventListener('error', () => {
      // An empty src is not a failure — it is how we release a finished track.
      if (!audio.getAttribute('src')) return;
      patch({ status: 'error', isPlaying: false });
    });
    audioRef.current = audio;
    return audio;
  }, [patch]);

  /** Fade the current song out, swap the file, fade the new one in. Never overlaps. */
  const playTrack = useCallback(
    async (track: AudioTrack) => {
      const audio = ensureAudio();
      const request = ++requestRef.current;

      if (audio.src && !audio.paused) {
        await fadeTo(0, fadeMs);
        if (request !== requestRef.current) return;
      }
      cancelFade();
      audio.pause();
      audio.volume = 0;
      audio.src = track.src;
      audio.currentTime = 0;
      patch({
        trackId: track.id,
        trackTitle: track.title,
        currentTime: 0,
        duration: 0,
        status: 'loading',
        blocked: false,
      });

      try {
        await audio.play();
      } catch (error) {
        if (request !== requestRef.current) return;
        // AbortError just means a newer load replaced this one.
        if (error instanceof DOMException && error.name === 'AbortError') return;
        audio.volume = mutedRef.current ? 0 : volumeRef.current;
        patch({ isPlaying: false, blocked: true });
        return;
      }
      if (request !== requestRef.current) {
        audio.pause();
        return;
      }
      await fadeTo(mutedRef.current ? 0 : volumeRef.current, fadeMs);
    },
    [cancelFade, ensureAudio, fadeMs, fadeTo, patch],
  );

  /** Fade out and release the file — used when the book closes. */
  const stop = useCallback(
    async ({ fade = true }: { fade?: boolean } = {}) => {
      const audio = audioRef.current;
      const request = ++requestRef.current;
      if (!audio) return;
      if (fade && !audio.paused) await fadeTo(0, fadeMs);
      if (request !== requestRef.current) return;
      cancelFade();
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      audio.volume = mutedRef.current ? 0 : volumeRef.current;
      patch({
        trackId: null,
        trackTitle: null,
        isPlaying: false,
        currentTime: 0,
        duration: 0,
        status: 'idle',
        blocked: false,
      });
    },
    [cancelFade, fadeMs, fadeTo, patch],
  );

  const toggle = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !audio.getAttribute('src')) return;
    if (audio.paused) {
      cancelFade();
      audio.volume = 0;
      try {
        await audio.play();
      } catch {
        patch({ isPlaying: false, blocked: true });
        audio.volume = mutedRef.current ? 0 : volumeRef.current;
        return;
      }
      await fadeTo(mutedRef.current ? 0 : volumeRef.current, 220);
    } else {
      await fadeTo(0, 180);
      audio.pause();
      audio.volume = mutedRef.current ? 0 : volumeRef.current;
    }
  }, [cancelFade, fadeTo, patch]);

  const seek = useCallback(
    (seconds: number) => {
      const audio = audioRef.current;
      if (!audio || !Number.isFinite(audio.duration) || audio.duration === 0) return;
      const next = Math.min(audio.duration, Math.max(0, seconds));
      audio.currentTime = next;
      patch({ currentTime: next });
    },
    [patch],
  );

  const setVolume = useCallback(
    (value: number) => {
      const next = clamp01(value);
      volumeRef.current = next;
      cancelFade();
      // Reaching for the slider is an intent to hear something, so it lifts mute.
      if (next > 0 && mutedRef.current) mutedRef.current = false;
      const audio = audioRef.current;
      if (audio) {
        audio.muted = mutedRef.current;
        audio.volume = mutedRef.current ? 0 : next;
      }
      patch({ volume: next, muted: mutedRef.current });
      onVolumeChange?.(next);
    },
    [cancelFade, onVolumeChange, patch],
  );

  const toggleMute = useCallback(() => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    const audio = audioRef.current;
    if (audio) {
      audio.muted = next;
      if (!next) {
        cancelFade();
        audio.volume = volumeRef.current;
      }
    }
    patch({ muted: next });
  }, [cancelFade, patch]);

  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      requestRef.current += 1;
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      if (timerRef.current !== null) clearTimeout(timerRef.current);
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      }
      audioRef.current = null;
    };
  }, []);

  return { state, playTrack, stop, toggle, seek, setVolume, toggleMute };
}
