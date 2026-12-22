'use client';

import { HeartHandshake, Phone, RotateCcw } from 'lucide-react';

interface CrisisScreenProps {
  onReset: () => void;
}

const SUPPORT_LINES = [
  {
    number: '116 123',
    title: 'Kryzysowy Telefon Zaufania (dorośli)',
    detail:
      'Bezpłatny, anonimowy, codziennie (Fundacja ITAKA / Instytut Psychologii Zdrowia).',
  },
  {
    number: '800 70 2222',
    title: 'Centrum Wsparcia dla osób dorosłych w kryzysie psychicznym',
    detail: 'Całodobowa, bezpłatna pomoc psychologiczna 24/7.',
  },
  {
    number: '116 111',
    title: 'Telefon Zaufania dla Dzieci i Młodzieży',
    detail: 'Bezpłatny, całodobowy, anonimowy (Fundacja Dajemy Dzieciom Siłę).',
  },
  {
    number: '112',
    title: 'Numer alarmowy (bezpośrednie zagrożenie życia)',
    detail:
      'Jeśli czujesz, że w tej chwili nie jesteś bezpieczny — zadzwoń lub pojedź na najbliższy SOR.',
  },
] as const;

export function CrisisScreen({ onReset }: CrisisScreenProps) {
  return (
    <div className="border-danger/30 bg-surface mx-auto max-w-2xl space-y-6 rounded-3xl border p-6 sm:p-10">
      <div className="flex items-start gap-3">
        <span className="bg-danger-soft text-danger flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
          <HeartHandshake className="h-5 w-5" />
        </span>
        <div className="space-y-2">
          <h1 className="text-ink font-serif text-2xl sm:text-3xl">
            Zatrzymajmy test — teraz ważniejsze jest realne wsparcie
          </h1>
          <p className="text-ink-muted text-sm leading-relaxed sm:text-base">
            W Twoich odpowiedziach pojawiły się słowa sugerujące bardzo silny
            kryzys lub myśli o odebraniu sobie życia. Aplikacja do autorefleksji
            nie zastąpi rozmowy z drugim człowiekiem i specjalistą — dlatego
            zatrzymaliśmy tryb testu.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {SUPPORT_LINES.map((line) => (
          <div
            key={line.number}
            className="border-line bg-paper-soft/70 flex flex-col gap-2 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="space-y-0.5">
              <p className="text-ink text-sm font-semibold">{line.title}</p>
              <p className="text-ink-muted text-xs">{line.detail}</p>
            </div>
            <a
              href={`tel:${line.number.replace(/\s+/g, '')}`}
              className="bg-ink text-paper hover:bg-danger inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 font-mono text-sm font-medium transition-colors"
            >
              <Phone className="h-3.5 w-3.5" />
              {line.number}
            </a>
          </div>
        ))}
      </div>

      <div className="border-line text-ink-muted flex flex-wrap items-center justify-between gap-3 border-t pt-5 text-xs">
        <p>
          Nie musisz przez to przechodzić sam. Rozmowa jest bezpłatna i
          anonimowa.
        </p>
        <button
          type="button"
          onClick={onReset}
          className="border-line-strong text-ink hover:border-ink inline-flex items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-xs"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Wyczyść sesję
        </button>
      </div>
    </div>
  );
}
