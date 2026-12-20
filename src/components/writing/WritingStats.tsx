import React from 'react';
import { AlertCircle, CheckCircle2, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { WRITING_GROUPS, WRITING_ITEMS } from '../../data/writingFocusData';
import { WritingGroupId, WritingProgressData } from '../../types/writing';
import { speakChinese } from '../../utils/speech';

interface WritingStatsProps {
  progress: WritingProgressData;
  weakIds: Set<string>;
  speechRate: number;
  onSelectGroup: (groupId: WritingGroupId) => void;
  onStudyWeak: () => void;
  onReset: () => void;
}

export const WritingStats: React.FC<WritingStatsProps> = ({
  progress,
  weakIds,
  speechRate,
  onSelectGroup,
  onStudyWeak,
  onReset,
}) => {
  const totalItems = WRITING_ITEMS.length;
  const masteredCount = WRITING_ITEMS.filter(
    (i) => progress.statusById[i.id] === 'mastered'
  ).length;
  const confusedCount = WRITING_ITEMS.filter(
    (i) => progress.statusById[i.id] === 'confused'
  ).length;

  const weakItems = WRITING_ITEMS.filter((i) => weakIds.has(i.id)).sort(
    (a, b) => (progress.wrongCounts[b.id] ?? 0) - (progress.wrongCounts[a.id] ?? 0)
  );

  const fillAcc =
    progress.fillStats.total > 0
      ? Math.round((progress.fillStats.correct / progress.fillStats.total) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Top Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Đã thuộc trọng tâm Viết
            </span>
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
            {masteredCount}{' '}
            <span className="text-sm font-medium text-slate-500">/ {totalItems} từ</span>
          </p>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Còn nhầm / Hay sai
            </span>
            <AlertCircle className="h-5 w-5 text-orange-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
            {weakItems.length}{' '}
            <span className="text-sm font-medium text-slate-500">
              ({confusedCount} đánh dấu còn nhầm)
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Độ chính xác Điền chữ
            </span>
            <Sparkles className="h-5 w-5 text-amber-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
            {fillAcc}%{' '}
            <span className="text-sm font-medium text-slate-500">
              ({progress.fillStats.correct}/{progress.fillStats.total} câu)
            </span>
          </p>
        </div>
      </div>

      {/* Progress by 6 Groups */}
      <div className="rounded-3xl border border-orange-100 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            Tiến độ theo 6 nhóm trọng tâm
          </h3>
          <button
            onClick={onReset}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Đặt lại thống kê Viết
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {WRITING_GROUPS.map((group) => {
            const gItems = WRITING_ITEMS.filter((i) => i.groupId === group.id);
            const gMastered = gItems.filter(
              (i) => progress.statusById[i.id] === 'mastered'
            ).length;
            const pct = gItems.length > 0 ? Math.round((gMastered / gItems.length) * 100) : 0;

            return (
              <button
                key={group.id}
                onClick={() => onSelectGroup(group.id)}
                className="rounded-2xl border border-orange-100 bg-orange-50/20 p-4 text-left transition-all hover:border-orange-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {group.shortTitle}
                  </span>
                  <span className="text-xs font-bold text-orange-600 dark:text-orange-400">
                    {gMastered}/{gItems.length} ({pct}%)
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                  {group.description}
                </p>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-orange-100 dark:bg-slate-700">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Weak Words List */}
      <div className="rounded-3xl border border-orange-100 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Các từ hay làm sai / còn nhầm ({weakItems.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tự động gom từ Flashcard ("Chưa thuộc" / "Còn nhầm") và bài Điền chữ bị sai.
            </p>
          </div>
          {weakItems.length > 0 && (
            <button
              onClick={onStudyWeak}
              className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-orange-600"
            >
              Ôn ngay các từ hay sai ({weakItems.length})
            </button>
          )}
        </div>

        {weakItems.length === 0 ? (
          <p className="mt-4 rounded-xl bg-orange-50/40 p-4 text-center text-xs text-slate-500 dark:bg-slate-800/40 dark:text-slate-400">
            Chưa có từ nào bị đánh dấu nhầm hoặc làm sai. Tiếp tục luyện tập nhé!
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {weakItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-orange-100 bg-orange-50/20 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    onClick={() => speakChinese(item.hanzi, speechRate)}
                    className="shrink-0 rounded-lg bg-orange-50 p-2 text-orange-600 hover:bg-orange-100 dark:bg-orange-500/15 dark:text-orange-400"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="font-hanzi text-xl font-bold text-slate-900 dark:text-white">
                        {item.hanzi}
                      </span>
                      <span className="text-xs font-semibold text-orange-600 dark:text-orange-400">
                        {item.pinyin}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                      {item.meaning}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-lg bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
                  Nhầm {progress.wrongCounts[item.id] ?? 1}x
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
