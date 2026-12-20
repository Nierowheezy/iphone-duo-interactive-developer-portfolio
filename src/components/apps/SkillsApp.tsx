import React, { useState } from 'react';
import { SKILL_GROUPS } from '../../data/portfolioData';
import { AppId } from '../../types/portfolio';

interface SkillsAppProps {
  layout: 'compact' | 'expanded';
  onNavigateApp: (appId: AppId) => void;
}

export const SkillsApp: React.FC<SkillsAppProps> = ({ layout, onNavigateApp }) => {
  const [groupId, setGroupId] = useState(SKILL_GROUPS[0].id);
  const activeGroup = SKILL_GROUPS.find((g) => g.id === groupId) ?? SKILL_GROUPS[0];
  const isExpanded = layout === 'expanded';

  return (
    <div className="p-4 space-y-4">
      {/* Domain Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-white/[0.06] overflow-x-auto">
        {SKILL_GROUPS.map((group) => (
          <button
            key={group.id}
            type="button"
            onClick={() => setGroupId(group.id)}
            className={`px-3 py-1.5 rounded-lg text-[11.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              group.id === activeGroup.id
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {group.title}
          </button>
        ))}
      </div>

      <p className="text-[12.5px] text-slate-600 dark:text-slate-400">
        {activeGroup.description}
      </p>

      {/* Skills Matrix */}
      <div className={isExpanded ? 'grid grid-cols-2 gap-3' : 'space-y-3'}>
        {activeGroup.skills.map((skill) => (
          <div
            key={skill.name}
            className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] p-3.5 space-y-2.5"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-[14px] font-semibold text-slate-900 dark:text-white">
                {skill.name}
              </h3>
              <span className="text-[11px] font-medium text-sky-600 dark:text-sky-400 tabular-nums whitespace-nowrap">
                {skill.years} yrs · {skill.shippedCount} shipped
              </span>
            </div>

            <p className="text-[12px] leading-relaxed text-slate-600 dark:text-slate-300">
              {skill.context}
            </p>

            {/* Production Experience Bar */}
            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-sky-500"
                style={{ width: `${Math.min(100, (skill.years / 8) * 100)}%` }}
              />
            </div>

            <div className="pt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span className="truncate">Applied in: {skill.usedIn.join(', ')}</span>
              <button
                type="button"
                onClick={() => onNavigateApp('projects')}
                className="text-sky-600 dark:text-sky-400 font-medium hover:underline shrink-0 ml-2"
              >
                Projects
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
