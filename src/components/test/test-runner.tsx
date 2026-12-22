'use client';

import Link from 'next/link';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Loader2,
  RotateCcw,
  SkipForward,
  Sparkles,
  Upload,
} from 'lucide-react';
import { SummaryView } from '@/components/summary/summary-view';
import { ThemeSelect } from '@/components/theme-select';
import { parseCapsuleJson } from '@/lib/capsule';
import { DEMO_ANSWERS, TEST_QUESTIONS } from '@/lib/questions';
import { detectCrisisSignals } from '@/lib/safety';
import {
  computeScoringProfile,
  findFirstIncompleteQuestionIndex,
  getChapterProgressList,
  getChapterTransitionInsight,
  isQuestionAnswered,
  isQuestionExplicitlyFilled,
  isTestComplete,
} from '@/lib/scoring';
import {
  clearStoredSession,
  loadStoredSession,
  saveStoredSession,
} from '@/lib/storage';
import {
  CHAPTERS,
  type AnswersMap,
  type AnswerValue,
  type ChapterId,
  type StoredSessionV2,
} from '@/lib/types';
import { ChapterDrawer } from './chapter-drawer';
import { ChapterTransition } from './chapter-transition';
import { CrisisScreen } from './crisis-screen';
import { QuestionCard } from './question-card';

const noopSubscribe = () => () => {};
const getDemoMode = () =>
  new URLSearchParams(window.location.search).get('demo') === '1';
const getServerDemoMode = () => null;

function buildInitialState(initialDemoMode: boolean): {
  stage: StoredSessionV2['stage'];
  questionIndex: number;
  transitionFromChapter: ChapterId | null;
  answers: AnswersMap;
  updatedAt: string;
} {
  if (initialDemoMode) {
    return {
      stage: 'summary',
      questionIndex: TEST_QUESTIONS.length - 1,
      transitionFromChapter: null,
      answers: DEMO_ANSWERS,
      updatedAt: new Date().toISOString(),
    };
  }

  const stored = loadStoredSession();
  if (stored) {
    return {
      stage: stored.stage,
      questionIndex: Math.min(stored.questionIndex, TEST_QUESTIONS.length - 1),
      transitionFromChapter: stored.transitionFromChapter,
      answers: stored.answers,
      updatedAt: stored.updatedAt,
    };
  }

  return {
    stage: 'questions',
    questionIndex: 0,
    transitionFromChapter: null,
    answers: {},
    updatedAt: new Date().toISOString(),
  };
}

export function TestRunner() {
  const initialDemoMode = useSyncExternalStore(
    noopSubscribe,
    getDemoMode,
    getServerDemoMode
  );

  if (initialDemoMode === null) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="text-ink-subtle h-5 w-5 animate-spin" />
      </div>
    );
  }

  return <TestRunnerClient initialDemoMode={initialDemoMode} />;
}

function TestRunnerClient({ initialDemoMode }: { initialDemoMode: boolean }) {
  const [initial] = useState(() => buildInitialState(initialDemoMode));
  const [stage, setStage] = useState<StoredSessionV2['stage']>(initial.stage);
  const [questionIndex, setQuestionIndex] = useState(initial.questionIndex);
  const [transitionFromChapter, setTransitionFromChapter] =
    useState<ChapterId | null>(initial.transitionFromChapter);
  const [answers, setAnswers] = useState<AnswersMap>(initial.answers);
  const [chaptersOpen, setChaptersOpen] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Persist session changes cleanly to localStorage (v2)
  useEffect(() => {
    const payload: StoredSessionV2 = {
      version: 2,
      updatedAt: new Date().toISOString(),
      stage,
      questionIndex,
      transitionFromChapter,
      answers,
    };
    saveStoredSession(payload);
  }, [stage, questionIndex, transitionFromChapter, answers]);

  const currentQuestion = TEST_QUESTIONS[questionIndex];
  const currentAnswer = currentQuestion
    ? answers[currentQuestion.id]
    : undefined;
  const canAdvanceQuestion = currentQuestion
    ? isQuestionAnswered(currentQuestion, currentAnswer)
    : false;
  const isCurrentOptionalEmpty =
    currentQuestion?.type === 'open-text' &&
    Boolean(currentQuestion.optional) &&
    (currentAnswer?.kind !== 'open-text' ||
      currentAnswer.text.trim().length === 0);

  const profile = useMemo(() => computeScoringProfile(answers), [answers]);
  const chapterProgressList = useMemo(
    () => getChapterProgressList(answers),
    [answers]
  );
  const allRequiredDone = useMemo(() => isTestComplete(answers), [answers]);
  const filledCount = useMemo(
    () =>
      TEST_QUESTIONS.reduce(
        (acc, q) =>
          acc + (isQuestionExplicitlyFilled(q, answers[q.id]) ? 1 : 0),
        0
      ),
    [answers]
  );

  const currentChapter: ChapterId =
    stage === 'chapter-transition' && transitionFromChapter !== null
      ? transitionFromChapter
      : (currentQuestion?.chapter ?? 1);

  const handleReset = useCallback(() => {
    clearStoredSession();
    setStage('questions');
    setQuestionIndex(0);
    setTransitionFromChapter(null);
    setAnswers({});
    setImportError(null);
    setChaptersOpen(false);
  }, []);

  const handleLoadDemo = useCallback(() => {
    setAnswers(DEMO_ANSWERS);
    setQuestionIndex(TEST_QUESTIONS.length - 1);
    setTransitionFromChapter(null);
    setStage('summary');
    setImportError(null);
    setChaptersOpen(false);
  }, []);

  const handleApplyImportedAnswers = useCallback(
    (
      importedAnswers: AnswersMap,
      completed: boolean,
      crisisDetected: boolean
    ) => {
      setAnswers(importedAnswers);
      setImportError(null);
      setChaptersOpen(false);
      if (crisisDetected) {
        setStage('crisis');
        return;
      }
      if (completed || isTestComplete(importedAnswers)) {
        setQuestionIndex(TEST_QUESTIONS.length - 1);
        setTransitionFromChapter(null);
        setStage('summary');
      } else {
        setQuestionIndex(findFirstIncompleteQuestionIndex(importedAnswers));
        setTransitionFromChapter(null);
        setStage('questions');
      }
    },
    []
  );

  async function handleHeaderImport(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const text = await file.text();
    const parsed = parseCapsuleJson(text);
    if (!parsed.ok) {
      setImportError(parsed.error);
      return;
    }

    handleApplyImportedAnswers(
      parsed.capsule.answers,
      parsed.capsule.completed,
      parsed.crisisDetected
    );
  }

  const handleAnswerChange = useCallback(
    (value: AnswerValue) => {
      if (!currentQuestion) return;
      setAnswers((prev) => ({
        ...prev,
        [currentQuestion.id]: value,
      }));
    },
    [currentQuestion]
  );

  const handleNextQuestion = useCallback(() => {
    if (!currentQuestion || !canAdvanceQuestion) {
      return;
    }

    if (
      (currentQuestion.type === 'open-text' ||
        currentQuestion.type === 'short-text') &&
      (currentAnswer?.kind === 'open-text' ||
        currentAnswer?.kind === 'short-text')
    ) {
      if (detectCrisisSignals([currentAnswer.text]).flagged) {
        setStage('crisis');
        return;
      }
    }

    const nextQuestion = TEST_QUESTIONS[questionIndex + 1];
    if (!nextQuestion) {
      if (isTestComplete(answers)) {
        setTransitionFromChapter(null);
        setStage('summary');
      } else {
        const missingIdx = findFirstIncompleteQuestionIndex(answers);
        setQuestionIndex(missingIdx);
      }
      return;
    }

    if (nextQuestion.chapter !== currentQuestion.chapter) {
      setTransitionFromChapter(currentQuestion.chapter);
      setStage('chapter-transition');
      return;
    }

    setQuestionIndex((prev) => prev + 1);
  }, [
    currentQuestion,
    currentAnswer,
    canAdvanceQuestion,
    questionIndex,
    answers,
  ]);

  const handlePrevQuestion = useCallback(() => {
    if (questionIndex > 0) {
      setQuestionIndex((prev) => prev - 1);
    }
  }, [questionIndex]);

  // Global Enter key to advance on closed questions
  useEffect(() => {
    if (stage !== 'questions' || !currentQuestion) return;
    if (
      currentQuestion.type === 'open-text' ||
      currentQuestion.type === 'short-text'
    ) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Enter' && canAdvanceQuestion) {
        event.preventDefault();
        handleNextQuestion();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [stage, currentQuestion, canAdvanceQuestion, handleNextQuestion]);

  const overallProgressPercent =
    stage === 'summary'
      ? 100
      : Math.round(((questionIndex + 1) / TEST_QUESTIONS.length) * 100);

  if (stage === 'crisis') {
    return (
      <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
        <div className="no-print mb-4 flex justify-end">
          <ThemeSelect />
        </div>
        <CrisisScreen onReset={handleReset} />
      </main>
    );
  }

  const currentChapterMeta = CHAPTERS[currentChapter - 1];

  return (
    <main className="mx-auto min-h-dvh max-w-4xl px-5 py-6 sm:px-8 sm:py-10">
      <header className="no-print mb-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="text-ink hover:text-accent inline-flex items-center gap-2 font-serif text-lg"
          >
            <Compass className="text-accent h-4 w-4" />
            Kompas
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <ThemeSelect />
            {stage !== 'summary' && allRequiredDone ? (
              <button
                type="button"
                onClick={() => {
                  setTransitionFromChapter(null);
                  setStage('summary');
                }}
                className="bg-sage text-paper hover:bg-ink inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[11px] font-medium transition-colors"
              >
                <Sparkles className="h-3 w-3" />
                Przejdź do finału
              </button>
            ) : null}

            {stage !== 'summary' ? (
              <button
                type="button"
                onClick={handleLoadDemo}
                className="border-line bg-surface text-ink-muted hover:border-ink hover:text-ink inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] transition-colors"
                title="Wypełnia wszystkie 48 pytań profilem demo, aby od razu obejrzeć Kartę DNA i Master Prompt"
              >
                <Sparkles className="text-accent h-3 w-3" />
                Demo
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="border-line bg-surface text-ink-muted hover:border-ink hover:text-ink inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] transition-colors"
            >
              <Upload className="h-3 w-3" />
              Wczytaj
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="border-line bg-surface text-ink-muted hover:border-ink hover:text-ink inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={(e) => void handleHeaderImport(e)}
              className="hidden"
              aria-label="Wczytaj plik kapsuły JSON"
            />
          </div>
        </div>

        {importError ? (
          <p
            role="alert"
            className="border-danger/35 bg-danger-soft text-danger rounded-2xl border px-4 py-2.5 text-xs"
          >
            {importError}
          </p>
        ) : null}

        {stage !== 'summary' ? (
          <div className="space-y-2">
            <ChapterDrawer
              currentChapter={currentChapter}
              progressList={chapterProgressList}
              isOpen={chaptersOpen}
              onToggle={() => setChaptersOpen((prev) => !prev)}
              onSelectChapter={(firstIdx) => {
                setTransitionFromChapter(null);
                setQuestionIndex(firstIdx);
                setStage('questions');
              }}
            />
            <div className="bg-line h-1 w-full overflow-hidden rounded-full">
              <div
                className="bg-accent h-full rounded-full transition-all duration-300"
                style={{ width: `${overallProgressPercent}%` }}
              />
            </div>
          </div>
        ) : null}
      </header>

      {/* STAGE 1: Questions across 7 chapters */}
      {stage === 'questions' && currentQuestion ? (
        <section className="mx-auto max-w-2xl space-y-8">
          <div className="text-ink-subtle flex items-center justify-between font-mono text-xs">
            <span>
              Rozdział {currentChapterMeta?.roman} · {currentChapterMeta?.title}
            </span>
            <span>
              Pytanie {questionIndex + 1} / {TEST_QUESTIONS.length}
            </span>
          </div>

          <QuestionCard
            question={currentQuestion}
            answer={currentAnswer}
            onAnswer={handleAnswerChange}
            onSubmitShortcut={handleNextQuestion}
          />

          <div className="border-line flex items-center justify-between border-t pt-6">
            <button
              type="button"
              onClick={handlePrevQuestion}
              disabled={questionIndex === 0}
              className="border-line-strong bg-surface text-ink hover:border-ink inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ArrowLeft className="h-4 w-4" />
              Wstecz
            </button>

            <button
              type="button"
              onClick={handleNextQuestion}
              disabled={!canAdvanceQuestion}
              className="bg-ink text-paper hover:bg-accent inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-35"
            >
              {isCurrentOptionalEmpty ? (
                <>
                  Pomiń to pytanie
                  <SkipForward className="h-4 w-4" />
                </>
              ) : questionIndex === TEST_QUESTIONS.length - 1 ? (
                <>
                  Zakończ test i zobacz wynik
                  <ArrowRight className="h-4 w-4" />
                </>
              ) : (
                <>
                  Dalej
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </section>
      ) : null}

      {/* STAGE 2: Chapter transition breath with deterministic micro-insight */}
      {stage === 'chapter-transition' && transitionFromChapter !== null ? (
        <section className="mx-auto max-w-2xl">
          <ChapterTransition
            completedChapter={transitionFromChapter}
            insight={getChapterTransitionInsight(
              transitionFromChapter,
              answers
            )}
            onBack={() => {
              setTransitionFromChapter(null);
              setStage('questions');
            }}
            onContinue={() => {
              if (transitionFromChapter === 7) {
                setTransitionFromChapter(null);
                setStage('summary');
                return;
              }
              setQuestionIndex((prev) =>
                Math.min(prev + 1, TEST_QUESTIONS.length - 1)
              );
              setTransitionFromChapter(null);
              setStage('questions');
            }}
          />
        </section>
      ) : null}

      {/* STAGE 3: Final DNA Card + Master Prompt + Capsule */}
      {stage === 'summary' ? (
        <SummaryView
          profile={profile}
          answers={answers}
          answeredCount={filledCount}
          totalQuestions={TEST_QUESTIONS.length}
          updatedAt={initial.updatedAt}
          onEditAnswers={() => {
            setTransitionFromChapter(null);
            setStage('questions');
          }}
          onImportAnswers={handleApplyImportedAnswers}
          onDeleteAndRestart={handleReset}
        />
      ) : null}
    </main>
  );
}
