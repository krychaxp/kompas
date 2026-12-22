'use client';

import { useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  HardDrive,
  Mail,
  Printer,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  buildCapsuleFile,
  buildSafeMailtoHref,
  parseCapsuleJson,
} from '@/lib/capsule';
import type { AnswersMap, ScoringProfile } from '@/lib/types';

interface CapsulePanelProps {
  profile: ScoringProfile;
  answers: AnswersMap;
  onImportAnswers: (
    importedAnswers: AnswersMap,
    completed: boolean,
    crisisDetected: boolean
  ) => void;
  onDeleteAndRestart: () => void;
}

export function CapsulePanel({
  profile,
  answers,
  onImportAnswers,
  onDeleteAndRestart,
}: CapsulePanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: 'ok' | 'error';
    text: string;
  } | null>(null);

  const mailtoHref = useMemo(() => buildSafeMailtoHref(profile), [profile]);

  function handleExportCapsule() {
    const capsule = buildCapsuleFile(answers);
    const slug = profile.userName
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-|-$/g, '');
    const dateStr = new Date().toISOString().slice(0, 10);
    const filename = `kompas-kapsula-${slug || 'sesja'}-${dateStr}.json`;

    const blob = new Blob([JSON.stringify(capsule, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);

    setFeedback({
      kind: 'ok',
      text: `Pobrano plik ${filename}. Możesz go wrzucić z powrotem za kilka miesięcy bez zakładania konta.`,
    });
  }

  async function handleImportFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const text = await file.text();
    const parsed = parseCapsuleJson(text);
    if (!parsed.ok) {
      setFeedback({ kind: 'error', text: parsed.error });
      return;
    }

    onImportAnswers(
      parsed.capsule.answers,
      parsed.capsule.completed,
      parsed.crisisDetected
    );
    setFeedback({
      kind: 'ok',
      text: `Wczytano kapsułę dla: ${parsed.profile.userName}.`,
    });
  }

  return (
    <section className="no-print border-line bg-paper-soft/75 space-y-5 rounded-3xl border p-6 sm:p-8">
      <div className="space-y-1.5">
        <span className="text-sage inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wider uppercase">
          <HardDrive className="h-3.5 w-3.5" />
          Kapsuła powrotu · 100% lokalnie
        </span>
        <h2 className="text-ink font-serif text-2xl">
          Zapisz kopię na za 2 miesiące (bez konta i bez serwera)
        </h2>
        <p className="text-ink-muted text-sm leading-relaxed">
          Twoje odpowiedzi nigdzie nie są wysyłane. Jeśli chcesz wrócić do tego
          testu z innego komputera albo wygenerować nowy prompt za kilka
          miesięcy, pobierz plik Kapsuły (`.json`) i wyślij sobie krótkie
          podsumowanie na własnego maila.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleExportCapsule}
          className="bg-sage text-paper hover:bg-ink inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors"
        >
          <Download className="h-4 w-4" />
          Pobierz kapsułę (.json)
        </button>

        <a
          href={mailtoHref}
          className="border-line-strong bg-surface text-ink hover:border-ink inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-colors"
        >
          <Mail className="text-accent h-4 w-4" />
          Wyślij podsumowanie na swój e-mail
        </a>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="border-line-strong bg-surface text-ink-muted hover:border-ink hover:text-ink inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm transition-colors"
        >
          <Upload className="h-4 w-4" />
          Wczytaj inną kapsułę
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="border-line-strong bg-surface text-ink-muted hover:border-ink hover:text-ink inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm transition-colors"
        >
          <Printer className="h-4 w-4" />
          Drukuj Kartę DNA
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

      {feedback ? (
        <div
          role={feedback.kind === 'error' ? 'alert' : 'status'}
          className={`flex items-start gap-2 rounded-2xl border px-4 py-3 text-xs sm:text-sm ${
            feedback.kind === 'error'
              ? 'border-danger/35 bg-danger-soft text-danger'
              : 'border-sage/35 bg-sage-soft text-sage'
          }`}
        >
          {feedback.kind === 'ok' ? (
            <Check className="mt-0.5 h-4 w-4 shrink-0" />
          ) : null}
          <span>{feedback.text}</span>
        </div>
      ) : null}

      <div className="border-line flex flex-wrap items-center justify-between gap-3 border-t pt-5">
        <p className="text-ink-muted max-w-xl text-xs">
          Po pobraniu Kapsuły i skopiowaniu prompta możesz jednym kliknięciem
          trwale wyczyścić wszystkie swoje odpowiedzi z tej przeglądarki.
        </p>
        <button
          type="button"
          onClick={onDeleteAndRestart}
          className="border-danger/35 bg-surface text-danger hover:bg-danger-soft inline-flex items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-xs transition-colors"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Usuń wszystkie moje dane
        </button>
      </div>
    </section>
  );
}
