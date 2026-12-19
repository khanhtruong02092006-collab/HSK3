import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Download,
  Gauge,
  Moon,
  Palette,
  Sun,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { AppSettings } from '../types/vocab';
import { TONE_BADGE_INFO } from '../utils/pinyin';
import { formatSpeechRate, speakChinese, SPEECH_RATES } from '../utils/speech';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onExportJson: () => string;
  onImportJson: (text: string) => { ok: boolean; error?: string };
  onResetProgress: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  settings,
  onUpdateSettings,
  onExportJson,
  onImportJson,
  onResetProgress,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  if (!open) return null;

  const handleDownload = () => {
    const json = onExportJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStr = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `hsk3-progress-${dateStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg({ type: 'ok', text: 'Đã xuất file tiến độ JSON thành công!' });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const res = onImportJson(text);
      if (res.ok) {
        setStatusMsg({ type: 'ok', text: 'Đã nhập tiến độ thành công!' });
      } else {
        setStatusMsg({ type: 'err', text: res.error ?? 'Lỗi nhập dữ liệu.' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
    onResetProgress();
    setConfirmReset(false);
    setStatusMsg({ type: 'ok', text: 'Đã đặt lại toàn bộ tiến độ học tập.' });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Cài đặt & Quản lý dữ liệu
          </h2>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-6">
          {/* Theme */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-amber-400">
                {settings.theme === 'dark' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">Giao diện</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Chọn chế độ sáng hoặc tối dịu mắt
                </p>
              </div>
            </div>
            <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              <button
                onClick={() => onUpdateSettings({ theme: 'light' })}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  settings.theme === 'light'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Sáng
              </button>
              <button
                onClick={() => onUpdateSettings({ theme: 'dark' })}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  settings.theme === 'dark'
                    ? 'bg-slate-700 text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Tối
              </button>
            </div>
          </div>

          {/* Speech Speed */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400">
                <Gauge className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Tốc độ phát âm (zh-CN)
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Sử dụng Web Speech API trên trình duyệt
                </p>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-1.5 rounded-xl bg-orange-50/70 p-1 dark:bg-slate-800">
              {SPEECH_RATES.map((rate) => {
                const active = settings.speechRate === rate.value;
                return (
                  <button
                    key={rate.value}
                    onClick={() => onUpdateSettings({ speechRate: rate.value })}
                    className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-orange-500 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-white/70 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {rate.short}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => speakChinese('你好，欢迎学习HSK三级词汇', settings.speechRate)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Nghe thử phát âm ({formatSpeechRate(settings.speechRate)})
            </button>
          </div>

          {/* 4-Tone Colors */}
          <div className="space-y-3 rounded-2xl border border-orange-100 bg-orange-50/40 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Palette className="h-5 w-5 text-orange-500" />
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Tô màu theo 4 thanh điệu
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Giúp ghi nhớ thanh điệu chữ Hán & Pinyin trực quan
                  </p>
                </div>
              </div>
              <button
                onClick={() => onUpdateSettings({ toneColors: !settings.toneColors })}
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  settings.toneColors ? 'bg-orange-500' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    settings.toneColors ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
              {TONE_BADGE_INFO.map((t) => (
                <div
                  key={t.tone}
                  className="flex items-center gap-2 rounded-lg bg-white px-2.5 py-1.5 text-xs dark:bg-slate-900"
                >
                  <span className={`h-2.5 w-2.5 rounded-full ${t.dotClass}`} />
                  <span className={`font-bold ${t.textClass}`}>{t.example}</span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {t.label.split(' ')[0]} {t.label.split(' ')[1]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Export / Import / Reset */}
          <div className="space-y-3 border-t border-slate-100 pt-5 dark:border-slate-800">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Sao lưu & Khôi phục tiến độ (localStorage)
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={handleDownload}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Download className="h-4 w-4" />
                Xuất JSON
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Upload className="h-4 w-4" />
                Nhập JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {/* Reset section */}
            {!confirmReset ? (
              <button
                onClick={() => setConfirmReset(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
              >
                <Trash2 className="h-4 w-4" />
                Đặt lại toàn bộ tiến độ (Reset)
              </button>
            ) : (
              <div className="rounded-2xl border border-rose-300 bg-rose-50 p-3.5 dark:border-rose-500/40 dark:bg-rose-500/15">
                <div className="flex items-start gap-2 text-xs text-rose-800 dark:text-rose-200">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    Bạn có chắc chắn muốn xóa toàn bộ từ đã thuộc, từ yêu thích, lịch sử quiz và chuỗi ngày học?
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-end gap-2">
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    Hủy
                  </button>
                  <button
                    onClick={handleReset}
                    className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                  >
                    Xác nhận xóa
                  </button>
                </div>
              </div>
            )}

            {statusMsg && (
              <div
                className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
                  statusMsg.type === 'ok'
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                }`}
              >
                <Check className="h-4 w-4 shrink-0" />
                {statusMsg.text}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
