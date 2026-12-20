import React, { useMemo, useState } from 'react';
import { GitFork, Star } from 'lucide-react';
import { ASSETS, DEVELOPER_PROFILE, GITHUB_REPOS } from '../../data/portfolioData';

interface GitHubAppProps {
  layout: 'compact' | 'expanded';
}

export const GitHubApp: React.FC<GitHubAppProps> = ({ layout }) => {
  const [selectedRepo, setSelectedRepo] = useState(GITHUB_REPOS[0].name);
  const [hoveredCell, setHoveredCell] = useState<{ week: number; day: number; commits: number } | null>(null);

  const weeks = layout === 'expanded' ? 28 : 16;
  const heatmap = useMemo(() => {
    return Array.from({ length: weeks }, (_, w) =>
      Array.from({ length: 7 }, (_, d) => {
        const seed = (w * 7 + d * 13 + 5) % 11;
        const commits = seed < 2 ? 0 : seed < 5 ? 2 : seed < 8 ? 5 : 9;
        return { week: w, day: d, commits };
      })
    );
  }, [weeks]);

  const activeRepo = GITHUB_REPOS.find((r) => r.name === selectedRepo) ?? GITHUB_REPOS[0];

  const getCellColor = (commits: number) => {
    if (commits === 0) return 'bg-slate-200 dark:bg-white/[0.06]';
    if (commits <= 2) return 'bg-emerald-200 dark:bg-emerald-950/90';
    if (commits <= 5) return 'bg-emerald-400 dark:bg-emerald-700';
    return 'bg-emerald-600 dark:bg-emerald-500';
  };

  return (
    <div className="p-4 space-y-4">
      {/* Profile Row */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={ASSETS.developerPortrait}
            alt={DEVELOPER_PROFILE.name}
            referrerPolicy="no-referrer"
            className="w-11 h-11 rounded-full object-cover border border-slate-200 dark:border-white/15 shrink-0"
          />
          <div className="min-w-0">
            <div className="text-[14px] font-semibold text-slate-900 dark:text-white truncate">
              {DEVELOPER_PROFILE.name}
            </div>
            <div className="text-[12px] font-code text-slate-500 dark:text-slate-400 truncate">
              {DEVELOPER_PROFILE.handle} · 12,600 stars
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Contribution Heatmap */}
      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] p-3.5 space-y-2">
        <div className="flex items-center justify-between text-[11.5px]">
          <span className="font-semibold text-slate-900 dark:text-white">
            Contribution Activity
          </span>
          <span className="text-slate-500 dark:text-slate-400 tabular-nums">
            {hoveredCell
              ? `${hoveredCell.commits} commits · Week ${hoveredCell.week + 1}`
              : '1,482 contributions in 2026'}
          </span>
        </div>

        <div className="flex items-center gap-1 overflow-hidden">
          {heatmap.map((col, wIdx) => (
            <div key={wIdx} className="flex-1 flex flex-col gap-1">
              {col.map((cell) => (
                <button
                  key={`${cell.week}-${cell.day}`}
                  type="button"
                  onMouseEnter={() => setHoveredCell(cell)}
                  onClick={() => setHoveredCell(cell)}
                  aria-label={`${cell.commits} commits`}
                  className={`w-full aspect-square rounded-[2px] transition-transform hover:scale-125 ${getCellColor(
                    cell.commits
                  )}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Pinned Repositories + README Inspector */}
      <div className={layout === 'expanded' ? 'grid grid-cols-12 gap-4 items-start' : 'space-y-3'}>
        <div className={layout === 'expanded' ? 'col-span-6 space-y-2' : 'space-y-2'}>
          <div className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
            Pinned Repositories
          </div>
          {GITHUB_REPOS.map((repo) => {
            const active = repo.name === activeRepo.name;
            return (
              <button
                key={repo.name}
                type="button"
                onClick={() => setSelectedRepo(repo.name)}
                className={`w-full text-left rounded-2xl border p-3 transition-colors ${
                  active
                    ? 'border-sky-500/60 bg-sky-500/10 dark:bg-sky-500/15'
                    : 'border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] hover:bg-slate-50 dark:hover:bg-white/[0.05]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-code text-[12.5px] font-semibold text-sky-600 dark:text-sky-400 truncate">
                    {repo.name}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                    {repo.updated}
                  </span>
                </div>
                <p className="text-[11.5px] text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                  {repo.description}
                </p>
                <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>{repo.language}</span>
                  <span aria-hidden="true">·</span>
                  <span className="flex items-center gap-1">
                    <Star className="w-3 h-3" />
                    {repo.stars.toLocaleString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <GitFork className="w-3 h-3" />
                    {repo.forks}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* README Preview Pane */}
        <div
          className={`${
            layout === 'expanded' ? 'col-span-6' : ''
          } rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-950 text-slate-200 p-3.5 space-y-2`}
        >
          <div className="flex items-center justify-between text-[11px] text-slate-400 border-b border-white/10 pb-2">
            <span className="font-code">README.md</span>
            <span>{activeRepo.language}</span>
          </div>
          <pre className="font-code text-[11.5px] leading-relaxed whitespace-pre-wrap text-slate-200">
            {activeRepo.readme}
          </pre>
        </div>
      </div>
    </div>
  );
};
