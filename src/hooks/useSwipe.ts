import { useCallback, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

export type TurnDirection = 1 | -1;

type Options = {
  /** Live preview while a finger is down: 0 → 1 across the page. */
  onPreview: (direction: TurnDirection, progress: number) => void;
  onCommit: (direction: TurnDirection) => void;
  onCancel: () => void;
  /** Reject a direction that has no page behind it. */
  canTurn: (direction: TurnDirection) => boolean;
  enabled: boolean;
};

const ACTIVATION_PX = 12;
const COMMIT_PROGRESS = 0.34;
const COMMIT_VELOCITY = 0.45; // px per ms

/**
 * Horizontal drag-to-turn built on pointer events, so a mouse drag, a stylus and a
 * finger all behave the same. Vertical intent is handed back to the page so that
 * lyrics keep scrolling.
 */
export function useSwipe({ onPreview, onCommit, onCancel, canTurn, enabled }: Options) {
  const startRef = useRef<{ x: number; y: number; t: number; id: number } | null>(null);
  const activeRef = useRef(false);
  const abandonedRef = useRef(false);
  const directionRef = useRef<TurnDirection | null>(null);
  const progressRef = useRef(0);
  /** Suppresses the click that a drag would otherwise trigger on release. */
  const draggedRef = useRef(false);
  const [isDragging, setIsDragging] = useState(false);

  const reset = useCallback(() => {
    startRef.current = null;
    activeRef.current = false;
    abandonedRef.current = false;
    directionRef.current = null;
    progressRef.current = 0;
    setIsDragging(false);
  }, []);

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (!enabled || event.button !== 0) return;
      if ((event.target as HTMLElement).closest('[data-no-drag]')) return;
      startRef.current = { x: event.clientX, y: event.clientY, t: performance.now(), id: event.pointerId };
      activeRef.current = false;
      abandonedRef.current = false;
      draggedRef.current = false;
    },
    [enabled],
  );

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const start = startRef.current;
      if (!start || abandonedRef.current || start.id !== event.pointerId) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      // Any real movement means this was a drag or a scroll, never a tap.
      if (Math.abs(dx) > ACTIVATION_PX || Math.abs(dy) > ACTIVATION_PX) draggedRef.current = true;

      if (!activeRef.current) {
        if (Math.abs(dx) < ACTIVATION_PX) {
          if (Math.abs(dy) > ACTIVATION_PX * 1.5) abandonedRef.current = true;
          return;
        }
        if (Math.abs(dy) > Math.abs(dx)) {
          abandonedRef.current = true;
          return;
        }
        const direction: TurnDirection = dx < 0 ? 1 : -1;
        if (!canTurn(direction)) {
          abandonedRef.current = true;
          return;
        }
        directionRef.current = direction;
        activeRef.current = true;
        draggedRef.current = true;
        setIsDragging(true);
        event.currentTarget.setPointerCapture?.(event.pointerId);
      }

      const direction = directionRef.current;
      if (!direction) return;
      // A page turns fully in a little over half the width of the book.
      const span = Math.max(160, event.currentTarget.clientWidth * 0.55);
      const travel = direction === 1 ? -dx : dx;
      const progress = Math.min(1, Math.max(0, travel / span));
      progressRef.current = progress;
      onPreview(direction, progress);
    },
    [canTurn, onPreview],
  );

  const endDrag = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const start = startRef.current;
      const direction = directionRef.current;
      const wasActive = activeRef.current;
      const progress = progressRef.current;
      if (start && event.currentTarget.hasPointerCapture?.(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      if (!wasActive || !direction || !start) {
        reset();
        return;
      }
      const elapsed = Math.max(1, performance.now() - start.t);
      const velocity = Math.abs(event.clientX - start.x) / elapsed;
      reset();
      if (progress > COMMIT_PROGRESS || (velocity > COMMIT_VELOCITY && progress > 0.08)) onCommit(direction);
      else onCancel();
    },
    [onCancel, onCommit, reset],
  );

  /** True when the pointer that just went up was a drag, not a tap. */
  const consumeDrag = useCallback(() => {
    const dragged = draggedRef.current;
    draggedRef.current = false;
    return dragged;
  }, []);

  return {
    isDragging,
    consumeDrag,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
    },
  };
}
