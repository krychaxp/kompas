'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState, useSyncExternalStore } from 'react';
import { ArrowRight, RotateCcw, Sparkles, Upload } from 'lucide-react';
import { parseCapsuleJson } from '@/lib/capsule';
import { findFirstIncompleteQuestionIndex } from '@/lib/scoring';
import {
  clearStoredSession,
  getServerStoredSession,
  loadStoredSession,
  saveStoredSession,
  subscribeStoredSession,
} from '@/lib/storage';
import type { StoredSessionV2 } from '@/lib/types';

export function LandingActions() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const savedSession = useSyncExternalStore(
    subscribeStoredSession,
    loadStoredSession,
    getServerStoredSession
  );

  const hasSavedProgress = savedSession !== null;
  const hasFinishedSummary = savedSession?.stage === 'summary';

  function handleFreshStart() {
    clearStoredSession();
    router.push('/test');
  }

  async function handleImportFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setImportError(null);
    const text = await file.text();
    const parsed = parseCapsuleJson(text);
    if (!parsed.ok) {
      setImportError(parsed.error);
      return;
    }

    const nextSession: StoredSessionV2 = {
      version: 2,
      updatedAt: new Date().toISOString(),
      stage: parsed.crisisDetected
        ? 'crisis'
        : parsed.capsule.completed
          ? 'summary'
          : 'questions',
      questionIndex: findFirstIncompleteQuestionIndex(parsed.capsule.answers),
      transitionFromChapter: null,
      answers: parsed.capsule.answers,
    };

    saveStoredSession(nextSession);
    router.push('/test');
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        {hasFinishedSummary ? (
          <>
            <Link
              href="/test"
              className="bg-ink text-paper hover:bg-accent inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium transition-colors"
            >
              Otwórz swoją Kartę DNA i Prompt
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={handleFreshStart}
              className="border-line-strong bg-surface text-ink hover:border-ink inline-flex items-center gap-2 rounded-full border px-5 py-3.5 text-sm font-medium transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              Zacznij od nowa
            </button>
          </>
        ) : hasSavedProgress ? (
          <>
            <Link
              href="/test"
              className="bg-ink text-paper hover:bg-accent inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium transition-colors"
            >
              Wznów zapisany test
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={handleFreshStart}
              className="border-line-strong bg-surface text-ink hover:border-ink inline-flex items-center gap-2 rounded-full border px-5 py-3.5 text-sm font-medium transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              Rozpocznij od zera
            </button>
          </>
        ) : (
          <>
            <Link
              href="/test"
              className="bg-ink text-paper hover:bg-accent inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium transition-colors"
            >
              Rozpocznij test (48 pytań)
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/test?demo=1"
              className="border-line-strong bg-surface text-ink-muted hover:border-ink hover:text-ink inline-flex items-center gap-2 rounded-full border px-5 py-3.5 text-sm font-medium transition-colors"
            >
              <Sparkles className="text-accent h-4 w-4" />
              Zobacz demo wyniku
            </Link>
          </>
        )}

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="border-line bg-paper-soft text-ink-muted hover:border-ink-muted hover:text-ink inline-flex items-center gap-2 rounded-full border px-4 py-3.5 text-xs font-medium transition-colors sm:text-sm"
        >
          <Upload className="h-4 w-4" />
          Wczytaj kapsułę (.json)
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={(e) => void handleImportFile(e)}
          className="hidden"
          aria-label="Wczytaj plik kapsuły JSON"
        />
      </div>

      {importError ? (
        <p
          role="alert"
          className="border-danger/35 bg-danger-soft text-danger rounded-2xl border px-4 py-2.5 text-xs sm:text-sm"
        >
          {importError}
        </p>
      ) : null}
    </div>
  );
}
