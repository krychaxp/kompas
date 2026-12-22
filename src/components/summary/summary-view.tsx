'use client';

import { ArrowLeft, Sparkles } from 'lucide-react';
import type { AnswersMap, ScoringProfile } from '@/lib/types';
import { CapsulePanel } from './capsule-panel';
import { DnaSummaryCard } from './dna-summary-card';
import { MasterPromptPanel } from './master-prompt-panel';

interface SummaryViewProps {
  profile: ScoringProfile;
  answers: AnswersMap;
  answeredCount: number;
  totalQuestions: number;
  updatedAt: string;
  onEditAnswers: () => void;
  onImportAnswers: (
    importedAnswers: AnswersMap,
    completed: boolean,
    crisisDetected: boolean
  ) => void;
  onDeleteAndRestart: () => void;
}

export function SummaryView({
  profile,
  answers,
  answeredCount,
  totalQuestions,
  updatedAt,
  onEditAnswers,
  onImportAnswers,
  onDeleteAndRestart,
}: SummaryViewProps) {
  return (
    <article className="space-y-8 pb-16">
      <div className="no-print border-line bg-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3">
        <button
          type="button"
          onClick={onEditAnswers}
          className="text-ink-muted hover:text-ink inline-flex items-center gap-1.5 font-mono text-xs transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Wróć i popraw odpowiedzi
        </button>

        <a
          href="#master-prompt"
          className="bg-accent text-paper hover:bg-ink inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-mono text-xs font-medium transition-colors"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Przejdź do Master Promptu
        </a>
      </div>

      <DnaSummaryCard
        profile={profile}
        answeredCount={answeredCount}
        totalQuestions={totalQuestions}
        updatedAt={updatedAt}
      />

      <MasterPromptPanel profile={profile} answers={answers} />

      <CapsulePanel
        profile={profile}
        answers={answers}
        onImportAnswers={onImportAnswers}
        onDeleteAndRestart={onDeleteAndRestart}
      />
    </article>
  );
}
