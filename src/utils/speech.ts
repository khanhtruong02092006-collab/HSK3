import { SpeechRate } from '../types/vocab';

export const SPEECH_RATES: { value: SpeechRate; label: string; short: string }[] = [
  { value: 0.7, label: 'Chậm (0.7x)', short: '0.7x' },
  { value: 1.0, label: 'Chuẩn (1.0x)', short: '1.0x' },
  { value: 1.25, label: 'Nhanh (1.25x)', short: '1.25x' },
  { value: 1.5, label: 'Rất nhanh (1.5x)', short: '1.5x' },
];

export function formatSpeechRate(rate: SpeechRate): string {
  return SPEECH_RATES.find((r) => r.value === rate)?.short ?? `${rate}x`;
}

let cachedZhVoice: SpeechSynthesisVoice | null = null;

function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function pickChineseVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const zhCNVoices = voices.filter(
    (v) => v.lang.toLowerCase() === 'zh-cn' || v.lang.toLowerCase() === 'zh_cn'
  );
  cachedZhVoice =
    zhCNVoices.find((v) => /xiaoxiao|yunxi|natural|google|ting-ting|tingting/i.test(v.name)) ||
    zhCNVoices[0] ||
    voices.find((v) => v.lang.toLowerCase().startsWith('zh')) ||
    null;

  return cachedZhVoice;
}

if (isSpeechSupported()) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedZhVoice = null;
    pickChineseVoice();
  };
}

export function speakChinese(
  text: string,
  rate: number = 1.0,
  onStart?: () => void,
  onEnd?: () => void
): void {
  if (!isSpeechSupported()) return;

  const cleaned = text.replace(/\.{2,}|…/g, '，').trim();
  if (!cleaned) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(cleaned);
  utterance.lang = 'zh-CN';
  utterance.rate = rate;
  utterance.pitch = 1.0;

  const voice = cachedZhVoice || pickChineseVoice();
  if (voice) utterance.voice = voice;

  utterance.onstart = () => onStart?.();
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();

  window.speechSynthesis.speak(utterance);
}
