import { VocabItem } from '../types/vocab';
import { LESSONS_META } from './lessonsMeta';
import { VOCAB_PART_1 } from './vocabPart1';
import { VOCAB_PART_2 } from './vocabPart2';
import { VOCAB_PART_3 } from './vocabPart3';

export { LESSONS_META };

export const VOCAB_LIST: VocabItem[] = [
  ...VOCAB_PART_1,
  ...VOCAB_PART_2,
  ...VOCAB_PART_3,
];

export const VOCAB_BY_ID: Record<string, VocabItem> = Object.fromEntries(
  VOCAB_LIST.map((item) => [item.id, item])
);

export const VOCAB_BY_LESSON: Record<number, VocabItem[]> = LESSONS_META.reduce(
  (acc, meta) => {
    acc[meta.lesson] = VOCAB_LIST.filter((v) => v.lesson === meta.lesson);
    return acc;
  },
  {} as Record<number, VocabItem[]>
);
