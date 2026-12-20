import React, { useState } from 'react';
import { Camera, Flashlight, Lock, Unlock } from 'lucide-react';
import { ASSETS } from '../../data/portfolioData';
import { AppId, DeviceSystemState, LockNotification, WallpaperId } from '../../types/portfolio';
import { HomeGestureBar } from './HomeGestureBar';
import { StatusBar, useDuoClock } from './StatusBar';

interface OuterLockScreenProps {
  wallpaper: WallpaperId;
  useLiveClock: boolean;
  system: DeviceSystemState;
  notifications: LockNotification[];
  onUnlock: (openApp?: AppId) => void;
  onToggleFold: () => void;
  onToggleFlashlight: () => void;
  onOpenNotifications: () => void;
  onOpenControlCentre: () => void;
  onTogglePlayAudio: () => void;
}

export const OuterLockScreen: React.FC<OuterLockScreenProps> = ({
  wallpaper,
  useLiveClock,
  system,
  notifications,
  onUnlock,
  onToggleFold,
  onToggleFlashlight,
  onOpenNotifications,
  onOpenControlCentre,
  onTogglePlayAudio,
}) => {
  const { time, date } = useDuoClock(useLiveClock);
  const [unlocking, setUnlocking] = useState(false);
  const [dragProgress, setDragProgress] = useState(0);

  const wallpaperSrc =
    wallpaper === 'titanium-dawn' ? ASSETS.wallpaperTitaniumDawn : ASSETS.wallpaperNightSky;

  const triggerUnlock = (targetApp?: AppId) => {
    setUnlocking(true);
    setTimeout(() => {
      onUnlock(targetApp);
      setUnlocking(false);
    }, 150);
  };

  return (
    <div
      data-testid="outer-lock-screen"
      style={{
        transform: `translateY(${-dragProgress * 36}px)`,
        transition: dragProgress === 0 ? 'transform 200ms cubic-bezier(0.16,1,0.3,1)' : 'none',
      }}
      className="relative w-full h-full flex flex-col justify-between overflow-hidden text-white select-none"
    >
      {/* Wallpaper */}
      {wallpaper === 'obsidian' ? (
        <div className="absolute inset-0 bg-gradient-to-b from-[#0C1018] via-[#06080D] to-black" />
      ) : (
        <img
          src={wallpaperSrc}
          alt="iPhone Duo Night Sky Wallpaper"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}

      {/* Measured contrast scrim */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/10 to-black/55" />

      {/* Flashlight warm ambient overlay */}
      {system.flashlightOn && (
        <div className="pointer-events-none absolute inset-0 bg-amber-100/18 mix-blend-screen transition-opacity duration-200" />
      )}

      {/* Status Bar + Dynamic Island */}
      <StatusBar
        mode="outer"
        useLiveClock={useLiveClock}
        lightText
        activeApp={null}
        isLocked
        system={system}
        onToggleFold={onToggleFold}
        onOpenNotifications={onOpenNotifications}
        onOpenControlCentre={onOpenControlCentre}
        onTogglePlayAudio={onTogglePlayAudio}
      />

      {/* Top Clock & Lock Widgets */}
      <div className="relative z-10 flex flex-col items-center px-5 pt-2.5 text-center">
        <div className="flex items-center gap-1.5 text-white/80 mb-1">
          {unlocking ? (
            <Unlock className="w-3.5 h-3.5 text-sky-300 transition-transform scale-110" />
          ) : (
            <Lock className="w-3.5 h-3.5" />
          )}
          <span className="text-[12px] font-medium tracking-tight">{date}</span>
        </div>

        <div className="text-[60px] leading-none font-semibold tracking-tight tabular-nums drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
          {time}
        </div>

        {/* Clean Lock Screen Micro-Widgets */}
        <div className="mt-3 flex items-center justify-center gap-5 text-[11px] text-white/85">
          <button
            type="button"
            onClick={() => triggerUnlock('github')}
            className="flex flex-col items-center hover:text-white transition-colors"
          >
            <span className="font-semibold tabular-nums">142 Days</span>
            <span className="text-[10px] text-white/60">Commit Streak</span>
          </button>
          <span className="h-5 w-px bg-white/20" aria-hidden="true" />
          <button
            type="button"
            onClick={() => triggerUnlock('about')}
            className="flex flex-col items-center hover:text-white transition-colors"
          >
            <span className="font-semibold">Julian Vance</span>
            <span className="text-[10px] text-white/60">Staff Engineer</span>
          </button>
          <span className="h-5 w-px bg-white/20" aria-hidden="true" />
          <button
            type="button"
            onClick={onToggleFold}
            className="flex flex-col items-center hover:text-sky-300 transition-colors"
          >
            <span className="font-semibold text-sky-300">7.6″ Duo</span>
            <span className="text-[10px] text-white/60">Tap to Unfold</span>
          </button>
        </div>
      </div>

      {/* Notifications Stack */}
      <div
        style={{ touchAction: 'pan-y' }}
        className="relative z-10 mt-auto px-3.5 pb-2.5 space-y-2 overflow-y-auto ios-scroll max-h-[210px]"
      >
        {notifications.map((notif) => (
          <button
            key={notif.id}
            type="button"
            onClick={() => {
              if (notif.id === 'notif-3') {
                onToggleFold();
              } else {
                triggerUnlock(notif.appId);
              }
            }}
            className="w-full text-left rounded-2xl bg-black/45 hover:bg-black/60 backdrop-blur-xl border border-white/15 px-3.5 py-2 transition-all active:scale-[0.98]"
          >
            <div className="flex items-center justify-between text-[10.5px] text-white/65 mb-0.5">
              <span className="font-medium text-white/80">{notif.appName}</span>
              <span className="tabular-nums">{notif.time}</span>
            </div>
            <div className="text-[12px] font-semibold text-white leading-snug truncate">
              {notif.title}
            </div>
            <div className="text-[11px] text-white/75 leading-snug line-clamp-2 mt-0.5">
              {notif.body}
            </div>
          </button>
        ))}
      </div>

      {/* Bottom Quick Actions & Swipe-Up Home Bar */}
      <div className="relative z-10 px-6 pb-1 pt-1 flex flex-col items-center gap-1">
        <div className="w-full flex items-center justify-between">
          <button
            type="button"
            onClick={onToggleFlashlight}
            aria-label="Toggle flashlight"
            className={`w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-xl border transition-colors ${
              system.flashlightOn
                ? 'bg-white text-slate-900 border-white'
                : 'bg-black/45 text-white border-white/15 hover:bg-black/65'
            }`}
          >
            <Flashlight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => triggerUnlock()}
            data-testid="unlock-button"
            className="px-4 py-1.5 rounded-full bg-white/12 hover:bg-white/20 backdrop-blur-md border border-white/15 text-[11px] font-medium text-white/90 transition-colors"
          >
            Swipe or Tap to Unlock
          </button>

          <button
            type="button"
            onClick={() => triggerUnlock('camera')}
            aria-label="Open Camera"
            className="w-10 h-10 rounded-full bg-black/45 hover:bg-black/65 text-white border border-white/15 backdrop-blur-xl flex items-center justify-center transition-colors"
          >
            <Camera className="w-4 h-4" />
          </button>
        </div>

        <HomeGestureBar
          testId="lock-home-bar"
          label="Swipe up to unlock"
          onSwipeUp={() => triggerUnlock()}
          onDragProgress={setDragProgress}
        />
      </div>
    </div>
  );
};
