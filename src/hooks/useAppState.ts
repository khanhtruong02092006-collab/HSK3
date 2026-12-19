import { useCallback, useEffect, useMemo, useState } from 'react';
import { VOCAB_BY_ID, VOCAB_LIST } from '../data';
import {
  AppSettings,
  PersistedData,
  QuizRecord,
  StudyScope,
  VocabItem,
} from '../types/vocab';
import {
  bumpStreak,
  DEFAULT_PROGRESS,
  getEffectiveStreak,
  loadPersistedData,
  normalizePersistedData,
  savePersistedData,
} from '../utils/storage';

export function useAppState() {
  const [data, setData] = useState<PersistedData>(() => loadPersistedData());

  useEffect(() => {
    savePersistedData(data);
  }, [data]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', data.settings.theme === 'dark');
  }, [data.settings.theme]);

  const masteredSet = useMemo(() => new Set(data.progress.masteredIds), [data.progress.masteredIds]);
  const starredSet = useMemo(() => new Set(data.progress.starredIds), [data.progress.starredIds]);

  const effectiveStreak = useMemo(
    () => getEffectiveStreak(data.progress.streak),
    [data.progress.streak]
  );

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const setWordMastered = useCallback((id: string, mastered: boolean) => {
    setData((prev) => {
      const nextMastered = mastered
        ? Array.from(new Set([...prev.progress.masteredIds, id]))
        : prev.progress.masteredIds.filter((x) => x !== id);

      const nextWeak = { ...prev.progress.weakCounts };
      if (mastered) delete nextWeak[id];

      return {
        ...prev,
        progress: {
          ...prev.progress,
          masteredIds: nextMastered,
          weakCounts: nextWeak,
          streak: bumpStreak(prev.progress.streak),
        },
      };
    });
  }, []);

  const toggleMastered = useCallback((id: string) => {
    setData((prev) => {
      const exists = prev.progress.masteredIds.includes(id);
      const nextMastered = exists
        ? prev.progress.masteredIds.filter((x) => x !== id)
        : [...prev.progress.masteredIds, id];
      const nextWeak = { ...prev.progress.weakCounts };
      if (!exists) delete nextWeak[id];
      return {
        ...prev,
        progress: {
          ...prev.progress,
          masteredIds: nextMastered,
          weakCounts: nextWeak,
          streak: bumpStreak(prev.progress.streak),
        },
      };
    });
  }, []);

  const toggleStarred = useCallback((id: string) => {
    setData((prev) => {
      const exists = prev.progress.starredIds.includes(id);
      return {
        ...prev,
        progress: {
          ...prev.progress,
          starredIds: exists
            ? prev.progress.starredIds.filter((x) => x !== id)
            : [...prev.progress.starredIds, id],
        },
      };
    });
  }, []);

  const markWordWeak = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        masteredIds: prev.progress.masteredIds.filter((x) => x !== id),
        weakCounts: {
          ...prev.progress.weakCounts,
          [id]: (prev.progress.weakCounts[id] ?? 0) + 1,
        },
        streak: bumpStreak(prev.progress.streak),
      },
    }));
  }, []);

  const addQuizRecord = useCallback((record: Omit<QuizRecord, 'id' | 'date'>) => {
    setData((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        quizHistory: [
          { ...record, id: `q-${Date.now()}`, date: new Date().toISOString() },
          ...prev.progress.quizHistory,
        ].slice(0, 50),
        streak: bumpStreak(prev.progress.streak),
      },
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setData((prev) => ({
      ...prev,
      progress: { ...DEFAULT_PROGRESS },
    }));
  }, []);

  const exportJson = useCallback(() => JSON.stringify(data, null, 2), [data]);

  const importJson = useCallback((jsonText: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<PersistedData>;
      if (!parsed || typeof parsed !== 'object' || !parsed.progress) {
        return { ok: false, error: 'File JSON không đúng định dạng dữ liệu HSK 3.' };
      }
      const normalized = normalizePersistedData(parsed);
      normalized.progress.masteredIds = normalized.progress.masteredIds.filter((id) => Boolean(VOCAB_BY_ID[id]));
      normalized.progress.starredIds = normalized.progress.starredIds.filter((id) => Boolean(VOCAB_BY_ID[id]));
      normalized.progress.weakCounts = Object.fromEntries(
        Object.entries(normalized.progress.weakCounts).filter(([id]) => Boolean(VOCAB_BY_ID[id]))
      );
      setData(normalized);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Không thể đọc file JSON. Vui lòng kiểm tra lại.' };
    }
  }, []);

  const resolveScopeWords = useCallback(
    (scope: StudyScope): VocabItem[] => {
      switch (scope.type) {
        case 'lessons': {
          const set = new Set(scope.lessons);
          return VOCAB_LIST.filter((v) => set.has(v.lesson));
        }
        case 'review-weak':
          return VOCAB_LIST.filter(
            (v) => (data.progress.weakCounts[v.id] ?? 0) > 0 && !masteredSet.has(v.id)
          ).sort(
            (a, b) => (data.progress.weakCounts[b.id] ?? 0) - (data.progress.weakCounts[a.id] ?? 0)
          );
        case 'review-unmastered':
          return VOCAB_LIST.filter((v) => !masteredSet.has(v.id));
        case 'review-starred':
          return VOCAB_LIST.filter((v) => starredSet.has(v.id));
        case 'custom': {
          const idSet = new Set(scope.ids);
          return VOCAB_LIST.filter((v) => idSet.has(v.id));
        }
      }
    },
    [data.progress.weakCounts, masteredSet, starredSet]
  );

  const weakWordIds = useMemo(
    () =>
      Object.keys(data.progress.weakCounts).filter(
        (id) => (data.progress.weakCounts[id] ?? 0) > 0 && !masteredSet.has(id)
      ),
    [data.progress.weakCounts, masteredSet]
  );

  return {
    settings: data.settings,
    progress: data.progress,
    masteredSet,
    starredSet,
    weakWordIds,
    effectiveStreak,
    updateSettings,
    setWordMastered,
    toggleMastered,
    toggleStarred,
    markWordWeak,
    addQuizRecord,
    resetProgress,
    exportJson,
    importJson,
    resolveScopeWords,
  };
}
