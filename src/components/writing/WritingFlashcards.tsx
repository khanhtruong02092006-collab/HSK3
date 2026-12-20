import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  RotateCcw,
  Shuffle,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { WritingItem, WritingMasteryStatus } from '../../types/writing';
import { shuffleArray } from '../../utils/shuffle';
import { speakChinese } from '../../utils/speech';

interface WritingFlashcardsProps {
  items: WritingItem[];
  speechRate: number;
  statusById: Record<string, WritingMasteryStatus>;
  wrongCounts: Record<string, number>;
  onRate: (id: string, status: WritingMasteryStatus) => void;
}

function highlightKeyword(sentence: string, keyword: string): React.ReactNode {
  if (!keyword || !sentence.includes(keyword)) return sentence;
  const parts = sentence.split(keyword);
  return parts.map((part, idx) => (
    <React.Fragment key={idx}>
      {part}
      {idx < parts.length - 1 && (
        <span className="rounded bg-orange-100 px-1 font-bold text-orange-700 dark:bg-orange-500/25 dark:text-orange-300">
          {keyword}
        </span>
      )}
    </React.Fragment>
  ));
}

export const WritingFlashcards: React.FC<WritingFlashcardsProps> = ({
  items,
  speechRate,
  statusById,
  wrongCounts,
  onRate,
}) => {
  const [queue, setQueue] = useState<WritingItem[]>(items);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [doneCount, setDoneCount] = useState(0);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    // Prioritize confused / weak items first
    const prioritized = [...items].sort((a, b) => {
      const wa = (statusById[a.id] === 'confused' ? 5 : 0) + (wrongCounts[a.id] ?? 0);
      const wb = (statusById[b.id] === 'confused' ? 5 : 0) + (wrongCounts[b.id] ?? 0);
      return wb - wa;
    });
    setQueue(prioritized);
    setIndex(0);
    setFlipped(false);
    setDoneCount(0);
    setCompleted(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  const current = queue[index];

  const goNext = useCallback(() => {
    if (queue.length === 0) return;
    setFlipped(false);
    setIndex((i) => (i + 1) % queue.length);
  }, [queue.length]);

  const goPrev = useCallback(() => {
    if (queue.length === 0) return;
    setFlipped(false);
    setIndex((i) => (i - 1 + queue.length) % queue.length);
  }, [queue.length]);

  const handleRate = useCallback(
    (status: WritingMasteryStatus) => {
      if (!current) return;
      onRate(current.id, status);
      setFlipped(false);

      if (status === 'mastered') {
        const nextQueue = queue.filter((_, i) => i !== index);
        setDoneCount((d) => d + 1);
        if (nextQueue.length === 0) {
          setQueue([]);
          setCompleted(true);
        } else {
          setQueue(nextQueue);
          setIndex((i) => (i >= nextQueue.length ? 0 : i));
        }
      } else {
        // Re-insert weak/confused card sooner (2 slots ahead for confused, 4 for unlearned)
        if (queue.length <= 1) return;
        const offset = status === 'confused' ? 2 : 4;
        const rest = queue.filter((_, i) => i !== index);
        const insertAt = Math.min(rest.length, index + offset);
        const nextQueue = [...rest.slice(0, insertAt), current, ...rest.slice(insertAt)];
        setQueue(nextQueue);
        setIndex((i) => (i >= nextQueue.length ? 0 : i));
      }
    },
    [current, index, onRate, queue]
  );

  // Keyboard shortcuts: Space (flip), Left/Right (navigate), R (speak)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (completed || !current) return;

      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        speakChinese(current.hanzi, speechRate);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [completed, current, goNext, goPrev, speechRate]);

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-orange-200 bg-white py-14 text-center dark:border-slate-700 dark:bg-slate-900">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          Không có từ nào trong nhóm lọc này.
        </p>
      </div>
    );
  }

  if (completed) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm dark:border-emerald-500/30 dark:bg-slate-900">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
          <Sparkles className="h-7 w-7" />
        </div>
        <h3 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
          Hoàn thành phiên Flashcard Viết HSK3!
        </h3>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          Bạn đã thuộc toàn bộ <strong>{items.length} từ</strong> trong bộ lọc hiện tại.
        </p>
        <button
          onClick={() => {
            setQueue(shuffleArray(items));
            setIndex(0);
            setFlipped(false);
            setDoneCount(0);
            setCompleted(false);
          }}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
        >
          <RotateCcw className="h-4 w-4" />
          Ôn lại từ đầu
        </button>
      </div>
    );
  }

  if (!current) return null;
  const pct = Math.round((doneCount / items.length) * 100);
  const currentStatus = statusById[current.id] ?? 'unlearned';

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-orange-100 bg-white px-4 py-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Còn lại: <strong className="text-slate-900 dark:text-white">{queue.length}</strong> thẻ · Đã thuộc phiên này:{' '}
          <strong className="text-emerald-600 dark:text-emerald-400">
            {doneCount}/{items.length}
          </strong>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              setQueue((q) => shuffleArray(q));
              setIndex(0);
              setFlipped(false);
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Xáo trộn
          </button>
        </div>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-orange-100 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* 3D Card */}
      <div className="perspective-1000">
        <div
          onClick={() => setFlipped((f) => !f)}
          className={`relative min-h-[360px] sm:min-h-[390px] w-full cursor-pointer transition-transform duration-500 transform-style-3d ${
            flipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* FRONT */}
          <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-3xl border border-orange-100 bg-white p-6 sm:p-8 shadow-lg shadow-orange-100/40 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700 dark:bg-orange-500/15 dark:text-orange-300">
                  Nhóm {current.groupId}
                </span>
                {currentStatus === 'confused' && (
                  <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                    Còn nhầm
                  </span>
                )}
                {currentStatus === 'mastered' && (
                  <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                    Đã thuộc
                  </span>
                )}
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  speakChinese(current.hanzi, speechRate);
                }}
                className="rounded-xl bg-orange-50 p-2.5 text-orange-600 hover:bg-orange-100 dark:bg-orange-500/15 dark:text-orange-400"
                title="Phát âm (phím R)"
              >
                <Volume2 className="h-5 w-5" />
              </button>
            </div>

            <div className="my-auto text-center">
              <span className="font-hanzi text-7xl sm:text-8xl font-bold tracking-wider text-slate-900 dark:text-white">
                {current.hanzi}
              </span>
            </div>

            <p className="text-center text-xs text-slate-400 dark:text-slate-500">
              Bấm thẻ hoặc nhấn <kbd className="rounded border border-slate-300 px-1.5 py-0.5 text-[10px] dark:border-slate-700">Space</kbd> để lật xem nghĩa & mẹo phân biệt
            </p>
          </div>

          {/* BACK */}
          <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-3xl border border-orange-200 bg-gradient-to-b from-white to-orange-50/40 p-5 sm:p-7 shadow-lg shadow-orange-100/50 dark:border-orange-500/30 dark:from-slate-900 dark:to-slate-900 dark:shadow-black/30 overflow-y-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-baseline gap-2.5">
                <span className="font-hanzi text-3xl font-bold text-slate-900 dark:text-white">
                  {current.hanzi}
                </span>
                <span className="text-lg font-semibold text-orange-600 dark:text-orange-400">
                  {current.pinyin}
                </span>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  speakChinese(current.hanzi, speechRate);
                }}
                className="rounded-xl bg-orange-50 p-2 text-orange-600 hover:bg-orange-100 dark:bg-orange-500/15 dark:text-orange-400"
              >
                <Volume2 className="h-4 w-4" />
              </button>
            </div>

            <div className="my-3 space-y-3">
              <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {current.meaning}
              </p>

              <div className="rounded-xl border border-amber-200/80 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                <strong className="font-bold">Mẹo nhớ:</strong> {current.tip}
              </div>

              <div
                onClick={(e) => e.stopPropagation()}
                className="space-y-2"
              >
                {current.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="flex items-start justify-between gap-2 rounded-xl border border-orange-100 bg-white/90 p-3 dark:border-slate-700 dark:bg-slate-800/80"
                  >
                    <div className="space-y-0.5 text-xs sm:text-sm">
                      <p className="font-hanzi font-medium text-slate-900 dark:text-white">
                        {highlightKeyword(ex.zh, current.hanzi)}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{ex.pinyin}</p>
                      <p className="text-xs text-slate-700 dark:text-slate-200">{ex.vi}</p>
                    </div>
                    <button
                      onClick={() => speakChinese(ex.zh, speechRate)}
                      className="shrink-0 rounded-lg bg-orange-50 p-1.5 text-orange-600 hover:bg-orange-100 dark:bg-orange-500/15 dark:text-orange-400"
                      title="Nghe câu ví dụ"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-center text-[11px] text-slate-400">Bấm thẻ để quay lại mặt trước</p>
          </div>
        </div>
      </div>

      {/* 3 Rating Buttons */}
      <div className="grid grid-cols-3 gap-2.5">
        <button
          onClick={() => handleRate('unlearned')}
          className="flex items-center justify-center gap-1.5 rounded-2xl border-2 border-rose-200 bg-rose-50 py-3 text-xs sm:text-sm font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
        >
          <X className="h-4 w-4" />
          Chưa thuộc
        </button>
        <button
          onClick={() => handleRate('confused')}
          className="flex items-center justify-center gap-1.5 rounded-2xl border-2 border-amber-200 bg-amber-50 py-3 text-xs sm:text-sm font-bold text-amber-800 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300"
        >
          <AlertTriangle className="h-4 w-4" />
          Còn nhầm
        </button>
        <button
          onClick={() => handleRate('mastered')}
          className="flex items-center justify-center gap-1.5 rounded-2xl border-2 border-emerald-200 bg-emerald-50 py-3 text-xs sm:text-sm font-bold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
        >
          <Check className="h-4 w-4" />
          Đã thuộc
        </button>
      </div>

      {/* Prev / Next */}
      <div className="flex items-center justify-between pt-1">
        <button
          onClick={goPrev}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Từ trước
        </button>
        <span className="hidden sm:inline text-[11px] text-slate-400">
          Space: Lật · ←/→: Chuyển từ · R: Nghe
        </span>
        <button
          onClick={goNext}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
        >
          Từ tiếp
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
