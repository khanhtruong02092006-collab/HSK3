import React from 'react';
import {
  BookOpen,
  CheckSquare,
  Flame,
  Gauge,
  Keyboard,
  Layers,
  LayoutGrid,
  Moon,
  Palette,
  PenTool,
  Settings,
  Sun,
} from 'lucide-react';
import { AppSettings, StudyMode } from '../types/vocab';
import { formatSpeechRate, SPEECH_RATES } from '../utils/speech';

interface HeaderProps {
  mode: StudyMode;
  onChangeMode: (mode: StudyMode) => void;
  scopeLabel: string;
  scopeCount: number;
  settings: AppSettings;
  streak: number;
  onToggleTheme: () => void;
  onToggleSpeechRate: () => void;
  onToggleToneColors: () => void;
  onOpenSettings: () => void;
}

const NAV_ITEMS: { id: StudyMode; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Tổng quan', shortLabel: 'Bài học', icon: LayoutGrid },
  { id: 'list', label: 'Từ vựng', shortLabel: 'Từ vựng', icon: BookOpen },
  { id: 'flashcard', label: 'Flashcard', shortLabel: 'Thẻ nhớ', icon: Layers },
  { id: 'quiz', label: 'Trắc nghiệm', shortLabel: 'Quiz', icon: CheckSquare },
  { id: 'typing', label: 'Luyện gõ', shortLabel: 'Luyện gõ', icon: Keyboard },
  { id: 'writing', label: 'Luyện viết', shortLabel: 'Viết', icon: PenTool },
];

export const Header: React.FC<HeaderProps> = ({
  mode,
  onChangeMode,
  scopeLabel,
  scopeCount,
  settings,
  streak,
  onToggleTheme,
  onToggleSpeechRate,
  onToggleToneColors,
  onOpenSettings,
}) => {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-orange-100 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/85">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          {/* Brand */}
          <button
            onClick={() => onChangeMode('overview')}
            className="flex items-center gap-2.5 text-left group shrink-0"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 text-white shadow-sm shadow-orange-500/25 transition-transform group-hover:scale-105">
              <span className="font-hanzi text-xl font-bold leading-none">汉</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                  HSK 3 Master
                </span>
                <span className="hidden sm:inline-flex items-center gap-0.5 rounded-full bg-orange-100 px-2 py-0.5 text-[11px] font-semibold text-orange-700 dark:bg-orange-500/20 dark:text-orange-300">
                  <Flame className="h-3 w-3" />
                  {streak}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[170px] sm:max-w-[220px]">
                {scopeLabel} · {scopeCount} từ
              </p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 rounded-xl bg-orange-50/80 p-1 dark:bg-slate-800/80">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onChangeMode(item.id)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                    active
                      ? 'bg-white text-orange-600 shadow-sm dark:bg-slate-700 dark:text-orange-400'
                      : 'text-slate-600 hover:text-orange-600 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Quick Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Speech speed toggle */}
            <button
              onClick={onToggleSpeechRate}
              title={`Tốc độ phát âm: ${SPEECH_RATES.find((r) => r.value === settings.speechRate)?.label ?? 'Chuẩn (1.0x)'} (bấm để đổi)`}
              className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                settings.speechRate !== 1.0
                  ? 'border-orange-300 bg-orange-50 text-orange-700 dark:border-orange-500/40 dark:bg-orange-500/15 dark:text-orange-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Gauge className="h-3.5 w-3.5" />
              <span>{formatSpeechRate(settings.speechRate)}</span>
            </button>

            {/* Tone color toggle */}
            <button
              onClick={onToggleToneColors}
              title={settings.toneColors ? 'Đang bật màu 4 thanh điệu' : 'Đang tắt màu thanh điệu'}
              className={`flex items-center gap-1 rounded-lg border p-2 text-xs font-medium transition-colors ${
                settings.toneColors
                  ? 'border-orange-200 bg-orange-50 text-orange-600 dark:border-orange-500/40 dark:bg-orange-500/15 dark:text-orange-300'
                  : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              <Palette className="h-4 w-4" />
            </button>

            {/* Dark/Light toggle */}
            <button
              onClick={onToggleTheme}
              title={settings.theme === 'dark' ? 'Chuyển sang Light Mode' : 'Chuyển sang Dark Mode'}
              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              {settings.theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {/* Settings modal */}
            <button
              onClick={onOpenSettings}
              title="Cài đặt, Xuất/Nhập dữ liệu"
              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-30 flex md:hidden items-center justify-around border-t border-orange-100 bg-white/95 px-2 py-1.5 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChangeMode(item.id)}
              className={`flex flex-col items-center gap-0.5 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                active
                  ? 'text-orange-600 dark:text-orange-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
