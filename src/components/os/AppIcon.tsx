import React from 'react';
import {
  Briefcase,
  Camera,
  Compass,
  FileText,
  FolderKanban,
  Github,
  Layers,
  Linkedin,
  Mail,
  Settings,
  User,
} from 'lucide-react';
import { AppId } from '../../types/portfolio';

interface AppIconProps {
  appId: AppId;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  label?: string;
  onClick?: () => void;
  active?: boolean;
}

export const APP_METADATA: Record<
  AppId,
  {
    name: string;
    bg: string;
    iconColor: string;
  }
> = {
  about: {
    name: 'About Me',
    bg: 'from-slate-700 via-slate-800 to-slate-950',
    iconColor: 'text-sky-200',
  },
  projects: {
    name: 'Projects',
    bg: 'from-sky-500 via-blue-600 to-indigo-800',
    iconColor: 'text-white',
  },
  experience: {
    name: 'Experience',
    bg: 'from-zinc-700 via-zinc-800 to-neutral-950',
    iconColor: 'text-amber-200',
  },
  skills: {
    name: 'Skills',
    bg: 'from-emerald-500 via-teal-600 to-teal-900',
    iconColor: 'text-white',
  },
  github: {
    name: 'GitHub',
    bg: 'from-neutral-800 via-neutral-900 to-black',
    iconColor: 'text-white',
  },
  linkedin: {
    name: 'LinkedIn',
    bg: 'from-blue-600 via-blue-700 to-blue-900',
    iconColor: 'text-white',
  },
  photos: {
    name: 'Photos',
    bg: 'from-rose-400 via-amber-400 to-sky-500',
    iconColor: 'text-white',
  },
  safari: {
    name: 'Safari',
    bg: 'from-sky-400 via-blue-500 to-blue-700',
    iconColor: 'text-white',
  },
  notes: {
    name: 'Notes',
    bg: 'from-amber-300 via-amber-400 to-amber-500',
    iconColor: 'text-stone-900',
  },
  contact: {
    name: 'Contact',
    bg: 'from-emerald-400 via-green-500 to-emerald-700',
    iconColor: 'text-white',
  },
  settings: {
    name: 'Settings',
    bg: 'from-slate-500 via-slate-600 to-slate-800',
    iconColor: 'text-slate-100',
  },
  camera: {
    name: 'Camera',
    bg: 'from-zinc-700 via-zinc-800 to-zinc-950',
    iconColor: 'text-slate-100',
  },
};

function renderGlyph(appId: AppId, className: string) {
  switch (appId) {
    case 'about':
      return <User className={className} strokeWidth={1.9} />;
    case 'projects':
      return <FolderKanban className={className} strokeWidth={1.9} />;
    case 'experience':
      return <Briefcase className={className} strokeWidth={1.9} />;
    case 'skills':
      return <Layers className={className} strokeWidth={1.9} />;
    case 'github':
      return <Github className={className} strokeWidth={1.9} />;
    case 'linkedin':
      return <Linkedin className={className} strokeWidth={1.9} />;
    case 'photos':
      return <Camera className={className} strokeWidth={1.9} />;
    case 'safari':
      return <Compass className={className} strokeWidth={1.9} />;
    case 'notes':
      return <FileText className={className} strokeWidth={1.9} />;
    case 'contact':
      return <Mail className={className} strokeWidth={1.9} />;
    case 'settings':
      return <Settings className={className} strokeWidth={1.9} />;
    case 'camera':
      return <Camera className={className} strokeWidth={1.9} />;
  }
}

export const AppIcon: React.FC<AppIconProps> = ({
  appId,
  size = 'md',
  showLabel = true,
  label,
  onClick,
  active = false,
}) => {
  const meta = APP_METADATA[appId];
  const dim =
    size === 'sm'
      ? 'w-10 h-10 rounded-[10px]'
      : size === 'lg'
        ? 'w-14 h-14 rounded-[15px]'
        : 'w-12 h-12 rounded-[13px]';
  const iconDim = size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-7 h-7' : 'w-6 h-6';

  const content = (
    <>
      <div
        className={`${dim} relative flex items-center justify-center bg-gradient-to-br ${meta.bg} shadow-[0_6px_14px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(255,255,255,0.28)] transition-transform duration-150 group-hover:scale-105 ${
          active ? 'ring-2 ring-sky-400/90 ring-offset-1 ring-offset-black/40' : ''
        }`}
      >
        {/* Subtle Apple icon top specular highlight */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-[inherit] bg-gradient-to-b from-white/20 to-transparent" />
        {appId === 'notes' ? (
          <div className="relative flex flex-col items-center justify-center w-full h-full overflow-hidden rounded-[inherit] bg-[#FAF7F0]">
            <div className="w-full h-3 bg-gradient-to-b from-amber-400 to-amber-500 border-b border-amber-600/20" />
            <div className="flex-1 w-full px-1.5 py-1 flex flex-col justify-center gap-1">
              <div className="h-[1.5px] w-full bg-stone-300" />
              <div className="h-[1.5px] w-4/5 bg-stone-300" />
              <div className="h-[1.5px] w-3/4 bg-stone-300" />
            </div>
          </div>
        ) : (
          renderGlyph(appId, `${iconDim} ${meta.iconColor} relative z-10 drop-shadow-sm`)
        )}
      </div>
      {showLabel && (
        <span className="text-[11px] font-medium tracking-tight text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] whitespace-nowrap max-w-[66px] truncate">
          {label ?? meta.name}
        </span>
      )}
    </>
  );

  if (!onClick) {
    return (
      <div className="flex flex-col items-center gap-1.5 rounded-xl p-0.5">
        {content}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Open ${label ?? meta.name}`}
      className="group flex flex-col items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-xl p-0.5 transition-transform duration-150 active:scale-90"
    >
      {content}
    </button>
  );
};
