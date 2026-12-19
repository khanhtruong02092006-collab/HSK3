import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  RotateCcw,
  Shuffle,
  Sparkles,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import { AppSettings, VocabItem } from '../types/vocab';
import { speakChinese } from '../utils/speech';
import { shuffleArray } from '../utils/shuffle';
import { ToneHanzi, TonePinyin } from './ToneText';

interface FlashcardsProps {
  words: VocabItem[];
  scopeKey: string;
  scopeLabel: string;
  masteredSet: Set<string>;
  starredSet: Set<string>;
  settings: AppSettings;
  onMarkMastered: (id: string) => void;
  onMarkWeak: (id: string) => void;
  onToggleStarred: (id: string) => void;
}

export const Flashcards: React.FC<FlashcardsProps> = ({
  words,
  scopeKey,
  scopeLabel,
  masteredSet,
  starredSet,
  settings,
  onMarkMastered,
  onMarkWeak,
  onToggleStarred,
}) => {
  const [queue, setQueue] = useState<VocabItem[]>(words);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showFrontPinyin, setShowFrontPinyin] = useState(false);
  const [knownInSession, setKnownInSession] = useState<Set<string>>(new Set());
  const [requeuedCount, setRequeuedCount] = useState(0);
  const [completed, setCompleted] = useState(false);

  // Reset session only when study scope changes
  useEffect(() => {
    setQueue(words);
    setIndex(0);
    setFlipped(false);
    setKnownInSession(new Set());
    setRequeuedCount(0);
    setCompleted(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopeKey]);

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

  const handleKnown = useCallback(() => {
    if (!current) return;
    onMarkMastered(current.id);
    const nextKnown = new Set(knownInSession);
    nextKnown.add(current.id);
    setKnownInSession(nextKnown);
    setFlipped(false);

    // Remove current card from active review queue
    const nextQueue = queue.filter((_, i) => i !== index);
    if (nextQueue.length === 0) {
      setQueue([]);
      setCompleted(true);
    } else {
      setQueue(nextQueue);
      setIndex((i) => (i >= nextQueue.length ? 0 : i));
    }
  }, [current, index, knownInSession, onMarkMastered, queue]);

  const handleNotYet = useCallback(() => {
    if (!current) return;
    onMarkWeak(current.id);
    setRequeuedCount((c) => c + 1);
    setFlipped(false);

    if (queue.length <= 1) return;
    // Re-insert 2-4 slots ahead (or at the end) so user sees it again soon
    const withoutCurrent = queue.filter((_, i) => i !== index);
    const insertPos = Math.min(withoutCurrent.length, index + 3);
    const nextQueue = [
      ...withoutCurrent.slice(0, insertPos),
      current,
      ...withoutCurrent.slice(insertPos),
    ];
    setQueue(nextQueue);
    setIndex((i) => (i >= nextQueue.length ? 0 : i));
  }, [current, index, onMarkWeak, queue]);

  const handleShuffle = useCallback(() => {
    setQueue((prev) => shuffleArray(prev));
    setIndex(0);
    setFlipped(false);
  }, []);

  const handleRestart = useCallback(() => {
    setQueue(words);
    setIndex(0);
    setFlipped(false);
    setKnownInSession(new Set());
    setRequeuedCount(0);
    setCompleted(false);
  }, [words]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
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
      } else if (e.key === '1') {
        e.preventDefault();
        handleNotYet();
      } else if (e.key === '2') {
        e.preventDefault();
        handleKnown();
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        speakChinese(current.hanzi, settings.speechRate);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [completed, current, goNext, goPrev, handleKnown, handleNotYet, settings.speechRate]);

  if (words.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 py-16 text-center dark:border-slate-700 dark:bg-slate-900/70">
        <p className="text-base font-semibold text-slate-700 dark:text-slate-200">
          Không có từ vựng nào trong phạm vi đã chọn.
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Hãy quay lại Trang tổng quan để chọn bài học.
        </p>
      </div>
    );
  }

  if (completed) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm dark:border-emerald-500/30 dark:bg-slate-900">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
          <Sparkles className="h-8 w-8" />
        </div>
        <h2 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">
          Xuất sắc! Hoàn thành phiên học
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Bạn đã đánh dấu thuộc tất cả <strong>{words.length} từ</strong> trong{' '}
          <strong>{scopeLabel}</strong>.
        </p>
        {requeuedCount > 0 && (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Số lượt ôn lại trong phiên: {requeuedCount}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={handleRestart}
            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-orange-600"
          >
            <RotateCcw className="h-4 w-4" />
            Học lại từ đầu
          </button>
          <button
            onClick={() => {
              setQueue(shuffleArray(words));
              setIndex(0);
              setFlipped(false);
              setKnownInSession(new Set());
              setRequeuedCount(0);
              setCompleted(false);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Shuffle className="h-4 w-4" />
            Xáo trộn & học lại
          </button>
        </div>
      </div>
    );
  }

  const totalInitial = words.length;
  const doneCount = knownInSession.size;
  const progressPct = Math.round((doneCount / totalInitial) * 100);
  const isStarred = current ? starredSet.has(current.id) : false;
  const isAlreadyMastered = current ? masteredSet.has(current.id) : false;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-100 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h1 className="text-sm font-bold text-slate-900 dark:text-white">
            Flashcard — {scopeLabel}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Thẻ {index + 1}/{queue.length} còn lại · Đã xong {doneCount}/{totalInitial}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFrontPinyin((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              showFrontPinyin
                ? 'border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-500/40 dark:bg-orange-500/15 dark:text-orange-300'
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {showFrontPinyin ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            Pinyin mặt trước
          </button>

          <button
            onClick={handleShuffle}
            title="Xáo trộn thẻ"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Xáo trộn
          </button>

          <button
            onClick={handleRestart}
            title="Làm mới phiên"
            className="rounded-xl border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-orange-100/80 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* 3D Flip Card */}
      {current && (
        <div className="perspective-1000">
          <div
            onClick={() => setFlipped((f) => !f)}
            className={`relative min-h-[370px] sm:min-h-[400px] w-full cursor-pointer transition-transform duration-500 transform-style-3d ${
              flipped ? 'rotate-y-180' : ''
            }`}
          >
            {/* FRONT FACE */}
            <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-3xl border border-orange-100 bg-white p-6 sm:p-8 shadow-lg shadow-orange-100/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    Bài {current.lesson}
                  </span>
                  {isAlreadyMastered && (
                    <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                      Đã thuộc
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => onToggleStarred(current.id)}
                    className={`rounded-xl p-2 transition-colors ${
                      isStarred
                        ? 'bg-amber-50 text-amber-500 dark:bg-amber-500/15'
                        : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                    title="Đánh dấu sao"
                  >
                    <Star className={`h-5 w-5 ${isStarred ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    onClick={() => speakChinese(current.hanzi, settings.speechRate)}
                    className="rounded-xl bg-orange-50 p-2.5 text-orange-600 transition-colors hover:bg-orange-100 dark:bg-orange-500/15 dark:text-orange-400 dark:hover:bg-orange-500/25"
                    title="Phát âm (phím R)"
                  >
                    <Volume2 className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col items-center justify-center py-6 text-center">
                <ToneHanzi
                  hanzi={current.hanzi}
                  pinyin={current.pinyin}
                  syllables={current.syllables}
                  toneColors={settings.toneColors}
                  className="text-6xl sm:text-7xl font-bold tracking-wider text-slate-900 dark:text-white"
                />
                {showFrontPinyin && (
                  <TonePinyin
                    pinyin={current.pinyin}
                    syllables={current.syllables}
                    toneColors={settings.toneColors}
                    className="mt-4 text-2xl font-semibold text-slate-600 dark:text-slate-300"
                  />
                )}
              </div>

              <p className="text-center text-xs font-medium text-slate-400 dark:text-slate-500">
                Nhấn vào thẻ hoặc phím <kbd className="rounded border border-slate-300 px-1.5 py-0.5 text-[10px] dark:border-slate-700">Space</kbd> để xem nghĩa
              </p>
            </div>

            {/* BACK FACE */}
            <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-3xl border border-orange-200 bg-gradient-to-b from-white to-orange-50/40 p-6 sm:p-8 shadow-lg shadow-orange-100/60 dark:border-orange-500/30 dark:from-slate-900 dark:to-slate-900 dark:shadow-black/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700 dark:bg-orange-500/15 dark:text-orange-300">
                    {current.pos}
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    Bài {current.lesson}
                  </span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    speakChinese(current.hanzi, settings.speechRate);
                  }}
                  className="rounded-xl bg-orange-50 p-2 text-orange-600 hover:bg-orange-100 dark:bg-orange-500/15 dark:text-orange-400"
                  title="Nghe từ"
                >
                  <Volume2 className="h-5 w-5" />
                </button>
              </div>

              <div className="my-auto space-y-4 text-center">
                <div>
                  <ToneHanzi
                    hanzi={current.hanzi}
                    pinyin={current.pinyin}
                    syllables={current.syllables}
                    toneColors={settings.toneColors}
                    className="text-4xl font-bold text-slate-900 dark:text-white"
                  />
                  <div className="mt-1">
                    <TonePinyin
                      pinyin={current.pinyin}
                      syllables={current.syllables}
                      toneColors={settings.toneColors}
                      className="text-xl font-semibold text-slate-600 dark:text-slate-300"
                    />
                  </div>
                </div>

                <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                  {current.meaning}
                </p>

                {/* Example box */}
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="mx-auto max-w-lg rounded-2xl border border-slate-200/80 bg-white/90 p-4 text-left dark:border-slate-700/80 dark:bg-slate-800/80"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="font-hanzi text-base font-medium text-slate-900 dark:text-white">
                        {current.example}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {current.examplePinyin}
                      </p>
                      <p className="text-sm text-slate-700 dark:text-slate-200">
                        {current.exampleMeaning}
                      </p>
                    </div>
                    <button
                      onClick={() => speakChinese(current.example, settings.speechRate)}
                      title="Đọc câu ví dụ"
                      className="shrink-0 rounded-xl bg-orange-50 p-2 text-orange-600 hover:bg-orange-100 dark:bg-orange-500/15 dark:text-orange-400"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              <p className="text-center text-xs text-slate-400 dark:text-slate-500">
                Bấm thẻ để lật lại mặt trước
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Rating & Navigation Controls */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={handleNotYet}
          className="flex items-center justify-center gap-2 rounded-2xl border-2 border-rose-200 bg-rose-50 py-3.5 text-sm font-bold text-rose-700 transition-all hover:bg-rose-100 active:scale-[0.99] dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
        >
          <X className="h-5 w-5" />
          Chưa nhớ
          <kbd className="hidden sm:inline rounded bg-rose-200/70 px-1.5 py-0.5 text-[11px] dark:bg-rose-500/30">
            1
          </kbd>
        </button>

        <button
          onClick={handleKnown}
          className="flex items-center justify-center gap-2 rounded-2xl border-2 border-emerald-200 bg-emerald-50 py-3.5 text-sm font-bold text-emerald-700 transition-all hover:bg-emerald-100 active:scale-[0.99] dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20"
        >
          <Check className="h-5 w-5" />
          Đã thuộc
          <kbd className="hidden sm:inline rounded bg-emerald-200/70 px-1.5 py-0.5 text-[11px] dark:bg-emerald-500/30">
            2
          </kbd>
        </button>
      </div>

      {/* Prev / Next + Shortcuts legend */}
      <div className="flex items-center justify-between pt-1">
        <button
          onClick={goPrev}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Thẻ trước
        </button>

        <div className="hidden sm:flex items-center gap-3 text-[11px] text-slate-400 dark:text-slate-500">
          <span>Space: Lật</span>
          <span>←/→: Chuyển</span>
          <span>1: Chưa nhớ</span>
          <span>2: Đã thuộc</span>
          <span>R: Nghe</span>
        </div>

        <button
          onClick={goNext}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
        >
          Thẻ tiếp
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
