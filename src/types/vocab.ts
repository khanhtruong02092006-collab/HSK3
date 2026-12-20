export interface VocabItem {
  id: string;
  lesson: number;
  hanzi: string;
  pinyin: string;
  /** Space-separated syllables aligned with Hanzi characters for accurate tone coloring */
  syllables?: string[];
  meaning: string;
  pos: string;
  example: string;
  examplePinyin: string;
  exampleMeaning: string;
}

export interface LessonMeta {
  lesson: number;
  titleZh: string;
  titleVi: string;
  topic: string;
}

export interface QuizRecord {
  id: string;
  date: string;
  mode: QuizQuestionType;
  score: number;
  total: number;
  lessons: number[];
}

export type QuizQuestionType = 'hanzi-to-meaning' | 'meaning-to-hanzi' | 'audio-to-hanzi';

export type StudyMode = 'overview' | 'list' | 'flashcard' | 'quiz' | 'typing' | 'writing';

export type StudyScope =
  | { type: 'lessons'; lessons: number[] }
  | { type: 'review-weak' }
  | { type: 'review-unmastered' }
  | { type: 'review-starred' }
  | { type: 'custom'; ids: string[]; label: string };

export type SpeechRate = 0.7 | 1.0 | 1.25 | 1.5;

export interface AppSettings {
  theme: 'light' | 'dark';
  speechRate: SpeechRate;
  toneColors: boolean;
}

export interface StudyProgress {
  masteredIds: string[];
  starredIds: string[];
  /** Map of vocab id -> number of times missed/marked "Chưa nhớ" */
  weakCounts: Record<string, number>;
  streak: {
    current: number;
    best: number;
    lastStudyDate: string | null; // YYYY-MM-DD
  };
  quizHistory: QuizRecord[];
}

export interface PersistedData {
  version: number;
  settings: AppSettings;
  progress: StudyProgress;
}
