'use client';

import { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import {
  buildMasterPrompt,
  estimateTokenCount,
  type PromptTone,
} from '@/lib/prompt-builder';
import type { AnswersMap, ScoringProfile } from '@/lib/types';

interface MasterPromptPanelProps {
  profile: ScoringProfile;
  answers: AnswersMap;
}

const TONE_OPTIONS: readonly {
  value: PromptTone;
  label: string;
  description: string;
}[] = [
  {
    value: 'direct',
    label: 'Bezpośredni i konkretny',
    description: 'Jasny werdykt po imieniu, zero lania wody',
  },
  {
    value: 'auditor',
    label: 'Szczery audytor',
    description: 'Bez lukru — punktuje wymówki i złotą klatkę',
  },
  {
    value: 'gentle',
    label: 'Ciepły i spokojny',
    description: 'Ludzki, bez presji produktywności',
  },
];

const AI_TARGETS = [
  { id: 'chatgpt', label: 'ChatGPT', url: 'https://chatgpt.com/' },
  { id: 'claude', label: 'Claude', url: 'https://claude.ai/new' },
  { id: 'gemini', label: 'Gemini', url: 'https://gemini.google.com/app' },
] as const;

export function MasterPromptPanel({
  profile,
  answers,
}: MasterPromptPanelProps) {
  const [tone, setTone] = useState<PromptTone>('direct');
  const [useChatMemory, setUseChatMemory] = useState(true);
  const [includeFollowUpMode, setIncludeFollowUpMode] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const masterPrompt = useMemo(
    () =>
      buildMasterPrompt({
        profile,
        answers,
        options: {
          tone,
          useChatMemory,
          includeFollowUpMode,
        },
      }),
    [profile, answers, tone, useChatMemory, includeFollowUpMode]
  );

  const tokenEstimate = useMemo(
    () => estimateTokenCount(masterPrompt),
    [masterPrompt]
  );

  async function copyPrompt(message: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(masterPrompt);
      setStatusMessage(message);
      window.setTimeout(() => setStatusMessage(null), 5500);
      return true;
    } catch {
      setShowPreview(true);
      setStatusMessage(
        'Przeglądarka zablokowała schowek — skopiuj cały tekst z podglądu poniżej.'
      );
      return false;
    }
  }

  async function handleCopyAndOpen(label: string, url: string) {
    await copyPrompt(
      `Skopiowano Master Prompt! W otwartej karcie ${label} wklej go (Ctrl+V / Cmd+V) i wyślij.`
    );
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function handleDownloadTxt() {
    const slug = profile.userName
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-|-$/g, '');
    const dateStr = new Date().toISOString().slice(0, 10);
    const filename = `kompas-prompt-${slug || 'profil'}-${dateStr}.txt`;

    const blob = new Blob([masterPrompt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section
      id="master-prompt"
      className="no-print border-accent/35 bg-surface space-y-5 rounded-3xl border-2 p-6 shadow-xs sm:p-8"
    >
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="border-accent/30 bg-accent-soft text-accent inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] tracking-wider uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            Główny wynik · Master Prompt do Twojego AI
          </span>
          <span className="text-ink-subtle font-mono text-[11px]">
            {masterPrompt.length.toLocaleString('pl-PL')} zn. · ~
            {tokenEstimate.toLocaleString('pl-PL')} tokenów
          </span>
        </div>

        <h2 className="text-ink font-serif text-2xl sm:text-3xl">
          Wklej ten prompt do swojego ChatGPT, Claude lub Gemini
        </h2>
        <p className="text-ink-muted text-sm leading-relaxed sm:text-base">
          Twój model napisze Ci bezpośredni list po imieniu (
          <strong className="text-ink font-medium">
            „{profile.userName}, Twoim sensem w życiu jest…”
          </strong>
          ), wskaże co robić jak najczęściej, czego unikać przede wszystkim i
          przygotuje konkretną listę TO-DO na start — łącząc ten test z tym, co
          już o Tobie pamięta.
        </p>
      </div>

      {/* Tone selector */}
      <div className="space-y-2">
        <p className="text-ink-subtle font-mono text-[11px] tracking-wider uppercase">
          Styl listu-werdyktu
        </p>
        <div className="grid gap-2 sm:grid-cols-3">
          {TONE_OPTIONS.map((opt) => {
            const isActive = tone === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => setTone(opt.value)}
                className={`rounded-2xl border px-3.5 py-3 text-left transition-all ${
                  isActive
                    ? 'border-accent bg-accent-soft/70'
                    : 'border-line bg-paper/60 hover:border-line-strong'
                }`}
              >
                <span className="text-ink block text-xs font-semibold">
                  {opt.label}
                </span>
                <span className="text-ink-muted mt-0.5 block text-[11px]">
                  {opt.description}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Options */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-5">
        <label className="text-ink inline-flex cursor-pointer items-center gap-2 text-xs sm:text-sm">
          <input
            type="checkbox"
            checked={useChatMemory}
            onChange={(e) => setUseChatMemory(e.target.checked)}
            className="border-line-strong accent-accent h-4 w-4 rounded"
          />
          <span>Połącz z pamięcią mojego czatu (konfrontuj z historią)</span>
        </label>

        <label className="text-ink inline-flex cursor-pointer items-center gap-2 text-xs sm:text-sm">
          <input
            type="checkbox"
            checked={includeFollowUpMode}
            onChange={(e) => setIncludeFollowUpMode(e.target.checked)}
            className="border-line-strong accent-accent h-4 w-4 rounded"
          />
          <span>Zakończ 2 pytaniami do dalszej rozmowy</span>
        </label>
      </div>

      {/* Primary actions */}
      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={() =>
            void copyPrompt(
              'Skopiowano cały Master Prompt do schowka — wklej go teraz w swoim ChatGPT, Claude lub Gemini.'
            )
          }
          className="bg-ink text-paper hover:bg-accent inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium transition-colors"
        >
          <Copy className="h-4 w-4" />
          Kopiuj Master Prompt
        </button>

        {AI_TARGETS.map((target) => (
          <button
            key={target.id}
            type="button"
            onClick={() => void handleCopyAndOpen(target.label, target.url)}
            className="border-line-strong bg-paper text-ink hover:border-ink inline-flex items-center gap-1.5 rounded-full border px-4 py-3 text-xs font-medium transition-colors sm:text-sm"
          >
            Kopiuj i otwórz {target.label}
            <ExternalLink className="text-ink-subtle h-3.5 w-3.5" />
          </button>
        ))}

        <button
          type="button"
          onClick={handleDownloadTxt}
          className="border-line bg-paper-soft text-ink-muted hover:border-ink hover:text-ink inline-flex items-center gap-1.5 rounded-full border px-4 py-3 text-xs font-medium transition-colors sm:text-sm"
        >
          <Download className="h-3.5 w-3.5" />
          Pobierz .txt
        </button>
      </div>

      {statusMessage ? (
        <output className="border-sage/35 bg-sage-soft/75 text-sage flex items-start gap-2 rounded-2xl border px-4 py-3 text-xs sm:text-sm">
          <Check className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{statusMessage}</span>
        </output>
      ) : null}

      {/* Full transparent preview */}
      <div className="border-line border-t pt-4">
        <button
          type="button"
          onClick={() => setShowPreview((prev) => !prev)}
          className="text-ink-muted hover:text-ink inline-flex items-center gap-1.5 font-mono text-xs"
        >
          {showPreview ? (
            <>
              <ChevronUp className="h-4 w-4" />
              Ukryj podgląd prompta
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4" />
              Podejrzyj dokładną treść prompta przed wklejeniem
            </>
          )}
        </button>

        {showPreview ? (
          <pre className="border-line bg-paper-soft/80 text-ink mt-3 max-h-[28rem] overflow-auto rounded-2xl border p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap">
            {masterPrompt}
          </pre>
        ) : null}
      </div>
    </section>
  );
}
