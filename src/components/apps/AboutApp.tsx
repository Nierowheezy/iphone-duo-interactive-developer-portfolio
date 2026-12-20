import React from 'react';
import { ArrowUpRight, Mail, MapPin } from 'lucide-react';
import { ASSETS, DEVELOPER_PROFILE } from '../../data/portfolioData';
import { AppId } from '../../types/portfolio';

interface AboutAppProps {
  layout: 'compact' | 'expanded';
  onNavigateApp: (appId: AppId) => void;
}

export const AboutApp: React.FC<AboutAppProps> = ({ layout, onNavigateApp }) => {
  const isExpanded = layout === 'expanded';

  return (
    <div className="p-4 md:p-5 space-y-5">
      <div
        className={
          isExpanded
            ? 'grid grid-cols-12 gap-5 items-start'
            : 'flex flex-col gap-4'
        }
      >
        {/* Profile Header / Left Column */}
        <div className={isExpanded ? 'col-span-5 space-y-4' : 'space-y-3.5'}>
          <div className="flex items-center gap-3.5">
            <img
              src={ASSETS.developerPortrait}
              alt={DEVELOPER_PROFILE.name}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-white/15 shrink-0"
            />
            <div className="min-w-0">
              <h1 className="font-editorial text-xl font-semibold tracking-tight text-slate-900 dark:text-white leading-tight">
                {DEVELOPER_PROFILE.name}
              </h1>
              <p className="text-[12.5px] font-medium text-sky-600 dark:text-sky-400 mt-0.5">
                {DEVELOPER_PROFILE.role}
              </p>
              <div className="flex items-center gap-1.5 text-[11.5px] text-slate-500 dark:text-slate-400 mt-1">
                <MapPin className="w-3 h-3 shrink-0" />
                <span>{DEVELOPER_PROFILE.location}</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] p-3.5 space-y-2.5">
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Availability
            </div>
            <div className="text-[12.5px] font-medium text-slate-900 dark:text-slate-100">
              {DEVELOPER_PROFILE.availability}
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-white/10 flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigateApp('contact')}
                className="flex-1 py-2 px-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[12px] font-semibold flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Message</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateApp('experience')}
                className="py-2 px-3 rounded-xl border border-slate-200 dark:border-white/15 text-[12px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 flex items-center gap-1 transition-colors"
              >
                <span>Resume</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Editorial Bio & Engineering Principles / Right Column */}
        <div className={isExpanded ? 'col-span-7 space-y-4' : 'space-y-4'}>
          <div className="space-y-2">
            <h3 className="text-[12px] font-semibold text-slate-500 dark:text-slate-400">
              Engineering Biography
            </h3>
            <p className="text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-300">
              {DEVELOPER_PROFILE.bio}
            </p>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-white/10">
            <h3 className="text-[12px] font-semibold text-slate-500 dark:text-slate-400">
              Design & Systems Principles
            </h3>
            <div className="divide-y divide-slate-200 dark:divide-white/10">
              {DEVELOPER_PROFILE.principles.map((item, idx) => (
                <div key={item.title} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="text-[13px] font-semibold text-slate-900 dark:text-white">
                    0{idx + 1}. {item.title}
                  </div>
                  <p className="text-[12px] leading-relaxed text-slate-600 dark:text-slate-400 mt-0.5">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Selected Quick Links */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-white/10">
            <button
              type="button"
              onClick={() => onNavigateApp('projects')}
              className="text-left p-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-200/70 dark:hover:bg-white/[0.08] transition-colors"
            >
              <div className="text-[15px] font-semibold tabular-nums text-slate-900 dark:text-white">
                5
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Case Studies</div>
            </button>
            <button
              type="button"
              onClick={() => onNavigateApp('github')}
              className="text-left p-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-200/70 dark:hover:bg-white/[0.08] transition-colors"
            >
              <div className="text-[15px] font-semibold tabular-nums text-slate-900 dark:text-white">
                12.6k
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">GitHub Stars</div>
            </button>
            <button
              type="button"
              onClick={() => onNavigateApp('photos')}
              className="text-left p-2.5 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-200/70 dark:hover:bg-white/[0.08] transition-colors"
            >
              <div className="text-[15px] font-semibold tabular-nums text-slate-900 dark:text-white">
                6
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Photo Studies</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
