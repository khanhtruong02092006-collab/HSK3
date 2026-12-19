import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Headphones,
  Languages,
  Layers,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import { VOCAB_LIST } from '../data';
import { AppSettings, QuizQuestionType, VocabItem } from '../types/vocab';
import { speakChinese } from '../utils/speech';
import { shuffleArray } from '../utils/shuffle';
import { ToneHanzi, TonePinyin } from './ToneText';

interface QuizModeProps {
  words: VocabItem[];
  scopeKey: string;
  scopeLabel: string;
  settings: AppSettings;
  onMarkWeak: (id: string) => void;
  onRecordQuiz: (mode: QuizQuestionType, score: number, total: number, lessons: number[]) => void;
  onReviewWrongInFlashcards: (ids: string[]) => void;
}

interface QuizQuestion {
  target: VocabItem;
  options: VocabItem[];
}

function buildQuestions(pool: VocabItem[], count: number): QuizQuestion[] {
  const selected = shuffleArray(pool).slice(0, Math.min(count, pool.length));
  return selected.map((target) => {
    const distractorCandidates = shuffleArray(
      pool.filter(
        (w) =>
          w.id !== target.id &&
          w.hanzi !== target.hanzi &&
          w.meaning !== target.meaning
      )
    );
    const chosen: VocabItem[] = distractorCandidates.slice(0, 3);

    // Fallback to global VOCAB_LIST if scope has fewer than 4 words
    if (chosen.length < 3) {
      const usedIds = new Set([target.id, ...chosen.map((c) => c.id)]);
      const usedHanzi = new Set([target.hanzi, ...chosen.map((c) => c.hanzi)]);
      const extras = shuffleArray(
        VOCAB_LIST.filter(
          (w) =>
            !usedIds.has(w.id) &&
            !usedHanzi.has(w.hanzi) &&
            w.meaning !== target.meaning
        )
      );
      while (chosen.length < 3 && extras.length > 0) {
        chosen.push(extras.shift()!);
      }
    }

    return {
      target,
      options: shuffleArray([target, ...chosen]),
    };
  });
}

const QUIZ_TYPES: {
  id: QuizQuestionType;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'hanzi-to-meaning',
    title: 'Nhìn chữ Hán → Chọn nghĩa',
    desc: 'Rèn kỹ năng nhận diện mặt chữ Hán và nhớ nghĩa tiếng Việt.',
    icon: Languages,
  },
  {
    id: 'meaning-to-hanzi',
    title: 'Nhìn nghĩa → Chọn chữ Hán',
    desc: 'Phản xạ từ tiếng Việt sang chữ Hán chính xác.',
    icon: Sparkles,
  },
  {
    id: 'audio-to-hanzi',
    title: 'Nghe phát âm → Chọn chữ Hán',
    desc: 'Luyện nghe tiếng Trung chuẩn và nhận diện chữ tương ứng.',
    icon: Headphones,
  },
];

export const QuizMode: React.FC<QuizModeProps> = ({
  words,
  scopeKey,
  scopeLabel,
  settings,
  onMarkWeak,
  onRecordQuiz,
  onReviewWrongInFlashcards,
}) => {
  const [phase, setPhase] = useState<'setup' | 'playing' | 'summary'>('setup');
  const [questionType, setQuestionType] = useState<QuizQuestionType>('hanzi-to-meaning');
  const [questionLimit, setQuestionLimit] = useState<number>(15);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [wrongItems, setWrongItems] = useState<VocabItem[]>([]);

  // Reset to setup only when the selected study scope changes
  useEffect(() => {
    setPhase('setup');
  }, [scopeKey]);

  const startQuiz = useCallback(
    (customPool?: VocabItem[]) => {
      const pool = customPool ?? words;
      if (pool.length === 0) return;
      const limit = customPool ? pool.length : questionLimit === 0 ? pool.length : questionLimit;
      const built = buildQuestions(pool, limit);
      setQuestions(built);
      setCurrentIdx(0);
      setSelectedOptionId(null);
      setScore(0);
      setWrongItems([]);
      setPhase('playing');

      if (questionType === 'audio-to-hanzi' && built[0]) {
        setTimeout(() => speakChinese(built[0].target.hanzi, settings.speechRate), 150);
      }
    },
    [questionLimit, questionType, settings.speechRate, words]
  );

  const currentQuestion = questions[currentIdx];

  // Auto-speak in audio mode when advancing to a new question
  useEffect(() => {
    if (phase === 'playing' && questionType === 'audio-to-hanzi' && currentQuestion && !selectedOptionId) {
      const timer = setTimeout(() => {
        speakChinese(currentQuestion.target.hanzi, settings.speechRate);
      }, 180);
      return () => clearTimeout(timer);
    }
  }, [phase, questionType, currentIdx, currentQuestion, selectedOptionId, settings.speechRate]);

  const handleSelectOption = useCallback(
    (option: VocabItem) => {
      if (!currentQuestion || selectedOptionId) return;
      setSelectedOptionId(option.id);
      const isCorrect = option.id === currentQuestion.target.id;

      if (isCorrect) {
        setScore((s) => s + 1);
      } else {
        setWrongItems((prev) =>
          prev.some((w) => w.id === currentQuestion.target.id)
            ? prev
            : [...prev, currentQuestion.target]
        );
        onMarkWeak(currentQuestion.target.id);
      }

      // Immediately speak the correct word for reinforcement
      speakChinese(currentQuestion.target.hanzi, settings.speechRate);
    },
    [currentQuestion, onMarkWeak, selectedOptionId, settings.speechRate]
  );

  const handleNext = useCallback(() => {
    if (!currentQuestion) return;
    if (currentIdx + 1 >= questions.length) {
      const lessons = Array.from(new Set(questions.map((q) => q.target.lesson))).sort((a, b) => a - b);
      onRecordQuiz(questionType, score, questions.length, lessons);
      setPhase('summary');
    } else {
      setCurrentIdx((i) => i + 1);
      setSelectedOptionId(null);
    }
  }, [currentIdx, currentQuestion, onRecordQuiz, questionType, questions, score]);

  // Keyboard shortcuts (1-4 to select, Enter to continue)
  useEffect(() => {
    if (phase !== 'playing' || !currentQuestion) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!selectedOptionId && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        const opt = currentQuestion.options[idx];
        if (opt) handleSelectOption(opt);
      } else if (selectedOptionId && (e.key === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentQuestion, handleNext, handleSelectOption, phase, selectedOptionId]);

  if (words.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 py-16 text-center dark:border-slate-700 dark:bg-slate-900/70">
        <p className="text-base font-semibold text-slate-700 dark:text-slate-200">
          Chưa có từ vựng để tạo bài trắc nghiệm.
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Hãy chọn ít nhất 1 bài học ở Trang tổng quan.
        </p>
      </div>
    );
  }

  // ==================== SETUP PHASE ====================
  if (phase === 'setup') {
    const countOptions = [10, 15, 25, 0];
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Trắc nghiệm từ vựng
              </h1>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Phạm vi: <strong className="text-slate-700 dark:text-slate-200">{scopeLabel}</strong> ({words.length} từ)
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400">
              <Trophy className="h-6 w-6" />
            </div>
          </div>

          {/* Quiz Type Selection */}
          <div className="mt-6 space-y-2.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              1. Chọn dạng câu hỏi
            </label>
            <div className="grid grid-cols-1 gap-2.5">
              {QUIZ_TYPES.map((qt) => {
                const Icon = qt.icon;
                const active = questionType === qt.id;
                return (
                  <button
                    key={qt.id}
                    onClick={() => setQuestionType(qt.id)}
                    className={`flex items-start gap-3.5 rounded-2xl border p-4 text-left transition-all ${
                      active
                        ? 'border-orange-500 bg-orange-50/70 ring-2 ring-orange-500/20 dark:border-orange-400 dark:bg-orange-500/15'
                        : 'border-slate-200 bg-white hover:border-orange-300 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-slate-700'
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        active
                          ? 'bg-orange-500 text-white'
                          : 'bg-orange-50/70 text-orange-500 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {qt.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {qt.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question count */}
          <div className="mt-6 space-y-2.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              2. Số lượng câu hỏi
            </label>
            <div className="grid grid-cols-4 gap-2">
              {countOptions.map((c) => {
                const label = c === 0 ? `Tất cả (${words.length})` : `${Math.min(c, words.length)} câu`;
                const active = questionLimit === c;
                return (
                  <button
                    key={c}
                    onClick={() => setQuestionLimit(c)}
                    className={`rounded-xl border py-2.5 text-xs font-bold transition-colors ${
                      active
                        ? 'border-orange-500 bg-orange-500 text-white'
                        : 'border-slate-200 bg-orange-50/40 text-slate-700 hover:bg-orange-100/70 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={() => startQuiz()}
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-500 py-3.5 text-sm font-bold text-white shadow-md shadow-orange-500/25 transition-all hover:bg-orange-600 active:scale-[0.99]"
          >
            <Play className="h-4 w-4 fill-current" />
            Bắt đầu làm bài
          </button>
        </div>
      </div>
    );
  }

  // ==================== SUMMARY PHASE ====================
  if (phase === 'summary') {
    const pct = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
              pct >= 80
                ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400'
                : pct >= 50
                ? 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400'
                : 'bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400'
            }`}
          >
            <Trophy className="h-8 w-8" />
          </div>

          <h2 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">
            Kết quả: {score} / {questions.length} ({pct}%)
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
            {pct === 100
              ? 'Tuyệt đối! Bạn đã nắm chắc toàn bộ từ vựng trong lượt này!'
              : pct >= 80
              ? 'Rất tốt! Chỉ còn vài từ nhỏ cần củng cố thêm.'
              : 'Hãy ôn lại các từ làm sai bên dưới để nhớ sâu hơn nhé!'}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            {wrongItems.length > 0 && (
              <>
                <button
                  onClick={() => startQuiz(wrongItems)}
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-rose-700"
                >
                  <RotateCcw className="h-4 w-4" />
                  Ôn lại các từ làm sai ({wrongItems.length})
                </button>
                <button
                  onClick={() => onReviewWrongInFlashcards(wrongItems.map((w) => w.id))}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                >
                  <Layers className="h-4 w-4" />
                  Mở từ sai trong Flashcard
                </button>
              </>
            )}
            <button
              onClick={() => startQuiz()}
              className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
            >
              <Play className="h-4 w-4" />
              Làm lượt mới
            </button>
            <button
              onClick={() => setPhase('setup')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Đổi dạng câu hỏi
            </button>
          </div>
        </div>

        {/* Wrong words list */}
        {wrongItems.length > 0 && (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Các từ làm sai ({wrongItems.length})
            </h3>
            <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
              {wrongItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => speakChinese(item.hanzi, settings.speechRate)}
                      className="rounded-lg bg-rose-50 p-2 text-rose-600 hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-400"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                    <div>
                      <div className="flex items-baseline gap-2">
                        <ToneHanzi
                          hanzi={item.hanzi}
                          pinyin={item.pinyin}
                          syllables={item.syllables}
                          toneColors={settings.toneColors}
                          className="text-xl font-bold text-slate-900 dark:text-white"
                        />
                        <TonePinyin
                          pinyin={item.pinyin}
                          syllables={item.syllables}
                          toneColors={settings.toneColors}
                          className="text-sm font-medium text-slate-500 dark:text-slate-400"
                        />
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300">{item.meaning}</p>
                    </div>
                  </div>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    Bài {item.lesson}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==================== PLAYING PHASE ====================
  if (!currentQuestion) return null;
  const progressPct = Math.round(((currentIdx + (selectedOptionId ? 1 : 0)) / questions.length) * 100);
  const isAnswered = Boolean(selectedOptionId);
  const isCorrectAnswer = selectedOptionId === currentQuestion.target.id;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Progress Header */}
      <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Câu <span className="text-slate-900 dark:text-white font-bold">{currentIdx + 1}</span> / {questions.length}
        </div>
        <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
          Đúng: {score}
        </div>
        <button
          onClick={() => setPhase('setup')}
          className="text-xs font-semibold text-slate-500 hover:text-rose-600 dark:text-slate-400"
        >
          Thoát
        </button>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-orange-100/80 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-orange-500 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {questionType === 'hanzi-to-meaning' && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Chọn nghĩa tiếng Việt đúng
            </p>
            <div className="mt-4 flex items-center justify-center gap-3">
              <ToneHanzi
                hanzi={currentQuestion.target.hanzi}
                pinyin={currentQuestion.target.pinyin}
                syllables={currentQuestion.target.syllables}
                toneColors={settings.toneColors}
                className="text-5xl sm:text-6xl font-bold text-slate-900 dark:text-white"
              />
              <button
                onClick={() => speakChinese(currentQuestion.target.hanzi, settings.speechRate)}
                className="rounded-xl bg-rose-50 p-2.5 text-rose-600 hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-400"
                title="Nghe phát âm"
              >
                <Volume2 className="h-5 w-5" />
              </button>
            </div>
            {isAnswered && (
              <TonePinyin
                pinyin={currentQuestion.target.pinyin}
                syllables={currentQuestion.target.syllables}
                toneColors={settings.toneColors}
                className="mt-2 inline-block text-lg font-semibold"
              />
            )}
          </div>
        )}

        {questionType === 'meaning-to-hanzi' && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Chọn chữ Hán đúng cho nghĩa sau
            </p>
            <p className="mt-4 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {currentQuestion.target.meaning}
            </p>
            <span className="mt-2 inline-block rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700 dark:bg-orange-500/15 dark:text-orange-300">
              {currentQuestion.target.pos}
            </span>
          </div>
        )}

        {questionType === 'audio-to-hanzi' && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Nghe phát âm và chọn chữ Hán đúng
            </p>
            <button
              onClick={() => speakChinese(currentQuestion.target.hanzi, settings.speechRate)}
              className="mx-auto mt-5 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-400 text-white shadow-lg shadow-orange-500/30 transition-transform hover:scale-105 active:scale-95"
              title="Nghe lại"
            >
              <Volume2 className="h-9 w-9" />
            </button>
            <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
              Bấm vào loa để nghe lại ({settings.speechRate}x)
            </p>
          </div>
        )}
      </div>

      {/* Feedback Banner & Next Button (visible immediately above options on mobile & desktop) */}
      {isAnswered && (
        <div
          className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border p-4 ${
            isCorrectAnswer
              ? 'border-emerald-200 bg-emerald-50/90 dark:border-emerald-500/30 dark:bg-emerald-500/10'
              : 'border-rose-200 bg-rose-50/90 dark:border-rose-500/30 dark:bg-rose-500/10'
          }`}
        >
          <div className="space-y-0.5 text-sm">
            <p
              className={`font-bold ${
                isCorrectAnswer
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-rose-700 dark:text-rose-300'
              }`}
            >
              {isCorrectAnswer ? 'Chính xác!' : 'Chưa đúng rồi!'} —{' '}
              <span className="font-hanzi">{currentQuestion.target.hanzi}</span> (
              {currentQuestion.target.pinyin}): {currentQuestion.target.meaning}
            </p>
            <p className="font-hanzi text-xs text-slate-600 dark:text-slate-300">
              VD: {currentQuestion.target.example} ({currentQuestion.target.exampleMeaning})
            </p>
          </div>

          <button
            onClick={handleNext}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-orange-500 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-orange-600"
          >
            {currentIdx + 1 >= questions.length ? 'Xem kết quả' : 'Câu tiếp theo'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Options Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {currentQuestion.options.map((opt, idx) => {
          const isThisTarget = opt.id === currentQuestion.target.id;
          const isThisSelected = opt.id === selectedOptionId;

          let cardClass =
            'border-orange-100 bg-white hover:border-orange-400 hover:bg-orange-50/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-orange-500/60';
          if (isAnswered) {
            if (isThisTarget) {
              cardClass =
                'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/20 dark:border-emerald-400 dark:bg-emerald-500/15';
            } else if (isThisSelected && !isThisTarget) {
              cardClass =
                'border-rose-500 bg-rose-50 ring-2 ring-rose-500/20 dark:border-rose-400 dark:bg-rose-500/15';
            } else {
              cardClass =
                'border-slate-200/60 bg-slate-50/60 opacity-55 dark:border-slate-800 dark:bg-slate-900/40';
            }
          }

          return (
            <button
              key={opt.id}
              disabled={isAnswered}
              onClick={() => handleSelectOption(opt)}
              className={`relative flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition-all ${cardClass}`}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {idx + 1}
              </span>

              <div className="flex-1 min-w-0">
                {questionType === 'hanzi-to-meaning' ? (
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {opt.meaning}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{opt.pos}</p>
                  </div>
                ) : (
                  <div>
                    <ToneHanzi
                      hanzi={opt.hanzi}
                      pinyin={opt.pinyin}
                      syllables={opt.syllables}
                      toneColors={isAnswered && settings.toneColors}
                      className="text-2xl font-bold text-slate-900 dark:text-white"
                    />
                    {isAnswered && (
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {opt.pinyin} · {opt.meaning}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {isAnswered && isThisTarget && (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              )}
              {isAnswered && isThisSelected && !isThisTarget && (
                <XCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
