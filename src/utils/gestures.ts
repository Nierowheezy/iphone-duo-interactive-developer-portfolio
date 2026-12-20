import { useCallback, useRef } from 'react';

export type SwipeDirection = 'up' | 'down' | 'left' | 'right';

export interface GestureResult {
  dx: number;
  dy: number;
  vx: number;
  vy: number;
  duration: number;
  direction: SwipeDirection | null;
  isTap: boolean;
  isLongPress: boolean;
  isHold: boolean;
}

export interface PointerGestureOptions {
  onStart?: (x: number, y: number, e: PointerEvent | React.PointerEvent) => void;
  onMove?: (state: {
    dx: number;
    dy: number;
    vx: number;
    vy: number;
    duration: number;
  }) => void;
  onLongPress?: () => void;
  onHold?: (state: { dx: number; dy: number }) => void;
  onEnd?: (result: GestureResult) => void;
  onCancel?: () => void;
  longPressMs?: number;
  holdMs?: number;
  holdMinDistance?: number;
  tapMaxDistance?: number;
  swipeMinDistance?: number;
  swipeMinVelocity?: number;
  ignoreInteractiveTargets?: boolean;
  capturePointer?: boolean;
}

export function isInteractiveElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.closest('[data-no-gesture="true"]')) return true;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'OPTION') {
    return true;
  }
  return false;
}

export function classifySwipe(
  dx: number,
  dy: number,
  vx: number,
  vy: number,
  minDist = 28,
  minVel = 0.32
): SwipeDirection | null {
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (absX < 14 && absY < 14) return null;

  if (absX > absY * 1.15) {
    if (absX >= minDist || Math.abs(vx) >= minVel) {
      return dx > 0 ? 'right' : 'left';
    }
  } else if (absY > absX * 1.15) {
    if (absY >= minDist || Math.abs(vy) >= minVel) {
      return dy > 0 ? 'down' : 'up';
    }
  }
  return null;
}

export function usePointerGesture(options: PointerGestureOptions) {
  const stateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    lastMoveX: number;
    lastMoveY: number;
    startTime: number;
    lastTime: number;
    vx: number;
    vy: number;
    longPressFired: boolean;
    holdFired: boolean;
    active: boolean;
  } | null>(null);

  const longPressTimerRef = useRef<number | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const didDragRef = useRef(false);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const clearTimers = useCallback(() => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      const opts = optionsRef.current;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (opts.ignoreInteractiveTargets !== false && isInteractiveElement(e.target)) {
        return;
      }

      clearTimers();
      didDragRef.current = false;

      const now = performance.now();
      stateRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        lastMoveX: e.clientX,
        lastMoveY: e.clientY,
        startTime: now,
        lastTime: now,
        vx: 0,
        vy: 0,
        longPressFired: false,
        holdFired: false,
        active: true,
      };

      if (opts.capturePointer) {
        try {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }

      opts.onStart?.(e.clientX, e.clientY, e);

      const tapMax = opts.tapMaxDistance ?? 8;
      if (opts.onLongPress) {
        longPressTimerRef.current = window.setTimeout(() => {
          const st = stateRef.current;
          if (!st || !st.active) return;
          const dist = Math.hypot(st.lastX - st.startX, st.lastY - st.startY);
          if (dist <= tapMax) {
            st.longPressFired = true;
            opts.onLongPress?.();
          }
        }, opts.longPressMs ?? 480);
      }

      const cleanup = () => {
        window.removeEventListener('pointermove', handleWindowMove);
        window.removeEventListener('pointerup', handleWindowUp);
        window.removeEventListener('pointercancel', handleWindowCancel);
      };

      const handleWindowMove = (ev: PointerEvent) => {
        const st = stateRef.current;
        if (!st || !st.active || ev.pointerId !== st.pointerId) return;
        const curOpts = optionsRef.current;
        const t = performance.now();
        const dt = Math.max(1, t - st.lastTime);
        const stepX = ev.clientX - st.lastX;
        const stepY = ev.clientY - st.lastY;

        // Exponentially smoothed instantaneous velocity (px/ms)
        st.vx = st.vx * 0.4 + (stepX / dt) * 0.6;
        st.vy = st.vy * 0.4 + (stepY / dt) * 0.6;
        st.lastX = ev.clientX;
        st.lastY = ev.clientY;
        st.lastTime = t;

        const dx = ev.clientX - st.startX;
        const dy = ev.clientY - st.startY;
        const dist = Math.hypot(dx, dy);

        if (dist > tapMax) {
          didDragRef.current = true;
          if (longPressTimerRef.current !== null) {
            window.clearTimeout(longPressTimerRef.current);
            longPressTimerRef.current = null;
          }
        }

        // Hold detection after drag (e.g. swipe up and pause for App Switcher)
        if (curOpts.onHold && !st.holdFired) {
          const minHoldDist = curOpts.holdMinDistance ?? 34;
          if (dist >= minHoldDist) {
            const movedSinceHoldAnchor = Math.hypot(
              ev.clientX - st.lastMoveX,
              ev.clientY - st.lastMoveY
            );
            if (movedSinceHoldAnchor > 8 || holdTimerRef.current === null) {
              st.lastMoveX = ev.clientX;
              st.lastMoveY = ev.clientY;
              if (holdTimerRef.current !== null) {
                window.clearTimeout(holdTimerRef.current);
              }
              holdTimerRef.current = window.setTimeout(() => {
                const curr = stateRef.current;
                if (!curr || !curr.active || curr.holdFired) return;
                curr.holdFired = true;
                curOpts.onHold?.({
                  dx: curr.lastX - curr.startX,
                  dy: curr.lastY - curr.startY,
                });
              }, curOpts.holdMs ?? 280);
            }
          }
        }

        curOpts.onMove?.({
          dx,
          dy,
          vx: st.vx,
          vy: st.vy,
          duration: t - st.startTime,
        });
      };

      const handleWindowUp = (ev: PointerEvent) => {
        const st = stateRef.current;
        if (!st || ev.pointerId !== st.pointerId) return;
        clearTimers();
        cleanup();
        st.active = false;
        stateRef.current = null;

        const curOpts = optionsRef.current;
        const dx = ev.clientX - st.startX;
        const dy = ev.clientY - st.startY;
        const dist = Math.hypot(dx, dy);
        const duration = performance.now() - st.startTime;
        const direction = classifySwipe(
          dx,
          dy,
          st.vx,
          st.vy,
          curOpts.swipeMinDistance ?? 28,
          curOpts.swipeMinVelocity ?? 0.32
        );

        curOpts.onEnd?.({
          dx,
          dy,
          vx: st.vx,
          vy: st.vy,
          duration,
          direction,
          isTap: dist <= (curOpts.tapMaxDistance ?? 8) && !st.longPressFired && !st.holdFired,
          isLongPress: st.longPressFired,
          isHold: st.holdFired,
        });

        window.setTimeout(() => {
          didDragRef.current = false;
        }, 50);
      };

      const handleWindowCancel = (ev: PointerEvent) => {
        const st = stateRef.current;
        if (!st || ev.pointerId !== st.pointerId) return;
        clearTimers();
        cleanup();
        st.active = false;
        stateRef.current = null;
        didDragRef.current = false;
        optionsRef.current.onCancel?.();
      };

      window.addEventListener('pointermove', handleWindowMove);
      window.addEventListener('pointerup', handleWindowUp);
      window.addEventListener('pointercancel', handleWindowCancel);
    },
    [clearTimers]
  );

  const onClickCapture = useCallback((e: React.MouseEvent) => {
    if (didDragRef.current) {
      e.preventDefault();
      e.stopPropagation();
      didDragRef.current = false;
    }
  }, []);

  return { onPointerDown, onClickCapture };
}
