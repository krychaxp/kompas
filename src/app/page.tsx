import { Compass, HardDrive, ShieldCheck, Sparkles } from 'lucide-react';
import { LandingActions } from '@/components/landing-actions';
import { ThemeSelect } from '@/components/theme-select';
import { CHAPTERS } from '@/lib/types';

const QUESTION_FORMAT_BADGES = [
  'Wybór z listy',
  'Multiselect z limitem',
  'Pojedynki X czy Y',
  'Skale 1–7 i 1–10',
  'Pytania otwarte',
  'Master Prompt → ChatGPT / Claude / Gemini',
] as const;

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-4xl flex-col justify-between px-5 py-10 sm:px-8 sm:py-14">
      <header className="border-line flex flex-wrap items-center justify-between gap-3 border-b pb-5">
        <div className="flex items-center gap-2.5">
          <span className="border-line-strong bg-surface flex h-8 w-8 items-center justify-center rounded-full border">
            <Compass className="text-accent h-4 w-4" />
          </span>
          <span className="font-serif text-lg font-medium tracking-tight">
            Kompas
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="border-line bg-surface text-ink-muted inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px]">
            <span className="bg-sage h-1.5 w-1.5 rounded-full" />
            100% Local-First · Zero kont
          </span>
          <a
            href="https://github.com/krychaxp/kompas"
            target="_blank"
            rel="noopener noreferrer"
            className="border-line bg-paper-soft text-ink-muted hover:border-ink hover:text-ink rounded-full border px-3 py-1 font-mono text-[11px] transition-colors"
          >
            GitHub · MIT
          </a>
          <ThemeSelect />
        </div>
      </header>

      <section className="my-12 space-y-8 sm:my-16">
        <div className="space-y-5">
          <p className="text-accent font-mono text-xs tracking-[0.18em] uppercase">
            Jeden wielki test całego życia · 48 pytań · robisz go raz (można na
            raty)
          </p>
          <h1 className="text-ink max-w-3xl font-serif text-4xl leading-[1.12] font-normal tracking-tight sm:text-5xl">
            Dowiedz się, w którą stronę w życiu masz iść — i czego unikać jak
            najczęściej.
          </h1>
          <p className="text-ink-muted max-w-2xl text-base leading-relaxed sm:text-lg">
            Kompas prowadzi Cię przez 7 głębokich rozdziałów obejmujących całe
            życie: energię, talenty, wartości, codzienność, relacje i lęki. Na
            końcu dostajesz{' '}
            <strong className="text-ink font-medium">Kartę DNA</strong> oraz
            jeden perfekcyjny{' '}
            <strong className="text-ink font-medium">Master Prompt</strong> do
            wklejenia w własnego ChatGPT, Claude lub Gemini — żeby model napisał
            Ci bezpośredni, osobisty werdykt po imieniu i listę kroków na start.
          </p>
        </div>

        <LandingActions />

        <div className="flex flex-wrap gap-2 pt-2">
          {QUESTION_FORMAT_BADGES.map((label) => (
            <span
              key={label}
              className="border-line bg-paper-soft text-ink-muted rounded-full border px-3 py-1 font-mono text-[11px]"
            >
              {label}
            </span>
          ))}
        </div>
      </section>

      <section className="border-line space-y-4 border-t pt-10">
        <div className="flex items-baseline justify-between">
          <h2 className="text-ink-subtle font-mono text-xs tracking-[0.16em] uppercase">
            7 rozdziałów testu (~30–35 min)
          </h2>
          <span className="text-ink-subtle font-mono text-xs">
            Auto-zapis po każdym pytaniu
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CHAPTERS.map((chapter) => (
            <div
              key={chapter.id}
              className="border-line bg-surface rounded-2xl border p-4"
            >
              <div className="text-ink-subtle flex items-center justify-between font-mono text-[11px]">
                <span>Rozdział {chapter.roman}</span>
                <span>{chapter.estimatedMinutes}</span>
              </div>
              <h3 className="text-ink mt-1.5 font-serif text-lg">
                {chapter.title}
              </h3>
              <p className="text-ink-muted mt-1 text-xs leading-relaxed">
                {chapter.subtitle}
              </p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-line text-ink-muted mt-12 grid gap-4 border-t pt-8 text-xs sm:grid-cols-3">
        <div className="flex items-start gap-2.5">
          <Sparkles className="text-accent mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong className="text-ink font-medium">
              Twój własny model AI + pamięć.
            </strong>{' '}
            Master Prompt każe ChatGPT / Claude / Gemini połączyć test z tym, co
            już o Tobie wie — zero efektu horoskopu.
          </p>
        </div>
        <div className="flex items-start gap-2.5">
          <HardDrive className="text-sage mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong className="text-ink font-medium">
              Kapsuła na za 2 miesiące.
            </strong>{' '}
            Pobierasz jeden plik z odpowiedziami i w dowolnym momencie wgrywasz
            go z powrotem — bez zakładania konta.
          </p>
        </div>
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="text-ink mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong className="text-ink font-medium">
              Open Source i prywatność.
            </strong>{' '}
            Kompas zapisuje odpowiedzi lokalnie. Vercel Speed Insights mierzy
            wydajność strony. Narzędzie do autorefleksji (nie terapia), kod
            otwarty na licencji MIT.
          </p>
        </div>
      </footer>
    </main>
  );
}
