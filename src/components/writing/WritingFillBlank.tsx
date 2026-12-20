import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Keyboard,
  ListChecks,
  RotateCcw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { WritingItem } from '../../types/writing';
import { shuffleArray } from '../../utils/shuffle';
import { speakChinese } from '../../utils/speech';

interface WritingFillBlankProps {
  items: WritingItem[];
  speechRate: number;
  onAttempt: (id: string, isCorrect: boolean) => void;
}

type AnswerMode = 'mcq' | 'type';

export const WritingFillBlank: React.FC<WritingFillBlankProps> = ({
  items,
  speechRate,
  onAttempt,
}) => {
  const [answerMode, setAnswerMode] = useState<AnswerMode>('mcq');
  const [queue, setQueue] = useState<WritingItem[]>(() => shuffleArray(items));
  const [idx, setIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [wrongList, setWrongList] = useState<WritingItem[]>([]);
  const [finished, setFinished] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const checkedAtRef = useRef<number>(0);

  useEffect(() => {
    setQueue(shuffleArray(items));
    setIdx(0);
    setTyped('');
    setSelectedChoice(null);
    setChecked(false);
    setScore(0);
    setWrongCount(0);
    setWrongList([]);
    setFinished(false);
  }, [items]);

  useEffect(() => {
    if (answerMode === 'type' && !checked && !finished) {
      inputRef.current?.focus();
    }
  }, [answerMode, checked, finished, idx]);

  const current = queue[idx];

  const handleRestart = (customList?: WritingItem[]) => {
    setQueue(shuffleArray(customList ?? items));
    setIdx(0);
    setTyped('');
    setSelectedChoice(null);
    setChecked(false);
    setScore(0);
    setWrongCount(0);
    setWrongList([]);
    setFinished(false);
  };

  const submitAnswer = (userAnswer: string) => {
    if (!current || checked) return;
    const clean = userAnswer.trim();
    if (!clean) return;

    const ok = clean === current.hanzi;
    checkedAtRef.current = Date.now();
    inputRef.current?.blur();
    setChecked(true);
    setIsCorrect(ok);
    onAttempt(current.id, ok);

    const fullSentence = `${current.fillBlank.before}${current.hanzi}${current.fillBlank.after}`;
    speakChinese(fullSentence, speechRate);

    if (ok) {
      setScore((s) => s + 1);
    } else {
      setWrongCount((w) => w + 1);
      setWrongList((prev) => (prev.some((x) => x.id === current.id) ? prev : [...prev, current]));
    }
  };

  const handleNext = () => {
    if (idx + 1 >= queue.length) {
      setFinished(true);
    } else {
      setIdx((i) => i + 1);
      setTyped('');
      setSelectedChoice(null);
      setChecked(false);
    }
  };

  // Enter shortcut to check or move next
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (finished || !current) return;
      if (checked && e.key === 'Enter') {
        if (Date.now() - checkedAtRef.current < 300) return;
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-orange-200 bg-white py-14 text-center dark:border-slate-700 dark:bg-slate-900">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          Không có câu hỏi nào trong nhóm lọc này.
        </p>
      </div>
    );
  }

  if (finished) {
    const pct = queue.length > 0 ? Math.round((score / queue.length) * 100) : 0;
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-orange-100 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400">
          <Sparkles className="h-7 w-7" />
        </div>
        <h3 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">
          Kết quả Điền chữ HSK3: {score}/{queue.length} ({pct}%)
        </h3>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
          {wrongList.length === 0
            ? 'Xuất sắc! Bạn điền đúng toàn bộ các câu.'
            : `Có ${wrongList.length} chữ bạn điền nhầm, hãy ôn lại ngay nhé!`}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          {wrongList.length > 0 && (
            <button
              onClick={() => handleRestart(wrongList)}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
            >
              <RotateCcw className="h-4 w-4" />
              Làm lại {wrongList.length} câu sai
            </button>
          )}
          <button
            onClick={() => handleRestart()}
            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
          >
            Làm lượt mới
          </button>
        </div>
      </div>
    );
  }

  if (!current) return null;
  const pct = Math.round(((idx + (checked ? 1 : 0)) / queue.length) * 100);
  const fullSentence = `${current.fillBlank.before}${current.hanzi}${current.fillBlank.after}`;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {/* Mode & Progress Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-orange-100 bg-white px-4 py-2.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3 text-xs font-semibold">
          <span className="text-slate-600 dark:text-slate-300">
            Câu <strong className="text-slate-900 dark:text-white">{idx + 1}</strong>/{queue.length}
          </span>
          <span className="text-emerald-600 dark:text-emerald-400">Đúng: {score}</span>
          <span className="text-rose-600 dark:text-rose-400">Sai: {wrongCount}</span>
        </div>

        <div className="flex rounded-xl bg-orange-50/80 p-1 dark:bg-slate-800">
          <button
            onClick={() => setAnswerMode('mcq')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
              answerMode === 'mcq'
                ? 'bg-white text-orange-600 shadow-sm dark:bg-slate-700 dark:text-orange-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <ListChecks className="h-3.5 w-3.5" />
            Chọn nhanh
          </button>
          <button
            onClick={() => setAnswerMode('type')}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
              answerMode === 'type'
                ? 'bg-white text-orange-600 shadow-sm dark:bg-slate-700 dark:text-orange-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Keyboard className="h-3.5 w-3.5" />
            Tự gõ chữ Hán
          </button>
        </div>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-orange-100 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-orange-500 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="rounded-3xl border border-orange-100 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
        <div className="flex items-center justify-between">
          <span className="rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700 dark:bg-orange-500/15 dark:text-orange-300">
            Nhóm {current.groupId} · Điền chữ HSK3
          </span>
          {checked && (
            <button
              onClick={() => speakChinese(fullSentence, speechRate)}
              className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-600 hover:bg-orange-100 dark:bg-orange-500/15 dark:text-orange-400"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Nghe cả câu
            </button>
          )}
        </div>

        <div className="py-3 text-center">
          <p className="font-hanzi text-2xl sm:text-3xl font-bold leading-relaxed text-slate-900 dark:text-white">
            <span>{current.fillBlank.before}</span>
            <span
              className={`mx-1.5 inline-block min-w-[3.5rem] rounded-xl border-b-4 px-2.5 py-0.5 transition-colors ${
                checked
                  ? isCorrect
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                    : 'border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                  : 'border-orange-400 bg-orange-50/70 text-orange-600 dark:bg-orange-500/15 dark:text-orange-300'
              }`}
            >
              {checked ? current.hanzi : '___'}
            </span>
            <span>{current.fillBlank.after}</span>
          </p>
          <p className="mt-2.5 text-sm font-semibold text-orange-600 dark:text-orange-400">
            Gợi ý Pinyin: ({current.fillBlank.pinyinHint})
          </p>
        </div>

        {/* Feedback Banner */}
        {checked && (
          <div
            className={`rounded-2xl border-2 p-4 ${
              isCorrect
                ? 'border-emerald-300 bg-emerald-50/80 dark:border-emerald-500/40 dark:bg-emerald-500/10'
                : 'border-rose-400 bg-rose-50/90 dark:border-rose-500/50 dark:bg-rose-500/15'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                {isCorrect ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                )}
                <div className="space-y-1 text-sm">
                  <p
                    className={`font-bold ${
                      isCorrect
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {isCorrect
                      ? `Chính xác! Đáp án: ${current.hanzi} (${current.pinyin})`
                      : `Sai rồi! Đáp án đúng là: ${current.hanzi} (${current.pinyin})`}
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-200">
                    {current.fillBlank.explanation}
                  </p>
                </div>
              </div>
              <button
                onClick={handleNext}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-white hover:bg-orange-600"
              >
                {idx + 1 >= queue.length ? 'Tổng kết' : 'Câu tiếp'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Answer Input Area */}
        {answerMode === 'mcq' ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {current.fillBlank.choices.map((choice) => {
              const isTarget = choice === current.hanzi;
              const isPicked = choice === selectedChoice;
              let cls =
                'border-orange-100 bg-white hover:border-orange-400 hover:bg-orange-50/40 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-orange-500';
              if (checked) {
                if (isTarget) {
                  cls =
                    'border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-300';
                } else if (isPicked) {
                  cls =
                    'border-rose-500 bg-rose-50 text-rose-700 ring-2 ring-rose-500/20 dark:bg-rose-500/20 dark:text-rose-300';
                } else {
                  cls = 'border-slate-200/60 bg-slate-50 opacity-50 dark:border-slate-800 dark:bg-slate-900';
                }
              }

              return (
                <button
                  key={choice}
                  disabled={checked}
                  onClick={() => {
                    setSelectedChoice(choice);
                    submitAnswer(choice);
                  }}
                  className={`font-hanzi rounded-2xl border-2 py-4 text-2xl font-bold transition-all ${cls}`}
                >
                  {choice}
                </button>
              );
            })}
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (checked) {
                if (Date.now() - checkedAtRef.current < 300) return;
                handleNext();
              } else {
                submitAnswer(typed);
              }
            }}
            className="flex gap-2.5"
          >
            <input
              ref={inputRef}
              type="text"
              value={typed}
              disabled={checked}
              onChange={(e) => setTyped(e.target.value)}
              placeholder={`Gõ chữ Hán (${current.fillBlank.pinyinHint})...`}
              className="font-hanzi flex-1 rounded-2xl border-2 border-orange-200 bg-orange-50/30 px-4 py-3 text-center text-xl font-bold text-slate-900 focus:border-orange-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            {!checked && (
              <button
                type="submit"
                disabled={!typed.trim()}
                className="rounded-2xl bg-orange-500 px-5 py-3 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-45"
              >
                Kiểm tra
              </button>
            )}
          </form>
        )}
      </div>
    </div>
  );
};
