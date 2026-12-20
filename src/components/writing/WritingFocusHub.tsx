import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Columns2,
  FileEdit,
  Layers,
  PenTool,
} from 'lucide-react';
import { WRITING_GROUPS, WRITING_ITEMS } from '../../data/writingFocusData';
import { useWritingProgress } from '../../hooks/useWritingProgress';
import { AppSettings } from '../../types/vocab';
import { WritingGroupId, WritingTab } from '../../types/writing';
import { WritingComparePairs } from './WritingComparePairs';
import { WritingFillBlank } from './WritingFillBlank';
import { WritingFlashcards } from './WritingFlashcards';
import { WritingStats } from './WritingStats';
import { WritingStrokePractice } from './WritingStrokePractice';

interface WritingFocusHubProps {
  settings: AppSettings;
}

type GroupFilter = 'all' | 'weak' | WritingGroupId;

const TABS: { id: WritingTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'flashcard', label: 'Flashcard thông minh', icon: Layers },
  { id: 'fill-blank', label: 'Điền chữ HSK3', icon: FileEdit },
  { id: 'compare', label: 'So sánh dễ nhầm', icon: Columns2 },
  { id: 'stroke', label: 'Tập viết nét chữ', icon: PenTool },
  { id: 'stats', label: 'Thống kê & Ôn sai', icon: BarChart3 },
];

export const WritingFocusHub: React.FC<WritingFocusHubProps> = ({ settings }) => {
  const [activeTab, setActiveTab] = useState<WritingTab>('flashcard');
  const [groupFilter, setGroupFilter] = useState<GroupFilter>('all');

  const { progress, weakIds, setStatus, recordFillAttempt, resetWritingProgress } =
    useWritingProgress();

  const filteredItems = useMemo(() => {
    if (groupFilter === 'all') return WRITING_ITEMS;
    if (groupFilter === 'weak') return WRITING_ITEMS.filter((i) => weakIds.has(i.id));
    return WRITING_ITEMS.filter((i) => i.groupId === groupFilter);
  }, [groupFilter, weakIds]);

  const showGroupFilter = activeTab === 'flashcard' || activeTab === 'fill-blank' || activeTab === 'stroke';

  return (
    <div className="space-y-5">
      {/* Header Banner + Sub-Tabs */}
      <div className="rounded-3xl border border-orange-100 bg-white p-4 sm:p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              Trọng tâm phần Viết HSK 3 (6 nhóm từ vựng)
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ôn chữ dễ nhầm, lượng từ, động/tính từ đơn, phó từ & tập viết thứ tự nét chuẩn.
            </p>
          </div>
          {weakIds.size > 0 && (
            <button
              onClick={() => {
                setGroupFilter('weak');
                if (activeTab === 'compare' || activeTab === 'stats') {
                  setActiveTab('flashcard');
                }
              }}
              className="inline-flex items-center gap-1.5 self-start rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
            >
              <AlertCircle className="h-3.5 w-3.5" />
              Ôn từ hay sai ({weakIds.size})
            </button>
          )}
        </div>

        {/* 5 Tabs */}
        <div className="flex flex-wrap gap-1.5 border-t border-orange-100/80 pt-3 dark:border-slate-800">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  active
                    ? 'bg-orange-500 text-white shadow-sm shadow-orange-500/25'
                    : 'bg-orange-50/60 text-slate-600 hover:bg-orange-100/70 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Group Filter Pills */}
        {showGroupFilter && (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-orange-100/60 pt-3 dark:border-slate-800/80">
            <button
              onClick={() => setGroupFilter('all')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                groupFilter === 'all'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              Tất cả ({WRITING_ITEMS.length})
            </button>
            {WRITING_GROUPS.map((g) => (
              <button
                key={g.id}
                onClick={() => setGroupFilter(g.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  groupFilter === g.id
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {g.shortTitle}
              </button>
            ))}
            <button
              disabled={weakIds.size === 0}
              onClick={() => setGroupFilter('weak')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors disabled:opacity-40 ${
                groupFilter === 'weak'
                  ? 'bg-rose-600 text-white'
                  : 'bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-300'
              }`}
            >
              Hay sai ({weakIds.size})
            </button>
          </div>
        )}
      </div>

      {/* Active Tab Content */}
      {activeTab === 'flashcard' && (
        <WritingFlashcards
          items={filteredItems}
          speechRate={settings.speechRate}
          statusById={progress.statusById}
          wrongCounts={progress.wrongCounts}
          onRate={setStatus}
        />
      )}

      {activeTab === 'fill-blank' && (
        <WritingFillBlank
          items={filteredItems}
          speechRate={settings.speechRate}
          onAttempt={recordFillAttempt}
        />
      )}

      {activeTab === 'compare' && <WritingComparePairs speechRate={settings.speechRate} />}

      {activeTab === 'stroke' && (
        <WritingStrokePractice items={filteredItems} speechRate={settings.speechRate} />
      )}

      {activeTab === 'stats' && (
        <WritingStats
          progress={progress}
          weakIds={weakIds}
          speechRate={settings.speechRate}
          onSelectGroup={(gId) => {
            setGroupFilter(gId);
            setActiveTab('flashcard');
          }}
          onStudyWeak={() => {
            setGroupFilter('weak');
            setActiveTab('flashcard');
          }}
          onReset={resetWritingProgress}
        />
      )}
    </div>
  );
};
