import React, { useState } from 'react';
import { usePointerGesture } from '../../utils/gestures';

interface HomeGestureBarProps {
  dark?: boolean;
  label?: string;
  testId?: string;
  onSwipeUp: () => void;
  onSwipeUpHold?: () => void;
  onDragProgress?: (progress: number) => void;
}

export const HomeGestureBar: React.FC<HomeGestureBarProps> = ({
  dark = false,
  label = 'Swipe up for Home or hold for App Switcher',
  testId = 'home-gesture-bar',
  onSwipeUp,
  onSwipeUpHold,
  onDragProgress,
}) => {
  const [dragging, setDragging] = useState(false);
  const [holdArmed, setHoldArmed] = useState(false);

  const { onPointerDown } = usePointerGesture({
    capturePointer: false,
    holdMs: 260,
    holdMinDistance: 34,
    swipeMinDistance: 26,
    swipeMinVelocity: 0.28,
    onStart: () => {
      setDragging(true);
      setHoldArmed(false);
    },
    onMove: ({ dy }) => {
      const progress = Math.max(0, Math.min(1, -dy / 120));
      onDragProgress?.(progress);
    },
    onHold: ({ dy }) => {
      if (dy <= -28 && onSwipeUpHold) {
        setHoldArmed(true);
        setDragging(false);
        onDragProgress?.(0);
        onSwipeUpHold();
      }
    },
    onEnd: ({ direction, isTap, isHold, dy, vy }) => {
      setDragging(false);
      setHoldArmed(false);
      onDragProgress?.(0);
      if (isHold) return;
      if (isTap || direction === 'up' || dy <= -26 || vy <= -0.3) {
        onSwipeUp();
      }
    },
    onCancel: () => {
      setDragging(false);
      setHoldArmed(false);
      onDragProgress?.(0);
    },
  });

  return (
    <div
      onPointerDown={onPointerDown}
      data-testid={testId}
      role="button"
      tabIndex={0}
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSwipeUp();
        }
      }}
      style={{ touchAction: 'none' }}
      className="w-full py-2.5 flex items-center justify-center cursor-grab active:cursor-grabbing select-none shrink-0"
    >
      <div
        className={`h-1 rounded-full transition-all duration-150 ${
          holdArmed
            ? 'w-32 bg-sky-400'
            : dragging
              ? 'w-32 bg-white'
              : dark
                ? 'w-28 bg-slate-900/30 hover:bg-slate-900/55'
                : 'w-28 bg-white/75 hover:bg-white'
        }`}
      />
    </div>
  );
};
