import React, { useState } from 'react';
import { X } from 'lucide-react';
import { AppId } from '../../types/portfolio';
import { usePointerGesture } from '../../utils/gestures';
import { APP_METADATA, AppIcon } from './AppIcon';
import { HomeGestureBar } from './HomeGestureBar';

interface AppSwitcherProps {
  recentApps: AppId[];
  activeApp: AppId | null;
  isUnfolded: boolean;
  onSelectApp: (appId: AppId) => void;
  onCloseApp: (appId: AppId) => void;
  onCloseAll: () => void;
  onDismiss: () => void;
}

const SwitcherCard: React.FC<{
  appId: AppId;
  isCurrent: boolean;
  isUnfolded: boolean;
  onSelect: () => void;
  onClose: () => void;
}> = ({ appId, isCurrent, isUnfolded, onSelect, onClose }) => {
  const meta = APP_METADATA[appId];
  const [dragY, setDragY] = useState(0);

  const cardSwipe = usePointerGesture({
    swipeMinDistance: 40,
    swipeMinVelocity: 0.32,
    onMove: ({ dy, dx }) => {
      if (dy < 0 && Math.abs(dy) > Math.abs(dx)) {
        setDragY(dy);
      }
    },
    onEnd: ({ direction, dy, vy }) => {
      if (direction === 'up' || dy <= -55 || vy <= -0.38) {
        onClose();
      } else {
        setDragY(0);
      }
    },
    onCancel: () => setDragY(0),
  });

  return (
    <div
      onPointerDown={cardSwipe.onPointerDown}
      onClickCapture={cardSwipe.onClickCapture}
      data-testid={`switcher-card-${appId}`}
      style={{
        touchAction: 'pan-x',
        transform: `translateY(${dragY}px)`,
        opacity: Math.max(0.25, 1 + dragY / 180),
        transition: dragY === 0 ? 'transform 180ms cubic-bezier(0.16,1,0.3,1), opacity 180ms' : 'none',
      }}
      className={`shrink-0 ${
        isUnfolded ? 'w-52 h-80' : 'w-44 h-80'
      } rounded-[22px] border ${
        isCurrent ? 'border-sky-400/70' : 'border-white/15'
      } bg-[#111622] flex flex-col justify-between p-3.5 shadow-2xl relative group`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <AppIcon appId={appId} size="sm" showLabel={false} />
          <span className="text-[12px] font-semibold truncate">{meta.name}</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={`Close ${meta.name}`}
          className="w-6 h-6 rounded-full bg-white/10 hover:bg-rose-500/80 flex items-center justify-center transition-colors shrink-0"
        >
          <X className="w-3 h-3" />
        </button>
      </div>

      <button
        type="button"
        onClick={onSelect}
        className="my-auto flex-1 mt-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 flex flex-col items-center justify-center gap-2 p-3 transition-colors"
      >
        <AppIcon appId={appId} size="lg" showLabel={false} />
        <span className="text-[11px] text-white/75">
          {isCurrent ? 'Active Session' : 'Tap to Resume · Swipe ↑ Kill'}
        </span>
      </button>
    </div>
  );
};

export const AppSwitcher: React.FC<AppSwitcherProps> = ({
  recentApps,
  activeApp,
  isUnfolded,
  onSelectApp,
  onCloseApp,
  onCloseAll,
  onDismiss,
}) => {
  return (
    <div
      onClick={onDismiss}
      data-testid="app-switcher"
      className="absolute inset-0 z-50 bg-black/75 backdrop-blur-2xl flex flex-col justify-between p-4 text-white select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex items-center justify-between pt-2 px-1"
      >
        <span className="text-[12.5px] font-semibold">App Switcher</span>
        <div className="flex items-center gap-2">
          {recentApps.length > 0 && (
            <button
              type="button"
              onClick={onCloseAll}
              className="px-2.5 py-1 rounded-full bg-white/12 hover:bg-white/22 text-[11px] font-medium transition-colors"
            >
              Clear All
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close App Switcher"
            className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        style={{ touchAction: 'pan-x' }}
        className="flex-1 min-h-0 flex items-center overflow-x-auto ios-scroll py-4 px-2 gap-3.5"
      >
        {recentApps.length === 0 ? (
          <div className="w-full text-center text-[12.5px] text-white/60">
            No open apps in memory. Open an app from the Home Screen or Dock.
          </div>
        ) : (
          recentApps.map((appId) => (
            <SwitcherCard
              key={appId}
              appId={appId}
              isCurrent={appId === activeApp}
              isUnfolded={isUnfolded}
              onSelect={() => onSelectApp(appId)}
              onClose={() => onCloseApp(appId)}
            />
          ))
        )}
      </div>

      <HomeGestureBar
        testId="switcher-home-gesture-bar"
        onSwipeUp={onDismiss}
        label="Swipe up to close App Switcher"
      />
    </div>
  );
};
