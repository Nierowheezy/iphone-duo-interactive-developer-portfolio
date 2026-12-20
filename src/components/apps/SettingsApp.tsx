import React from 'react';
import { ASSETS } from '../../data/portfolioData';
import { DuoSettings, WallpaperId } from '../../types/portfolio';

interface SettingsAppProps {
  layout: 'compact' | 'expanded';
  settings: DuoSettings;
  onUpdateSettings: (patch: Partial<DuoSettings>) => void;
  onResetAll: () => void;
}

const WALLPAPERS: { id: WallpaperId; label: string; preview?: string }[] = [
  { id: 'night-sky', label: 'Night Sky', preview: ASSETS.wallpaperNightSky },
  { id: 'titanium-dawn', label: 'Titanium Dawn', preview: ASSETS.wallpaperTitaniumDawn },
  { id: 'obsidian', label: 'Obsidian', preview: undefined },
];

export const SettingsApp: React.FC<SettingsAppProps> = ({
  layout,
  settings,
  onUpdateSettings,
  onResetAll,
}) => {
  const isExpanded = layout === 'expanded';

  return (
    <div className="p-4 space-y-4">
      <div className={isExpanded ? 'grid grid-cols-12 gap-4 items-start' : 'space-y-4'}>
        {/* Left Column: Appearance & Wallpapers */}
        <div className={isExpanded ? 'col-span-6 space-y-4' : 'space-y-4'}>
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] divide-y divide-slate-100 dark:divide-white/10">
            <div className="p-3.5 flex items-center justify-between">
              <div>
                <div className="text-[13px] font-semibold text-slate-900 dark:text-white">
                  Appearance
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {settings.darkMode ? 'Dark Mode' : 'Light Mode'}
                </div>
              </div>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-white/[0.08]">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ darkMode: false })}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                    !settings.darkMode
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-400'
                  }`}
                >
                  Light
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ darkMode: true })}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                    settings.darkMode
                      ? 'bg-slate-800 text-white shadow-sm'
                      : 'text-slate-600'
                  }`}
                >
                  Dark
                </button>
              </div>
            </div>

            <div className="p-3.5 space-y-2.5">
              <div className="text-[13px] font-semibold text-slate-900 dark:text-white">
                Wallpaper
              </div>
              <div className="grid grid-cols-3 gap-2">
                {WALLPAPERS.map((wp) => {
                  const active = settings.wallpaper === wp.id;
                  return (
                    <button
                      key={wp.id}
                      type="button"
                      onClick={() => onUpdateSettings({ wallpaper: wp.id })}
                      className={`group rounded-xl overflow-hidden border-2 transition-all ${
                        active
                          ? 'border-sky-500 scale-[1.02]'
                          : 'border-transparent opacity-80 hover:opacity-100'
                      }`}
                    >
                      <div className="h-16 w-full bg-[#090C12] relative">
                        {wp.preview ? (
                          <img
                            src={wp.preview}
                            alt={wp.label}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-b from-[#131822] to-black" />
                        )}
                      </div>
                      <div className="py-1 text-[10.5px] font-medium text-center text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-white/[0.04]">
                        {wp.label}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Toggles */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] divide-y divide-slate-100 dark:divide-white/10">
            <label className="p-3.5 flex items-center justify-between cursor-pointer">
              <div>
                <div className="text-[13px] font-medium text-slate-900 dark:text-white">
                  Live System Clock
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Off uses classic 9:41 keynote time
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.useLiveClock}
                onChange={(e) => onUpdateSettings({ useLiveClock: e.target.checked })}
                className="w-4 h-4 accent-sky-500"
              />
            </label>

            <label className="p-3.5 flex items-center justify-between cursor-pointer">
              <div>
                <div className="text-[13px] font-medium text-slate-900 dark:text-white">
                  Tactile Audio Feedback
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Subtle click on hinge fold & controls
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.soundEffects}
                onChange={(e) => onUpdateSettings({ soundEffects: e.target.checked })}
                className="w-4 h-4 accent-sky-500"
              />
            </label>

            <div className="p-3.5 space-y-1.5">
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="font-medium text-slate-900 dark:text-white">
                  Display Glass Reflection
                </span>
                <span className="tabular-nums text-slate-500 dark:text-slate-400">
                  {Math.round(settings.reflectionIntensity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.reflectionIntensity}
                onChange={(e) =>
                  onUpdateSettings({ reflectionIntensity: Number(e.target.value) })
                }
                className="w-full accent-sky-500 h-1.5"
              />
            </div>
          </div>
        </div>

        {/* Right Column: iPhone Duo Hardware Specifications */}
        <div className={isExpanded ? 'col-span-6 space-y-4' : 'space-y-4'}>
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] divide-y divide-slate-100 dark:divide-white/10">
            <div className="p-3.5">
              <div className="text-[13px] font-semibold text-slate-900 dark:text-white">
                About iPhone Duo
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                2026 Book-Style Foldable Specification
              </div>
            </div>
            {[
              ['Finish', 'Night Sky Grade 5 Titanium'],
              ['Cover Display', '5.4-inch Super Retina XDR'],
              ['Inner Display', '7.6-inch ProMotion LTPO OLED'],
              ['Hinge Architecture', 'Liquid Metal Zero-Gap Spine'],
              ['Silicon', 'A20 Pro · 16-Core Neural Engine'],
              ['iOS Continuity', 'iOS 20 Duo Adaptive Workspace'],
            ].map(([label, value]) => (
              <div key={label} className="px-3.5 py-2.5 flex items-center justify-between text-[12px]">
                <span className="text-slate-500 dark:text-slate-400">{label}</span>
                <span className="font-medium text-slate-900 dark:text-white text-right">
                  {value}
                </span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={onResetAll}
            className="w-full py-2.5 px-4 rounded-xl border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-[12.5px] font-medium transition-colors"
          >
            Reset Notes & Preferences
          </button>
        </div>
      </div>
    </div>
  );
};
