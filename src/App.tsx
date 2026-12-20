/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { animate, useMotionValue } from 'motion/react';
import { Eye, Lock, RotateCcw, RotateCw, Smartphone, Tablet } from 'lucide-react';
import { AboutApp } from './components/apps/AboutApp';
import { CameraApp } from './components/apps/CameraApp';
import { ContactApp } from './components/apps/ContactApp';
import { ExperienceApp } from './components/apps/ExperienceApp';
import { GitHubApp } from './components/apps/GitHubApp';
import { LinkedInApp } from './components/apps/LinkedInApp';
import { NotesApp } from './components/apps/NotesApp';
import { PhotosApp } from './components/apps/PhotosApp';
import { ProjectsApp } from './components/apps/ProjectsApp';
import { SafariApp } from './components/apps/SafariApp';
import { SettingsApp } from './components/apps/SettingsApp';
import { SkillsApp } from './components/apps/SkillsApp';
import {
  BEZEL_PAD,
  IPhoneDuoHardware,
  WING_HEIGHT,
  WING_WIDTH,
} from './components/hardware/IPhoneDuoHardware';
import { AppShell } from './components/os/AppShell';
import { AppSwitcher } from './components/os/AppSwitcher';
import { ControlCentre } from './components/os/ControlCentre';
import {
  PowerMenuOverlay,
  ScreenOffOverlay,
  VolumeHud,
} from './components/os/HardwareOverlays';
import { InnerWorkspace } from './components/os/InnerWorkspace';
import { NotificationCentre } from './components/os/NotificationCentre';
import { OuterHomeScreen } from './components/os/OuterHomeScreen';
import { OuterLockScreen } from './components/os/OuterLockScreen';
import { INITIAL_NOTES, LOCK_NOTIFICATIONS } from './data/portfolioData';
import {
  AppId,
  DeviceSystemState,
  DuoSettings,
  LockNotification,
  NoteItem,
  PhotoItem,
} from './types/portfolio';
import { playSubtleClick } from './utils/sound';

const SETTINGS_STORAGE_KEY = 'iphone_duo_settings_v1';
const NOTES_STORAGE_KEY = 'iphone_duo_notes_v1';
const APP_ORDER_STORAGE_KEY = 'iphone_duo_app_order_v1';

const DEFAULT_APP_ORDER: AppId[] = [
  'about',
  'projects',
  'experience',
  'skills',
  'github',
  'linkedin',
  'photos',
  'camera',
  'safari',
  'notes',
  'contact',
  'settings',
];

const DEFAULT_SETTINGS: DuoSettings = {
  darkMode: true,
  wallpaper: 'night-sky',
  useLiveClock: false,
  reflectionIntensity: 0.75,
  soundEffects: true,
};

const DEFAULT_SYSTEM: DeviceSystemState = {
  isPoweredOn: true,
  isBooting: false,
  isAsleep: false,
  isLocked: true,
  volume: 70,
  brightness: 95,
  silentMode: false,
  wifiEnabled: true,
  bluetoothEnabled: true,
  airplaneMode: false,
  flashlightOn: false,
  isPlayingAudio: false,
};

function loadSettings(): DuoSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadNotes(): NoteItem[] {
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return INITIAL_NOTES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_NOTES;
  } catch {
    return INITIAL_NOTES;
  }
}

function loadAppOrder(): AppId[] {
  try {
    const raw = localStorage.getItem(APP_ORDER_STORAGE_KEY);
    if (!raw) return DEFAULT_APP_ORDER;
    const parsed = JSON.parse(raw);
    if (
      Array.isArray(parsed) &&
      parsed.length === DEFAULT_APP_ORDER.length &&
      DEFAULT_APP_ORDER.every((id) => parsed.includes(id))
    ) {
      return parsed as AppId[];
    }
    return DEFAULT_APP_ORDER;
  } catch {
    return DEFAULT_APP_ORDER;
  }
}

export default function App() {
  const [settings, setSettings] = useState<DuoSettings>(loadSettings);
  const [notes, setNotes] = useState<NoteItem[]>(loadNotes);
  const [appOrder, setAppOrder] = useState<AppId[]>(loadAppOrder);

  // Independent System State (Power, Volume, Brightness, Radios, Lock)
  const [system, setSystem] = useState<DeviceSystemState>(DEFAULT_SYSTEM);
  const [volumeHudVisible, setVolumeHudVisible] = useState(false);
  const volumeHudTimerRef = useRef<number | null>(null);

  // Independent Overlay / Menu Visibility States
  const [controlCentreOpen, setControlCentreOpen] = useState(false);
  const [notificationCentreOpen, setNotificationCentreOpen] = useState(false);
  const [appSwitcherOpen, setAppSwitcherOpen] = useState(false);
  const [powerMenuOpen, setPowerMenuOpen] = useState(false);

  // Notifications & Captured Camera Photos
  const [notifications, setNotifications] = useState<LockNotification[]>(LOCK_NOTIFICATIONS);
  const [capturedPhotos, setCapturedPhotos] = useState<PhotoItem[]>([]);

  // Independent Fold Kinematics State (0 = 5.4" folded, 1 = 7.6" unfolded)
  const foldMotion = useMotionValue(0);
  const [foldProgress, setFoldProgress] = useState(0);
  const [isDraggingFold, setIsDraggingFold] = useState(false);

  // Independent Active App & Navigation History
  const [primaryApp, setPrimaryApp] = useState<AppId | null>(null);
  const [secondaryApp, setSecondaryApp] = useState<AppId | null>(null);
  const [recentApps, setRecentApps] = useState<AppId[]>([
    'projects',
    'about',
    'github',
    'notes',
  ]);

  // Independent 360-Degree 3D Rotation / Orbit State
  const [orbitTilt, setOrbitTilt] = useState({ x: 0, y: 0 });
  const [rotateMode, setRotateMode] = useState(false);
  const stageDragRef = useRef<{ x: number; y: number; tiltX: number; tiltY: number } | null>(null);

  // Responsive Viewport Scale
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const unsub = foldMotion.on('change', (latest) => {
      setFoldProgress(latest);
    });
    return unsub;
  }, [foldMotion]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // ignore storage errors
    }
  }, [notes]);

  useEffect(() => {
    try {
      localStorage.setItem(APP_ORDER_STORAGE_KEY, JSON.stringify(appOrder));
    } catch {
      // ignore storage errors
    }
  }, [appOrder]);

  useEffect(() => {
    const computeScale = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const reservedVertical = 156;
      const availW = vw - 32;
      const availH = Math.max(320, vh - reservedVertical);

      const currentWidth =
        foldProgress < 0.25 ? WING_WIDTH + BEZEL_PAD * 2 + 24 : WING_WIDTH * 2 + BEZEL_PAD * 2 + 24;
      const fullHeight = WING_HEIGHT + BEZEL_PAD * 2 + 24;

      const scaleW = availW / currentWidth;
      const scaleH = availH / fullHeight;
      const nextScale = Math.max(0.42, Math.min(1.06, Math.min(scaleW, scaleH)));
      setScale(nextScale);
    };
    computeScale();
    window.addEventListener('resize', computeScale);
    return () => window.removeEventListener('resize', computeScale);
  }, [foldProgress < 0.25]);

  const updateSystem = useCallback((patch: Partial<DeviceSystemState>) => {
    setSystem((prev) => ({ ...prev, ...patch }));
  }, []);

  // Independent Folding / Unfolding (NEVER changes power/lock/volume/app state!)
  const animateFoldTo = useCallback(
    (target: number) => {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      playSubtleClick(settings.soundEffects && !system.silentMode, target > 0.5 ? 780 : 520);
      if (prefersReduced) {
        foldMotion.set(target);
        return;
      }
      animate(foldMotion, target, {
        type: 'spring',
        stiffness: 170,
        damping: 24,
        mass: 0.9,
      });
    },
    [foldMotion, settings.soundEffects, system.silentMode]
  );

  const handleToggleFold = useCallback(() => {
    const target = foldMotion.get() > 0.5 ? 0 : 1;
    animateFoldTo(target);
  }, [animateFoldTo, foldMotion]);

  const handleDragFoldProgress = (nextProgress: number) => {
    setIsDraggingFold(true);
    foldMotion.stop();
    foldMotion.set(nextProgress);
  };

  const handleDragFoldEnd = (finalProgress: number) => {
    setIsDraggingFold(false);
    const target = finalProgress > 0.42 ? 1 : 0;
    animateFoldTo(target);
  };

  // Independent Volume Control + HUD
  const showVolumeHud = useCallback(() => {
    setVolumeHudVisible(true);
    if (volumeHudTimerRef.current) {
      window.clearTimeout(volumeHudTimerRef.current);
    }
    volumeHudTimerRef.current = window.setTimeout(() => {
      setVolumeHudVisible(false);
    }, 2200);
  }, []);

  const handleVolumeStep = useCallback(
    (delta: number) => {
      if (!system.isPoweredOn) return;
      playSubtleClick(settings.soundEffects && !system.silentMode, delta > 0 ? 1050 : 720);
      setSystem((prev) => ({
        ...prev,
        isAsleep: false,
        volume: Math.max(0, Math.min(100, prev.volume + delta)),
      }));
      showVolumeHud();
    },
    [settings.soundEffects, showVolumeHud, system.isPoweredOn, system.silentMode]
  );

  // Independent Power / Side Button (NEVER triggers folding!)
  const handlePowerShortPress = useCallback(() => {
    playSubtleClick(settings.soundEffects && !system.silentMode, 640);
    setControlCentreOpen(false);
    setNotificationCentreOpen(false);
    setAppSwitcherOpen(false);
    setPowerMenuOpen(false);

    setSystem((prev) => {
      if (!prev.isPoweredOn) {
        // Boot device
        setTimeout(() => {
          setSystem((s) => ({ ...s, isPoweredOn: true, isBooting: false, isAsleep: false, isLocked: true }));
        }, 750);
        return { ...prev, isPoweredOn: true, isBooting: true, isAsleep: false, isLocked: true };
      }
      if (prev.isAsleep) {
        // Wake to Lock Screen
        return { ...prev, isAsleep: false, isLocked: true };
      }
      if (!prev.isLocked) {
        // Lock phone and show Lock Screen immediately
        return { ...prev, isLocked: true };
      }
      // Already on Lock Screen -> put OLED display to sleep
      return { ...prev, isAsleep: true };
    });
  }, [settings.soundEffects, system.silentMode]);

  const handlePowerLongPress = useCallback(() => {
    playSubtleClick(settings.soundEffects && !system.silentMode, 480);
    setSystem((prev) => {
      if (!prev.isPoweredOn) {
        setTimeout(() => {
          setSystem((s) => ({ ...s, isPoweredOn: true, isBooting: false, isAsleep: false, isLocked: true }));
        }, 750);
        return { ...prev, isPoweredOn: true, isBooting: true, isAsleep: false, isLocked: true };
      }
      setPowerMenuOpen(true);
      return { ...prev, isAsleep: false };
    });
  }, [settings.soundEffects, system.silentMode]);

  const handleSilentToggle = useCallback(() => {
    playSubtleClick(settings.soundEffects, 860);
    setSystem((prev) => ({ ...prev, silentMode: !prev.silentMode }));
  }, [settings.soundEffects]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.code === 'Space' || e.key.toLowerCase() === 'f') {
        e.preventDefault();
        handleToggleFold();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        animateFoldTo(Math.min(1, foldMotion.get() + 1 / 6));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        animateFoldTo(Math.max(0, foldMotion.get() - 1 / 6));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        handleVolumeStep(10);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleVolumeStep(-10);
      } else if (e.key.toLowerCase() === 'p') {
        e.preventDefault();
        handlePowerShortPress();
      } else if (e.key === 'Escape') {
        setControlCentreOpen(false);
        setNotificationCentreOpen(false);
        setAppSwitcherOpen(false);
        setPowerMenuOpen(false);
        setSecondaryApp(null);
        setPrimaryApp(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    animateFoldTo,
    foldMotion,
    handlePowerShortPress,
    handleToggleFold,
    handleVolumeStep,
  ]);

  // 360-Degree Studio Drag Orbit (dragging background or anywhere when Rotate Mode is active)
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const isBackdrop = e.target === e.currentTarget;
    if (!isBackdrop && !rotateMode) return;
    stageDragRef.current = {
      x: e.clientX,
      y: e.clientY,
      tiltX: orbitTilt.x,
      tiltY: orbitTilt.y,
    };
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stageDragRef.current) {
      const dx = e.clientX - stageDragRef.current.x;
      const dy = e.clientY - stageDragRef.current.y;
      setOrbitTilt({
        x: Math.max(-45, Math.min(45, stageDragRef.current.tiltX - dy * 0.2)),
        y: stageDragRef.current.tiltY + dx * 0.35, // Full continuous 360° Y-axis rotation!
      });
    }
  };

  const handleStagePointerUp = () => {
    stageDragRef.current = null;
  };

  const handleOpenApp = (appId: AppId) => {
    playSubtleClick(settings.soundEffects && !system.silentMode, 960);
    setControlCentreOpen(false);
    setNotificationCentreOpen(false);
    setAppSwitcherOpen(false);
    updateSystem({ isLocked: false, isAsleep: false });
    setPrimaryApp(appId);
    setRecentApps((prev) => [appId, ...prev.filter((id) => id !== appId)].slice(0, 8));
    if (foldProgress < 0.5) {
      setSecondaryApp(null);
    }
  };

  const handleSetSplitApps = (left: AppId | null, right: AppId | null) => {
    playSubtleClick(settings.soundEffects && !system.silentMode, 880);
    setPrimaryApp(left);
    setSecondaryApp(right);
    if (left) {
      setRecentApps((prev) => [left, ...prev.filter((id) => id !== left)].slice(0, 8));
    }
  };

  const handleUpdateSettings = (patch: Partial<DuoSettings>) => {
    playSubtleClick(settings.soundEffects && !system.silentMode, 840);
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleResetAll = () => {
    setSettings(DEFAULT_SETTINGS);
    setNotes(INITIAL_NOTES);
    setAppOrder(DEFAULT_APP_ORDER);
    setCapturedPhotos([]);
    setNotifications(LOCK_NOTIFICATIONS);
    localStorage.removeItem(SETTINGS_STORAGE_KEY);
    localStorage.removeItem(NOTES_STORAGE_KEY);
    localStorage.removeItem(APP_ORDER_STORAGE_KEY);
  };

  const isOnline = system.wifiEnabled && !system.airplaneMode;

  const renderAppContent = (appId: AppId, layout: 'compact' | 'expanded') => {
    switch (appId) {
      case 'about':
        return <AboutApp layout={layout} onNavigateApp={handleOpenApp} />;
      case 'projects':
        return <ProjectsApp layout={layout} onNavigateApp={handleOpenApp} />;
      case 'experience':
        return <ExperienceApp layout={layout} />;
      case 'skills':
        return <SkillsApp layout={layout} onNavigateApp={handleOpenApp} />;
      case 'github':
        return <GitHubApp layout={layout} />;
      case 'linkedin':
        return <LinkedInApp layout={layout} onNavigateApp={handleOpenApp} />;
      case 'photos':
        return <PhotosApp layout={layout} capturedPhotos={capturedPhotos} />;
      case 'camera':
        return (
          <CameraApp
            layout={layout}
            flashlightOn={system.flashlightOn}
            onToggleFlashlight={() =>
              updateSystem({ flashlightOn: !system.flashlightOn })
            }
            onCapturePhoto={(photo) =>
              setCapturedPhotos((prev) => [photo, ...prev])
            }
            onNavigateApp={handleOpenApp}
            lastCapturedImage={capturedPhotos[0]?.image}
          />
        );
      case 'safari':
        return (
          <SafariApp
            layout={layout}
            isOnline={isOnline}
            onOpenControlCentre={() => setControlCentreOpen(true)}
          />
        );
      case 'notes':
        return <NotesApp layout={layout} notes={notes} onChangeNotes={setNotes} />;
      case 'contact':
        return <ContactApp layout={layout} />;
      case 'settings':
        return (
          <SettingsApp
            layout={layout}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onResetAll={handleResetAll}
          />
        );
    }
  };

  const sharedOverlays = (isUnfoldedView: boolean) => (
    <>
      <VolumeHud
        visible={volumeHudVisible}
        volume={system.volume}
        silentMode={system.silentMode}
      />

      {controlCentreOpen && (
        <ControlCentre
          system={system}
          darkMode={settings.darkMode}
          isUnfolded={isUnfoldedView}
          onUpdateSystem={updateSystem}
          onToggleDarkMode={() =>
            handleUpdateSettings({ darkMode: !settings.darkMode })
          }
          onToggleFold={handleToggleFold}
          onOpenApp={handleOpenApp}
          onClose={() => setControlCentreOpen(false)}
        />
      )}

      {notificationCentreOpen && (
        <NotificationCentre
          notifications={notifications}
          useLiveClock={settings.useLiveClock}
          isUnfolded={isUnfoldedView}
          onDismissNotification={(id) =>
            setNotifications((prev) => prev.filter((n) => n.id !== id))
          }
          onClearAll={() => setNotifications([])}
          onOpenNotification={(notif) => {
            setNotificationCentreOpen(false);
            if (notif.id === 'notif-3') {
              handleToggleFold();
            } else {
              handleOpenApp(notif.appId);
            }
          }}
          onOpenApp={handleOpenApp}
          onClose={() => setNotificationCentreOpen(false)}
        />
      )}

      {appSwitcherOpen && (
        <AppSwitcher
          recentApps={recentApps}
          activeApp={primaryApp}
          isUnfolded={isUnfoldedView}
          onSelectApp={(id) => {
            setAppSwitcherOpen(false);
            handleOpenApp(id);
          }}
          onCloseApp={(id) => {
            setRecentApps((prev) => prev.filter((item) => item !== id));
            if (primaryApp === id) setPrimaryApp(null);
            if (secondaryApp === id) setSecondaryApp(null);
          }}
          onCloseAll={() => {
            setRecentApps([]);
            setPrimaryApp(null);
            setSecondaryApp(null);
          }}
          onDismiss={() => setAppSwitcherOpen(false)}
        />
      )}

      <PowerMenuOverlay
        visible={powerMenuOpen}
        onPowerOff={() => {
          setPowerMenuOpen(false);
          updateSystem({ isPoweredOn: false, isAsleep: true, isLocked: true });
        }}
        onLockNow={() => {
          setPowerMenuOpen(false);
          updateSystem({ isLocked: true, isAsleep: false });
        }}
        onCancel={() => setPowerMenuOpen(false)}
      />

      <ScreenOffOverlay
        isPoweredOn={system.isPoweredOn}
        isBooting={system.isBooting}
        isAsleep={system.isAsleep}
        onTapWake={() => {
          if (!system.isPoweredOn) {
            handlePowerShortPress();
          } else if (system.isAsleep) {
            updateSystem({ isAsleep: false, isLocked: true });
          }
        }}
      />
    </>
  );

  const outerScreen = (
    <div className="relative w-full h-full">
      {system.isLocked ? (
        <OuterLockScreen
          wallpaper={settings.wallpaper}
          useLiveClock={settings.useLiveClock}
          system={system}
          notifications={notifications}
          onUnlock={(app) => {
            playSubtleClick(settings.soundEffects && !system.silentMode, 1020);
            updateSystem({ isLocked: false });
            if (app) handleOpenApp(app);
          }}
          onToggleFold={handleToggleFold}
          onToggleFlashlight={() =>
            updateSystem({ flashlightOn: !system.flashlightOn })
          }
          onOpenNotifications={() => {
            setControlCentreOpen(false);
            setNotificationCentreOpen(true);
          }}
          onOpenControlCentre={() => {
            setNotificationCentreOpen(false);
            setControlCentreOpen(true);
          }}
          onTogglePlayAudio={() =>
            updateSystem({ isPlayingAudio: !system.isPlayingAudio })
          }
        />
      ) : primaryApp ? (
        <AppShell
          appId={primaryApp}
          mode="outer"
          darkMode={settings.darkMode}
          onBackHome={() => {
            playSubtleClick(settings.soundEffects && !system.silentMode, 700);
            setPrimaryApp(null);
            setSecondaryApp(null);
          }}
          onOpenAppSwitcher={() => setAppSwitcherOpen(true)}
        >
          {renderAppContent(primaryApp, 'compact')}
        </AppShell>
      ) : (
        <OuterHomeScreen
          wallpaper={settings.wallpaper}
          useLiveClock={settings.useLiveClock}
          darkMode={settings.darkMode}
          system={system}
          appOrder={appOrder}
          onReorderApps={setAppOrder}
          onOpenApp={handleOpenApp}
          onToggleFold={handleToggleFold}
          onOpenNotifications={() => {
            setControlCentreOpen(false);
            setNotificationCentreOpen(true);
          }}
          onOpenControlCentre={() => {
            setNotificationCentreOpen(false);
            setControlCentreOpen(true);
          }}
          onOpenAppSwitcher={() => setAppSwitcherOpen(true)}
          onTogglePlayAudio={() =>
            updateSystem({ isPlayingAudio: !system.isPlayingAudio })
          }
        />
      )}
      {sharedOverlays(false)}
    </div>
  );

  const innerScreen = (
    <div className="relative w-full h-full">
      <InnerWorkspace
        wallpaper={settings.wallpaper}
        useLiveClock={settings.useLiveClock}
        darkMode={settings.darkMode}
        isLocked={system.isLocked}
        system={system}
        notifications={notifications}
        appOrder={appOrder}
        onReorderApps={setAppOrder}
        primaryApp={primaryApp}
        secondaryApp={secondaryApp}
        onUnlock={(app) => {
          playSubtleClick(settings.soundEffects && !system.silentMode, 1020);
          updateSystem({ isLocked: false });
          if (app) handleOpenApp(app);
        }}
        onOpenApp={handleOpenApp}
        onSetSplitApps={handleSetSplitApps}
        onToggleFold={handleToggleFold}
        onToggleFlashlight={() =>
          updateSystem({ flashlightOn: !system.flashlightOn })
        }
        onOpenNotifications={() => {
          setControlCentreOpen(false);
          setNotificationCentreOpen(true);
        }}
        onOpenControlCentre={() => {
          setNotificationCentreOpen(false);
          setControlCentreOpen(true);
        }}
        onOpenAppSwitcher={() => setAppSwitcherOpen(true)}
        onTogglePlayAudio={() =>
          updateSystem({ isPlayingAudio: !system.isPlayingAudio })
        }
        renderAppContent={renderAppContent}
      />
      {sharedOverlays(true)}
    </div>
  );

  const foldDegrees = Math.round(foldProgress * 180);
  const normYaw = ((orbitTilt.y % 360) + 360) % 360;
  const isBackView = normYaw > 90 && normYaw < 270;

  return (
    <main
      onPointerDown={handleStagePointerDown}
      onPointerMove={handleStagePointerMove}
      onPointerUp={handleStagePointerUp}
      onPointerCancel={handleStagePointerUp}
      className={`relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-between px-4 py-4 md:py-5 ${
        rotateMode ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 24%, #171D28 0%, #0B0E14 52%, #05070A 100%)',
      }}
    >
      {/* Minimal Studio Header with 360° Rotation & Camera Inspection Controls */}
      <header className="relative z-20 w-full max-w-5xl flex flex-wrap items-center justify-between gap-3 text-[12px] text-slate-400">
        <div className="flex items-center gap-2.5">
          <span className="font-semibold text-slate-100 tracking-tight">iPhone Duo</span>
          <span aria-hidden="true">·</span>
          <span className="hidden sm:inline">Night Sky Grade 5 Titanium</span>
        </div>

        <div className="flex items-center gap-2 tabular-nums">
          <button
            type="button"
            onClick={() => setOrbitTilt({ x: 0, y: 0 })}
            className={`px-2.5 py-1 rounded-lg border text-[11px] transition-colors ${
              Math.abs(normYaw) < 15 || Math.abs(normYaw - 360) < 15
                ? 'border-sky-400/50 bg-sky-500/15 text-sky-300'
                : 'border-white/10 bg-white/[0.04] hover:bg-white/[0.08] text-slate-300'
            }`}
          >
            Front 0°
          </button>
          <button
            type="button"
            onClick={() => setOrbitTilt({ x: 8, y: -32 })}
            className="px-2.5 py-1 rounded-lg border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 text-[11px] transition-colors"
          >
            3/4 Edge
          </button>
          <button
            type="button"
            onClick={() => setOrbitTilt({ x: 4, y: 180 })}
            data-testid="rotate-back-button"
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] transition-colors ${
              isBackView
                ? 'border-sky-400/50 bg-sky-500/15 text-sky-300'
                : 'border-white/10 bg-white/[0.04] hover:bg-white/[0.08] text-slate-300'
            }`}
          >
            <RotateCw className="w-3 h-3" />
            <span>Back Camera</span>
          </button>
          <button
            type="button"
            onClick={() => setRotateMode((v) => !v)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] transition-colors ${
              rotateMode
                ? 'border-amber-400/50 bg-amber-500/15 text-amber-300'
                : 'border-white/10 bg-white/[0.04] hover:bg-white/[0.08] text-slate-300'
            }`}
          >
            <Eye className="w-3 h-3" />
            <span>{rotateMode ? 'Drag Active' : '360° Drag'}</span>
          </button>
        </div>
      </header>

      {/* Centerpiece Interactive 3D iPhone Duo Hardware */}
      <div className="relative z-10 flex-1 flex items-center justify-center w-full my-2">
        <IPhoneDuoHardware
          foldProgress={foldProgress}
          onDragFoldProgress={handleDragFoldProgress}
          onDragFoldEnd={handleDragFoldEnd}
          onToggleFold={handleToggleFold}
          onPowerShortPress={handlePowerShortPress}
          onPowerLongPress={handlePowerLongPress}
          onVolumeUp={() => handleVolumeStep(10)}
          onVolumeDown={() => handleVolumeStep(-10)}
          onSilentToggle={handleSilentToggle}
          flashlightOn={system.flashlightOn}
          brightness={system.brightness}
          isPoweredOn={system.isPoweredOn}
          isAsleep={system.isAsleep}
          reflectionIntensity={settings.reflectionIntensity}
          wallpaper={settings.wallpaper}
          darkMode={settings.darkMode}
          orbitTilt={orbitTilt}
          isDraggingFold={isDraggingFold}
          scale={scale}
          outerScreen={outerScreen}
          innerScreen={innerScreen}
        />
      </div>

      {/* Bottom Hardware, Display Switcher & Fold Controls */}
      <footer className="relative z-20 w-full max-w-3xl flex flex-col items-center gap-2">
        <div className="w-full rounded-2xl border border-white/10 bg-[#10141D]/88 backdrop-blur-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-2xl">
          {/* Explicit Display Switcher (5.4" Outer vs 7.6" Inner) */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.06] border border-white/10 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (isBackView) setOrbitTilt({ x: 0, y: 0 });
                animateFoldTo(0);
              }}
              data-testid="switch-outer-display"
              className={`px-2.5 py-1 rounded-lg text-[11.5px] font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                foldProgress < 0.5
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>5.4″ Outer</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (isBackView) setOrbitTilt({ x: 0, y: 0 });
                animateFoldTo(1);
              }}
              data-testid="switch-inner-display"
              className={`px-2.5 py-1 rounded-lg text-[11.5px] font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                foldProgress >= 0.5
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Tablet className="w-3.5 h-3.5" />
              <span>7.6″ Inner</span>
            </button>
          </div>

          {/* Continuous Hinge Angle Scrubber */}
          <div className="flex-1 min-w-[140px] flex items-center gap-2.5">
            <span className="text-[11px] text-slate-400 tabular-nums w-8 text-right">
              {foldDegrees}°
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(foldProgress * 100)}
              onChange={(e) => {
                const next = Number(e.target.value) / 100;
                foldMotion.stop();
                foldMotion.set(next);
              }}
              aria-label="Hinge fold angle"
              data-testid="fold-slider"
              className="flex-1 accent-sky-400 cursor-pointer h-1.5"
            />
            <button
              type="button"
              onClick={() => animateFoldTo(0.62)}
              className="hidden sm:inline-flex px-2 py-1 rounded-lg text-[11px] font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              Book 112°
            </button>
          </div>

          {/* Hardware Action Triggers: Control Centre, Lock, Reset 3D */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setNotificationCentreOpen(false);
                setControlCentreOpen((v) => !v);
              }}
              className="px-2.5 py-1 rounded-lg border border-white/10 text-[11px] font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              Control Centre
            </button>
            <button
              type="button"
              onClick={handlePowerShortPress}
              title="Side Button (Lock / Wake)"
              aria-label="Side button lock or wake"
              className="p-1.5 rounded-lg border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setRotateMode(false);
                setOrbitTilt({ x: 0, y: 0 });
                setControlCentreOpen(false);
                setNotificationCentreOpen(false);
                setAppSwitcherOpen(false);
                setPowerMenuOpen(false);
              }}
              title="Reset 3D angle & menus"
              aria-label="Reset 3D view"
              className="p-1.5 rounded-lg border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <p className="text-[11px] text-slate-500 text-center">
          Click/drag the titanium hinge or press <span className="text-slate-300 font-code">Space</span> to fold ·{' '}
          Drag background to rotate 360° ·{' '}
          <span className="text-slate-300 font-code">P</span> power ·{' '}
          <span className="text-slate-300 font-code">↑/↓</span> volume ·{' '}
          <span className="text-slate-300 font-code">Esc</span> home
        </p>
      </footer>
    </main>
  );
}
