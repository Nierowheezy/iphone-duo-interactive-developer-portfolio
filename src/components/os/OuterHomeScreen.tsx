import React, { useRef, useState } from 'react';
import { Layers2, Maximize2, Search } from 'lucide-react';
import { ASSETS, DEVELOPER_PROFILE } from '../../data/portfolioData';
import { AppId, DeviceSystemState, WallpaperId } from '../../types/portfolio';
import { usePointerGesture } from '../../utils/gestures';
import { APP_METADATA, AppIcon } from './AppIcon';
import { HomeGestureBar } from './HomeGestureBar';
import { StatusBar } from './StatusBar';

interface OuterHomeScreenProps {
  wallpaper: WallpaperId;
  useLiveClock: boolean;
  darkMode: boolean;
  system: DeviceSystemState;
  appOrder: AppId[];
  onReorderApps: (nextOrder: AppId[]) => void;
  onOpenApp: (appId: AppId) => void;
  onToggleFold: () => void;
  onOpenNotifications: () => void;
  onOpenControlCentre: () => void;
  onOpenAppSwitcher: () => void;
  onTogglePlayAudio: () => void;
}

const APP_LIBRARY_CATEGORIES: { title: string; apps: AppId[] }[] = [
  { title: 'Engineering & Code', apps: ['projects', 'github', 'skills'] },
  { title: 'Career & Profile', apps: ['about', 'experience', 'linkedin'] },
  { title: 'Creative & Tools', apps: ['photos', 'camera', 'notes'] },
  { title: 'Network & System', apps: ['safari', 'contact', 'settings'] },
];

const DOCK_APPS: AppId[] = ['contact', 'safari', 'projects', 'notes'];

export const OuterHomeScreen: React.FC<OuterHomeScreenProps> = ({
  wallpaper,
  useLiveClock,
  darkMode,
  system,
  appOrder,
  onReorderApps,
  onOpenApp,
  onToggleFold,
  onOpenNotifications,
  onOpenControlCentre,
  onOpenAppSwitcher,
  onTogglePlayAudio,
}) => {
  const [query, setQuery] = useState('');
  const [pageIndex, setPageIndex] = useState(0); // 0 = Home 1, 1 = Home 2, 2 = App Library
  const [swipeDragX, setSwipeDragX] = useState(0);
  const [editMode, setEditMode] = useState(false);
  const [draggingApp, setDraggingApp] = useState<AppId | null>(null);
  const iconSlotRefs = useRef<Partial<Record<AppId, HTMLDivElement | null>>>({});

  const wallpaperSrc =
    wallpaper === 'titanium-dawn' ? ASSETS.wallpaperTitaniumDawn : ASSETS.wallpaperNightSky;

  const pageOneApps = appOrder.slice(0, 8);
  const pageTwoApps = appOrder.slice(8);

  const filteredApps = query.trim()
    ? appOrder.filter((id) =>
        APP_METADATA[id].name.toLowerCase().includes(query.trim().toLowerCase())
      )
    : [];

  // Horizontal swipe across pages (disabled during edit-mode drag or search)
  const pageSwipe = usePointerGesture({
    swipeMinDistance: 36,
    swipeMinVelocity: 0.28,
    onMove: ({ dx, dy }) => {
      if (editMode || draggingApp || query.trim()) return;
      if (Math.abs(dx) > Math.abs(dy) * 1.15 && Math.abs(dx) > 8) {
        setSwipeDragX(dx);
      }
    },
    onEnd: ({ direction, dx, vx }) => {
      if (editMode || draggingApp || query.trim()) {
        setSwipeDragX(0);
        return;
      }
      if (direction === 'left' || dx <= -48 || vx <= -0.35) {
        setPageIndex((p) => Math.min(2, p + 1));
      } else if (direction === 'right' || dx >= 48 || vx >= 0.35) {
        setPageIndex((p) => Math.max(0, p - 1));
      }
      setSwipeDragX(0);
    },
    onCancel: () => setSwipeDragX(0),
  });

  // Individual icon handler: Tap opens app, Long-Press enters Edit Mode, Drag in Edit Mode reorders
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
        // Check hit against other icon slots on the page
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

  const renderDraggableIcon = (appId: AppId) => {
    const isDragging = draggingApp === appId;
    return (
      <div
        key={appId}
        ref={(el) => {
          iconSlotRefs.current[appId] = el;
        }}
        data-testid={`home-icon-${appId}`}
        onPointerDown={(e) => {
          if (editMode) e.stopPropagation();
          handleIconPointerDown(appId, e);
        }}
        style={{ touchAction: editMode ? 'none' : 'pan-x' }}
        className={`flex justify-center transition-transform ${
          editMode ? 'animate-jiggle cursor-grab active:cursor-grabbing' : 'cursor-pointer'
        } ${isDragging ? 'scale-110 opacity-85 z-30' : ''}`}
      >
        <AppIcon appId={appId} size="md" />
      </div>
    );
  };

  return (
    <div
      data-testid="outer-home-screen"
      className="relative w-full h-full flex flex-col justify-between overflow-hidden select-none"
    >
      {/* Wallpaper */}
      {wallpaper === 'obsidian' ? (
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E131E] via-[#06080D] to-black" />
      ) : (
        <img
          src={wallpaperSrc}
          alt="Home wallpaper"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}
      <div
        className={`absolute inset-0 transition-colors duration-200 ${
          darkMode ? 'bg-black/28' : 'bg-black/12'
        }`}
      />

      <StatusBar
        mode="outer"
        useLiveClock={useLiveClock}
        lightText
        activeApp={null}
        system={system}
        onToggleFold={onToggleFold}
        onOpenNotifications={onOpenNotifications}
        onOpenControlCentre={onOpenControlCentre}
        onTogglePlayAudio={onTogglePlayAudio}
      />

      {/* Edit Mode Done Bar */}
      {editMode && (
        <div className="relative z-30 px-4 pt-1 flex items-center justify-between text-white">
          <span className="text-[11px] text-white/80 font-medium">
            Drag icons to rearrange
          </span>
          <button
            type="button"
            data-testid="edit-mode-done"
            onClick={() => setEditMode(false)}
            className="px-3 py-1 rounded-full bg-white/25 hover:bg-white/35 backdrop-blur-md text-[11px] font-semibold transition-colors"
          >
            Done
          </button>
        </div>
      )}

      {/* Search Results OR Horizontal Paged Home Viewport */}
      {query.trim() ? (
        <div className="relative z-10 flex-1 min-h-0 px-4 pt-3 pb-2 flex flex-col gap-3 overflow-y-auto ios-scroll">
          <div className="text-[12px] font-semibold text-white/80">
            Search Results ({filteredApps.length})
          </div>
          <div className="grid grid-cols-4 gap-y-4 gap-x-2">
            {filteredApps.map((appId) => (
              <AppIcon
                key={appId}
                appId={appId}
                size="md"
                onClick={() => onOpenApp(appId)}
              />
            ))}
          </div>
        </div>
      ) : (
        <div
          onPointerDown={pageSwipe.onPointerDown}
          onClickCapture={pageSwipe.onClickCapture}
          data-testid="outer-home-pager"
          style={{ touchAction: 'pan-y' }}
          className="relative z-10 flex-1 min-h-0 overflow-hidden"
        >
          <div
            className="flex h-full w-[300%]"
            style={{
              transform: `translateX(calc(${(-pageIndex * 100) / 3}% + ${swipeDragX / 3}px))`,
              transition:
                swipeDragX === 0
                  ? 'transform 280ms cubic-bezier(0.16, 1, 0.3, 1)'
                  : 'none',
            }}
          >
            {/* PAGE 0: Primary Home Screen */}
            <div className="w-1/3 h-full px-4 pt-2 pb-1 flex flex-col justify-between">
              <div className="rounded-[22px] bg-black/42 backdrop-blur-xl border border-white/15 p-3 text-white shadow-lg">
                <div className="flex items-center gap-3">
                  <img
                    src={ASSETS.developerPortrait}
                    alt={DEVELOPER_PROFILE.name}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full object-cover border border-white/20 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-semibold tracking-tight truncate">
                      {DEVELOPER_PROFILE.name}
                    </div>
                    <div className="text-[10.5px] text-white/75 truncate">
                      {DEVELOPER_PROFILE.role}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleFold}
                    title="Unfold to 7.6-inch Tablet Workspace"
                    className="w-8 h-8 rounded-full bg-white/12 hover:bg-sky-500/80 border border-white/15 flex items-center justify-center transition-colors shrink-0"
                    aria-label="Unfold to 7.6 inch display"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="mt-2 pt-1.5 border-t border-white/10 flex items-center justify-between text-[10px] text-white/70">
                  <span>{DEVELOPER_PROFILE.location}</span>
                  <span aria-hidden="true">·</span>
                  <span>5.4″ Cover Mode</span>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-y-3 gap-x-2 py-1.5">
                {pageOneApps.map((appId) => renderDraggableIcon(appId))}
              </div>

              <div className="h-1" />
            </div>

            {/* PAGE 1: Secondary Apps & Quick Studio Card */}
            <div className="w-1/3 h-full px-4 pt-2 pb-1 flex flex-col justify-between">
              <div className="grid grid-cols-4 gap-y-3 gap-x-2 py-1.5">
                {pageTwoApps.map((appId) => renderDraggableIcon(appId))}
              </div>

              <button
                type="button"
                onClick={() => onOpenApp('projects')}
                className="rounded-[22px] bg-black/48 hover:bg-black/62 backdrop-blur-xl border border-white/15 p-3.5 text-left text-white transition-colors"
              >
                <div className="text-[10.5px] text-sky-300 font-medium">
                  Featured Architecture
                </div>
                <div className="text-[14px] font-semibold mt-0.5">
                  Aether DSP & Helios WebGPU
                </div>
                <div className="text-[11px] text-white/70 mt-1">
                  Tap to inspect 5 production case studies
                </div>
              </button>

              <div className="h-2" />
            </div>

            {/* PAGE 2: iOS App Library */}
            <div className="w-1/3 h-full px-4 pt-1 pb-2 flex flex-col gap-2 overflow-y-auto ios-scroll">
              <div className="flex items-center justify-between text-white px-1">
                <span className="text-[14px] font-semibold tracking-tight">
                  App Library
                </span>
                <button
                  type="button"
                  onClick={() => setPageIndex(0)}
                  className="text-[11px] font-medium text-sky-300 hover:text-sky-200"
                >
                  Page 1
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {APP_LIBRARY_CATEGORIES.map((cat) => (
                  <div
                    key={cat.title}
                    className="rounded-[20px] bg-black/48 backdrop-blur-xl border border-white/14 p-2.5 space-y-2"
                  >
                    <div className="text-[10.5px] font-semibold text-white/80 truncate px-0.5">
                      {cat.title}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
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
          </div>
        </div>
      )}

      {/* Page Indicator Dots + Search Pill + App Switcher */}
      <div className="relative z-10 px-4 pb-1.5 space-y-1.5">
        <div className="flex items-center justify-center gap-2">
          {[0, 1, 2].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setPageIndex(idx)}
              aria-label={`Home page ${idx + 1}`}
              data-testid={`home-page-dot-${idx}`}
              className={`h-1.5 rounded-full transition-all ${
                pageIndex === idx
                  ? 'w-4 bg-white'
                  : 'w-1.5 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setPageIndex((p) => (p === 2 ? 0 : 2))}
            className="px-2.5 py-1 rounded-full bg-black/38 hover:bg-black/55 backdrop-blur-lg border border-white/15 text-[10.5px] font-medium text-white/85 transition-colors whitespace-nowrap"
          >
            {pageIndex === 2 ? 'Home' : 'Library'}
          </button>

          <div
            data-no-gesture="true"
            className="flex-1 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/38 backdrop-blur-lg border border-white/15"
          >
            <Search className="w-3 h-3 text-white/70 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              aria-label="Search portfolio apps"
              className="w-full bg-transparent text-[11px] text-white placeholder:text-white/60 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={onOpenAppSwitcher}
            title="Open App Switcher"
            aria-label="Open App Switcher"
            className="p-1.5 rounded-full bg-black/38 hover:bg-black/55 backdrop-blur-lg border border-white/15 text-white/85 transition-colors shrink-0"
          >
            <Layers2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Outer iPhone Dock + Bottom App Switcher Gesture Bar */}
      <div className="relative z-10 px-3 pb-0.5">
        <div className="rounded-[24px] bg-black/42 backdrop-blur-xl border border-white/15 px-3 py-2 grid grid-cols-4 gap-2">
          {DOCK_APPS.map((appId) => (
            <AppIcon
              key={appId}
              appId={appId}
              size="md"
              showLabel={false}
              onClick={() => onOpenApp(appId)}
            />
          ))}
        </div>
        <HomeGestureBar
          testId="outer-home-gesture-bar"
          label="Swipe up and hold for App Switcher"
          onSwipeUp={() => {
            if (editMode) setEditMode(false);
            else if (pageIndex !== 0) setPageIndex(0);
          }}
          onSwipeUpHold={onOpenAppSwitcher}
        />
      </div>
    </div>
  );
};
