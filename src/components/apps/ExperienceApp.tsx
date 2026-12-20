import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { EXPERIENCES } from '../../data/portfolioData';

interface ExperienceAppProps {
  layout: 'compact' | 'expanded';
}

export const ExperienceApp: React.FC<ExperienceAppProps> = ({ layout }) => {
  const [selectedId, setSelectedId] = useState(EXPERIENCES[0].id);
  const selected = EXPERIENCES.find((e) => e.id === selectedId) ?? EXPERIENCES[0];
  const isExpanded = layout === 'expanded';

  if (isExpanded) {
    return (
      <div className="p-4 h-full grid grid-cols-12 gap-4">
        <div className="col-span-5 overflow-y-auto ios-scroll space-y-2 pr-1">
          {EXPERIENCES.map((exp) => {
            const active = exp.id === selected.id;
            return (
              <button
                key={exp.id}
                type="button"
                onClick={() => setSelectedId(exp.id)}
                className={`w-full text-left p-3 rounded-2xl border transition-colors ${
                  active
                    ? 'border-sky-500/60 bg-sky-500/10 dark:bg-sky-500/15'
                    : 'border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] hover:bg-slate-50 dark:hover:bg-white/[0.05]'
                }`}
              >
                <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {exp.period}
                </div>
                <div className="text-[13.5px] font-semibold text-slate-900 dark:text-white mt-0.5">
                  {exp.company}
                </div>
                <div className="text-[11.5px] text-slate-600 dark:text-slate-400 mt-0.5 truncate">
                  {exp.role}
                </div>
              </button>
            );
          })}
        </div>

        <div className="col-span-7 overflow-y-auto ios-scroll pr-1 space-y-4">
          <div>
            <div className="flex items-center gap-2 text-[11.5px] text-slate-500 dark:text-slate-400">
              <span className="tabular-nums">{selected.period}</span>
              <span aria-hidden="true">·</span>
              <span>{selected.location}</span>
            </div>
            <h2 className="text-[19px] font-semibold tracking-tight text-slate-900 dark:text-white mt-1">
              {selected.role}
            </h2>
            <div className="text-[13px] font-medium text-sky-600 dark:text-sky-400">
              {selected.company}
            </div>
          </div>

          <p className="text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
            {selected.summary}
          </p>

          <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-white/10">
            <div className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
              Key Deliverables
            </div>
            <ul className="space-y-2">
              {selected.highlights.map((h) => (
                <li
                  key={h}
                  className="text-[12.5px] leading-relaxed text-slate-700 dark:text-slate-300 flex items-start gap-2"
                >
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-white/10 text-[11.5px] text-slate-500 dark:text-slate-400">
            Core Stack: {selected.technologies.join(' · ')}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-3">
      {EXPERIENCES.map((exp) => {
        const open = exp.id === selectedId;
        return (
          <div
            key={exp.id}
            className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setSelectedId(exp.id)}
              className="w-full text-left p-3.5 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {exp.period} · {exp.location}
                </div>
                <div className="text-[14px] font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
                  {exp.company}
                </div>
                <div className="text-[12px] text-sky-600 dark:text-sky-400 truncate">
                  {exp.role}
                </div>
              </div>
              <ChevronRight
                className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                  open ? 'rotate-90' : ''
                }`}
              />
            </button>

            {open && (
              <div className="px-3.5 pb-3.5 pt-1 border-t border-slate-100 dark:border-white/10 space-y-2.5">
                <p className="text-[12px] leading-relaxed text-slate-600 dark:text-slate-300">
                  {exp.summary}
                </p>
                <ul className="space-y-1.5">
                  {exp.highlights.map((h) => (
                    <li
                      key={h}
                      className="text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-400 flex items-start gap-2"
                    >
                      <span className="mt-1.5 w-1 h-1 rounded-full bg-sky-500 shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
