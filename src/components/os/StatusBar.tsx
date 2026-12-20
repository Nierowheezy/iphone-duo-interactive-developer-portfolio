import React, { useEffect, useState } from 'react';
import { BellOff, Plane, Wifi, WifiOff } from 'lucide-react';
import { AppId, DeviceSystemState } from '../../types/portfolio';
import { usePointerGesture } from '../../utils/gestures';
import { APP_METADATA } from './AppIcon';

interface StatusBarProps {
  mode: 'outer' | 'inner';
  useLiveClock: boolean;
  lightText?: boolean;
  activeApp: AppId | null;
  isLocked?: boolean;
  system: DeviceSystemState;
  onToggleFold?: () => void;
  onOpenNotifications?: () => void;
  onOpenControlCentre?: () => void;
  onTogglePlayAudio?: () => void;
}

export const useDuoClock = (useLiveClock: boolean) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    if (!useLiveClock) return;
    const id = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(id);
  }, [useLiveClock]);

  if (!useLiveClock) {
    return {
      time: '9:41',
      date: 'Friday, December 11',
      shortDate: 'Fri Dec 11',
    };
  }

  const time = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const date = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
  const shortDate = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
  return { time, date, shortDate };
};

export const StatusBar: React.FC<StatusBarProps> = ({
  mode,
  useLiveClock,
  lightText = true,
  activeApp,
  isLocked = false,
  system,
  onToggleFold,
  onOpenNotifications,
  onOpenControlCentre,
  onTogglePlayAudio,
}) => {
  const [islandExpanded, setIslandExpanded] = useState(false);
  const { time, shortDate } = useDuoClock(useLiveClock);

  const textCls = lightText ? 'text-white' : 'text-slate-900';

  const notifCornerGesture = usePointerGesture({
    swipeMinDistance: 18,
    swipeMinVelocity: 0.22,
    ignoreInteractiveTargets: false,
    onEnd: ({ direction, isTap, dy }) => {
      if (isTap || direction === 'down' || dy >= 18) {
        onOpenNotifications?.();
      }
    },
  });

  const controlCornerGesture = usePointerGesture({
    swipeMinDistance: 18,
    swipeMinVelocity: 0.22,
    ignoreInteractiveTargets: false,
    onEnd: ({ direction, isTap, dy }) => {
      if (isTap || direction === 'down' || dy >= 18) {
        onOpenControlCentre?.();
      }
    },
  });

  const statusIcons = (
    <div className="flex items-center gap-1.5">
      {system.silentMode && (
        <BellOff className="w-3 h-3 text-rose-400" aria-label="Silent Mode On" />
      )}
      {system.airplaneMode ? (
        <Plane className="w-3 h-3 text-amber-300" aria-label="Airplane Mode" />
      ) : (
        <>
          <div className="flex items-end gap-[1.5px] h-2.5">
            <span className="w-[2px] h-1 bg-current rounded-[1px]" />
            <span className="w-[2px] h-1.5 bg-current rounded-[1px]" />
            <span className="w-[2px] h-2 bg-current rounded-[1px]" />
            <span className="w-[2px] h-2.5 bg-current rounded-[1px] opacity-90" />
          </div>
          {system.wifiEnabled ? (
            <Wifi className="w-3 h-3" strokeWidth={2.2} />
          ) : (
            <WifiOff className="w-3 h-3 opacity-60" strokeWidth={2.2} />
          )}
        </>
      )}
      <div className="flex items-center gap-0.5">
        <div className="w-[18px] h-[9px] rounded-[2.5px] border border-current/50 p-[1.5px] flex items-center">
          <div className="h-full w-[88%] bg-current rounded-[1px]" />
        </div>
        <div className="w-[1.5px] h-[3.5px] bg-current/60 rounded-r-sm" />
      </div>
    </div>
  );

  if (mode === 'outer') {
    return (
      <div className="relative z-40 flex items-center justify-between px-4 pt-2.5 pb-1 select-none">
        {/* Top-Left Swipe-Down / Tap Zone -> Notification Centre */}
        <button
          type="button"
          onPointerDown={notifCornerGesture.onPointerDown}
          style={{ touchAction: 'none' }}
          title="Swipe down or tap for Notification Centre"
          aria-label="Open Notification Centre"
          data-testid="status-notifications-trigger"
          className={`px-2 py-1 rounded-md hover:bg-white/10 text-[12px] font-semibold tracking-tight tabular-nums transition-colors ${textCls}`}
        >
          {time}
        </button>

        {/* Interactive Dynamic Island */}
        <div className="relative flex items-center justify-center">
          <button
            type="button"
            onClick={() => setIslandExpanded((v) => !v)}
            aria-label="Toggle Dynamic Island details"
            data-testid="dynamic-island"
            className={`relative flex items-center justify-between bg-black text-white transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-[0_2px_10px_rgba(0,0,0,0.45)] border border-white/10 ${
              islandExpanded
                ? 'w-[202px] h-[38px] rounded-[20px] px-3'
                : system.isPlayingAudio
                  ? 'w-[122px] h-[25px] rounded-full px-2.5'
                  : 'w-[94px] h-[25px] rounded-full px-2.5'
            }`}
          >
            {islandExpanded ? (
              <div className="flex items-center justify-between w-full text-[10px] gap-1.5">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      system.silentMode ? 'bg-rose-400' : 'bg-sky-400'
                    }`}
                  />
                  <span className="font-medium truncate">
                    {system.isPlayingAudio
                      ? 'Night Sky Nocturne'
                      : isLocked
                        ? 'Face ID Ready'
                        : activeApp
                          ? APP_METADATA[activeApp].name
                          : 'iPhone Duo'}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {onTogglePlayAudio && (
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        onTogglePlayAudio();
                      }}
                      className="text-slate-300 hover:text-white font-semibold cursor-pointer"
                    >
                      {system.isPlayingAudio ? 'Pause' : 'Play'}
                    </span>
                  )}
                  {onToggleFold && (
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        setIslandExpanded(false);
                        onToggleFold();
                      }}
                      className="text-sky-400 font-semibold hover:text-sky-300 cursor-pointer"
                    >
                      Unfold
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <>
                <span className="w-2.5 h-2.5 rounded-full bg-[#0D1119] ring-1 ring-white/10 flex items-center justify-center">
                  <span className="w-1 h-1 rounded-full bg-sky-900/80" />
                </span>
                {system.isPlayingAudio && (
                  <span className="text-[9px] text-sky-300 font-medium">Playing</span>
                )}
                <span className="w-2.5 h-2.5 rounded-full bg-[#090C12] ring-1 ring-sky-400/20" />
              </>
            )}
          </button>
        </div>

        {/* Top-Right Swipe-Down / Tap Zone -> Control Centre */}
        <button
          type="button"
          onPointerDown={controlCornerGesture.onPointerDown}
          style={{ touchAction: 'none' }}
          title="Swipe down or tap for Control Centre"
          aria-label="Open Control Centre"
          data-testid="status-control-centre-trigger"
          className={`px-2 py-1 rounded-md hover:bg-white/10 transition-colors ${textCls}`}
        >
          {statusIcons}
        </button>
      </div>
    );
  }

  // Inner 7.6-inch Tablet Status Bar
  return (
    <div className={`relative z-40 flex items-center justify-between px-5 pt-2.5 pb-1.5 select-none ${textCls}`}>
      <button
        type="button"
        onPointerDown={notifCornerGesture.onPointerDown}
        style={{ touchAction: 'none' }}
        title="Swipe down or tap for Notification Centre"
        aria-label="Open Notification Centre"
        data-testid="inner-notifications-trigger"
        className="flex items-center gap-2.5 px-2.5 py-1 rounded-md hover:bg-white/10 text-[11.5px] font-semibold tracking-tight tabular-nums transition-colors"
      >
        <span>{time}</span>
        <span className="opacity-65 font-medium">{shortDate}</span>
      </button>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIslandExpanded((v) => !v)}
          data-testid="inner-dynamic-island"
          className={`flex items-center justify-center bg-black/90 text-white border border-white/10 transition-all duration-200 ${
            islandExpanded ? 'px-3 py-1 rounded-full gap-2.5' : 'px-2 py-0.5 rounded-full gap-1.5'
          }`}
          aria-label="Hardware status pill"
        >
          <span className="w-2 h-2 rounded-full bg-[#0F1521] ring-1 ring-sky-400/30" />
          {islandExpanded ? (
            <span className="text-[10px] font-medium text-slate-200 whitespace-nowrap">
              {system.isPlayingAudio ? 'Night Sky Nocturne' : '7.6″ ProMotion 120Hz'}
            </span>
          ) : system.isPlayingAudio ? (
            <span className="text-[9.5px] text-sky-300">Audio</span>
          ) : null}
        </button>
      </div>

      <button
        type="button"
        onPointerDown={controlCornerGesture.onPointerDown}
        style={{ touchAction: 'none' }}
        title="Swipe down or tap for Control Centre"
        aria-label="Open Control Centre"
        data-testid="inner-control-centre-trigger"
        className="flex items-center gap-2 px-2.5 py-1 rounded-md hover:bg-white/10 text-[11px] font-semibold tabular-nums transition-colors"
      >
        {!system.airplaneMode && <span className="opacity-80">5G</span>}
        {statusIcons}
        <span>94%</span>
      </button>
    </div>
  );
};
