import { AppSettings, PersistedData, SpeechRate, StudyProgress } from '../types/vocab';
import { SPEECH_RATES } from './speech';

const STORAGE_KEY = 'hsk3_vocab_app_v1';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  speechRate: 1.0,
  toneColors: true,
};

export const DEFAULT_PROGRESS: StudyProgress = {
  masteredIds: [],
  starredIds: [],
  weakCounts: {},
  streak: {
    current: 0,
    best: 0,
    lastStudyDate: null,
  },
  quizHistory: [],
};

function getDateKey(offsetDays = 0): string {
  const date = new Date();
  if (offsetDays) date.setDate(date.getDate() + offsetDays);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getEffectiveStreak(streak: StudyProgress['streak']): number {
  if (!streak.lastStudyDate) return 0;
  if (streak.lastStudyDate === getDateKey(0) || streak.lastStudyDate === getDateKey(-1)) {
    return streak.current;
  }
  return 0;
}

export function bumpStreak(streak: StudyProgress['streak']): StudyProgress['streak'] {
  const today = getDateKey(0);
  if (streak.lastStudyDate === today) return streak;
  const nextCurrent = streak.lastStudyDate === getDateKey(-1) ? streak.current + 1 : 1;
  return {
    current: nextCurrent,
    best: Math.max(streak.best, nextCurrent),
    lastStudyDate: today,
  };
}

export function loadPersistedData(): PersistedData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        version: 1,
        settings: { ...DEFAULT_SETTINGS },
        progress: { ...DEFAULT_PROGRESS },
      };
    }
    return normalizePersistedData(JSON.parse(raw) as Partial<PersistedData>);
  } catch {
    return {
      version: 1,
      settings: { ...DEFAULT_SETTINGS },
      progress: { ...DEFAULT_PROGRESS },
    };
  }
}

export function normalizePersistedData(parsed: Partial<PersistedData>): PersistedData {
  const rawRate = parsed.settings?.speechRate;
  const speechRate: SpeechRate = SPEECH_RATES.some((r) => r.value === rawRate)
    ? (rawRate as SpeechRate)
    : 1.0;
  const settings: AppSettings = {
    theme: parsed.settings?.theme === 'dark' ? 'dark' : 'light',
    speechRate,
    toneColors: typeof parsed.settings?.toneColors === 'boolean' ? parsed.settings.toneColors : true,
  };

  const rawProg = parsed.progress ?? ({} as Partial<StudyProgress>);
  const progress: StudyProgress = {
    masteredIds: Array.isArray(rawProg.masteredIds)
      ? Array.from(new Set(rawProg.masteredIds.filter((x): x is string => typeof x === 'string')))
      : [],
    starredIds: Array.isArray(rawProg.starredIds)
      ? Array.from(new Set(rawProg.starredIds.filter((x): x is string => typeof x === 'string')))
      : [],
    weakCounts:
      rawProg.weakCounts && typeof rawProg.weakCounts === 'object'
        ? Object.fromEntries(
            Object.entries(rawProg.weakCounts).filter(([, v]) => typeof v === 'number' && v > 0)
          )
        : {},
    streak: {
      current: typeof rawProg.streak?.current === 'number' ? rawProg.streak.current : 0,
      best: typeof rawProg.streak?.best === 'number' ? rawProg.streak.best : 0,
      lastStudyDate:
        typeof rawProg.streak?.lastStudyDate === 'string' ? rawProg.streak.lastStudyDate : null,
    },
    quizHistory: Array.isArray(rawProg.quizHistory) ? rawProg.quizHistory.slice(0, 50) : [],
  };

  return { version: 1, settings, progress };
}

export function savePersistedData(data: PersistedData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}
