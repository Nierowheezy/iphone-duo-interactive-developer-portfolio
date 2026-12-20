import React, { useState } from 'react';
import {
  BellOff,
  Bluetooth,
  Camera,
  Flashlight,
  Moon,
  Pause,
  Plane,
  Play,
  Radio,
  Sun,
  Tablet,
  Volume2,
  Wifi,
  X,
} from 'lucide-react';
import { AppId, DeviceSystemState } from '../../types/portfolio';
import { usePointerGesture } from '../../utils/gestures';

interface ControlCentreProps {
  system: DeviceSystemState;
  darkMode: boolean;
  isUnfolded: boolean;
  onUpdateSystem: (patch: Partial<DeviceSystemState>) => void;
  onToggleDarkMode: () => void;
  onToggleFold: () => void;
  onOpenApp: (appId: AppId) => void;
  onClose: () => void;
}

export const ControlCentre: React.FC<ControlCentreProps> = ({
  system,
  darkMode,
  isUnfolded,
  onUpdateSystem,
  onToggleDarkMode,
  onToggleFold,
  onOpenApp,
  onClose,
}) => {
  const [dragY, setDragY] = useState(0);

  const swipeDismiss = usePointerGesture({
    swipeMinDistance: 36,
    swipeMinVelocity: 0.3,
    onMove: ({ dy }) => {
      if (dy < -10) setDragY(dy);
    },
    onEnd: ({ direction, dy, vy }) => {
      if (direction === 'up' || dy <= -48 || vy <= -0.35) {
        onClose();
      } else {
        setDragY(0);
      }
    },
    onCancel: () => setDragY(0),
  });

  return (
    <div
      onClick={onClose}
      onPointerDown={swipeDismiss.onPointerDown}
      onClickCapture={swipeDismiss.onClickCapture}
      data-testid="control-centre"
      style={{
        touchAction: 'none',
        transform: `translateY(${dragY * 0.65}px)`,
        opacity: Math.max(0.35, 1 + dragY / 260),
        transition: dragY === 0 ? 'transform 200ms cubic-bezier(0.16,1,0.3,1), opacity 200ms' : 'none',
      }}
      className="absolute inset-0 z-50 bg-black/55 backdrop-blur-2xl flex flex-col justify-between p-4 text-white select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`mx-auto w-full ${isUnfolded ? 'max-w-lg pt-3' : 'pt-4'} space-y-3`}
      >
        <div className="flex items-center justify-between px-1">
          <span className="text-[12px] font-semibold tracking-tight text-white/85">
            Control Centre
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Control Centre"
            className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Connectivity + Now Playing Top Row */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* 2x2 Connectivity Tile */}
          <div className="rounded-[22px] bg-white/10 border border-white/12 p-2.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                const nextAir = !system.airplaneMode;
                onUpdateSystem({
                  airplaneMode: nextAir,
                  wifiEnabled: nextAir ? false : true,
                });
              }}
              aria-label="Toggle Airplane Mode"
              className={`aspect-square rounded-full flex items-center justify-center transition-colors ${
                system.airplaneMode
                  ? 'bg-amber-500 text-white'
                  : 'bg-white/15 hover:bg-white/25 text-white'
              }`}
            >
              <Plane className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateSystem({
                  wifiEnabled: !system.wifiEnabled,
                  airplaneMode: false,
                })
              }
              aria-label="Toggle Wi-Fi"
              className={`aspect-square rounded-full flex items-center justify-center transition-colors ${
                system.wifiEnabled && !system.airplaneMode
                  ? 'bg-sky-500 text-white'
                  : 'bg-white/15 hover:bg-white/25 text-white/70'
              }`}
            >
              <Wifi className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateSystem({ bluetoothEnabled: !system.bluetoothEnabled })
              }
              aria-label="Toggle Bluetooth"
              className={`aspect-square rounded-full flex items-center justify-center transition-colors ${
                system.bluetoothEnabled
                  ? 'bg-blue-500 text-white'
                  : 'bg-white/15 hover:bg-white/25 text-white/70'
              }`}
            >
              <Bluetooth className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateSystem({ airplaneMode: !system.airplaneMode })
              }
              aria-label="Toggle Cellular"
              className={`aspect-square rounded-full flex items-center justify-center transition-colors ${
                !system.airplaneMode
                  ? 'bg-emerald-500 text-white'
                  : 'bg-white/15 hover:bg-white/25 text-white/70'
              }`}
            >
              <Radio className="w-4 h-4" />
            </button>
          </div>

          {/* Media Now Playing Tile */}
          <div className="rounded-[22px] bg-white/10 border border-white/12 p-3 flex flex-col justify-between">
            <div>
              <div className="text-[10.5px] text-white/60">Aether Studio</div>
              <div className="text-[12.5px] font-semibold truncate mt-0.5">
                Night Sky Nocturne
              </div>
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-[10px] text-sky-300 font-medium">
                {system.isPlayingAudio ? 'Playing' : 'Paused'}
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdateSystem({ isPlayingAudio: !system.isPlayingAudio })
                }
                aria-label={system.isPlayingAudio ? 'Pause audio' : 'Play audio'}
                className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
              >
                {system.isPlayingAudio ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4 ml-0.5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Brightness & Volume Sliders */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-[20px] bg-white/10 border border-white/12 p-3 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-white/80">
              <span className="flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5" />
                Brightness
              </span>
              <span className="tabular-nums">{system.brightness}%</span>
            </div>
            <input
              type="range"
              min={25}
              max={100}
              value={system.brightness}
              onChange={(e) =>
                onUpdateSystem({ brightness: Number(e.target.value) })
              }
              aria-label="Screen Brightness"
              className="w-full accent-white cursor-pointer h-1.5"
            />
          </div>

          <div className="rounded-[20px] bg-white/10 border border-white/12 p-3 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-white/80">
              <span className="flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5" />
                Volume
              </span>
              <span className="tabular-nums">{system.volume}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={system.volume}
              onChange={(e) =>
                onUpdateSystem({ volume: Number(e.target.value) })
              }
              aria-label="System Volume"
              className="w-full accent-white cursor-pointer h-1.5"
            />
          </div>
        </div>

        {/* Quick Hardware & System Toggles */}
        <div className="grid grid-cols-5 gap-2">
          <button
            type="button"
            onClick={() =>
              onUpdateSystem({ flashlightOn: !system.flashlightOn })
            }
            aria-label="Toggle Flashlight"
            className={`rounded-2xl py-3 flex flex-col items-center gap-1 border transition-colors ${
              system.flashlightOn
                ? 'bg-white text-slate-900 border-white'
                : 'bg-white/10 hover:bg-white/20 text-white border-white/12'
            }`}
          >
            <Flashlight className="w-4 h-4" />
            <span className="text-[10px] font-medium">Torch</span>
          </button>

          <button
            type="button"
            onClick={() => onUpdateSystem({ silentMode: !system.silentMode })}
            aria-label="Toggle Silent Mode"
            className={`rounded-2xl py-3 flex flex-col items-center gap-1 border transition-colors ${
              system.silentMode
                ? 'bg-rose-500 text-white border-rose-400'
                : 'bg-white/10 hover:bg-white/20 text-white border-white/12'
            }`}
          >
            <BellOff className="w-4 h-4" />
            <span className="text-[10px] font-medium">Silent</span>
          </button>

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label="Toggle Appearance"
            className={`rounded-2xl py-3 flex flex-col items-center gap-1 border transition-colors ${
              darkMode
                ? 'bg-indigo-500/80 text-white border-indigo-400/50'
                : 'bg-white text-slate-900 border-white'
            }`}
          >
            <Moon className="w-4 h-4" />
            <span className="text-[10px] font-medium">
              {darkMode ? 'Dark' : 'Light'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenApp('camera');
            }}
            aria-label="Open Camera"
            className="rounded-2xl py-3 flex flex-col items-center gap-1 bg-white/10 hover:bg-white/20 border border-white/12 text-white transition-colors"
          >
            <Camera className="w-4 h-4" />
            <span className="text-[10px] font-medium">Camera</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onToggleFold();
            }}
            aria-label="Toggle Fold State"
            className="rounded-2xl py-3 flex flex-col items-center gap-1 bg-white/10 hover:bg-white/20 border border-white/12 text-sky-300 transition-colors"
          >
            <Tablet className="w-4 h-4" />
            <span className="text-[10px] font-medium">
              {isUnfolded ? 'Fold' : 'Unfold'}
            </span>
          </button>
        </div>

        <div className="rounded-2xl bg-white/[0.06] border border-white/10 px-3.5 py-2 flex items-center justify-between text-[11px] text-white/75">
          <span>
            {system.airplaneMode
              ? 'Airplane Mode On'
              : system.wifiEnabled
                ? 'Wi-Fi · Studio 6E'
                : 'Wi-Fi Off'}
          </span>
          <span className="tabular-nums">Battery 94%</span>
        </div>
      </div>

      <div className="flex justify-center pb-1">
        <button
          type="button"
          onClick={onClose}
          className="w-28 h-1 rounded-full bg-white/60 hover:bg-white transition-colors"
          aria-label="Dismiss Control Centre"
        />
      </div>
    </div>
  );
};
