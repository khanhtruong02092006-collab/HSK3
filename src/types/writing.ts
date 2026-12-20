export type WritingGroupId = 1 | 2 | 3 | 4 | 5 | 6;

export type WritingTab = 'flashcard' | 'fill-blank' | 'compare' | 'stroke' | 'stats';

export type WritingMasteryStatus = 'unlearned' | 'confused' | 'mastered';

export interface WritingExample {
  zh: string;
  pinyin: string;
  vi: string;
}

export interface WritingFillBlank {
  before: string;
  after: string;
  pinyinHint: string;
  choices: string[];
  explanation: string;
}

export interface WritingItem {
  id: string;
  groupId: WritingGroupId;
  hanzi: string;
  pinyin: string;
  meaning: string;
  tip: string;
  examples: WritingExample[];
  fillBlank: WritingFillBlank;
}

export interface WritingGroupMeta {
  id: WritingGroupId;
  title: string;
  shortTitle: string;
  description: string;
}

export interface ConfusablePairMember {
  hanzi: string;
  pinyin: string;
  role: string;
  formula: string;
  exampleZh: string;
  examplePinyin: string;
  exampleVi: string;
}

export interface ConfusableMiniQuiz {
  before: string;
  after: string;
  pinyinHint: string;
  answer: string;
  explanation: string;
}

export interface ConfusablePair {
  id: string;
  title: string;
  subtitle: string;
  members: ConfusablePairMember[];
  miniQuiz: ConfusableMiniQuiz[];
}

export interface WritingProgressData {
  statusById: Record<string, WritingMasteryStatus>;
  wrongCounts: Record<string, number>;
  fillStats: {
    correct: number;
    total: number;
  };
}
