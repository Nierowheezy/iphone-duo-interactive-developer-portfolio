import React, { useState } from 'react';
import { ChevronLeft, Columns2, Layers2, Maximize2, X } from 'lucide-react';
import { AppId } from '../../types/portfolio';
import { usePointerGesture } from '../../utils/gestures';
import { APP_METADATA } from './AppIcon';
import { HomeGestureBar } from './HomeGestureBar';

interface AppShellProps {
  appId: AppId;
  mode: 'outer' | 'inner-full' | 'inner-split';
  darkMode: boolean;
  onBackHome: () => void;
  onOpenAppSwitcher?: () => void;
  onToggleSplit?: () => void;
  onExpandSingle?: () => void;
  onClosePane?: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  appId,
  mode,
  darkMode,
  onBackHome,
  onOpenAppSwitcher,
  onToggleSplit,
  onExpandSingle,
  onClosePane,
  children,
}) => {
  const meta = APP_METADATA[appId];
  const [dragProgress, setDragProgress] = useState(0);
  const [edgeBackDx, setEdgeBackDx] = useState(0);

  const leftEdgeBack = usePointerGesture({
    swipeMinDistance: 32,
    swipeMinVelocity: 0.3,
    onMove: ({ dx, dy }) => {
      if (dx > 0 && Math.abs(dx) > Math.abs(dy) * 1.1) {
        setEdgeBackDx(Math.min(96, dx));
      }
    },
    onEnd: ({ direction, dx, vx }) => {
      if (direction === 'right' || dx >= 36 || vx >= 0.35) {
        setEdgeBackDx(0);
        onBackHome();
      } else {
        setEdgeBackDx(0);
      }
    },
    onCancel: () => setEdgeBackDx(0),
  });

  const edgeProgress = Math.min(1, edgeBackDx / 64);

  return (
    <div
      data-testid={`app-shell-${appId}`}
      style={{
        transform:
          dragProgress > 0
            ? `scale(${1 - dragProgress * 0.14}) translateY(${-dragProgress * 32}px)`
            : undefined,
        borderRadius: dragProgress > 0 ? `${14 + dragProgress * 18}px` : undefined,
        transition:
          dragProgress === 0
            ? 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1), border-radius 220ms'
            : 'none',
      }}
      className={`relative w-full h-full flex flex-col overflow-hidden transition-colors duration-200 ${
        darkMode ? 'dark bg-[#0C0F16] text-slate-100' : 'bg-[#F8FAFC] text-slate-900'
      }`}
    >
      {/* Left-Edge Swipe Right Back Navigation Zone */}
      {mode !== 'inner-split' && (
        <div
          onPointerDown={leftEdgeBack.onPointerDown}
          data-testid="app-left-edge-back"
          aria-label="Swipe right from left edge to go back"
          style={{ touchAction: 'none' }}
          className="absolute left-0 top-11 bottom-10 w-5 z-30 flex items-center"
        >
          {edgeBackDx > 6 && (
            <div
              style={{
                transform: `translateX(${Math.min(28, edgeBackDx * 0.35)}px) scale(${0.8 + edgeProgress * 0.25})`,
                opacity: Math.min(1, edgeProgress + 0.2),
              }}
              className={`w-8 h-12 rounded-r-2xl flex items-center justify-center shadow-lg border backdrop-blur-md pointer-events-none ${
                darkMode
                  ? 'bg-white/15 border-white/20 text-white'
                  : 'bg-slate-900/15 border-slate-900/15 text-slate-900'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </div>
          )}
        </div>
      )}

      {/* App Window Navigation Bar */}
      <div
        className={`shrink-0 flex items-center justify-between px-3.5 py-2 border-b ${
          darkMode ? 'border-white/10 bg-[#10141E]/95' : 'border-slate-200 bg-white/95'
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={onBackHome}
            data-testid="app-back-home"
            className={`flex items-center gap-0.5 text-[12px] font-medium px-1.5 py-1 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              darkMode
                ? 'text-sky-400 hover:bg-white/5'
                : 'text-sky-600 hover:bg-slate-100'
            }`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>{mode === 'outer' ? 'Home' : 'Workspace'}</span>
          </button>
        </div>

        <h2 className="text-[13px] font-semibold tracking-tight truncate px-2">
          {meta.name}
        </h2>

        <div className="flex items-center gap-1 shrink-0">
          {mode === 'inner-full' && onToggleSplit && (
            <button
              type="button"
              onClick={onToggleSplit}
              title="Open Split View"
              aria-label="Open Split View"
              className={`p-1.5 rounded-lg transition-colors ${
                darkMode
                  ? 'text-slate-300 hover:text-white hover:bg-white/10'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
            </button>
          )}
          {mode === 'inner-split' && onExpandSingle && (
            <button
              type="button"
              onClick={onExpandSingle}
              title="Expand to full 7.6-inch screen"
              aria-label="Expand window"
              className={`p-1.5 rounded-lg transition-colors ${
                darkMode
                  ? 'text-slate-300 hover:text-white hover:bg-white/10'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          )}
          {mode === 'inner-split' && onClosePane && (
            <button
              type="button"
              onClick={onClosePane}
              title="Close pane"
              aria-label="Close pane"
              className={`p-1.5 rounded-lg transition-colors ${
                darkMode
                  ? 'text-slate-400 hover:text-rose-400 hover:bg-white/10'
                  : 'text-slate-500 hover:text-rose-600 hover:bg-slate-100'
              }`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          {mode !== 'inner-split' && onOpenAppSwitcher && (
            <button
              type="button"
              onClick={onOpenAppSwitcher}
              title="App Switcher"
              aria-label="Open App Switcher"
              className={`p-1.5 rounded-lg transition-colors ${
                darkMode
                  ? 'text-slate-400 hover:text-white hover:bg-white/10'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Layers2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable App Content */}
      <div
        className="flex-1 min-h-0 overflow-y-auto ios-scroll"
        style={{ touchAction: 'pan-y' }}
      >
        {children}
      </div>

      {/* Bottom Home Indicator Gesture Bar */}
      {mode !== 'inner-split' && (
        <div
          className={`shrink-0 ${
            darkMode ? 'bg-[#0C0F16]' : 'bg-[#F8FAFC]'
          }`}
        >
          <HomeGestureBar
            dark={!darkMode}
            testId="app-home-gesture-bar"
            label="Swipe up to minimize or hold for App Switcher"
            onSwipeUp={onBackHome}
            onSwipeUpHold={onOpenAppSwitcher}
            onDragProgress={setDragProgress}
          />
        </div>
      )}
    </div>
  );
};
