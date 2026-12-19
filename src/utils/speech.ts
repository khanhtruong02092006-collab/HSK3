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
let activeAudio: HTMLAudioElement | null = null;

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
  const allZhVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('zh'));

  // Priority 1: Google Mandarin voice ("chị Google")
  cachedZhVoice =
    zhCNVoices.find((v) => /google/i.test(v.name)) ||
    allZhVoices.find((v) => /google/i.test(v.name)) ||
    zhCNVoices.find((v) => /xiaoxiao|ting-ting|tingting|huihui|yaoyao|female/i.test(v.name)) ||
    zhCNVoices[0] ||
    allZhVoices[0] ||
    null;

  return cachedZhVoice;
}

if (isSpeechSupported()) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedZhVoice = null;
    pickChineseVoice();
  };
}

function speakWithSynthesis(
  cleaned: string,
  rate: number,
  onStart?: () => void,
  onEnd?: () => void
): void {
  if (!isSpeechSupported()) {
    onEnd?.();
    return;
  }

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

export function speakChinese(
  text: string,
  rate: number = 1.0,
  onStart?: () => void,
  onEnd?: () => void
): void {
  const cleaned = text.replace(/\.{2,}|…/g, '，').trim();
  if (!cleaned) return;

  // Stop any currently playing audio or synthesis
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.src = '';
    activeAudio = null;
  }
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }

  // If browser already has native Google Mandarin voice, use it directly
  const voice = cachedZhVoice || pickChineseVoice();
  if (voice && /google/i.test(voice.name)) {
    speakWithSynthesis(cleaned, rate, onStart, onEnd);
    return;
  }

  // Otherwise use Google Translate TTS ("chị Google") with Web Speech fallback
  try {
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=zh-CN&client=tw-ob&q=${encodeURIComponent(
      cleaned
    )}`;
    const audio = new Audio(url);
    audio.playbackRate = rate;
    activeAudio = audio;

    let started = false;
    audio.onplay = () => {
      started = true;
      onStart?.();
    };
    audio.onended = () => {
      if (activeAudio === audio) activeAudio = null;
      onEnd?.();
    };
    audio.onerror = () => {
      if (activeAudio === audio) activeAudio = null;
      if (!started) {
        speakWithSynthesis(cleaned, rate, onStart, onEnd);
      } else {
        onEnd?.();
      }
    };

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (activeAudio === audio) activeAudio = null;
        speakWithSynthesis(cleaned, rate, onStart, onEnd);
      });
    }
  } catch {
    speakWithSynthesis(cleaned, rate, onStart, onEnd);
  }
}
