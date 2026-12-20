import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Lock, RotateCw } from 'lucide-react';
import { SAFARI_BOOKMARKS } from '../../data/portfolioData';

interface SafariAppProps {
  layout: 'compact' | 'expanded';
  isOnline?: boolean;
  onOpenControlCentre?: () => void;
}

export const SafariApp: React.FC<SafariAppProps> = ({
  layout,
  isOnline = true,
  onOpenControlCentre,
}) => {
  const [history, setHistory] = useState<string[]>([SAFARI_BOOKMARKS[0].id]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const currentId = history[historyIndex];
  const activeArticle =
    SAFARI_BOOKMARKS.find((b) => b.id === currentId) ?? SAFARI_BOOKMARKS[0];

  const navigateTo = (id: string) => {
    const nextHistory = history.slice(0, historyIndex + 1);
    nextHistory.push(id);
    setHistory(nextHistory);
    setHistoryIndex(nextHistory.length - 1);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Safari Address & Navigation Bar */}
      <div className="shrink-0 px-3.5 py-2 border-b border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-[#141822] flex items-center gap-2">
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            disabled={historyIndex === 0}
            onClick={() => setHistoryIndex((i) => Math.max(0, i - 1))}
            aria-label="Back"
            className="p-1 rounded-md text-slate-600 dark:text-slate-300 disabled:opacity-30 hover:bg-slate-200 dark:hover:bg-white/10"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={historyIndex >= history.length - 1}
            onClick={() => setHistoryIndex((i) => Math.min(history.length - 1, i + 1))}
            aria-label="Forward"
            className="p-1 rounded-md text-slate-600 dark:text-slate-300 disabled:opacity-30 hover:bg-slate-200 dark:hover:bg-white/10"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-w-0 flex items-center justify-center gap-1.5 px-3 py-1 rounded-lg bg-white dark:bg-black/40 border border-slate-200 dark:border-white/10 text-[11.5px] text-slate-700 dark:text-slate-200">
          <Lock className="w-3 h-3 text-emerald-500 shrink-0" />
          <span className="truncate font-code">{activeArticle.url}</span>
        </div>

        <button
          type="button"
          onClick={() => navigateTo(activeArticle.id)}
          aria-label="Reload page"
          className="p-1 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white shrink-0"
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Bookmark Tab Strip */}
      <div className="shrink-0 px-3.5 py-1.5 border-b border-slate-200 dark:border-white/10 flex items-center gap-1.5 overflow-x-auto bg-white/60 dark:bg-white/[0.02]">
        {SAFARI_BOOKMARKS.map((bm) => (
          <button
            key={bm.id}
            type="button"
            onClick={() => navigateTo(bm.id)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
              bm.id === activeArticle.id
                ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-white/5'
            }`}
          >
            {bm.title}
          </button>
        ))}
      </div>

      {/* Article Reader Viewport or Offline Notice */}
      {!isOnline ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-3">
          <div className="text-[16px] font-semibold text-slate-900 dark:text-white">
            Safari Cannot Open the Page
          </div>
          <p className="text-[12.5px] text-slate-500 dark:text-slate-400 max-w-xs">
            Your iPhone Duo is not connected to Wi-Fi or cellular data. Turn off Airplane Mode or enable Wi-Fi in Control Centre.
          </p>
          {onOpenControlCentre && (
            <button
              type="button"
              onClick={onOpenControlCentre}
              className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-[12px] font-semibold transition-colors"
            >
              Open Control Centre
            </button>
          )}
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto ios-scroll p-4 md:p-6">
          <article
            className={`mx-auto space-y-4 ${
              layout === 'expanded' ? 'max-w-xl' : 'max-w-full'
            }`}
          >
            <div className="flex items-center gap-2 text-[11.5px] text-slate-500 dark:text-slate-400">
              <span>Engineering Essay</span>
              <span aria-hidden="true">·</span>
              <span>{activeArticle.published}</span>
              <span aria-hidden="true">·</span>
              <span>{activeArticle.readTime}</span>
            </div>

            <h1 className="font-editorial text-[22px] leading-snug font-semibold text-slate-900 dark:text-white">
              {activeArticle.title}
            </h1>

            <p className="text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
              {activeArticle.subtitle}
            </p>

            <div className="border-t border-slate-200 dark:border-white/10 pt-4 space-y-4">
              {activeArticle.sections.map((sec) => (
                <section key={sec.heading} className="space-y-1.5">
                  <h2 className="text-[14px] font-semibold text-slate-900 dark:text-white">
                    {sec.heading}
                  </h2>
                  <p className="text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
                    {sec.body}
                  </p>
                </section>
              ))}
            </div>
          </article>
        </div>
      )}
    </div>
  );
};
