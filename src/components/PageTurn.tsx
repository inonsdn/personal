import type { CSSProperties, ReactNode } from 'react';
import type { TurnDirection } from '../hooks/useSwipe';

type Props = {
  mode: 'spread' | 'single';
  direction: TurnDirection;
  /** 0 = the turn has not started, 1 = the leaf has landed. */
  progress: number;
  animating: boolean;
  durationMs: number;
  /** The face lying at 0°. */
  faceA: ReactNode;
  /** The face lying at ±180°. */
  faceB: ReactNode;
};

/**
 * A single leaf hinged at the spine. The turn is a real rotation in 3D, so the
 * page sweeps through the light instead of sliding sideways.
 */
export function PageTurn({ mode, direction, progress, animating, durationMs, faceA, faceB }: Props) {
  let angle: number;
  if (mode === 'spread') {
    // Forward swings the right-hand leaf left; backward swings the left-hand leaf right.
    angle = direction === 1 ? -180 * progress : 180 * progress;
  } else {
    // One page at a time: the leaf is always hinged on the left edge.
    angle = direction === 1 ? -180 * progress : -180 * (1 - progress);
  }

  const lift = Math.abs(angle) / 180;
  const style = {
    transform: `rotateY(${angle}deg)`,
    transitionDuration: animating ? `${durationMs}ms` : '0ms',
    '--lift': lift,
  } as CSSProperties;

  return (
    <div
      className={`leaf leaf--${mode} leaf--${direction === 1 ? 'forward' : 'backward'}`}
      style={style}
      aria-hidden="true"
    >
      <div className="leaf__face leaf__face--a">
        {faceA}
        <div className="leaf__shade leaf__shade--a" />
      </div>
      <div className="leaf__face leaf__face--b">
        {faceB}
        <div className="leaf__shade leaf__shade--b" />
      </div>
    </div>
  );
}
