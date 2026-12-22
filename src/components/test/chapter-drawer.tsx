'use client';

import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import type { ChapterProgress } from '@/lib/scoring';
import { CHAPTERS, type ChapterId } from '@/lib/types';

interface ChapterDrawerProps {
  currentChapter: ChapterId;
  progressList: readonly ChapterProgress[];
  isOpen: boolean;
  onToggle: () => void;
  onSelectChapter: (firstQuestionIndex: number) => void;
}

export function ChapterDrawer({
  currentChapter,
  progressList,
  isOpen,
  onToggle,
  onSelectChapter,
}: ChapterDrawerProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {CHAPTERS.map((chapter, idx) => {
            const prog = progressList[idx];
            const isCurrent = chapter.id === currentChapter;
            const isDone = Boolean(prog?.isComplete);

            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => {
                  if (prog) {
                    onSelectChapter(prog.firstQuestionIndex);
                  }
                }}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  isCurrent
                    ? 'bg-ink text-paper'
                    : isDone
                      ? 'bg-sage-soft text-sage hover:bg-sage/20'
                      : 'text-ink-subtle hover:bg-paper-soft hover:text-ink'
                }`}
                title={`Rozdział ${chapter.roman}: ${chapter.title}`}
              >
                {isDone && !isCurrent ? <Check className="h-3 w-3" /> : null}
                <span>{chapter.roman}</span>
                <span className="hidden lg:inline">· {chapter.shortTitle}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onToggle}
          className="border-line bg-surface text-ink-muted hover:border-ink hover:text-ink inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[11px]"
        >
          Rozdziały
          {isOpen ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {isOpen ? (
        <div className="border-line bg-surface grid gap-2 rounded-2xl border p-3 sm:grid-cols-2 lg:grid-cols-4">
          {CHAPTERS.map((chapter, idx) => {
            const prog = progressList[idx];
            if (!prog) return null;
            const isCurrent = chapter.id === currentChapter;

            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => {
                  onSelectChapter(prog.firstQuestionIndex);
                  onToggle();
                }}
                className={`rounded-xl border p-2.5 text-left transition-colors ${
                  isCurrent
                    ? 'border-accent bg-accent-soft/60'
                    : 'border-line bg-paper/60 hover:border-line-strong'
                }`}
              >
                <div className="text-ink-subtle flex items-center justify-between font-mono text-[10px]">
                  <span>Rozdział {chapter.roman}</span>
                  <span
                    className={
                      prog.isComplete ? 'text-sage' : 'text-ink-subtle'
                    }
                  >
                    {prog.filledCount}/{prog.totalQuestions}
                  </span>
                </div>
                <p className="text-ink mt-0.5 text-xs font-medium">
                  {chapter.title}
                </p>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
