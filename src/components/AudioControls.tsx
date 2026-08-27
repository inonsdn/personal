import type { ChangeEvent } from 'react';
import type { AudioState } from '../hooks/useAudioPlayer';

type Props = {
  state: AudioState;
  onToggle: () => void;
  onSeek: (seconds: number) => void;
  onVolume: (value: number) => void;
  onToggleMute: () => void;
};

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '–:––';
  const total = Math.floor(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function PlayIcon({ playing }: { playing: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {playing ? (
        <>
          <path d="M9.5 6v12" />
          <path d="M14.5 6v12" />
        </>
      ) : (
        <path className="icon-solid" d="M8.5 5.8 18 12l-9.5 6.2z" />
      )}
    </svg>
  );
}

function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M4 9.5h3.4L12 5.6v12.8L7.4 14.5H4z" />
      {muted ? (
        <>
          <path d="M16 9.5l4.5 5" />
          <path d="M20.5 9.5l-4.5 5" />
        </>
      ) : (
        <>
          <path d="M15.6 9.4a3.6 3.6 0 0 1 0 5.2" />
          <path d="M18.2 7.2a7 7 0 0 1 0 9.6" />
        </>
      )}
    </svg>
  );
}

export function AudioControls({ state, onToggle, onSeek, onVolume, onToggleMute }: Props) {
  const hasTrack = Boolean(state.trackId);
  const unavailable = state.status === 'error';
  const disabled = !hasTrack || unavailable;
  const duration = Number.isFinite(state.duration) && state.duration > 0 ? state.duration : 0;
  const progress = duration > 0 ? Math.min(1, state.currentTime / duration) : 0;

  const onSeekChange = (event: ChangeEvent<HTMLInputElement>) => onSeek(Number(event.target.value));
  const onVolumeChange = (event: ChangeEvent<HTMLInputElement>) => onVolume(Number(event.target.value));

  return (
    <div className="controls" data-no-turn data-no-drag>
      <button
        type="button"
        className="controls__play"
        onClick={onToggle}
        disabled={disabled}
        aria-label={state.isPlaying ? 'หยุดเพลงชั่วคราว' : 'เล่นเพลง'}
        aria-pressed={state.isPlaying}
      >
        <PlayIcon playing={state.isPlaying} />
      </button>

      <span className="controls__time controls__time--current">{formatTime(state.currentTime)}</span>

      <div className="controls__seek">
        <span className="controls__track" aria-hidden="true">
          <span className="controls__fill" style={{ transform: `scaleX(${progress})` }} />
        </span>
        <input
          className="controls__range"
          type="range"
          min={0}
          max={duration || 1}
          step={0.1}
          value={Math.min(state.currentTime, duration || 1)}
          onChange={onSeekChange}
          disabled={disabled || duration === 0}
          aria-label="เลื่อนตำแหน่งเพลง"
          aria-valuetext={`${formatTime(state.currentTime)} จาก ${formatTime(duration)}`}
        />
      </div>

      <span className="controls__time controls__time--total">{formatTime(duration)}</span>

      <div className="controls__volume">
        <button
          type="button"
          className="controls__mute"
          onClick={onToggleMute}
          aria-label={state.muted ? 'เปิดเสียง' : 'ปิดเสียง'}
          aria-pressed={state.muted}
        >
          <SoundIcon muted={state.muted} />
        </button>
        <span className="controls__volume-track">
          <span className="controls__track" aria-hidden="true">
            <span
              className="controls__fill"
              style={{ transform: `scaleX(${state.muted ? 0 : state.volume})` }}
            />
          </span>
          <input
            className="controls__range controls__range--volume"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={state.muted ? 0 : state.volume}
            onChange={onVolumeChange}
            aria-label="ระดับเสียง"
            aria-valuetext={`${Math.round((state.muted ? 0 : state.volume) * 100)} เปอร์เซ็นต์`}
          />
        </span>
      </div>

      <p className="controls__status" role="status">
        {unavailable
          ? 'ยังไม่มีไฟล์เสียงของหน้านี้ · audio unavailable'
          : state.blocked
            ? 'แตะปุ่มเล่นเพื่อเริ่มเสียง'
            : ''}
      </p>
    </div>
  );
}
