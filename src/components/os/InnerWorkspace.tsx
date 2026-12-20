import React, { useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Camera,
  Columns2,
  Flashlight,
  FolderKanban,
  Layers2,
  Lock,
  Mail,
  Minimize2,
  Sparkles,
  Unlock,
} from 'lucide-react';
import {
  ASSETS,
  DEVELOPER_PROFILE,
  EXPERIENCES,
  PROJECTS,
} from '../../data/portfolioData';
import {
  AppId,
  DeviceSystemState,
  LockNotification,
  WallpaperId,
} from '../../types/portfolio';
import { usePointerGesture } from '../../utils/gestures';
import { APP_METADATA, AppIcon } from './AppIcon';
import { AppShell } from './AppShell';
import { HomeGestureBar } from './HomeGestureBar';
import { StatusBar, useDuoClock } from './StatusBar';

interface InnerWorkspaceProps {
  wallpaper: WallpaperId;
  useLiveClock: boolean;
  darkMode: boolean;
  isLocked: boolean;
  system: DeviceSystemState;
  notifications: LockNotification[];
  appOrder: AppId[];
  onReorderApps: (nextOrder: AppId[]) => void;
  primaryApp: AppId | null;
  secondaryApp: AppId | null;
  onUnlock: (openApp?: AppId) => void;
  onOpenApp: (appId: AppId) => void;
  onSetSplitApps: (left: AppId | null, right: AppId | null) => void;
  onToggleFold: () => void;
  onToggleFlashlight: () => void;
  onOpenNotifications: () => void;
  onOpenControlCentre: () => void;
  onOpenAppSwitcher: () => void;
  onTogglePlayAudio: () => void;
  renderAppContent: (appId: AppId, layout: 'compact' | 'expanded') => React.ReactNode;
}

const INNER_DOCK_APPS: AppId[] = [
  'about',
  'projects',
  'github',
  'notes',
  'safari',
  'camera',
  'contact',
  'settings',
];

const INNER_LIBRARY_CATEGORIES: { title: string; apps: AppId[] }[] = [
  { title: 'Engineering & Code', apps: ['projects', 'github', 'skills'] },
  { title: 'Career & Profile', apps: ['about', 'experience', 'linkedin'] },
  { title: 'Creative & Tools', apps: ['photos', 'camera', 'notes'] },
  { title: 'Network & System', apps: ['safari', 'contact', 'settings'] },
];

const SPLIT_PRESETS: { label: string; left: AppId; right: AppId }[] = [
  { label: 'Projects + Notes', left: 'projects', right: 'notes' },
  { label: 'About + Experience', left: 'about', right: 'experience' },
  { label: 'GitHub + Safari', left: 'github', right: 'safari' },
];

export const InnerWorkspace: React.FC<InnerWorkspaceProps> = ({
  wallpaper,
  useLiveClock,
  darkMode,
  isLocked,
  system,
  notifications,
  appOrder,
  onReorderApps,
  primaryApp,
  secondaryApp,
  onUnlock,
  onOpenApp,
  onSetSplitApps,
  onToggleFold,
  onToggleFlashlight,
  onOpenNotifications,
  onOpenControlCentre,
  onOpenAppSwitcher,
  onTogglePlayAudio,
  renderAppContent,
}) => {
  const [showSplitPicker, setShowSplitPicker] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [lockDragProgress, setLockDragProgress] = useState(0);
  const [rightPageIndex, setRightPageIndex] = useState(0); // 0 = All Apps Grid, 1 = App Library
  const [rightSwipeDragX, setRightSwipeDragX] = useState(0);
  const [editMode, setEditMode] = useState(false);
  const [draggingApp, setDraggingApp] = useState<AppId | null>(null);
  const iconSlotRefs = useRef<Partial<Record<AppId, HTMLDivElement | null>>>({});
  const { time, date } = useDuoClock(useLiveClock);

  const rightWingSwipe = usePointerGesture({
    swipeMinDistance: 32,
    swipeMinVelocity: 0.28,
    onMove: ({ dx, dy }) => {
      if (editMode || draggingApp) return;
      if (Math.abs(dx) > Math.abs(dy) * 1.15 && Math.abs(dx) > 8) {
        setRightSwipeDragX(dx);
      }
    },
    onEnd: ({ direction, dx, vx }) => {
      if (editMode || draggingApp) {
        setRightSwipeDragX(0);
        return;
      }
      if (direction === 'left' || dx <= -44 || vx <= -0.35) {
        setRightPageIndex(1);
      } else if (direction === 'right' || dx >= 44 || vx >= 0.35) {
        setRightPageIndex(0);
      }
      setRightSwipeDragX(0);
    },
    onCancel: () => setRightSwipeDragX(0),
  });

  const handleIconPointerDown = (appId: AppId, e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const startX = e.clientX;
    const startY = e.clientY;
    let moved = false;
    let enteredEditHere = false;

    const longPressTimer = window.setTimeout(() => {
      if (!moved) {
        enteredEditHere = true;
        setEditMode(true);
        setDraggingApp(appId);
      }
    }, 460);

    const onMove = (ev: PointerEvent) => {
      const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
      if (dist > 8) {
        moved = true;
        if (!editMode && !enteredEditHere) {
          window.clearTimeout(longPressTimer);
        }
      }
      if (editMode || enteredEditHere) {
        setDraggingApp(appId);
        for (const candidateId of appOrder) {
          if (candidateId === appId) continue;
          const el = iconSlotRefs.current[candidateId];
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (
            ev.clientX >= rect.left &&
            ev.clientX <= rect.right &&
            ev.clientY >= rect.top &&
            ev.clientY <= rect.bottom
          ) {
            const next = [...appOrder];
            const fromIdx = next.indexOf(appId);
            const toIdx = next.indexOf(candidateId);
            if (fromIdx !== -1 && toIdx !== -1 && fromIdx !== toIdx) {
              next.splice(fromIdx, 1);
              next.splice(toIdx, 0, appId);
              onReorderApps(next);
            }
            break;
          }
        }
      }
    };

    const onUp = () => {
      window.clearTimeout(longPressTimer);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      setDraggingApp(null);
      if (!moved && !enteredEditHere && !editMode) {
        onOpenApp(appId);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const wallpaperSrc =
    wallpaper === 'titanium-dawn' ? ASSETS.wallpaperTitaniumDawn : ASSETS.wallpaperNightSky;

  const featuredProject = PROJECTS[0];
  const currentRole = EXPERIENCES[0];

  const handleOpenSplitWith = (rightApp: AppId) => {
    const leftApp = primaryApp ?? 'projects';
    const targetRight =
      rightApp === leftApp ? (leftApp === 'notes' ? 'projects' : 'notes') : rightApp;
    onSetSplitApps(leftApp, targetRight);
    setShowSplitPicker(false);
  };

  const handleSwapSplit = () => {
    if (primaryApp && secondaryApp) {
      onSetSplitApps(secondaryApp, primaryApp);
    }
  };

  const triggerUnlock = (targetApp?: AppId) => {
    setUnlocking(true);
    setTimeout(() => {
      onUnlock(targetApp);
      setUnlocking(false);
    }, 180);
  };

  return (
    <div
      data-testid="inner-workspace"
      className={`relative w-full h-full flex flex-col overflow-hidden select-none ${
        darkMode ? 'dark' : ''
      }`}
    >
      {/* Wallpaper Backdrop */}
      {wallpaper === 'obsidian' ? (
        <div className="absolute inset-0 bg-gradient-to-br from-[#0D121D] via-[#06080D] to-black" />
      ) : (
        <img
          src={wallpaperSrc}
          alt="iPhone Duo 7.6 inch wallpaper"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}
      <div
        className={`absolute inset-0 transition-colors duration-200 ${
          darkMode ? 'bg-black/32' : 'bg-white/10'
        }`}
      />

      {system.flashlightOn && (
        <div className="pointer-events-none absolute inset-0 bg-amber-100/15 mix-blend-screen" />
      )}

      {/* Top Status Bar */}
      <StatusBar
        mode="inner"
        useLiveClock={useLiveClock}
        lightText={wallpaper !== 'titanium-dawn' || darkMode || isLocked}
        activeApp={primaryApp}
        isLocked={isLocked}
        system={system}
        onToggleFold={onToggleFold}
        onOpenNotifications={onOpenNotifications}
        onOpenControlCentre={onOpenControlCentre}
        onTogglePlayAudio={onTogglePlayAudio}
      />

      {/* Main Content Area: Locked 7.6" Screen OR Split-Screen OR Full App OR Tablet Dashboard */}
      {isLocked ? (
        <div
          data-testid="inner-lock-screen"
          style={{
            transform: `translateY(${-lockDragProgress * 32}px)`,
            opacity: 1 - lockDragProgress * 0.2,
            transition:
              lockDragProgress === 0
                ? 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1), opacity 220ms'
                : 'none',
          }}
          className="relative z-10 flex-1 min-h-0 px-6 pb-1 pt-4 flex flex-col justify-between text-white"
        >
          <div className="flex-1 grid grid-cols-2 gap-8 items-center">
            {/* Left Wing: Large Clock, Date & Quick Widgets */}
            <div className="flex flex-col items-center justify-center text-center">
              <div className="flex items-center gap-1.5 text-white/80 mb-1.5">
                {unlocking ? (
                  <Unlock className="w-4 h-4 text-sky-300" />
                ) : (
                  <Lock className="w-4 h-4" />
                )}
                <span className="text-[13px] font-medium">{date}</span>
              </div>
              <div className="text-[78px] leading-none font-semibold tracking-tight tabular-nums drop-shadow-[0_6px_22px_rgba(0,0,0,0.45)]">
                {time}
              </div>
              <div className="mt-5 flex items-center gap-5 text-[11.5px] text-white/85">
                <button
                  type="button"
                  onClick={() => triggerUnlock('github')}
                  className="hover:text-white transition-colors"
                >
                  <span className="font-semibold tabular-nums">142d</span> Streak
                </button>
                <span className="h-4 w-px bg-white/25" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => triggerUnlock('about')}
                  className="hover:text-white transition-colors"
                >
                  Julian Vance
                </button>
              </div>
            </div>

            {/* Right Wing: Notifications Stack */}
            <div
              data-no-gesture="true"
              style={{ touchAction: 'pan-y' }}
              className="space-y-2.5 max-h-[360px] overflow-y-auto ios-scroll pr-1"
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
                  className="w-full text-left rounded-2xl bg-black/48 hover:bg-black/62 backdrop-blur-xl border border-white/15 px-4 py-3 transition-all"
                >
                  <div className="flex items-center justify-between text-[11px] text-white/65">
                    <span className="font-medium text-white/85">{notif.appName}</span>
                    <span className="tabular-nums">{notif.time}</span>
                  </div>
                  <div className="text-[13px] font-semibold text-white mt-0.5 truncate">
                    {notif.title}
                  </div>
                  <div className="text-[11.5px] text-white/75 mt-0.5 line-clamp-2">
                    {notif.body}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex flex-col">
            <div className="flex items-center justify-between">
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
                data-testid="inner-unlock-button"
                className="px-6 py-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-[12px] font-medium text-white transition-colors"
              >
                Swipe Up or Tap to Unlock 7.6″ Display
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
              testId="inner-lock-gesture-bar"
              label="Swipe up to unlock 7.6 inch display"
              onSwipeUp={() => triggerUnlock()}
              onDragProgress={setLockDragProgress}
            />
          </div>
        </div>
      ) : (
        <div className="relative z-10 flex-1 min-h-0 px-3.5 pb-2.5 flex flex-col">
          {primaryApp && secondaryApp ? (
            /* ================= SPLIT-SCREEN MULTITASKING (2 APPS SIDE-BY-SIDE) ================= */
            <div className="flex-1 min-h-0 flex flex-col">
              <div className="flex-1 min-h-0 grid grid-cols-2 gap-2.5">
                <div className="min-h-0 rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
                  <AppShell
                    appId={primaryApp}
                    mode="inner-split"
                    darkMode={darkMode}
                    onBackHome={() => onSetSplitApps(null, null)}
                    onExpandSingle={() => onSetSplitApps(primaryApp, null)}
                    onClosePane={() => onSetSplitApps(secondaryApp, null)}
                  >
                    {renderAppContent(primaryApp, 'compact')}
                  </AppShell>
                </div>
                <div className="min-h-0 rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
                  <AppShell
                    appId={secondaryApp}
                    mode="inner-split"
                    darkMode={darkMode}
                    onBackHome={() => onSetSplitApps(null, null)}
                    onExpandSingle={() => onSetSplitApps(secondaryApp, null)}
                    onClosePane={() => onSetSplitApps(primaryApp, null)}
                  >
                    {renderAppContent(secondaryApp, 'compact')}
                  </AppShell>
                </div>
              </div>

              <div className="shrink-0 pt-2 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleSwapSplit}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/55 hover:bg-black/75 text-white border border-white/15 text-[11px] font-medium backdrop-blur-md transition-colors"
                >
                  <ArrowLeftRight className="w-3 h-3" />
                  <span>Swap Panes</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSetSplitApps(null, null)}
                  className="px-3 py-1 rounded-full bg-black/55 hover:bg-black/75 text-white border border-white/15 text-[11px] font-medium backdrop-blur-md transition-colors"
                >
                  Exit Split View
                </button>
              </div>
              <HomeGestureBar
                testId="inner-split-gesture-bar"
                label="Swipe up to return to Workspace or hold for App Switcher"
                onSwipeUp={() => onSetSplitApps(null, null)}
                onSwipeUpHold={onOpenAppSwitcher}
              />
            </div>
          ) : primaryApp ? (
            /* ================= FULL 7.6-INCH TABLET APP VIEW ================= */
            <div className="relative flex-1 min-h-0 rounded-[22px] overflow-hidden border border-white/15 shadow-2xl">
              <AppShell
                appId={primaryApp}
                mode="inner-full"
                darkMode={darkMode}
                onBackHome={() => onSetSplitApps(null, null)}
                onOpenAppSwitcher={onOpenAppSwitcher}
                onToggleSplit={() => setShowSplitPicker((v) => !v)}
              >
                {renderAppContent(primaryApp, 'expanded')}
              </AppShell>

              {showSplitPicker && (
                <div className="absolute top-11 right-3 z-40 w-64 rounded-2xl bg-[#111622]/95 text-white border border-white/15 shadow-2xl backdrop-blur-xl p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11.5px] font-semibold">Pair in Split View</span>
                    <button
                      type="button"
                      onClick={() => setShowSplitPicker(false)}
                      className="text-[11px] text-slate-400 hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {appOrder.filter((id) => id !== primaryApp).map((id) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => handleOpenSplitWith(id)}
                        className="flex flex-col items-center gap-1 p-1.5 rounded-xl hover:bg-white/10 transition-colors"
                      >
                        <AppIcon appId={id} size="sm" showLabel={false} />
                        <span className="text-[9.5px] text-slate-200 truncate max-w-full">
                          {APP_METADATA[id].name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* ================= 7.6-INCH EXPANDED PORTFOLIO TABLET DASHBOARD ================= */
            <div className="flex-1 min-h-0 flex flex-col justify-between gap-2.5 pt-1">
              <div className="flex-1 min-h-0 grid grid-cols-2 gap-5 px-2">
                {/* LEFT WING */}
                <div className="flex flex-col justify-between gap-3 min-h-0">
                  <div className="rounded-[22px] bg-black/48 backdrop-blur-xl border border-white/15 p-4 text-white shadow-xl">
                    <div className="flex items-start gap-3.5">
                      <img
                        src={ASSETS.developerPortrait}
                        alt={DEVELOPER_PROFILE.name}
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-2xl object-cover border border-white/20 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <h1 className="text-[17px] font-semibold tracking-tight leading-tight">
                          {DEVELOPER_PROFILE.name}
                        </h1>
                        <p className="text-[12px] text-sky-300 font-medium mt-0.5 truncate">
                          {DEVELOPER_PROFILE.role}
                        </p>
                        <div className="flex items-center gap-1.5 text-[11px] text-white/65 mt-1">
                          <span>{DEVELOPER_PROFILE.location}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{DEVELOPER_PROFILE.yearsActive}</span>
                        </div>
                      </div>
                    </div>
                    <p className="mt-2.5 text-[11.5px] leading-relaxed text-white/80 line-clamp-2">
                      {DEVELOPER_PROFILE.bio}
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenApp('about')}
                        className="flex-1 py-1.5 px-3 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-[11.5px] font-semibold transition-colors"
                      >
                        Profile
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenApp('contact')}
                        className="flex-1 py-1.5 px-3 rounded-xl bg-white/12 hover:bg-white/20 border border-white/15 text-white text-[11.5px] font-medium flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Contact</span>
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenApp('projects')}
                    className="group relative flex-1 min-h-[125px] rounded-[22px] overflow-hidden border border-white/15 shadow-xl text-left"
                  >
                    <img
                      src={featuredProject.image}
                      alt={featuredProject.title}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15" />
                    <div className="relative h-full p-3.5 flex flex-col justify-between text-white">
                      <div className="flex items-center justify-between text-[10.5px] text-white/75">
                        <span>Featured Case Study</span>
                        <span className="tabular-nums">{featuredProject.year}</span>
                      </div>
                      <div>
                        <div className="text-[15px] font-semibold tracking-tight">
                          {featuredProject.title}
                        </div>
                        <div className="text-[11px] text-white/80 truncate mt-0.5">
                          {featuredProject.subtitle}
                        </div>
                        <div className="mt-1.5 flex items-center gap-3 text-[10.5px] text-sky-300 tabular-nums font-medium">
                          <span>{featuredProject.impactMetrics[0].value}</span>
                          <span aria-hidden="true">·</span>
                          <span>{featuredProject.impactMetrics[1].value}</span>
                        </div>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenApp('experience')}
                    className="rounded-[20px] bg-black/45 hover:bg-black/58 backdrop-blur-xl border border-white/15 px-3.5 py-2.5 text-left text-white transition-colors"
                  >
                    <div className="flex items-center justify-between text-[10.5px] text-white/60">
                      <span>Current Role</span>
                      <span className="tabular-nums">{currentRole.period}</span>
                    </div>
                    <div className="text-[12.5px] font-semibold mt-0.5 truncate">
                      {currentRole.role}
                    </div>
                    <div className="text-[11px] text-white/75 truncate">
                      {currentRole.company}
                    </div>
                  </button>
                </div>

                {/* RIGHT WING */}
                <div className="flex flex-col justify-between gap-3 min-h-0">
                  <div
                    onPointerDown={rightWingSwipe.onPointerDown}
                    onClickCapture={rightWingSwipe.onClickCapture}
                    data-testid="inner-home-pager"
                    style={{ touchAction: 'pan-y' }}
                    className="rounded-[22px] bg-black/32 backdrop-blur-xl border border-white/12 p-3 overflow-hidden"
                  >
                    {editMode && (
                      <div className="mb-2 flex items-center justify-between text-white px-0.5">
                        <span className="text-[10.5px] text-white/75 font-medium">
                          Drag icons to reorder
                        </span>
                        <button
                          type="button"
                          data-testid="inner-edit-mode-done"
                          onClick={() => setEditMode(false)}
                          className="px-2.5 py-0.5 rounded-full bg-white/25 hover:bg-white/35 text-[10.5px] font-semibold transition-colors"
                        >
                          Done
                        </button>
                      </div>
                    )}

                    <div
                      className="flex w-[200%]"
                      style={{
                        transform: `translateX(calc(${(-rightPageIndex * 100) / 2}% + ${rightSwipeDragX / 2}px))`,
                        transition:
                          rightSwipeDragX === 0
                            ? 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)'
                            : 'none',
                      }}
                    >
                      {/* Wing Page 0: Reorderable App Grid */}
                      <div className="w-1/2 grid grid-cols-4 gap-y-2.5 gap-x-1.5">
                        {appOrder.map((appId) => {
                          const isDragging = draggingApp === appId;
                          return (
                            <div
                              key={appId}
                              ref={(el) => {
                                iconSlotRefs.current[appId] = el;
                              }}
                              data-testid={`inner-icon-${appId}`}
                              onPointerDown={(e) => {
                                if (editMode) e.stopPropagation();
                                handleIconPointerDown(appId, e);
                              }}
                              style={{ touchAction: editMode ? 'none' : 'pan-x' }}
                              className={`flex justify-center transition-transform ${
                                editMode
                                  ? 'animate-jiggle cursor-grab active:cursor-grabbing'
                                  : 'cursor-pointer'
                              } ${isDragging ? 'scale-110 opacity-85 z-30' : ''}`}
                            >
                              <AppIcon appId={appId} size="sm" />
                            </div>
                          );
                        })}
                      </div>

                      {/* Wing Page 1: iPadOS App Library */}
                      <div className="w-1/2 grid grid-cols-2 gap-2 pl-1">
                        {INNER_LIBRARY_CATEGORIES.map((cat) => (
                          <div
                            key={cat.title}
                            className="rounded-2xl bg-white/[0.06] border border-white/10 p-2 space-y-1.5"
                          >
                            <div className="text-[10px] font-semibold text-white/80 truncate">
                              {cat.title}
                            </div>
                            <div className="flex items-center justify-between gap-1">
                              {cat.apps.map((id) => (
                                <AppIcon
                                  key={id}
                                  appId={id}
                                  size="sm"
                                  showLabel={false}
                                  onClick={() => onOpenApp(id)}
                                />
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-center gap-1.5">
                      {[0, 1].map((idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setRightPageIndex(idx)}
                          aria-label={`Workspace page ${idx + 1}`}
                          data-testid={`inner-page-dot-${idx}`}
                          className={`h-1.5 rounded-full transition-all ${
                            rightPageIndex === idx
                              ? 'w-3.5 bg-white'
                              : 'w-1.5 bg-white/40 hover:bg-white/70'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[20px] bg-black/45 backdrop-blur-xl border border-white/15 p-3 text-white">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5 text-[11.5px] font-semibold">
                        <Columns2 className="w-3.5 h-3.5 text-sky-300" />
                        <span>Split-Screen Workspaces</span>
                      </div>
                      <span className="text-[10px] text-white/55">7.6″ Dual Pane</span>
                    </div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {SPLIT_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => onSetSplitApps(preset.left, preset.right)}
                          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 text-[11px] transition-colors"
                        >
                          <span className="font-medium">{preset.label}</span>
                          <span className="text-sky-300 text-[10px] font-semibold">Open</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => onOpenApp('github')}
                      className="rounded-[18px] bg-black/45 hover:bg-black/60 backdrop-blur-xl border border-white/15 p-3 text-left text-white transition-colors"
                    >
                      <div className="text-[10.5px] text-white/60">Open Source</div>
                      <div className="text-[16px] font-semibold tabular-nums mt-0.5">12.6k ★</div>
                      <div className="text-[10.5px] text-sky-300 mt-0.5">View Repositories</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenApp('skills')}
                      className="rounded-[18px] bg-black/45 hover:bg-black/60 backdrop-blur-xl border border-white/15 p-3 text-left text-white transition-colors"
                    >
                      <div className="text-[10.5px] text-white/60">Core Stack</div>
                      <div className="text-[12.5px] font-semibold mt-1 flex items-center gap-1">
                        <FolderKanban className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                        <span className="truncate">Rust · WebGPU</span>
                      </div>
                      <div className="text-[10.5px] text-white/70 mt-1 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-sky-300 shrink-0" />
                        <span>8 Domains</span>
                      </div>
                    </button>
                  </div>
                </div>
              </div>

              {/* Persistent iPadOS-style Dock + Home Gesture Bar */}
              <div className="shrink-0 mx-auto flex flex-col items-center">
                <div className="rounded-[24px] bg-black/48 backdrop-blur-2xl border border-white/15 px-3.5 py-2 flex items-center gap-2.5 shadow-2xl">
                  {INNER_DOCK_APPS.map((appId) => (
                    <AppIcon
                      key={appId}
                      appId={appId}
                      size="sm"
                      showLabel={false}
                      onClick={() => onOpenApp(appId)}
                    />
                  ))}
                  <div className="w-px h-7 bg-white/15 mx-0.5" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={onOpenAppSwitcher}
                    title="App Switcher"
                    aria-label="Open App Switcher"
                    className="w-10 h-10 rounded-[10px] bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors"
                  >
                    <Layers2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onToggleFold}
                    title="Fold to 5.4-inch Cover Display"
                    aria-label="Fold to 5.4 inch display"
                    className="w-10 h-10 rounded-[10px] bg-white/10 hover:bg-sky-500/40 border border-white/15 flex items-center justify-center text-sky-300 transition-colors"
                  >
                    <Minimize2 className="w-4 h-4" />
                  </button>
                </div>
                <HomeGestureBar
                  testId="inner-home-gesture-bar"
                  label="Swipe up and hold for App Switcher"
                  onSwipeUp={() => {
                    if (editMode) setEditMode(false);
                    else if (rightPageIndex !== 0) setRightPageIndex(0);
                  }}
                  onSwipeUpHold={onOpenAppSwitcher}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
