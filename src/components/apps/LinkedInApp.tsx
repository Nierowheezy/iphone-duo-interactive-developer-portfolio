import React, { useState } from 'react';
import { Check, MapPin, MessageSquare } from 'lucide-react';
import {
  ASSETS,
  DEVELOPER_PROFILE,
  EXPERIENCES,
  LINKEDIN_RECOMMENDATIONS,
} from '../../data/portfolioData';
import { AppId } from '../../types/portfolio';

interface LinkedInAppProps {
  layout: 'compact' | 'expanded';
  onNavigateApp: (appId: AppId) => void;
}

export const LinkedInApp: React.FC<LinkedInAppProps> = ({ layout, onNavigateApp }) => {
  const [connected, setConnected] = useState(false);
  const isExpanded = layout === 'expanded';

  return (
    <div className="p-4 space-y-4">
      {/* Header Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] overflow-hidden">
        <div className="h-20 bg-gradient-to-r from-[#0F172A] via-[#1E3A5F] to-[#0B1120]" />
        <div className="px-4 pb-4 -mt-8">
          <div className="flex items-end justify-between gap-3">
            <img
              src={ASSETS.developerPortrait}
              alt={DEVELOPER_PROFILE.name}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-full object-cover border-4 border-white dark:border-[#0C0F16]"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConnected((v) => !v)}
                className={`px-3 py-1.5 rounded-xl text-[12px] font-semibold flex items-center gap-1 transition-colors ${
                  connected
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                    : 'bg-[#0A66C2] hover:bg-[#004182] text-white'
                }`}
              >
                {connected && <Check className="w-3.5 h-3.5" />}
                <span>{connected ? 'Connected' : 'Connect'}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigateApp('contact')}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/15 text-[12px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 flex items-center gap-1"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Message</span>
              </button>
            </div>
          </div>

          <div className="mt-2.5">
            <h2 className="text-[16px] font-semibold text-slate-900 dark:text-white">
              {DEVELOPER_PROFILE.name}
            </h2>
            <p className="text-[12.5px] text-slate-600 dark:text-slate-300 mt-0.5">
              {DEVELOPER_PROFILE.role} · Rust, WebGPU & Spatial Interaction
            </p>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              <MapPin className="w-3 h-3" />
              <span>{DEVELOPER_PROFILE.location}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">500+ connections</span>
            </div>
          </div>
        </div>
      </div>

      {/* Endorsements & Experience Summary */}
      <div className={isExpanded ? 'grid grid-cols-12 gap-4' : 'space-y-4'}>
        <div className={isExpanded ? 'col-span-7 space-y-2.5' : 'space-y-2.5'}>
          <div className="text-[12px] font-semibold text-slate-500 dark:text-slate-400">
            Recommendations
          </div>
          {LINKEDIN_RECOMMENDATIONS.map((rec) => (
            <div
              key={rec.id}
              className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] p-3.5 space-y-1.5"
            >
              <div className="text-[13px] font-semibold text-slate-900 dark:text-white">
                {rec.name}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {rec.role} · {rec.relationship}
              </div>
              <p className="text-[12px] leading-relaxed text-slate-700 dark:text-slate-300 pt-1">
                “{rec.quote}”
              </p>
            </div>
          ))}
        </div>

        <div className={isExpanded ? 'col-span-5 space-y-2.5' : 'space-y-2.5'}>
          <div className="text-[12px] font-semibold text-slate-500 dark:text-slate-400">
            Career Summary
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] divide-y divide-slate-100 dark:divide-white/10">
            {EXPERIENCES.map((exp) => (
              <div key={exp.id} className="p-3">
                <div className="text-[12.5px] font-semibold text-slate-900 dark:text-white">
                  {exp.role}
                </div>
                <div className="text-[11.5px] text-slate-600 dark:text-slate-400">
                  {exp.company}
                </div>
                <div className="text-[10.5px] text-slate-500 dark:text-slate-500 tabular-nums mt-0.5">
                  {exp.period}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
