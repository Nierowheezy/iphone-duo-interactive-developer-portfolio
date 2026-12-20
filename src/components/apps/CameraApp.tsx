import React, { useState } from 'react';
import { RefreshCw, Zap } from 'lucide-react';
import { ASSETS } from '../../data/portfolioData';
import { AppId, PhotoItem } from '../../types/portfolio';

interface CameraAppProps {
  layout: 'compact' | 'expanded';
  flashlightOn: boolean;
  onToggleFlashlight: () => void;
  onCapturePhoto: (photo: PhotoItem) => void;
  onNavigateApp: (appId: AppId) => void;
  lastCapturedImage?: string;
}

const SCENES = [
  {
    label: 'Kyoto Rain Study',
    location: 'Kyoto, Japan',
    image: ASSETS.photoKyoto,
    lens: 'Summicron 35mm',
  },
  {
    label: 'Concrete Pavilion',
    location: 'Naoshima, Japan',
    image: ASSETS.photoConcrete,
    lens: '24mm Wide f/1.6',
  },
  {
    label: 'Studio Hardware Bench',
    location: 'San Francisco Studio',
    image: ASSETS.projectAcoustics,
    lens: '48MP Macro f/1.8',
  },
];

export const CameraApp: React.FC<CameraAppProps> = ({
  layout,
  flashlightOn,
  onToggleFlashlight,
  onCapturePhoto,
  onNavigateApp,
  lastCapturedImage,
}) => {
  const [zoom, setZoom] = useState<'0.5×' | '1×' | '2×'>('1×');
  const [mode, setMode] = useState<'PHOTO' | 'PORTRAIT' | 'STUDIO'>('PHOTO');
  const [frontCamera, setFrontCamera] = useState(false);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [shutterFlash, setShutterFlash] = useState(false);

  const activeScene = frontCamera
    ? {
        label: 'Front TrueDepth Portrait',
        location: 'San Francisco, CA',
        image: ASSETS.developerPortrait,
        lens: '18MP Center Stage',
      }
    : SCENES[sceneIdx];

  const zoomScale = zoom === '0.5×' ? 1 : zoom === '1×' ? 1.12 : 1.32;

  const handleShutter = () => {
    setShutterFlash(true);
    setTimeout(() => setShutterFlash(false), 160);

    const captured: PhotoItem = {
      id: `capture-${Date.now()}`,
      title: `${activeScene.label} (${mode.toLowerCase()})`,
      album: 'Studio',
      date: 'Just now',
      location: activeScene.location,
      camera: 'iPhone Duo 2026',
      lens: `${activeScene.lens} · ${zoom}`,
      settings: mode === 'PORTRAIT' ? 'f/1.8 · 1/120s · ISO 80' : 'f/1.6 · 1/250s · ISO 64',
      image: activeScene.image,
    };
    onCapturePhoto(captured);
  };

  return (
    <div className="h-full bg-black text-white flex flex-col justify-between select-none">
      {/* Top Camera Toolbar */}
      <div className="px-4 py-2.5 flex items-center justify-between text-[11.5px]">
        <button
          type="button"
          onClick={onToggleFlashlight}
          aria-label="Toggle Flash"
          className={`flex items-center gap-1 px-2.5 py-1 rounded-full border transition-colors ${
            flashlightOn
              ? 'bg-amber-400 text-black border-amber-300 font-semibold'
              : 'bg-white/10 text-white border-white/15'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>{flashlightOn ? 'On' : 'Auto'}</span>
        </button>

        {!frontCamera && (
          <button
            type="button"
            onClick={() => setSceneIdx((i) => (i + 1) % SCENES.length)}
            className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-medium transition-colors"
          >
            Scene: {activeScene.label}
          </button>
        )}

        <span className="font-code text-[11px] text-white/65 tabular-nums">
          {layout === 'expanded' ? '48MP RAW' : '24MP'}
        </span>
      </div>

      {/* Live Viewfinder */}
      <div className="relative flex-1 min-h-0 mx-3 rounded-2xl overflow-hidden border border-white/10 bg-zinc-950">
        <img
          src={activeScene.image}
          alt={activeScene.label}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-300"
          style={{
            transform: `scale(${zoomScale})`,
            filter: mode === 'STUDIO' ? 'contrast(1.1) saturate(0.85)' : undefined,
          }}
        />

        {/* Subtle Rule-of-Thirds Grid */}
        <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-25">
          <div className="border-r border-b border-white/40" />
          <div className="border-r border-b border-white/40" />
          <div className="border-b border-white/40" />
          <div className="border-r border-b border-white/40" />
          <div className="border-r border-b border-white/40" />
          <div className="border-b border-white/40" />
          <div className="border-r border-white/40" />
          <div className="border-r border-white/40" />
          <div />
        </div>

        {/* Zoom Pills */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/55 backdrop-blur-md rounded-full px-2 py-1 border border-white/15">
          {(['0.5×', '1×', '2×'] as const).map((z) => (
            <button
              key={z}
              type="button"
              onClick={() => setZoom(z)}
              className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold tabular-nums transition-colors ${
                zoom === z
                  ? 'bg-amber-400 text-black'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              {z}
            </button>
          ))}
        </div>

        {/* Shutter Flash Overlay */}
        {shutterFlash && (
          <div className="pointer-events-none absolute inset-0 bg-white/85" />
        )}
      </div>

      {/* Mode Switcher + Shutter Bar */}
      <div className="px-5 py-3 space-y-3">
        <div className="flex items-center justify-center gap-4 text-[11px] font-semibold tracking-wider">
          {(['PHOTO', 'PORTRAIT', 'STUDIO'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`transition-colors ${
                mode === m ? 'text-amber-400' : 'text-white/55 hover:text-white'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between">
          {/* Last Captured Thumbnail -> Opens Photos */}
          <button
            type="button"
            onClick={() => onNavigateApp('photos')}
            aria-label="Open Photos library"
            className="w-11 h-11 rounded-xl overflow-hidden border border-white/25 bg-zinc-900 shrink-0"
          >
            <img
              src={lastCapturedImage ?? activeScene.image}
              alt="Last photo"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </button>

          {/* Shutter Button */}
          <button
            type="button"
            onClick={handleShutter}
            aria-label="Take Photo"
            data-testid="camera-shutter"
            className="w-16 h-16 rounded-full border-4 border-white p-1 flex items-center justify-center active:scale-90 transition-transform"
          >
            <div className="w-full h-full rounded-full bg-white" />
          </button>

          {/* Flip Camera */}
          <button
            type="button"
            onClick={() => setFrontCamera((v) => !v)}
            aria-label="Switch front or rear camera"
            className="w-11 h-11 rounded-full bg-white/12 hover:bg-white/22 flex items-center justify-center transition-colors shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
