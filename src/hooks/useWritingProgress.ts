import { useCallback, useEffect, useMemo, useState } from 'react';
import { WRITING_ITEMS } from '../data/writingFocusData';
import { WritingMasteryStatus, WritingProgressData } from '../types/writing';

const WRITING_STORAGE_KEY = 'hsk3_writing_focus_v1';

const DEFAULT_WRITING_PROGRESS: WritingProgressData = {
  statusById: {},
  wrongCounts: {},
  fillStats: { correct: 0, total: 0 },
};

function loadWritingProgress(): WritingProgressData {
  try {
    const raw = localStorage.getItem(WRITING_STORAGE_KEY);
    if (!raw) return DEFAULT_WRITING_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<WritingProgressData>;
    return {
      statusById:
        parsed.statusById && typeof parsed.statusById === 'object' ? parsed.statusById : {},
      wrongCounts:
        parsed.wrongCounts && typeof parsed.wrongCounts === 'object' ? parsed.wrongCounts : {},
      fillStats: {
        correct: typeof parsed.fillStats?.correct === 'number' ? parsed.fillStats.correct : 0,
        total: typeof parsed.fillStats?.total === 'number' ? parsed.fillStats.total : 0,
      },
    };
  } catch {
    return DEFAULT_WRITING_PROGRESS;
  }
}

export function useWritingProgress() {
  const [progress, setProgress] = useState<WritingProgressData>(loadWritingProgress);

  useEffect(() => {
    try {
      localStorage.setItem(WRITING_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const setStatus = useCallback((id: string, status: WritingMasteryStatus) => {
    setProgress((prev) => {
      const nextWrong = { ...prev.wrongCounts };
      if (status !== 'mastered') {
        nextWrong[id] = (nextWrong[id] ?? 0) + 1;
      }
      return {
        ...prev,
        statusById: {
          ...prev.statusById,
          [id]: status,
        },
        wrongCounts: nextWrong,
      };
    });
  }, []);

  const recordFillAttempt = useCallback((id: string, isCorrect: boolean) => {
    setProgress((prev) => {
      const nextWrong = { ...prev.wrongCounts };
      if (!isCorrect) {
        nextWrong[id] = (nextWrong[id] ?? 0) + 1;
      }
      return {
        ...prev,
        wrongCounts: nextWrong,
        fillStats: {
          correct: prev.fillStats.correct + (isCorrect ? 1 : 0),
          total: prev.fillStats.total + 1,
        },
      };
    });
  }, []);

  const resetWritingProgress = useCallback(() => {
    setProgress(DEFAULT_WRITING_PROGRESS);
  }, []);

  const weakIds = useMemo(
    () =>
      new Set(
        WRITING_ITEMS.filter((item) => {
          const st = progress.statusById[item.id];
          const wc = progress.wrongCounts[item.id] ?? 0;
          return st === 'confused' || (wc > 0 && st !== 'mastered');
        }).map((i) => i.id)
      ),
    [progress.statusById, progress.wrongCounts]
  );

  return {
    progress,
    weakIds,
    setStatus,
    recordFillAttempt,
    resetWritingProgress,
  };
}
