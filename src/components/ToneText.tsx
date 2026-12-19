import React from 'react';
import {
  getHanziToneSegments,
  getPinyinToneSegments,
  TONE_COLOR_CLASSES,
} from '../utils/pinyin';

interface ToneHanziProps {
  hanzi: string;
  pinyin: string;
  syllables?: string[];
  toneColors: boolean;
  className?: string;
}

export const ToneHanzi: React.FC<ToneHanziProps> = ({
  hanzi,
  pinyin,
  syllables,
  toneColors,
  className = '',
}) => {
  if (!toneColors) {
    return <span className={`font-hanzi ${className}`}>{hanzi}</span>;
  }

  const segments = getHanziToneSegments(hanzi, pinyin, syllables);
  return (
    <span className={`font-hanzi ${className}`}>
      {segments.map((seg, idx) => (
        <span
          key={idx}
          className={seg.isPunctuation ? 'text-slate-400 dark:text-slate-500' : TONE_COLOR_CLASSES[seg.tone]}
        >
          {seg.text}
        </span>
      ))}
    </span>
  );
};

interface TonePinyinProps {
  pinyin: string;
  syllables?: string[];
  toneColors: boolean;
  className?: string;
}

export const TonePinyin: React.FC<TonePinyinProps> = ({
  pinyin,
  syllables,
  toneColors,
  className = '',
}) => {
  if (!toneColors) {
    return <span className={className}>{pinyin}</span>;
  }

  const segments = getPinyinToneSegments(pinyin, syllables);
  // Preserve visual spacing nicely while coloring each syllable
  const hasSpaces = /\s/.test(pinyin);

  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        const addSpace =
          idx > 0 &&
          (seg.isPunctuation ||
            segments[idx - 1]?.isPunctuation ||
            (hasSpaces && pinyin.includes(` ${seg.text}`)));
        return (
          <React.Fragment key={idx}>
            {addSpace ? ' ' : ''}
            <span
              className={
                seg.isPunctuation
                  ? 'text-slate-400 dark:text-slate-500'
                  : TONE_COLOR_CLASSES[seg.tone]
              }
            >
              {seg.text}
            </span>
          </React.Fragment>
        );
      })}
    </span>
  );
};
