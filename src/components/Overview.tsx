import React from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  CheckSquare,
  Flame,
  Keyboard,
  Layers,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import { LESSONS_META, VOCAB_BY_LESSON, VOCAB_LIST } from '../data';
import { StudyMode, StudyProgress, StudyScope } from '../types/vocab';

interface OverviewProps {
  selectedLessons: number[];
  onToggleLesson: (lesson: number) => void;
  onSetSelectedLessons: (lessons: number[]) => void;
  onStartStudy: (scope: StudyScope, mode: StudyMode) => void;
  masteredSet: Set<string>;
  starredSet: Set<string>;
  weakWordIds: string[];
  effectiveStreak: number;
  progress: StudyProgress;
}

export const Overview: React.FC<OverviewProps> = ({
  selectedLessons,
  onToggleLesson,
  onSetSelectedLessons,
  onStartStudy,
  masteredSet,
  starredSet,
  weakWordIds,
  effectiveStreak,
  progress,
}) => {
  const totalWords = VOCAB_LIST.length;
  const masteredCount = masteredSet.size;
  const overallPercent = Math.round((masteredCount / totalWords) * 100);
  const unmasteredCount = totalWords - masteredCount;
  const starredCount = starredSet.size;
  const weakCount = weakWordIds.length;
  const latestQuiz = progress.quizHistory[0];

  const selectedSet = new Set(selectedLessons);
  const selectedWordCount = selectedLessons.reduce(
    (sum, l) => sum + (VOCAB_BY_LESSON[l]?.length ?? 0),
    0
  );

  const selectRange = (start: number, end: number) => {
    const arr: number[] = [];
    for (let i = start; i <= end; i++) arr.push(i);
    onSetSelectedLessons(arr);
  };

  return (
    <div className="space-y-6">
      {/* Hero Stats Section */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Overall Mastery */}
        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Tiến độ HSK 3
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
              {masteredCount}
            </span>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              / {totalWords} từ ({overallPercent}%)
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-orange-50 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all duration-500"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>

        {/* Streak */}
        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Chuỗi ngày học
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-orange-500 dark:bg-amber-500/15 dark:text-amber-400">
              <Flame className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
              {effectiveStreak}
            </span>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              ngày liên tiếp
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Kỷ lục tốt nhất: <strong className="text-slate-700 dark:text-slate-200">{progress.streak.best} ngày</strong>
          </p>
        </div>

        {/* Weak / Unmastered review */}
        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Cần ôn lại
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400">
              <AlertCircle className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
              {weakCount}
            </span>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              từ hay sai
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Chưa thuộc: <strong className="text-slate-700 dark:text-slate-200">{unmasteredCount}</strong> · Yêu thích:{' '}
            <strong className="text-orange-600 dark:text-orange-400">{starredCount}</strong>
          </p>
        </div>

        {/* Quiz Stats */}
        <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Trắc nghiệm gần nhất
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-500 dark:bg-orange-500/15 dark:text-orange-400">
              <Trophy className="h-4 w-4" />
            </div>
          </div>
          {latestQuiz ? (
            <>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                  {Math.round((latestQuiz.score / latestQuiz.total) * 100)}%
                </span>
                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  ({latestQuiz.score}/{latestQuiz.total} câu)
                </span>
              </div>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                Tổng số bài đã làm: <strong className="text-slate-700 dark:text-slate-200">{progress.quizHistory.length}</strong>
              </p>
            </>
          ) : (
            <>
              <div className="mt-2 text-2xl font-bold text-slate-400 dark:text-slate-600">
                Chưa có
              </div>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                Thử làm một bài Quiz để kiểm tra trí nhớ!
              </p>
            </>
          )}
        </div>
      </section>

      {/* Quick Review & Multi-Lesson Action Panel */}
      <section className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Sparkles className="h-4 w-4 text-orange-500" />
              Học theo bài đã chọn
              <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-700 dark:bg-orange-500/20 dark:text-orange-300">
                {selectedLessons.length} bài · {selectedWordCount} từ
              </span>
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Tích chọn 1 hoặc nhiều bài học bên dưới, sau đó chọn chế độ học bạn muốn.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              disabled={selectedLessons.length === 0}
              onClick={() =>
                onStartStudy({ type: 'lessons', lessons: selectedLessons }, 'list')
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-orange-200 bg-white px-3.5 py-2 text-xs font-semibold text-orange-700 transition-all hover:bg-orange-50 disabled:opacity-40 dark:border-orange-500/30 dark:bg-slate-800 dark:text-orange-300 dark:hover:bg-slate-700"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Danh sách từ
            </button>
            <button
              disabled={selectedLessons.length === 0}
              onClick={() =>
                onStartStudy({ type: 'lessons', lessons: selectedLessons }, 'flashcard')
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-orange-500/25 transition-all hover:bg-orange-600 disabled:opacity-40"
            >
              <Layers className="h-3.5 w-3.5" />
              Học Flashcard
            </button>
            <button
              disabled={selectedLessons.length === 0}
              onClick={() =>
                onStartStudy({ type: 'lessons', lessons: selectedLessons }, 'quiz')
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-orange-600/25 transition-all hover:bg-orange-700 disabled:opacity-40"
            >
              <CheckSquare className="h-3.5 w-3.5" />
              Làm Trắc nghiệm
            </button>
            <button
              disabled={selectedLessons.length === 0}
              onClick={() =>
                onStartStudy({ type: 'lessons', lessons: selectedLessons }, 'typing')
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-amber-500/25 transition-all hover:bg-amber-600 disabled:opacity-40"
            >
              <Keyboard className="h-3.5 w-3.5" />
              Luyện gõ
            </button>
          </div>
        </div>

        {/* Quick Review Modes */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-orange-100/80 pt-4 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
            Ôn tập thông minh:
          </span>
          <button
            disabled={weakCount === 0}
            onClick={() => onStartStudy({ type: 'review-weak' }, 'flashcard')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700 transition-colors hover:bg-orange-100 disabled:opacity-45 dark:border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-300 dark:hover:bg-orange-500/20"
          >
            <AlertCircle className="h-3.5 w-3.5" />
            Ôn từ hay sai ({weakCount})
          </button>
          <button
            disabled={unmasteredCount === 0}
            onClick={() => onStartStudy({ type: 'review-unmastered' }, 'flashcard')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 disabled:opacity-45 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300 dark:hover:bg-amber-500/20"
          >
            <Layers className="h-3.5 w-3.5" />
            Ôn từ chưa thuộc ({unmasteredCount})
          </button>
          <button
            disabled={starredCount === 0}
            onClick={() => onStartStudy({ type: 'review-starred' }, 'list')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-yellow-200 bg-yellow-50 px-3 py-1.5 text-xs font-semibold text-yellow-800 transition-colors hover:bg-yellow-100 disabled:opacity-45 dark:border-yellow-500/30 dark:bg-yellow-500/10 dark:text-yellow-300 dark:hover:bg-yellow-500/20"
          >
            <Star className="h-3.5 w-3.5" />
            Từ yêu thích ({starredCount})
          </button>
        </div>
      </section>

      {/* Lesson Selection Toolbar + 20 Lesson Cards */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Danh sách 20 bài học HSK 3
          </h2>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              onClick={() => selectRange(1, 20)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Tất cả (20)
            </button>
            <button
              onClick={() => selectRange(1, 5)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              Bài 1–5
            </button>
            <button
              onClick={() => selectRange(6, 10)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              Bài 6–10
            </button>
            <button
              onClick={() => selectRange(11, 15)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              Bài 11–15
            </button>
            <button
              onClick={() => selectRange(16, 20)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              Bài 16–20
            </button>
            {selectedLessons.length > 0 && (
              <button
                onClick={() => onSetSelectedLessons([])}
                className="rounded-lg px-2.5 py-1.5 font-medium text-orange-600 hover:bg-orange-50 dark:text-orange-400 dark:hover:bg-orange-500/10"
              >
                Bỏ chọn
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {LESSONS_META.map((meta) => {
            const words = VOCAB_BY_LESSON[meta.lesson] ?? [];
            const mastered = words.filter((w) => masteredSet.has(w.id)).length;
            const pct = words.length > 0 ? Math.round((mastered / words.length) * 100) : 0;
            const isSelected = selectedSet.has(meta.lesson);
            const isComplete = mastered === words.length && words.length > 0;

            return (
              <div
                key={meta.lesson}
                onClick={() => onToggleLesson(meta.lesson)}
                className={`group relative cursor-pointer rounded-2xl border p-4 transition-all duration-200 ${
                  isSelected
                    ? 'border-orange-400 bg-orange-50/50 ring-2 ring-orange-500/20 dark:border-orange-500/70 dark:bg-orange-500/10'
                    : 'border-orange-100/80 bg-white hover:border-orange-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                }`}
              >
                {/* Header row */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex h-7 min-w-[2.25rem] items-center justify-center rounded-lg px-2 text-xs font-bold ${
                        isComplete
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                          : isSelected
                          ? 'bg-orange-500 text-white'
                          : 'bg-orange-50 text-orange-700 dark:bg-slate-800 dark:text-orange-300'
                      }`}
                    >
                      Bài {meta.lesson}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {words.length} từ
                    </span>
                  </div>

                  {/* Multi-select checkbox */}
                  <div
                    className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
                      isSelected
                        ? 'border-orange-500 bg-orange-500 text-white'
                        : 'border-slate-300 bg-white group-hover:border-orange-400 dark:border-slate-600 dark:bg-slate-800'
                    }`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </div>
                </div>

                {/* Title */}
                <div className="mt-3">
                  <h3 className="font-hanzi text-sm font-semibold text-slate-900 dark:text-white line-clamp-1">
                    {meta.titleZh}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                    {meta.titleVi}
                  </p>
                </div>

                {/* Progress bar */}
                <div className="mt-3.5">
                  <div className="flex items-center justify-between text-[11px] font-medium">
                    <span className="text-slate-500 dark:text-slate-400">{meta.topic}</span>
                    <span
                      className={
                        isComplete
                          ? 'font-bold text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-600 dark:text-slate-300'
                      }
                    >
                      {mastered}/{words.length} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-orange-50 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isComplete
                          ? 'bg-emerald-500'
                          : 'bg-gradient-to-r from-orange-500 to-amber-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Direct 1-click study actions for this single lesson */}
                <div
                  className="mt-3.5 flex items-center gap-1.5 border-t border-orange-100/80 pt-3 dark:border-slate-800/80"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() =>
                      onStartStudy({ type: 'lessons', lessons: [meta.lesson] }, 'list')
                    }
                    className="flex-1 rounded-lg bg-slate-100 py-1.5 text-[11px] font-semibold text-slate-700 transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    Từ vựng
                  </button>
                  <button
                    onClick={() =>
                      onStartStudy({ type: 'lessons', lessons: [meta.lesson] }, 'flashcard')
                    }
                    className="flex-1 rounded-lg bg-orange-50 py-1.5 text-[11px] font-semibold text-orange-700 transition-colors hover:bg-orange-100 dark:bg-orange-500/15 dark:text-orange-300 dark:hover:bg-orange-500/25"
                  >
                    Thẻ nhớ
                  </button>
                  <button
                    onClick={() =>
                      onStartStudy({ type: 'lessons', lessons: [meta.lesson] }, 'quiz')
                    }
                    className="flex-1 rounded-lg bg-amber-50 py-1.5 text-[11px] font-semibold text-amber-700 transition-colors hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25"
                  >
                    Quiz
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
