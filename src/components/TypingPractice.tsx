import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Keyboard,
  RotateCcw,
  Shuffle,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { AppSettings, VocabItem } from '../types/vocab';
import { matchTypingAnswer, splitPinyinSyllables, stripPinyinTones } from '../utils/pinyin';
import { speakChinese } from '../utils/speech';
import { shuffleArray } from '../utils/shuffle';
import { ToneHanzi, TonePinyin } from './ToneText';

interface TypingPracticeProps {
  words: VocabItem[];
  scopeKey: string;
  scopeLabel: string;
  settings: AppSettings;
  onMarkWeak: (id: string) => void;
}

export const TypingPractice: React.FC<TypingPracticeProps> = ({
  words,
  scopeKey,
  scopeLabel,
  settings,
  onMarkWeak,
}) => {
  const [queue, setQueue] = useState<VocabItem[]>(() => shuffleArray(words));
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [result, setResult] = useState<{
    checked: boolean;
    correct: boolean;
    matchedBy: 'hanzi' | 'pinyin-tone' | 'pinyin-plain' | null;
  }>({ checked: false, correct: false, matchedBy: null });

  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [wrongItems, setWrongItems] = useState<VocabItem[]>([]);
  const [finished, setFinished] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const checkedAtRef = useRef<number>(0);

  useEffect(() => {
    setQueue(shuffleArray(words));
    setIdx(0);
    setInput('');
    setHintLevel(0);
    setResult({ checked: false, correct: false, matchedBy: null });
    setCorrectCount(0);
    setWrongCount(0);
    setWrongItems([]);
    setFinished(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopeKey]);

  useEffect(() => {
    if (!finished && !result.checked) {
      inputRef.current?.focus();
    }
  }, [idx, finished, result.checked]);

  const current = queue[idx];

  const handleRestart = (customList?: VocabItem[]) => {
    const list = customList ?? words;
    setQueue(shuffleArray(list));
    setIdx(0);
    setInput('');
    setHintLevel(0);
    setResult({ checked: false, correct: false, matchedBy: null });
    setCorrectCount(0);
    setWrongCount(0);
    setWrongItems([]);
    setFinished(false);
  };

  const handleCheck = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!current) return;

    if (result.checked) {
      if (Date.now() - checkedAtRef.current < 300) return;
      handleNext();
      return;
    }

    const match = matchTypingAnswer(input, current);
    checkedAtRef.current = Date.now();
    inputRef.current?.blur();
    setResult({ checked: true, correct: match.correct, matchedBy: match.matchedBy });
    speakChinese(current.hanzi, settings.speechRate);

    if (match.correct) {
      setCorrectCount((c) => c + 1);
    } else {
      setWrongCount((c) => c + 1);
      setWrongItems((prev) =>
        prev.some((w) => w.id === current.id) ? prev : [...prev, current]
      );
      onMarkWeak(current.id);
    }
  };

  const handleNext = () => {
    if (idx + 1 >= queue.length) {
      setFinished(true);
    } else {
      setIdx((i) => i + 1);
      setInput('');
      setHintLevel(0);
      setResult({ checked: false, correct: false, matchedBy: null });
    }
  };

  const handleSkip = () => {
    if (!current || result.checked) return;
    checkedAtRef.current = Date.now();
    inputRef.current?.blur();
    setResult({ checked: true, correct: false, matchedBy: null });
    setWrongCount((c) => c + 1);
    setWrongItems((prev) =>
      prev.some((w) => w.id === current.id) ? prev : [...prev, current]
    );
    onMarkWeak(current.id);
    speakChinese(current.hanzi, settings.speechRate);
  };

  if (words.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 py-16 text-center dark:border-slate-700 dark:bg-slate-900/70">
        <p className="text-base font-semibold text-slate-700 dark:text-slate-200">
          Chưa có từ vựng để luyện gõ.
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Hãy chọn bài học ở Trang tổng quan trước nhé.
        </p>
      </div>
    );
  }

  if (finished) {
    const pct = queue.length > 0 ? Math.round((correctCount / queue.length) * 100) : 0;
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200/80 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
          <Sparkles className="h-8 w-8" />
        </div>
        <h2 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">
          Hoàn thành Luyện gõ!
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Chính xác <strong>{correctCount} / {queue.length}</strong> từ ({pct}%).
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          {wrongItems.length > 0 && (
            <button
              onClick={() => handleRestart(wrongItems)}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
            >
              <RotateCcw className="h-4 w-4" />
              Luyện lại {wrongItems.length} từ sai
            </button>
          )}
          <button
            onClick={() => handleRestart()}
            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
          >
            <Shuffle className="h-4 w-4" />
            Luyện lại toàn bộ
          </button>
        </div>
      </div>
    );
  }

  if (!current) return null;

  const progressPct = Math.round(((idx + (result.checked ? 1 : 0)) / queue.length) * 100);
  const syllables = splitPinyinSyllables(current.pinyin, current.syllables).filter(
    (s) => s !== '...' && s !== '…'
  );
  const firstLetterHint = syllables
    .map((s) => `${stripPinyinTones(s, 'u')[0] ?? ''}${'_'.repeat(Math.max(1, s.length - 1))}`)
    .join(' ');

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Top Bar */}
      <div className="flex items-center justify-between rounded-2xl border border-orange-100 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <Keyboard className="h-4 w-4 text-orange-500 dark:text-orange-400" />
          <span className="text-xs font-bold text-slate-900 dark:text-white">
            Luyện gõ — {scopeLabel}
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold">
          <span className="text-slate-500 dark:text-slate-400">
            Từ {idx + 1}/{queue.length}
          </span>
          <span className="text-emerald-600 dark:text-emerald-400">
            Đúng: {correctCount}
          </span>
          <span className="text-rose-600 dark:text-rose-400">
            Sai: {wrongCount}
          </span>
          <button
            onClick={() => handleRestart()}
            title="Xáo trộn lại"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Shuffle className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-orange-100/80 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-orange-500 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Main Prompt Card */}
      <div className="rounded-3xl border border-orange-100 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              Bài {current.lesson}
            </span>
            <span className="rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700 dark:bg-orange-500/15 dark:text-orange-300">
              {current.pos}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => speakChinese(current.hanzi, settings.speechRate)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-600 hover:bg-orange-100 dark:bg-orange-500/15 dark:text-orange-400"
            >
              <Volume2 className="h-4 w-4" />
              Nghe gợi ý
            </button>
            {!result.checked && (
              <button
                type="button"
                onClick={() => setHintLevel((h) => (h < 2 ? ((h + 1) as 1 | 2) : 2))}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                Gợi ý
              </button>
            )}
          </div>
        </div>

        <div className="my-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Gõ Pinyin (có dấu hoặc không dấu) hoặc Chữ Hán
          </p>
          <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {current.meaning}
          </h2>

          {hintLevel >= 1 && !result.checked && (
            <div className="mt-4 inline-flex flex-col items-center gap-1 rounded-xl bg-amber-50 px-4 py-2 text-xs font-medium text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
              <span>
                Gợi ý Pinyin: <code className="font-mono font-bold">{firstLetterHint}</code> ({syllables.length} âm tiết)
              </span>
              {hintLevel >= 2 && (
                <span className="font-hanzi text-base font-bold text-slate-900 dark:text-white">
                  Chữ Hán: {current.hanzi}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Input Form */}
        <form onSubmit={handleCheck} className="space-y-3">
          <div className="relative">
            <input
              ref={inputRef}
              type="text"
              value={input}
              disabled={result.checked}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ví dụ: zhoumo hoặc zhōumò hoặc 周末"
              autoComplete="off"
              className={`w-full rounded-2xl border-2 px-4 py-3.5 text-center text-lg font-semibold transition-all focus:outline-none ${
                result.checked
                  ? result.correct
                    ? 'border-emerald-500 bg-emerald-50/70 text-emerald-800 dark:border-emerald-400 dark:bg-emerald-500/15 dark:text-emerald-200'
                    : 'border-rose-500 bg-rose-50/70 text-rose-800 dark:border-rose-400 dark:bg-rose-500/15 dark:text-rose-200'
                  : 'border-orange-200 bg-orange-50/30 text-slate-900 focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/15 dark:border-slate-700 dark:bg-slate-800 dark:text-white'
              }`}
            />
          </div>

          {!result.checked ? (
            <div className="flex items-center gap-2.5">
              <button
                type="submit"
                disabled={!input.trim()}
                className="flex-1 rounded-2xl bg-orange-500 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-orange-600 disabled:opacity-45"
              >
                Kiểm tra (Enter)
              </button>
              <button
                type="button"
                onClick={handleSkip}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                Xem đáp án
              </button>
            </div>
          ) : (
            <div className="space-y-4 pt-2">
              <div
                className={`rounded-2xl border-2 p-4 ${
                  result.correct
                    ? 'border-emerald-300 bg-emerald-50/80 dark:border-emerald-500/40 dark:bg-emerald-500/10'
                    : 'border-rose-400 bg-rose-50/90 dark:border-rose-500/50 dark:bg-rose-500/15'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    {result.correct ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                    )}
                    <div>
                      <p
                        className={`text-sm font-bold ${
                          result.correct
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {result.correct
                          ? result.matchedBy === 'hanzi'
                            ? 'Tuyệt vời! Chính xác chữ Hán!'
                            : result.matchedBy === 'pinyin-tone'
                            ? 'Chính xác hoàn hảo cả thanh điệu!'
                            : 'Chính xác Pinyin!'
                          : 'Sai rồi! Đáp án đúng là:'}
                      </p>

                      {!result.correct && input.trim() && (
                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-300">
                          Bạn đã nhập:{' '}
                          <span className="line-through font-semibold">{input.trim()}</span>
                        </p>
                      )}

                      <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
                        <ToneHanzi
                          hanzi={current.hanzi}
                          pinyin={current.pinyin}
                          syllables={current.syllables}
                          toneColors={settings.toneColors}
                          className="text-3xl font-bold text-slate-900 dark:text-white"
                        />
                        <TonePinyin
                          pinyin={current.pinyin}
                          syllables={current.syllables}
                          toneColors={settings.toneColors}
                          className="text-lg font-semibold text-slate-600 dark:text-slate-300"
                        />
                      </div>

                      <p className="mt-2 font-hanzi text-xs text-slate-700 dark:text-slate-200">
                        VD: {current.example} — {current.exampleMeaning}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => speakChinese(current.hanzi, settings.speechRate)}
                    className="rounded-xl bg-white/80 p-2 text-orange-600 shadow-sm hover:bg-white dark:bg-slate-800 dark:text-orange-400"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-500 py-3 text-sm font-bold text-white shadow-sm hover:bg-orange-600"
              >
                {idx + 1 >= queue.length ? 'Xem tổng kết' : 'Từ tiếp theo (Enter)'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
