import React, { useState } from 'react';
import { ArrowLeft, ExternalLink, Sliders } from 'lucide-react';
import { PROJECTS } from '../../data/portfolioData';
import { AppId, ProjectItem } from '../../types/portfolio';

interface ProjectsAppProps {
  layout: 'compact' | 'expanded';
  onNavigateApp: (appId: AppId) => void;
}

const CATEGORIES: ('All' | ProjectItem['category'])[] = [
  'All',
  'Hardware',
  'Interfaces',
  'Systems',
];

const InteractiveProjectPreview: React.FC<{ project: ProjectItem }> = ({ project }) => {
  const [gain, setGain] = useState(64);
  const bars = Array.from({ length: 24 }, (_, idx) => {
    const wave = Math.sin((idx / 23) * Math.PI * 3 + gain * 0.08) * 0.5 + 0.5;
    return Math.max(18, Math.round(wave * gain));
  });

  return (
    <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-950 text-white p-3.5 space-y-2.5">
      <div className="flex items-center justify-between text-[11px] text-slate-400">
        <span className="flex items-center gap-1.5 font-medium text-slate-200">
          <Sliders className="w-3.5 h-3.5 text-sky-400" />
          Interactive Signal Bench
        </span>
        <span className="font-code tabular-nums">{gain}% Gain</span>
      </div>
      <div className="h-16 flex items-end justify-between gap-1 px-1">
        {bars.map((height, idx) => (
          <div
            key={idx}
            className="flex-1 rounded-t-sm transition-all duration-150"
            style={{
              height: `${height}%`,
              backgroundColor: project.accentColor,
              opacity: 0.45 + (height / 100) * 0.55,
            }}
          />
        ))}
      </div>
      <input
        type="range"
        min={20}
        max={98}
        value={gain}
        onChange={(e) => setGain(Number(e.target.value))}
        aria-label={`Adjust interactive parameter for ${project.title}`}
        className="w-full accent-sky-400 cursor-pointer h-1.5"
      />
    </div>
  );
};

export const ProjectsApp: React.FC<ProjectsAppProps> = ({ layout, onNavigateApp }) => {
  const [filter, setFilter] = useState<'All' | ProjectItem['category']>('All');
  const [selectedId, setSelectedId] = useState<string>(PROJECTS[0].id);
  const [compactDetailOpen, setCompactDetailOpen] = useState(false);

  const visibleProjects =
    filter === 'All' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);
  const activeProject =
    visibleProjects.find((p) => p.id === selectedId) ?? visibleProjects[0] ?? PROJECTS[0];

  const isExpanded = layout === 'expanded';

  const renderDetail = (proj: ProjectItem) => (
    <div className="space-y-4">
      {!isExpanded && (
        <button
          type="button"
          onClick={() => setCompactDetailOpen(false)}
          className="flex items-center gap-1 text-[12px] font-medium text-sky-600 dark:text-sky-400"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>All Projects</span>
        </button>
      )}

      {proj.image ? (
        <div className="relative h-40 rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10">
          <img
            src={proj.image}
            alt={proj.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <InteractiveProjectPreview project={proj} />
      )}

      <div>
        <div className="flex items-center gap-2 text-[11.5px] text-slate-500 dark:text-slate-400">
          <span>{proj.category}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{proj.year}</span>
          <span aria-hidden="true">·</span>
          <span>{proj.role}</span>
        </div>
        <h2 className="text-[19px] font-semibold tracking-tight text-slate-900 dark:text-white mt-1">
          {proj.title}
        </h2>
        <p className="text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed mt-1.5">
          {proj.summary}
        </p>
      </div>

      {/* Quantitative Impact Row */}
      <div className="grid grid-cols-3 gap-2">
        {proj.impactMetrics.map((m) => (
          <div
            key={m.label}
            className="rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] p-2.5"
          >
            <div className="text-[14px] font-semibold tabular-nums text-slate-900 dark:text-white">
              {m.value}
            </div>
            <div className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              {m.label}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-1.5">
        <div className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
          Systems Architecture
        </div>
        <p className="text-[12.5px] leading-relaxed text-slate-700 dark:text-slate-300">
          {proj.architecture}
        </p>
      </div>

      {proj.image && <InteractiveProjectPreview project={proj} />}

      <div className="pt-2 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
        <div className="text-[11.5px] text-slate-500 dark:text-slate-400">
          {proj.stack.join(' · ')}
        </div>
        <button
          type="button"
          onClick={() => onNavigateApp('github')}
          className="flex items-center gap-1 text-[12px] font-semibold text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap"
        >
          <span>Inspect Repository</span>
          <ExternalLink className="w-3 h-3" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="p-4 h-full flex flex-col gap-3.5">
      {/* Filter Bar */}
      {(!compactDetailOpen || isExpanded) && (
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-white/[0.06] w-fit">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-2.5 py-1 rounded-lg text-[11.5px] font-medium transition-colors whitespace-nowrap ${
                filter === cat
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {isExpanded ? (
        /* Unfolded 7.6" Master-Detail Split Layout */
        <div className="flex-1 min-h-0 grid grid-cols-12 gap-4">
          <div className="col-span-5 overflow-y-auto ios-scroll pr-1 space-y-2">
            {visibleProjects.map((proj) => {
              const active = proj.id === activeProject.id;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => setSelectedId(proj.id)}
                  className={`w-full text-left p-3 rounded-2xl border transition-colors ${
                    active
                      ? 'border-sky-500/60 bg-sky-500/10 dark:bg-sky-500/15'
                      : 'border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] hover:bg-slate-50 dark:hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{proj.category}</span>
                    <span className="tabular-nums">{proj.year}</span>
                  </div>
                  <div className="text-[13.5px] font-semibold text-slate-900 dark:text-white mt-0.5">
                    {proj.title}
                  </div>
                  <div className="text-[11.5px] text-slate-600 dark:text-slate-400 line-clamp-2 mt-0.5">
                    {proj.subtitle}
                  </div>
                </button>
              );
            })}
          </div>
          <div className="col-span-7 overflow-y-auto ios-scroll pr-1">
            {renderDetail(activeProject)}
          </div>
        </div>
      ) : compactDetailOpen ? (
        <div className="flex-1 overflow-y-auto ios-scroll">{renderDetail(activeProject)}</div>
      ) : (
        <div className="flex-1 overflow-y-auto ios-scroll space-y-2.5">
          {visibleProjects.map((proj) => (
            <button
              key={proj.id}
              type="button"
              onClick={() => {
                setSelectedId(proj.id);
                setCompactDetailOpen(true);
              }}
              className="w-full text-left rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] p-3.5 hover:border-sky-500/40 transition-colors"
            >
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>{proj.category}</span>
                <span className="tabular-nums">{proj.year}</span>
              </div>
              <div className="text-[14px] font-semibold text-slate-900 dark:text-white mt-0.5">
                {proj.title}
              </div>
              <div className="text-[12px] text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-2">
                {proj.subtitle}
              </div>
              <div className="mt-2 text-[11px] text-sky-600 dark:text-sky-400 font-medium tabular-nums">
                {proj.impactMetrics[0].label}: {proj.impactMetrics[0].value}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
