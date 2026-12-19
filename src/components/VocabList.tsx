import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Search,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import { AppSettings, VocabItem } from '../types/vocab';
import { normalizeForSearch } from '../utils/pinyin';
import { speakChinese } from '../utils/speech';
import { ToneHanzi, TonePinyin } from './ToneText';

interface VocabListProps {
  words: VocabItem[];
  scopeLabel: string;
  masteredSet: Set<string>;
  starredSet: Set<string>;
  settings: AppSettings;
  onToggleMastered: (id: string) => void;
  onToggleStarred: (id: string) => void;
  onShowAllLessons?: () => void;
}

type FilterType = 'all' | 'unmastered' | 'mastered' | 'starred';

export const VocabList: React.FC<VocabListProps> = ({
  words,
  scopeLabel,
  masteredSet,
  starredSet,
  settings,
  onToggleMastered,
  onToggleStarred,
  onShowAllLessons,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [showPinyin, setShowPinyin] = useState(true);
  const [showMeaning, setShowMeaning] = useState(true);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);

  const counts = useMemo(() => {
    let mastered = 0;
    let starred = 0;
    for (const w of words) {
      if (masteredSet.has(w.id)) mastered++;
      if (starredSet.has(w.id)) starred++;
    }
    return {
      all: words.length,
      unmastered: words.length - mastered,
      mastered,
      starred,
    };
  }, [words, masteredSet, starredSet]);

  const filtered = useMemo(() => {
    const q = query.trim();
    const qNorm = normalizeForSearch(q);
    const qNoSpace = qNorm.replace(/\s+/g, '');

    return words.filter((item) => {
      if (filter === 'mastered' && !masteredSet.has(item.id)) return false;
      if (filter === 'unmastered' && masteredSet.has(item.id)) return false;
      if (filter === 'starred' && !starredSet.has(item.id)) return false;

      if (!q) return true;
      if (item.hanzi.includes(q)) return true;

      const pinyinNorm = normalizeForSearch(item.pinyin);
      const pinyinNoSpace = pinyinNorm.replace(/\s+/g, '');
      if (pinyinNorm.includes(qNorm) || pinyinNoSpace.includes(qNoSpace)) return true;

      const meaningNorm = normalizeForSearch(item.meaning);
      if (meaningNorm.includes(qNorm)) return true;

      const posNorm = normalizeForSearch(item.pos);
      if (posNorm.includes(qNorm)) return true;

      return false;
    });
  }, [words, filter, query, masteredSet, starredSet]);

  const handleSpeak = (key: string, text: string) => {
    speakChinese(
      text,
      settings.speechRate,
      () => setSpeakingKey(key),
      () => setSpeakingKey((cur) => (cur === key ? null : cur))
    );
  };

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-5">
      {/* Header & Controls Card */}
      <div className="rounded-2xl border border-orange-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold text-slate-900 dark:text-white">
                Danh sách từ vựng — {scopeLabel}
              </h1>
              {onShowAllLessons && scopeLabel !== 'Tất cả 20 bài' && (
                <button
                  onClick={onShowAllLessons}
                  className="rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700 hover:bg-orange-100 dark:bg-orange-500/15 dark:text-orange-300"
                >
                  Xem tất cả 20 bài
                </button>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hiển thị {filtered.length} / {words.length} từ · Đã thuộc {counts.mastered}/{words.length}
              {masteredSet.size > counts.mastered && (
                <span className="text-orange-600 dark:text-orange-400">
                  {' '}(Tổng toàn bộ: {masteredSet.size} từ đã thuộc)
                </span>
              )}
            </p>
          </div>

          {/* Hide/Show Pinyin & Meaning toggles */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setShowPinyin((v) => !v);
                setRevealedIds({});
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                showPinyin
                  ? 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  : 'border-orange-300 bg-orange-50 text-orange-700 dark:border-orange-500/40 dark:bg-orange-500/15 dark:text-orange-300'
              }`}
            >
              {showPinyin ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              {showPinyin ? 'Hiện Pinyin' : 'Đang ẩn Pinyin'}
            </button>
            <button
              onClick={() => {
                setShowMeaning((v) => !v);
                setRevealedIds({});
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                showMeaning
                  ? 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  : 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300'
              }`}
            >
              {showMeaning ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              {showMeaning ? 'Hiện Nghĩa' : 'Đang ẩn Nghĩa'}
            </button>
          </div>
        </div>

        {/* Search & Filter Row */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm chữ Hán, Pinyin (vd: zhoumo), hoặc nghĩa tiếng Việt..."
              className="w-full rounded-xl border border-slate-200 bg-orange-50/30 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-800/80 dark:text-white dark:focus:bg-slate-800"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: `Tất cả (${counts.all})` },
                { id: 'unmastered', label: `Chưa thuộc (${counts.unmastered})` },
                { id: 'mastered', label: `Đã thuộc (${counts.mastered})` },
                { id: 'starred', label: `Yêu thích (${counts.starred})` },
              ] as { id: FilterType; label: string }[]
            ).map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                  filter === f.id
                    ? 'bg-orange-500 text-white shadow-sm'
                    : 'bg-orange-50/70 text-slate-600 hover:bg-orange-100/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Empty state */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-orange-200 bg-white/80 py-14 px-4 text-center dark:border-slate-700 dark:bg-slate-900/60">
          <p className="text-base font-semibold text-slate-700 dark:text-slate-300">
            {filter === 'mastered' && masteredSet.size > 0 && counts.mastered === 0
              ? `Phạm vi "${scopeLabel}" chỉ gồm các từ chưa thuộc.`
              : 'Không tìm thấy từ vựng phù hợp'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {filter === 'mastered' && masteredSet.size > 0 && counts.mastered === 0
              ? `Bạn đã thuộc ${masteredSet.size} từ ở toàn bộ HSK 3. Bấm nút bên dưới để xem tất cả.`
              : 'Thử đổi bộ lọc hoặc xóa từ khóa tìm kiếm.'}
          </p>
          {filter === 'mastered' && masteredSet.size > 0 && counts.mastered === 0 && onShowAllLessons && (
            <button
              onClick={onShowAllLessons}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-orange-600"
            >
              Xem tất cả 20 bài ({masteredSet.size} từ đã thuộc)
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {filtered.map((item) => {
            const isMastered = masteredSet.has(item.id);
            const isStarred = starredSet.has(item.id);
            const isRevealed = Boolean(revealedIds[item.id]);
            const pinyinVisible = showPinyin || isRevealed;
            const meaningVisible = showMeaning || isRevealed;
            const wordSpeaking = speakingKey === `w-${item.id}`;
            const exSpeaking = speakingKey === `e-${item.id}`;

            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-4 transition-all ${
                  isMastered
                    ? 'border-emerald-200/80 bg-emerald-50/30 dark:border-emerald-500/25 dark:bg-emerald-500/5'
                    : 'border-slate-200/80 bg-white hover:border-slate-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                }`}
              >
                {/* Top row: Hanzi + Pinyin + Actions */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => handleSpeak(`w-${item.id}`, item.hanzi)}
                      title="Nghe phát âm từ"
                      className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all ${
                        wordSpeaking
                          ? 'bg-orange-500 text-white scale-105 shadow-md shadow-orange-500/30'
                          : 'bg-orange-50 text-orange-600 hover:bg-orange-100 dark:bg-orange-500/15 dark:text-orange-400 dark:hover:bg-orange-500/25'
                      }`}
                    >
                      <Volume2 className="h-5 w-5" />
                    </button>

                    <div>
                      <div className="flex flex-wrap items-baseline gap-2.5">
                        <ToneHanzi
                          hanzi={item.hanzi}
                          pinyin={item.pinyin}
                          syllables={item.syllables}
                          toneColors={settings.toneColors}
                          className="text-3xl font-bold tracking-wide text-slate-900 dark:text-white"
                        />
                        {pinyinVisible ? (
                          <TonePinyin
                            pinyin={item.pinyin}
                            syllables={item.syllables}
                            toneColors={settings.toneColors}
                            className="text-base font-semibold text-slate-600 dark:text-slate-300"
                          />
                        ) : (
                          <button
                            onClick={() => toggleReveal(item.id)}
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400"
                          >
                            Bấm xem Pinyin
                          </button>
                        )}
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                          Bài {item.lesson}
                        </span>
                        <span className="rounded-md bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-orange-700 dark:bg-orange-500/15 dark:text-orange-300">
                          {item.pos}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Star & Mastered buttons */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => onToggleStarred(item.id)}
                      title={isStarred ? 'Bỏ đánh dấu sao' : 'Đánh dấu yêu thích'}
                      className={`rounded-lg p-2 transition-colors ${
                        isStarred
                          ? 'text-amber-500 bg-amber-50 dark:bg-amber-500/15'
                          : 'text-slate-400 hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Star className={`h-4 w-4 ${isStarred ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      onClick={() => onToggleMastered(item.id)}
                      title={isMastered ? 'Đánh dấu chưa thuộc' : 'Đánh dấu đã thuộc'}
                      className={`rounded-lg p-2 transition-colors ${
                        isMastered
                          ? 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/15'
                          : 'text-slate-400 hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-slate-800'
                      }`}
                    >
                      {isMastered ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <Circle className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Meaning */}
                <div className="mt-3 pl-[52px]">
                  {meaningVisible ? (
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                      {item.meaning}
                    </p>
                  ) : (
                    <button
                      onClick={() => toggleReveal(item.id)}
                      className="rounded-lg border border-dashed border-orange-200 bg-orange-50/50 px-3 py-1 text-xs font-medium text-slate-600 hover:border-orange-400 hover:text-orange-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                    >
                      Bấm để hiện nghĩa tiếng Việt
                    </button>
                  )}
                </div>

                {/* Example Sentence */}
                <div className="mt-3 rounded-xl bg-slate-50/90 p-3 dark:bg-slate-800/60">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5 text-sm">
                      <p className="font-hanzi font-medium text-slate-800 dark:text-slate-100">
                        {item.example}
                      </p>
                      {pinyinVisible && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {item.examplePinyin}
                        </p>
                      )}
                      {meaningVisible && (
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {item.exampleMeaning}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => handleSpeak(`e-${item.id}`, item.example)}
                      title="Nghe câu ví dụ"
                      className={`shrink-0 rounded-lg p-1.5 transition-colors ${
                        exSpeaking
                          ? 'bg-orange-500 text-white'
                          : 'text-slate-400 hover:bg-orange-100/70 hover:text-orange-700 dark:hover:bg-slate-700 dark:hover:text-slate-200'
                      }`}
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
