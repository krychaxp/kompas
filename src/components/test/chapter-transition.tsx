'use client';

import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import type { ChapterTransitionInsight } from '@/lib/scoring';
import { CHAPTERS, type ChapterId } from '@/lib/types';

interface ChapterTransitionProps {
  completedChapter: ChapterId;
  insight: ChapterTransitionInsight;
  onBack: () => void;
  onContinue: () => void;
}

export function ChapterTransition({
  completedChapter,
  insight,
  onBack,
  onContinue,
}: ChapterTransitionProps) {
  const finishedMeta = CHAPTERS[completedChapter - 1];
  const nextMeta =
    completedChapter < 7 ? CHAPTERS[completedChapter] : undefined;

  return (
    <div className="border-line bg-surface space-y-8 rounded-3xl border p-6 shadow-xs sm:p-10">
      <div className="space-y-2.5">
        <span className="border-sage/30 bg-sage-soft text-sage inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] tracking-wider uppercase">
          <Sparkles className="h-3.5 w-3.5" />
          {insight.signalTag} · po Rozdziale {finishedMeta?.roman}
        </span>
        <h2 className="text-ink font-serif text-2xl leading-snug sm:text-3xl">
          {insight.headline}
        </h2>
        <p className="text-ink-muted text-sm leading-relaxed sm:text-base">
          {insight.body}
        </p>
      </div>

      {nextMeta ? (
        <div className="border-line bg-paper-soft/70 rounded-2xl border p-4 sm:p-5">
          <div className="text-ink-subtle flex items-center justify-between font-mono text-[11px] tracking-wider uppercase">
            <span>Następny: Rozdział {nextMeta.roman} z VII</span>
            <span>{nextMeta.estimatedMinutes}</span>
          </div>
          <p className="text-ink mt-1 font-serif text-xl">{nextMeta.title}</p>
          <p className="text-ink-muted mt-1 text-sm">{nextMeta.subtitle}</p>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="border-line-strong bg-paper text-ink hover:border-ink inline-flex items-center gap-1.5 rounded-full border px-4 py-3 text-sm transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Popraw odpowiedź
        </button>

        <button
          type="button"
          onClick={onContinue}
          className="bg-ink text-paper hover:bg-accent inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium transition-colors"
        >
          {nextMeta
            ? `Przejdź do Rozdziału ${nextMeta.roman}`
            : 'Otwórz swoją Kartę DNA i Master Prompt'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
