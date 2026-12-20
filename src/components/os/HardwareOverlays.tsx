import React from 'react';
import { Power, Volume2, VolumeX } from 'lucide-react';

interface VolumeHudProps {
  visible: boolean;
  volume: number;
  silentMode: boolean;
}

export const VolumeHud: React.FC<VolumeHudProps> = ({
  visible,
  volume,
  silentMode,
}) => {
  if (!visible) return null;

  return (
    <div
      data-testid="volume-hud"
      className="pointer-events-none absolute left-3 top-28 z-50 flex flex-col items-center gap-1.5 rounded-full bg-black/75 backdrop-blur-xl border border-white/20 px-1.5 py-2.5 shadow-2xl"
    >
      <div className="w-2 h-24 rounded-full bg-white/20 overflow-hidden flex flex-col justify-end">
        <div
          className="w-full bg-white rounded-full transition-all duration-150"
          style={{ height: `${volume}%` }}
        />
      </div>
      {volume === 0 || silentMode ? (
        <VolumeX className="w-3.5 h-3.5 text-rose-300" />
      ) : (
        <Volume2 className="w-3.5 h-3.5 text-white" />
      )}
      <span className="text-[9.5px] font-semibold tabular-nums text-white/90">
        {volume}%
      </span>
    </div>
  );
};

interface PowerMenuProps {
  visible: boolean;
  onPowerOff: () => void;
  onLockNow: () => void;
  onCancel: () => void;
}

export const PowerMenuOverlay: React.FC<PowerMenuProps> = ({
  visible,
  onPowerOff,
  onLockNow,
  onCancel,
}) => {
  if (!visible) return null;

  return (
    <div
      data-testid="power-menu"
      className="absolute inset-0 z-50 bg-black/80 backdrop-blur-2xl flex flex-col items-center justify-between p-6 text-white select-none"
    >
      <div className="pt-8 text-center space-y-2">
        <div className="w-12 h-12 rounded-full bg-rose-500/20 border border-rose-400/40 flex items-center justify-center mx-auto">
          <Power className="w-5 h-5 text-rose-400" />
        </div>
        <div className="text-[15px] font-semibold">Power Options</div>
        <p className="text-[11.5px] text-white/65 max-w-[220px]">
          Choose to power off iPhone Duo or lock the active display.
        </p>
      </div>

      <div className="w-full max-w-[240px] space-y-2.5">
        <button
          type="button"
          onClick={onPowerOff}
          className="w-full py-2.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-[12.5px] font-semibold transition-colors"
        >
          Power Off
        </button>
        <button
          type="button"
          onClick={onLockNow}
          className="w-full py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-[12.5px] font-medium transition-colors"
        >
          Lock Screen
        </button>
      </div>

      <button
        type="button"
        onClick={onCancel}
        className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-[12px] font-semibold flex items-center justify-center transition-colors"
        aria-label="Cancel power menu"
      >
        ✕
      </button>
    </div>
  );
};

interface ScreenOffOverlayProps {
  isPoweredOn: boolean;
  isBooting: boolean;
  isAsleep: boolean;
  onTapWake: () => void;
}

export const ScreenOffOverlay: React.FC<ScreenOffOverlayProps> = ({
  isPoweredOn,
  isBooting,
  isAsleep,
  onTapWake,
}) => {
  if (isPoweredOn && !isBooting && !isAsleep) return null;

  return (
    <button
      type="button"
      onClick={onTapWake}
      data-testid="screen-off-overlay"
      aria-label={isPoweredOn ? 'Tap to wake display' : 'Press power or tap to boot'}
      className="absolute inset-0 z-50 bg-black flex flex-col items-center justify-center text-white select-none cursor-pointer"
    >
      {isBooting ? (
        <div className="flex flex-col items-center gap-3 animate-pulse">
          <div className="w-10 h-10 rounded-full border-2 border-white/80 flex items-center justify-center">
            <div className="w-3 h-3 rounded-full bg-white" />
          </div>
          <span className="text-[11px] text-white/60 tracking-widest">iPHONE DUO</span>
        </div>
      ) : !isPoweredOn ? (
        <span className="text-[11px] text-white/30">Powered Off · Tap or Press Side Button</span>
      ) : (
        <span className="text-[11px] text-white/25">Display Asleep · Tap to Wake</span>
      )}
    </button>
  );
};
