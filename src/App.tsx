import { useCallback, useMemo, useState } from 'react';
import { Flashcards } from './components/Flashcards';
import { Header } from './components/Header';
import { Overview } from './components/Overview';
import { QuizMode } from './components/QuizMode';
import { SettingsModal } from './components/SettingsModal';
import { TypingPractice } from './components/TypingPractice';
import { VocabList } from './components/VocabList';
import { WritingFocusHub } from './components/writing/WritingFocusHub';
import { useAppState } from './hooks/useAppState';
import { StudyMode, StudyScope } from './types/vocab';
import { SPEECH_RATES } from './utils/speech';

function formatScopeLabel(scope: StudyScope): string {
  switch (scope.type) {
    case 'lessons': {
      const sorted = [...scope.lessons].sort((a, b) => a - b);
      if (sorted.length === 0) return 'Chưa chọn bài';
      if (sorted.length === 20) return 'Tất cả 20 bài';
      if (sorted.length === 1) return `Bài ${sorted[0]}`;
      if (sorted.length <= 3) return `Bài ${sorted.join(', ')}`;
      return `${sorted.length} bài (Bài ${sorted[0]}–${sorted[sorted.length - 1]})`;
    }
    case 'review-weak':
      return 'Ôn từ hay sai';
    case 'review-unmastered':
      return 'Ôn từ chưa thuộc';
    case 'review-starred':
      return 'Từ yêu thích';
    case 'custom':
      return scope.label;
  }
}

export function App() {
  const {
    settings,
    progress,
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
  } = useAppState();

  const [mode, setMode] = useState<StudyMode>('writing');
  const [selectedLessons, setSelectedLessons] = useState<number[]>([1]);
  const [studyScope, setStudyScope] = useState<StudyScope>({ type: 'lessons', lessons: [1] });
  const [settingsOpen, setSettingsOpen] = useState(false);

  const activeWords = useMemo(
    () => resolveScopeWords(studyScope),
    [resolveScopeWords, studyScope]
  );

  const scopeLabel = useMemo(() => formatScopeLabel(studyScope), [studyScope]);
  const scopeKey = useMemo(() => JSON.stringify(studyScope), [studyScope]);

  const handleToggleLesson = useCallback((lesson: number) => {
    setSelectedLessons((prev) => {
      const next = prev.includes(lesson)
        ? prev.filter((l) => l !== lesson)
        : [...prev, lesson].sort((a, b) => a - b);
      if (next.length > 0) {
        setStudyScope({ type: 'lessons', lessons: next });
      }
      return next;
    });
  }, []);

  const handleSetSelectedLessons = useCallback((lessons: number[]) => {
    const sorted = [...lessons].sort((a, b) => a - b);
    setSelectedLessons(sorted);
    if (sorted.length > 0) {
      setStudyScope({ type: 'lessons', lessons: sorted });
    }
  }, []);

  const handleStartStudy = useCallback((scope: StudyScope, targetMode: StudyMode) => {
    setStudyScope(scope);
    if (scope.type === 'lessons') {
      setSelectedLessons([...scope.lessons].sort((a, b) => a - b));
    }
    setMode(targetMode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleChangeMode = useCallback(
    (nextMode: StudyMode) => {
      setMode(nextMode);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  return (
    <div className="min-h-screen bg-orange-50/35 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100 pb-20 md:pb-12">
      <Header
        mode={mode}
        onChangeMode={handleChangeMode}
        scopeLabel={scopeLabel}
        scopeCount={activeWords.length}
        settings={settings}
        streak={effectiveStreak}
        onToggleTheme={() =>
          updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
        }
        onToggleSpeechRate={() => {
          const curIdx = SPEECH_RATES.findIndex((r) => r.value === settings.speechRate);
          const nextRate = SPEECH_RATES[(curIdx + 1) % SPEECH_RATES.length].value;
          updateSettings({ speechRate: nextRate });
        }}
        onToggleToneColors={() => updateSettings({ toneColors: !settings.toneColors })}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        {mode === 'overview' && (
          <Overview
            selectedLessons={selectedLessons}
            onToggleLesson={handleToggleLesson}
            onSetSelectedLessons={handleSetSelectedLessons}
            onStartStudy={handleStartStudy}
            masteredSet={masteredSet}
            starredSet={starredSet}
            weakWordIds={weakWordIds}
            effectiveStreak={effectiveStreak}
            progress={progress}
          />
        )}

        {mode === 'list' && (
          <VocabList
            words={activeWords}
            scopeLabel={scopeLabel}
            masteredSet={masteredSet}
            starredSet={starredSet}
            settings={settings}
            onToggleMastered={toggleMastered}
            onToggleStarred={toggleStarred}
            onShowAllLessons={() =>
              handleSetSelectedLessons(Array.from({ length: 20 }, (_, i) => i + 1))
            }
          />
        )}

        {mode === 'flashcard' && (
          <Flashcards
            words={activeWords}
            scopeKey={scopeKey}
            scopeLabel={scopeLabel}
            masteredSet={masteredSet}
            starredSet={starredSet}
            settings={settings}
            onMarkMastered={(id) => setWordMastered(id, true)}
            onMarkWeak={markWordWeak}
            onToggleStarred={toggleStarred}
          />
        )}

        {mode === 'quiz' && (
          <QuizMode
            words={activeWords}
            scopeKey={scopeKey}
            scopeLabel={scopeLabel}
            settings={settings}
            onMarkWeak={markWordWeak}
            onRecordQuiz={(quizMode, score, total, lessons) =>
              addQuizRecord({ mode: quizMode, score, total, lessons })
            }
            onReviewWrongInFlashcards={(ids) =>
              handleStartStudy(
                { type: 'custom', ids, label: `Ôn ${ids.length} từ làm sai` },
                'flashcard'
              )
            }
          />
        )}

        {mode === 'typing' && (
          <TypingPractice
            words={activeWords}
            scopeKey={scopeKey}
            scopeLabel={scopeLabel}
            settings={settings}
            onMarkWeak={markWordWeak}
          />
        )}

        {mode === 'writing' && <WritingFocusHub settings={settings} />}
      </main>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={updateSettings}
        onExportJson={exportJson}
        onImportJson={importJson}
        onResetProgress={resetProgress}
      />
    </div>
  );
}

export default App;
