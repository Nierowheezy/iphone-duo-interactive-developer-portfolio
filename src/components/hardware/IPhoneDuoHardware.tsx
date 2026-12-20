import React, { useRef, useState } from 'react';
import { ASSETS } from '../../data/portfolioData';
import { WallpaperId } from '../../types/portfolio';

export const WING_WIDTH = 340;
export const WING_HEIGHT = 610;
export const BEZEL_PAD = 10;
export const OUTER_RADIUS = 38;
export const INNER_RADIUS = 30;
export const WING_THICKNESS = 9;

interface IPhoneDuoHardwareProps {
  foldProgress: number; // 0 = folded (0deg), 1 = unfolded (180deg)
  onDragFoldProgress: (nextProgress: number) => void;
  onDragFoldEnd: (finalProgress: number) => void;
  onToggleFold: () => void;
  onPowerShortPress: () => void;
  onPowerLongPress: () => void;
  onVolumeUp: () => void;
  onVolumeDown: () => void;
  onSilentToggle: () => void;
  flashlightOn: boolean;
  brightness: number; // 20 to 100
  isPoweredOn: boolean;
  isAsleep: boolean;
  reflectionIntensity: number;
  wallpaper: WallpaperId;
  darkMode: boolean;
  orbitTilt: { x: number; y: number };
  isDraggingFold: boolean;
  scale: number;
  outerScreen: React.ReactNode;
  innerScreen: React.ReactNode;
}

function getWallpaperSrc(wallpaper: WallpaperId) {
  if (wallpaper === 'titanium-dawn') return ASSETS.wallpaperTitaniumDawn;
  return ASSETS.wallpaperNightSky;
}

export const IPhoneDuoHardware: React.FC<IPhoneDuoHardwareProps> = ({
  foldProgress,
  onDragFoldProgress,
  onDragFoldEnd,
  onToggleFold,
  onPowerShortPress,
  onPowerLongPress,
  onVolumeUp,
  onVolumeDown,
  onSilentToggle,
  flashlightOn,
  brightness,
  isPoweredOn,
  isAsleep,
  reflectionIntensity,
  wallpaper,
  darkMode,
  orbitTilt,
  isDraggingFold,
  scale,
  outerScreen,
  innerScreen,
}) => {
  const dragStartRef = useRef<{ startX: number; startProgress: number; moved: boolean } | null>(null);
  const powerHoldTimerRef = useRef<number | null>(null);
  const powerLongTriggeredRef = useRef(false);
  const [pointerGloss, setPointerGloss] = useState({ x: 30, y: 20 });

  const p = Math.max(0, Math.min(1, foldProgress));
  const leftWingDeg = (1 - p) * 180;
  const centerShiftX = -(1 - p) * (WING_WIDTH / 2);

  // Subtle physical lift during mid-fold
  const midLift = Math.sin(p * Math.PI);
  const dynamicPitch = orbitTilt.x + midLift * 6;
  const dynamicYaw = orbitTilt.y - midLift * 14;

  // Determine whether camera is looking at front (+Z) or back (-Z)
  const normYaw = ((dynamicYaw % 360) + 360) % 360;
  const isViewingBack = normYaw > 90 && normYaw < 270;

  const isSettledUnfolded = p > 0.965;
  // Outer cover display is interactive when folded (front view) OR when unfolded and viewing back
  const isOuterInteractive = (!isViewingBack && p < 0.45) || (isViewingBack && isSettledUnfolded);
  const isInnerInteractive = !isViewingBack && isSettledUnfolded;

  const wallpaperSrc = getWallpaperSrc(wallpaper);
  const screenBrightnessFilter =
    !isPoweredOn || isAsleep ? 1 : 0.45 + (brightness / 100) * 0.55;

  const handleHingePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    const startX = e.clientX;
    const startProgress = p;
    dragStartRef.current = { startX, startProgress, moved: false };

    const onWinMove = (ev: PointerEvent) => {
      if (!dragStartRef.current) return;
      const dx = ev.clientX - dragStartRef.current.startX;
      if (Math.abs(dx) > 4) {
        dragStartRef.current.moved = true;
      }
      const delta = -dx / (230 * scale);
      const next = Math.max(0, Math.min(1, dragStartRef.current.startProgress + delta));
      onDragFoldProgress(next);
    };

    const onWinUp = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', onWinMove);
      window.removeEventListener('pointerup', onWinUp);
      window.removeEventListener('pointercancel', onWinUp);
      if (!dragStartRef.current) return;
      const wasTap = !dragStartRef.current.moved;
      const dx = ev.clientX - dragStartRef.current.startX;
      const delta = -dx / (230 * scale);
      const next = Math.max(0, Math.min(1, dragStartRef.current.startProgress + delta));
      dragStartRef.current = null;
      if (wasTap) {
        onToggleFold();
      } else {
        onDragFoldEnd(next);
      }
    };

    window.addEventListener('pointermove', onWinMove);
    window.addEventListener('pointerup', onWinUp);
    window.addEventListener('pointercancel', onWinUp);
  };

  const handleHingePointerMove = (_e: React.PointerEvent) => {
    // Handled via window pointermove during active drag
  };

  const handleHingePointerUp = (_e: React.PointerEvent) => {
    // Handled via window pointerup during active drag
  };

  // Power button short vs long press
  const handlePowerPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    powerLongTriggeredRef.current = false;
    if (powerHoldTimerRef.current) {
      window.clearTimeout(powerHoldTimerRef.current);
    }
    powerHoldTimerRef.current = window.setTimeout(() => {
      powerLongTriggeredRef.current = true;
      onPowerLongPress();
    }, 550);
  };

  const handlePowerPointerUp = (e: React.PointerEvent) => {
    e.stopPropagation();
    if (powerHoldTimerRef.current) {
      window.clearTimeout(powerHoldTimerRef.current);
      powerHoldTimerRef.current = null;
    }
    if (!powerLongTriggeredRef.current) {
      onPowerShortPress();
    }
  };

  const handlePowerPointerLeave = () => {
    if (powerHoldTimerRef.current) {
      window.clearTimeout(powerHoldTimerRef.current);
      powerHoldTimerRef.current = null;
    }
  };

  const handleStageMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPointerGloss({ x, y });
  };

  return (
    <div
      onPointerMove={handleStageMove}
      className="relative flex items-center justify-center select-none"
      style={{
        width: `${(WING_WIDTH * 2 + BEZEL_PAD * 2) * scale}px`,
        height: `${(WING_HEIGHT + BEZEL_PAD * 2) * scale}px`,
      }}
    >
      {/* Ground studio contact shadow */}
      <div
        className="pointer-events-none absolute -bottom-8 rounded-full blur-2xl transition-all duration-300"
        style={{
          width: `${(WING_WIDTH * (1 + p) + 60) * scale}px`,
          height: `${44 * scale}px`,
          background:
            'radial-gradient(ellipse at center, rgba(0,0,0,0.72) 0%, rgba(12,18,30,0.38) 45%, transparent 75%)',
          transform: `translateY(${10 * scale}px)`,
        }}
      />

      {/* Scaled Logical Hardware Wrapper */}
      <div
        className="relative preserve-3d"
        style={{
          width: `${WING_WIDTH * 2}px`,
          height: `${WING_HEIGHT}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
          perspective: '2200px',
        }}
      >
        {/* Centered 3D Foldable Assembly */}
        <div
          className="relative w-full h-full preserve-3d"
          style={{
            transform: `translateX(${centerShiftX}px) rotateX(${dynamicPitch}deg) rotateY(${dynamicYaw}deg)`,
            transition: isDraggingFold ? 'none' : 'transform 80ms linear',
          }}
        >
          {/* ================= RIGHT WING (Stationary Anchor Half: x = [340, 680]) ================= */}
          <div
            className="absolute top-0 preserve-3d"
            style={{
              left: `${WING_WIDTH}px`,
              width: `${WING_WIDTH}px`,
              height: `${WING_HEIGHT}px`,
            }}
          >
            {/* Front Face: Inner Right OLED Half */}
            <div
              className="absolute inset-0 backface-hidden overflow-hidden titanium-frame titanium-bevel"
              style={{
                borderTopRightRadius: `${OUTER_RADIUS}px`,
                borderBottomRightRadius: `${OUTER_RADIUS}px`,
                borderTopLeftRadius: '2px',
                borderBottomLeftRadius: '2px',
                paddingTop: `${BEZEL_PAD}px`,
                paddingBottom: `${BEZEL_PAD}px`,
                paddingRight: `${BEZEL_PAD}px`,
                paddingLeft: '0px',
                boxShadow: '0 28px 65px rgba(0,0,0,0.55)',
              }}
            >
              <div
                className="relative w-full h-full overflow-hidden bg-black"
                style={{
                  borderTopRightRadius: `${INNER_RADIUS}px`,
                  borderBottomRightRadius: `${INNER_RADIUS}px`,
                  opacity: p > 0.16 ? 1 : 0,
                }}
              >
                {wallpaper === 'obsidian' ? (
                  <div className="absolute inset-0 bg-[#05070B]" />
                ) : (
                  <img
                    src={wallpaperSrc}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-[200%] max-w-none h-full object-cover -left-full pointer-events-none"
                  />
                )}
                <div
                  className={`absolute inset-0 transition-opacity duration-200 ${
                    darkMode ? 'bg-black/28' : 'bg-white/10'
                  }`}
                />

                {!isSettledUnfolded && (
                  <div className="absolute inset-0 flex flex-col justify-between p-6 text-white/85 pointer-events-none">
                    <div className="flex items-center justify-end text-[11px] font-medium opacity-75">
                      <span>7.6″ ProMotion</span>
                    </div>
                    <div className="my-auto rounded-2xl border border-white/10 bg-black/25 backdrop-blur-md p-4">
                      <div className="text-[11px] text-sky-300 font-medium">Continuity Active</div>
                      <div className="text-sm font-semibold mt-0.5">Expanded Tablet Canvas</div>
                    </div>
                    <div className="h-1 w-24 mx-auto rounded-full bg-white/30" />
                  </div>
                )}

                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    opacity: reflectionIntensity * 0.35,
                    background: `radial-gradient(circle at ${pointerGloss.x}% ${pointerGloss.y}%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.03) 42%, transparent 72%)`,
                  }}
                />
              </div>
            </div>

            {/* Rear Backplate: Night Sky Titanium + Dual Camera Plateau + LED Flash */}
            <div
              className="absolute inset-0 backface-hidden titanium-frame titanium-bevel"
              style={{
                transform: `translateZ(-${WING_THICKNESS}px) rotateY(180deg)`,
                borderTopLeftRadius: `${OUTER_RADIUS}px`,
                borderBottomLeftRadius: `${OUTER_RADIUS}px`,
                borderTopRightRadius: '4px',
                borderBottomRightRadius: '4px',
              }}
            >
              <div
                className="absolute inset-[4px] overflow-hidden"
                style={{
                  borderTopLeftRadius: `${OUTER_RADIUS - 3}px`,
                  borderBottomLeftRadius: `${OUTER_RADIUS - 3}px`,
                  background:
                    'linear-gradient(155deg, #171D28 0%, #0E121A 52%, #192130 100%)',
                }}
              >
                {/* Milled Night Sky Titanium Camera Plateau */}
                <div className="absolute top-6 left-6 w-[118px] h-[118px] rounded-[28px] bg-gradient-to-br from-[#273042] to-[#121620] border border-white/20 shadow-[0_10px_24px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.22)] p-3 flex flex-col justify-between">
                  <div className="flex items-start justify-between">
                    {/* Main Wide 48MP Lens */}
                    <div className="w-11 h-11 rounded-full bg-[#080B10] border-2 border-[#47556E] shadow-inner flex items-center justify-center">
                      <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-sky-950 via-indigo-900 to-sky-400/60 ring-1 ring-white/15" />
                    </div>
                    {/* True Tone Flash (lights up when flashlightOn is true!) */}
                    <div
                      className={`w-4 h-4 rounded-full border mt-1 mr-1 transition-all duration-200 ${
                        flashlightOn
                          ? 'bg-amber-100 border-white shadow-[0_0_24px_8px_rgba(254,243,199,0.85)]'
                          : 'bg-amber-100/70 border-white/25'
                      }`}
                    />
                  </div>
                  <div className="flex items-end justify-between">
                    {/* LiDAR Scanner */}
                    <div className="w-4 h-4 rounded-full bg-[#06080C] border border-white/15 ml-1 mb-1" />
                    {/* Ultra Wide / Telephoto Lens */}
                    <div className="w-11 h-11 rounded-full bg-[#080B10] border-2 border-[#47556E] shadow-inner flex items-center justify-center">
                      <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-slate-950 via-sky-900 to-cyan-300/45 ring-1 ring-white/15" />
                    </div>
                  </div>
                </div>

                {/* Subtle Rear Emblem */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-8 h-8 rounded-full border border-white/10 bg-white/[0.03] flex items-center justify-center">
                    <div className="w-3 h-3 rounded-full bg-white/[0.05]" />
                  </div>
                </div>

                {/* MagSafe / Titanium Accent Ring */}
                <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 rounded-full border border-white/[0.05]" />
                <div className="pointer-events-none absolute bottom-6 inset-x-0 text-center text-[9.5px] tracking-widest text-white/25 font-medium">
                  iPHONE DUO · GRADE 5 TITANIUM
                </div>
              </div>
            </div>

            {/* Right Wing 3D Perimeter Side Walls */}
            <div
              className="pointer-events-none absolute top-[34px] bottom-[34px] right-0 titanium-hinge"
              style={{
                width: `${WING_THICKNESS}px`,
                transformOrigin: 'right center',
                transform: 'rotateY(90deg)',
              }}
            />
            <div
              className="pointer-events-none absolute left-0 right-[34px] top-0 titanium-hinge"
              style={{
                height: `${WING_THICKNESS}px`,
                transformOrigin: 'top center',
                transform: 'rotateX(-90deg)',
              }}
            />
            <div
              className="pointer-events-none absolute left-0 right-[34px] bottom-0 titanium-hinge"
              style={{
                height: `${WING_THICKNESS}px`,
                transformOrigin: 'bottom center',
                transform: 'rotateX(90deg)',
              }}
            />

            {/* PHYSICAL POWER / SIDE BUTTON (Right Rail, independent of folding) */}
            <button
              type="button"
              onPointerDown={handlePowerPointerDown}
              onPointerUp={handlePowerPointerUp}
              onPointerLeave={handlePowerPointerLeave}
              onClick={(e) => {
                e.stopPropagation();
              }}
              title="Side Button — Short press: Lock / Wake · Hold: Power menu"
              aria-label="Power Side Button"
              data-testid="power-button"
              style={{ transform: `translateZ(${isViewingBack ? -12 : 12}px)` }}
              className="absolute right-[-8px] top-[242px] w-[9px] h-[56px] rounded-r-[3px] bg-gradient-to-b from-[#556480] via-[#2C3648] to-[#171D28] border border-white/25 hover:brightness-125 active:translate-x-[-1px] transition-all cursor-pointer z-50 shadow-[2px_0_6px_rgba(0,0,0,0.6)]"
            />
          </div>

          {/* ================= CENTER NIGHT SKY TITANIUM HINGE SPINE (x = 340) ================= */}
          <div
            onPointerDown={handleHingePointerDown}
            onPointerMove={handleHingePointerMove}
            onPointerUp={handleHingePointerUp}
            title="Hinge Spine — Click or drag to fold / unfold"
            aria-label="Hinge fold control"
            data-testid="hinge-control"
            className="absolute top-[-6px] bottom-[-6px] preserve-3d cursor-grab active:cursor-grabbing z-50"
            style={{
              left: `${WING_WIDTH - 9}px`,
              width: '18px',
              transformOrigin: 'center center',
              transform: `translateZ(${(1 - p) * 2.5 - 2.5}px) rotateY(${(1 - p) * 90}deg)`,
              pointerEvents: p < 0.5 ? 'auto' : 'none',
            }}
          >
            <div className="w-full h-full rounded-[7px] titanium-hinge border border-white/20 shadow-[0_0_18px_rgba(0,0,0,0.75)] flex flex-col justify-between py-1 items-center hover:brightness-125 transition-all">
              {/* Top Interactive Hinge Cap (always clickable even when unfolded) */}
              <div
                onPointerDown={handleHingePointerDown}
                onPointerMove={handleHingePointerMove}
                onPointerUp={handleHingePointerUp}
                style={{ pointerEvents: 'auto' }}
                className="w-[14px] h-[15px] rounded-full bg-[#384359] border border-white/30 shadow-md cursor-grab active:cursor-grabbing hover:bg-sky-400/50 transition-colors"
              />
              <div className="w-[2px] h-20 rounded-full bg-sky-300/30" />
              {/* Bottom Interactive Hinge Cap (always clickable even when unfolded) */}
              <div
                onPointerDown={handleHingePointerDown}
                onPointerMove={handleHingePointerMove}
                onPointerUp={handleHingePointerUp}
                style={{ pointerEvents: 'auto' }}
                className="w-[14px] h-[15px] rounded-full bg-[#384359] border border-white/30 shadow-md cursor-grab active:cursor-grabbing hover:bg-sky-400/50 transition-colors"
              />
            </div>
          </div>

          {/* ================= LEFT WING (Hinges around x = 340) ================= */}
          <div
            className="absolute top-0 preserve-3d"
            style={{
              left: '0px',
              width: `${WING_WIDTH}px`,
              height: `${WING_HEIGHT}px`,
              transformOrigin: 'right center',
              transform: `translateZ(${(1 - p) * 1.8}px) rotateY(${leftWingDeg}deg)`,
            }}
          >
            {/* Front Face: Inner Left OLED Half */}
            <div
              className="absolute inset-0 backface-hidden overflow-hidden titanium-frame titanium-bevel"
              style={{
                borderTopLeftRadius: `${OUTER_RADIUS}px`,
                borderBottomLeftRadius: `${OUTER_RADIUS}px`,
                borderTopRightRadius: '2px',
                borderBottomRightRadius: '2px',
                paddingTop: `${BEZEL_PAD}px`,
                paddingBottom: `${BEZEL_PAD}px`,
                paddingLeft: `${BEZEL_PAD}px`,
                paddingRight: '0px',
              }}
            >
              <div
                className="relative w-full h-full overflow-hidden bg-black"
                style={{
                  borderTopLeftRadius: `${INNER_RADIUS}px`,
                  borderBottomLeftRadius: `${INNER_RADIUS}px`,
                }}
              >
                {wallpaper === 'obsidian' ? (
                  <div className="absolute inset-0 bg-[#05070B]" />
                ) : (
                  <img
                    src={wallpaperSrc}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-[200%] max-w-none h-full object-cover left-0 pointer-events-none"
                  />
                )}
                <div
                  className={`absolute inset-0 transition-opacity duration-200 ${
                    darkMode ? 'bg-black/28' : 'bg-white/10'
                  }`}
                />

                {!isSettledUnfolded && (
                  <div className="absolute inset-0 flex flex-col justify-between p-6 text-white/85 pointer-events-none">
                    <div className="flex items-center justify-between text-[11px] font-medium opacity-75">
                      <span>9:41</span>
                    </div>
                    <div className="my-auto rounded-2xl border border-white/10 bg-black/25 backdrop-blur-md p-4">
                      <div className="text-[11px] text-sky-300 font-medium">Julian Vance</div>
                      <div className="text-sm font-semibold mt-0.5">iPhone Duo Workspace</div>
                    </div>
                    <div className="h-1 w-24 mx-auto rounded-full bg-white/30" />
                  </div>
                )}

                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    opacity: reflectionIntensity * 0.35,
                    background: `radial-gradient(circle at ${pointerGloss.x}% ${pointerGloss.y}%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.03) 42%, transparent 72%)`,
                  }}
                />
              </div>
            </div>

            {/* Left Wing 3D Perimeter Side Walls */}
            <div
              className="pointer-events-none absolute top-[34px] bottom-[34px] left-0 titanium-hinge"
              style={{
                width: `${WING_THICKNESS}px`,
                transformOrigin: 'left center',
                transform: 'rotateY(-90deg)',
              }}
            />
            <div
              className="pointer-events-none absolute left-[34px] right-0 top-0 titanium-hinge"
              style={{
                height: `${WING_THICKNESS}px`,
                transformOrigin: 'top center',
                transform: 'rotateX(-90deg)',
              }}
            />
            <div
              className="pointer-events-none absolute left-[34px] right-0 bottom-0 titanium-hinge"
              style={{
                height: `${WING_THICKNESS}px`,
                transformOrigin: 'bottom center',
                transform: 'rotateX(90deg)',
              }}
            />

            {/* PHYSICAL ACTION / SILENT BUTTON & VOLUME ROCKER ON LEFT WING OUTER RAIL */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSilentToggle();
              }}
              title="Action Button — Toggle Silent Mode"
              aria-label="Action Silent Button"
              data-testid="silent-button"
              style={{ transform: `translateZ(${p < 0.5 ? (isViewingBack ? 6 : -6) : (isViewingBack ? -12 : 6)}px)` }}
              className="absolute left-[-8px] top-[104px] w-[9px] h-[26px] rounded-l-[3px] bg-gradient-to-b from-[#556480] via-[#2C3648] to-[#171D28] border border-white/25 hover:brightness-125 active:translate-x-[1px] transition-all cursor-pointer z-50 shadow-[-2px_0_6px_rgba(0,0,0,0.6)]"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onVolumeUp();
              }}
              title="Volume Up"
              aria-label="Volume Up"
              data-testid="volume-up-button"
              style={{ transform: `translateZ(${p < 0.5 ? (isViewingBack ? 6 : -6) : (isViewingBack ? -12 : 6)}px)` }}
              className="absolute left-[-8px] top-[142px] w-[9px] h-[36px] rounded-l-[3px] bg-gradient-to-b from-[#556480] via-[#2C3648] to-[#171D28] border border-white/25 hover:brightness-125 active:translate-x-[1px] transition-all cursor-pointer z-50 shadow-[-2px_0_6px_rgba(0,0,0,0.6)]"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onVolumeDown();
              }}
              title="Volume Down"
              aria-label="Volume Down"
              data-testid="volume-down-button"
              style={{ transform: `translateZ(${p < 0.5 ? (isViewingBack ? 6 : -6) : (isViewingBack ? -12 : 6)}px)` }}
              className="absolute left-[-8px] top-[186px] w-[9px] h-[36px] rounded-l-[3px] bg-gradient-to-b from-[#556480] via-[#2C3648] to-[#171D28] border border-white/25 hover:brightness-125 active:translate-x-[1px] transition-all cursor-pointer z-50 shadow-[-2px_0_6px_rgba(0,0,0,0.6)]"
            />

            {/* BACK FACE OF LEFT WING -> THE 5.4-INCH OUTER COVER DISPLAY */}
            <div
              className="absolute inset-0 backface-hidden overflow-hidden titanium-frame titanium-bevel"
              style={{
                transform: `translateZ(-${WING_THICKNESS}px) rotateY(180deg)`,
                borderRadius: `${OUTER_RADIUS}px`,
                padding: `${BEZEL_PAD}px`,
                boxShadow:
                  '0 28px 65px rgba(0,0,0,0.68), 0 0 0 1px rgba(148,163,184,0.16)',
                pointerEvents: isOuterInteractive ? 'auto' : 'none',
              }}
            >
              {/* Antenna line accents */}
              <div className="pointer-events-none absolute top-[54px] left-0 w-[3px] h-[3px] bg-slate-400/35" />
              <div className="pointer-events-none absolute top-[54px] right-0 w-[3px] h-[3px] bg-slate-400/35" />
              <div className="pointer-events-none absolute bottom-[54px] left-0 w-[3px] h-[3px] bg-slate-400/35" />
              <div className="pointer-events-none absolute bottom-[54px] right-0 w-[3px] h-[3px] bg-slate-400/35" />

              {/* 5.4-inch Cover OLED Screen */}
              <div
                className="relative w-full h-full overflow-hidden bg-black"
                style={{
                  borderRadius: `${INNER_RADIUS}px`,
                  filter: `brightness(${screenBrightnessFilter})`,
                  pointerEvents: isOuterInteractive ? 'auto' : 'none',
                }}
              >
                {outerScreen}

                {/* Subtle OLED glass reflection sweep */}
                <div
                  className="pointer-events-none absolute inset-0 z-50"
                  style={{
                    opacity: reflectionIntensity * 0.42,
                    background: `linear-gradient(122deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.02) 32%, transparent 56%)`,
                  }}
                />
              </div>

              {/* Front-facing Hinge Spine Grip on Left Titanium Bezel (strictly outside OLED) */}
              {p < 0.45 && (
                <div
                  onPointerDown={handleHingePointerDown}
                  onPointerMove={handleHingePointerMove}
                  onPointerUp={handleHingePointerUp}
                  title="Titanium Hinge — Click or drag to unfold"
                  aria-label="Unfold iPhone Duo from hinge"
                  data-testid="hinge-spine-grip"
                  className="absolute right-0 top-[44px] bottom-[44px] w-[10px] cursor-grab active:cursor-grabbing z-50 flex items-center justify-center group"
                >
                  <div className="w-[3px] h-20 rounded-full bg-sky-300/35 group-hover:bg-sky-300/85 transition-colors" />
                </div>
              )}
            </div>
          </div>

          {/* ================= UNIFIED 7.6-INCH INNER WORKSPACE OVERLAY ================= */}
          <div
            className="absolute overflow-hidden transition-opacity duration-150"
            style={{
              left: `${BEZEL_PAD}px`,
              top: `${BEZEL_PAD}px`,
              width: `${WING_WIDTH * 2 - BEZEL_PAD * 2}px`,
              height: `${WING_HEIGHT - BEZEL_PAD * 2}px`,
              borderRadius: `${INNER_RADIUS}px`,
              transform: 'translateZ(2px)',
              opacity: isSettledUnfolded && !isViewingBack ? 1 : 0,
              pointerEvents: isInnerInteractive ? 'auto' : 'none',
              filter: `brightness(${screenBrightnessFilter})`,
            }}
          >
            {innerScreen}

            {/* Ultra-Thin Glass Center Hinge Crease & Optical Highlight */}
            <div
              className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[14px] z-30"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.14) 38%, rgba(255,255,255,0.07) 50%, rgba(0,0,0,0.14) 62%, transparent 100%)',
              }}
            />

            {/* Inner Display Screen Reflection */}
            <div
              className="pointer-events-none absolute inset-0 z-40"
              style={{
                opacity: reflectionIntensity * 0.28,
                background: `radial-gradient(circle at ${pointerGloss.x}% ${pointerGloss.y}%, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.02) 45%, transparent 72%)`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
