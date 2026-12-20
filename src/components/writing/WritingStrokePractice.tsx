import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, EyeOff, PenTool, Play, RotateCcw, Volume2 } from 'lucide-react';
import { HanziWriterInstance } from '../../types/hanzi-writer';
import { WritingItem } from '../../types/writing';
import { speakChinese } from '../../utils/speech';

interface WritingStrokePracticeProps {
  items: WritingItem[];
  speechRate: number;
}

export const WritingStrokePractice: React.FC<WritingStrokePracticeProps> = ({
  items,
  speechRate,
}) => {
  const [selectedItemId, setSelectedItemId] = useState<string>(items[0]?.id ?? '');
  const [charIndex, setCharIndex] = useState(0);
  const [showOutline, setShowOutline] = useState(true);
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);
  const [writerReady, setWriterReady] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const writerRef = useRef<HanziWriterInstance | null>(null);

  useEffect(() => {
    if (items.length > 0 && !items.some((i) => i.id === selectedItemId)) {
      setSelectedItemId(items[0].id);
      setCharIndex(0);
    }
  }, [items, selectedItemId]);

  const activeItem = useMemo(
    () => items.find((i) => i.id === selectedItemId) ?? items[0],
    [items, selectedItemId]
  );

  const chars = useMemo(
    () => (activeItem ? Array.from(activeItem.hanzi) : []),
    [activeItem]
  );

  const activeChar = chars[charIndex] ?? chars[0] ?? '的';

  // Initialize HanziWriter whenever activeChar changes
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !activeChar) return;

    el.innerHTML = '';
    setQuizFeedback(null);

    const HanziWriter = window.HanziWriter;
    if (!HanziWriter) {
      setWriterReady(false);
      return;
    }

    setWriterReady(true);
    const writer = HanziWriter.create(el, activeChar, {
      width: 240,
      height: 240,
      padding: 16,
      showOutline,
      strokeColor: '#ea580c',
      outlineColor: '#fed7aa',
      drawingColor: '#0f172a',
      highlightColor: '#f59e0b',
      strokeAnimationSpeed: 1,
      delayBetweenStrokes: 250,
      drawingWidth: 18,
      showHintAfterMisses: 2,
    });

    writerRef.current = writer;

    return () => {
      writerRef.current?.cancelQuiz();
      writerRef.current = null;
      el.innerHTML = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeChar]);

  useEffect(() => {
    if (!writerRef.current) return;
    if (showOutline) {
      writerRef.current.showOutline();
    } else {
      writerRef.current.hideOutline();
    }
  }, [showOutline]);

  const handleAnimate = () => {
    setQuizFeedback(null);
    writerRef.current?.cancelQuiz();
    writerRef.current?.animateCharacter();
  };

  const handleStartQuiz = () => {
    if (!writerRef.current) return;
    setQuizFeedback('Hãy vẽ theo đúng thứ tự nét trên khung bên trái...');
    writerRef.current.quiz({
      onMistake: () => {
        setQuizFeedback('Nét vừa rồi chưa đúng thứ tự/hướng, thử lại nhé!');
      },
      onCorrectStroke: (data) => {
        setQuizFeedback(
          data.strokesRemaining > 0
            ? `Tốt lắm! Còn ${data.strokesRemaining} nét nữa.`
            : 'Chuẩn xác!'
        );
      },
      onComplete: (summary) => {
        setQuizFeedback(
          summary.totalMistakes === 0
            ? `Xuất sắc! Viết chuẩn chữ "${summary.character}" không sai nét nào!`
            : `Hoàn thành chữ "${summary.character}" (số lần nhầm nét: ${summary.totalMistakes}).`
        );
      },
    });
  };

  if (items.length === 0 || !activeItem) {
    return (
      <div className="rounded-2xl border border-dashed border-orange-200 bg-white py-14 text-center dark:border-slate-700 dark:bg-slate-900">
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          Không có chữ Hán nào trong nhóm lọc này.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left: Practice Canvas */}
      <div className="lg:col-span-5 rounded-3xl border border-orange-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-2.5">
              <span
                className="text-3xl font-bold text-slate-900 dark:text-white"
                style={{ fontFamily: '"KaiTi", "Noto Sans SC", serif' }}
              >
                {activeItem.hanzi}
              </span>
              <span className="text-base font-bold text-orange-600 dark:text-orange-400">
                {activeItem.pinyin}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              {activeItem.meaning}
            </p>
          </div>
          <button
            onClick={() => speakChinese(activeItem.hanzi, speechRate)}
            className="rounded-xl bg-orange-50 p-2.5 text-orange-600 hover:bg-orange-100 dark:bg-orange-500/15 dark:text-orange-400"
            title="Nghe phát âm"
          >
            <Volume2 className="h-5 w-5" />
          </button>
        </div>

        {/* Character selector for 2-char words */}
        {chars.length > 1 && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Chọn chữ tập viết:
            </span>
            {chars.map((c, idx) => (
              <button
                key={`${c}-${idx}`}
                onClick={() => setCharIndex(idx)}
                style={{ fontFamily: '"KaiTi", "Noto Sans SC", serif' }}
                className={`h-9 w-9 rounded-xl border text-lg font-bold transition-colors ${
                  idx === charIndex
                    ? 'border-orange-500 bg-orange-500 text-white'
                    : 'border-orange-200 bg-orange-50/50 text-slate-700 hover:bg-orange-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}

        {/* Tianzige (田字格) Canvas */}
        <div className="flex flex-col items-center">
          <div className="relative flex h-[244px] w-[244px] items-center justify-center rounded-2xl border-2 border-orange-200 bg-[#fffdf9] shadow-inner dark:border-slate-700 dark:bg-slate-800">
            {/* Grid guide lines (米字格) */}
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
              viewBox="0 0 240 240"
            >
              <line x1="120" y1="0" x2="120" y2="240" stroke="#f97316" strokeDasharray="4 4" />
              <line x1="0" y1="120" x2="240" y2="120" stroke="#f97316" strokeDasharray="4 4" />
              <line x1="0" y1="0" x2="240" y2="240" stroke="#fdba74" strokeDasharray="4 4" />
              <line x1="240" y1="0" x2="0" y2="240" stroke="#fdba74" strokeDasharray="4 4" />
            </svg>
            <div ref={containerRef} className="relative z-10 touch-none" />
          </div>

          {!writerReady && (
            <p className="mt-2 text-xs text-rose-600">
              Không tải được thư viện Hanzi Writer (cần kết nối mạng).
            </p>
          )}

          {quizFeedback && (
            <p className="mt-3 rounded-xl bg-orange-50 px-3.5 py-2 text-center text-xs font-semibold text-orange-800 dark:bg-orange-500/15 dark:text-orange-300">
              {quizFeedback}
            </p>
          )}
        </div>

        {/* Controls */}
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={handleAnimate}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-orange-500 py-2.5 text-xs font-bold text-white hover:bg-orange-600"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Xem nét
          </button>
          <button
            onClick={handleStartQuiz}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 py-2.5 text-xs font-bold text-white hover:bg-amber-600"
          >
            <PenTool className="h-3.5 w-3.5" />
            Tập vẽ
          </button>
          <button
            onClick={() => setShowOutline((v) => !v)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {showOutline ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {showOutline ? 'Nét mờ' : 'Ẩn nét'}
          </button>
        </div>

        <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-3 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <strong>Mẹo nhớ:</strong> {activeItem.tip}
        </div>
      </div>

      {/* Right: Character Grid Picker */}
      <div className="lg:col-span-7 rounded-3xl border border-orange-100 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Chọn chữ Hán để xem nét & tập viết ({items.length} từ)
          </h3>
          <button
            onClick={handleStartQuiz}
            className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:underline dark:text-orange-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Vẽ lại chữ hiện tại
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
          {items.map((item) => {
            const active = item.id === activeItem.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setSelectedItemId(item.id);
                  setCharIndex(0);
                }}
                className={`flex flex-col items-center justify-center rounded-2xl border p-2.5 transition-all ${
                  active
                    ? 'border-orange-500 bg-orange-50 ring-2 ring-orange-500/20 dark:border-orange-400 dark:bg-orange-500/15'
                    : 'border-orange-100/80 bg-white hover:border-orange-300 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-slate-700'
                }`}
              >
                <span
                  className="text-2xl font-bold text-slate-900 dark:text-white"
                  style={{ fontFamily: '"KaiTi", "Noto Sans SC", serif' }}
                >
                  {item.hanzi}
                </span>
                <span className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {item.pinyin}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
