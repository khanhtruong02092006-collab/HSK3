import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, Volume2, XCircle } from 'lucide-react';
import { CONFUSABLE_PAIRS } from '../../data/writingFocusData';
import { ConfusablePair } from '../../types/writing';
import { speakChinese } from '../../utils/speech';

interface WritingComparePairsProps {
  speechRate: number;
}

const PairMiniQuiz: React.FC<{ pair: ConfusablePair; speechRate: number }> = ({
  pair,
  speechRate,
}) => {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const choices = pair.members.map((m) => m.hanzi);

  return (
    <div className="mt-4 rounded-2xl border border-orange-100 bg-orange-50/40 p-4 dark:border-slate-700/80 dark:bg-slate-800/50 space-y-3">
      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-700 dark:text-orange-300">
        <HelpCircle className="h-3.5 w-3.5" />
        Mini-Quiz kiểm tra nhanh ({pair.title})
      </div>

      <div className="space-y-3">
        {pair.miniQuiz.map((q, qIdx) => {
          const picked = answers[qIdx];
          const isAnswered = Boolean(picked);
          const isRight = picked === q.answer;

          return (
            <div
              key={qIdx}
              className="rounded-xl border border-orange-100 bg-white p-3.5 dark:border-slate-700 dark:bg-slate-900 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-hanzi text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                  {qIdx + 1}. {q.before}
                  <span
                    className={`mx-1 inline-block min-w-[2.2rem] rounded border-b-2 px-1.5 text-center font-bold ${
                      isAnswered
                        ? isRight
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                          : 'border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                        : 'border-orange-400 bg-orange-50 text-orange-600 dark:bg-orange-500/15'
                    }`}
                  >
                    {isAnswered ? q.answer : '___'}
                  </span>
                  {q.after}{' '}
                  <span className="font-sans text-xs font-semibold text-orange-600 dark:text-orange-400">
                    ({q.pinyinHint})
                  </span>
                </p>

                <div className="flex items-center gap-1.5">
                  {choices.map((ch) => {
                    const isPicked = picked === ch;
                    const isTarget = ch === q.answer;
                    let btnCls =
                      'border-orange-200 bg-orange-50/50 text-slate-800 hover:bg-orange-100 dark:border-slate-700 dark:bg-slate-800 dark:text-white';
                    if (isAnswered) {
                      if (isTarget) {
                        btnCls = 'border-emerald-500 bg-emerald-500 text-white';
                      } else if (isPicked) {
                        btnCls = 'border-rose-500 bg-rose-500 text-white';
                      } else {
                        btnCls = 'border-slate-200 bg-slate-100 text-slate-400 opacity-50 dark:border-slate-700 dark:bg-slate-800';
                      }
                    }

                    return (
                      <button
                        key={ch}
                        disabled={isAnswered}
                        onClick={() => {
                          setAnswers((prev) => ({ ...prev, [qIdx]: ch }));
                          speakChinese(`${q.before}${q.answer}${q.after}`, speechRate);
                        }}
                        className={`font-hanzi h-9 min-w-[2.4rem] rounded-lg border px-2.5 text-base font-bold transition-colors ${btnCls}`}
                      >
                        {ch}
                      </button>
                    );
                  })}
                </div>
              </div>

              {isAnswered && (
                <div
                  className={`flex items-start gap-2 rounded-lg px-3 py-2 text-xs ${
                    isRight
                      ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'
                      : 'bg-rose-50 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300'
                  }`}
                >
                  {isRight ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span>
                    <strong>{isRight ? 'Đúng!' : `Sai (chọn ${picked})!`}</strong> {q.explanation}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const WritingComparePairs: React.FC<WritingComparePairsProps> = ({ speechRate }) => {
  return (
    <div className="space-y-6">
      {CONFUSABLE_PAIRS.map((pair) => (
        <section
          key={pair.id}
          className="rounded-3xl border border-orange-100 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{pair.title}</h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{pair.subtitle}</p>
          </div>

          {/* Side-by-side comparison cards */}
          <div
            className={`mt-4 grid grid-cols-1 gap-3 ${
              pair.members.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'
            }`}
          >
            {pair.members.map((m) => (
              <div
                key={m.hanzi}
                className="flex flex-col justify-between rounded-2xl border border-orange-100 bg-orange-50/20 p-4 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-hanzi text-4xl font-bold text-slate-900 dark:text-white">
                        {m.hanzi}
                      </span>
                      <span className="text-sm font-bold text-orange-600 dark:text-orange-400">
                        {m.pinyin}
                      </span>
                    </div>
                    <button
                      onClick={() => speakChinese(m.exampleZh, speechRate)}
                      title="Nghe câu ví dụ"
                      className="rounded-lg bg-orange-50 p-2 text-orange-600 hover:bg-orange-100 dark:bg-orange-500/15 dark:text-orange-400"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="mt-2 text-xs font-bold text-slate-800 dark:text-slate-100">
                    {m.role}
                  </p>
                  <p className="mt-1 inline-block rounded-lg bg-amber-100/80 px-2.5 py-1 text-[11px] font-semibold text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
                    {m.formula}
                  </p>
                </div>

                <div className="mt-3 border-t border-orange-100/80 pt-2.5 text-xs dark:border-slate-700/70">
                  <p className="font-hanzi font-medium text-slate-900 dark:text-white">
                    {m.exampleZh}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">{m.examplePinyin}</p>
                  <p className="mt-0.5 text-slate-700 dark:text-slate-300">{m.exampleVi}</p>
                </div>
              </div>
            ))}
          </div>

          <PairMiniQuiz pair={pair} speechRate={speechRate} />
        </section>
      ))}
    </div>
  );
};
