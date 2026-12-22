import { AlertTriangle, Compass } from 'lucide-react';
import { DIMENSION_LIST, DIMENSIONS } from '@/lib/dimensions';
import type { ScoringProfile } from '@/lib/types';
import { RadarChart } from './radar-chart';

interface DnaSummaryCardProps {
  profile: ScoringProfile;
  answeredCount: number;
  totalQuestions: number;
  updatedAt: string;
}

export function DnaSummaryCard({
  profile,
  answeredCount,
  totalQuestions,
  updatedAt,
}: DnaSummaryCardProps) {
  const top1 = profile.rankedDimensions[0] ?? 'autonomy';
  const top2 = profile.rankedDimensions[1] ?? 'creation';
  const todayLabel = new Date(updatedAt).toLocaleDateString('pl-PL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const metricStats = [
    { label: 'Sens dziś', value: `${profile.metrics.meaningBaseline}/10` },
    { label: 'Sprawczość', value: `${profile.metrics.agencyScore}/7` },
    { label: 'Stan Flow', value: `${profile.metrics.flowFrequency}/7` },
    { label: 'Talenty', value: `${profile.metrics.talentUsage}/7` },
    { label: 'Spójność', value: `${profile.metrics.valuesAlignment}/7` },
    { label: 'Finanse', value: `${profile.metrics.financialSafety}/10` },
    { label: 'Relacje', value: `${profile.metrics.relationshipQuality}/10` },
    { label: 'Presja ocen', value: `${profile.metrics.socialPressure}/7` },
    { label: 'Gotowość', value: `${profile.metrics.changeReadiness}/10` },
  ] as const;

  return (
    <section className="print-break-avoid border-line bg-surface space-y-6 rounded-3xl border p-6 sm:p-8">
      <div className="space-y-2">
        <div className="text-ink-subtle flex flex-wrap items-center justify-between gap-2 font-mono text-xs tracking-[0.16em] uppercase">
          <span className="text-accent inline-flex items-center gap-1.5">
            <Compass className="h-4 w-4" />
            Karta DNA kierunku
          </span>
          <span>
            {todayLabel} · {answeredCount}/{totalQuestions} odpowiedzi
          </span>
        </div>

        <h1 className="text-ink font-serif text-3xl leading-tight font-normal sm:text-4xl">
          {profile.userName}, oto Twoje DNA przed werdyktem AI
        </h1>
        <p className="text-ink-muted text-sm leading-relaxed sm:text-base">
          Twoje najsilniejsze dwie osie to{' '}
          <strong className="text-ink font-medium">
            {DIMENSIONS[top1].label}
          </strong>{' '}
          ({profile.scores[top1]}/100) oraz{' '}
          <strong className="text-ink font-medium">
            {DIMENSIONS[top2].label}
          </strong>{' '}
          ({profile.scores[top2]}/100). Poniżej widzisz rozkład danych, które
          właśnie zapakowaliśmy do Twojego Master Promptu.
        </p>
      </div>

      <div className="border-line grid gap-6 border-t pt-6 lg:grid-cols-[310px_1fr]">
        <div className="border-line flex flex-col justify-center border-b pb-6 lg:border-r lg:border-b-0 lg:pr-6 lg:pb-0">
          <RadarChart
            fuelScores={profile.fuelScores}
            declaredScores={profile.declaredScores}
          />
        </div>

        <div className="space-y-5">
          <div className="space-y-3">
            {DIMENSION_LIST.map((dim) => {
              const overall = profile.scores[dim.key];
              const fuel = profile.fuelScores[dim.key];
              const declared = profile.declaredScores[dim.key];
              return (
                <div key={dim.key} className="space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-1 text-xs">
                    <span className="text-ink font-medium">{dim.label}</span>
                    <span className="text-ink-muted font-mono">
                      paliwo {fuel} · deklaracje {declared} ·{' '}
                      <strong className="text-ink">{overall}/100</strong>
                    </span>
                  </div>
                  <div className="bg-paper-soft relative h-2.5 overflow-hidden rounded-full">
                    <div
                      className="bg-accent/85 h-full rounded-full"
                      style={{ width: `${fuel}%` }}
                    />
                    <div
                      className="bg-sage absolute top-0 bottom-0 w-1 rounded-full"
                      style={{ left: `calc(${declared}% - 2px)` }}
                      title={`Deklaracje: ${declared}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {profile.selectedValues.length > 0 ? (
            <div className="border-line space-y-1.5 border-t pt-4">
              <p className="text-ink-subtle font-mono text-[11px] tracking-wider uppercase">
                Twoja trójka nienegocjowalnych wartości
              </p>
              <div className="flex flex-wrap gap-2">
                {profile.selectedValues.map((val) => (
                  <span
                    key={val}
                    className="border-sage/30 bg-sage-soft text-sage rounded-full border px-3 py-1 text-xs font-medium"
                  >
                    {val}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* 9 calibration metrics */}
      <div className="border-line grid grid-cols-3 gap-2 border-t pt-5 sm:grid-cols-5 lg:grid-cols-9">
        {metricStats.map((stat) => (
          <div
            key={stat.label}
            className="border-line bg-paper-soft/60 rounded-xl border px-2.5 py-2 text-center"
          >
            <p className="text-ink-subtle font-mono text-[10px] tracking-wider uppercase">
              {stat.label}
            </p>
            <p className="text-ink mt-0.5 font-mono text-xs font-semibold sm:text-sm">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Detected tensions */}
      {profile.tensions.length > 0 ? (
        <div className="border-line space-y-2.5 border-t pt-5">
          <p className="text-accent font-mono text-[11px] tracking-wider uppercase">
            Wykryte napięcia i sprzeczności (zapakowane do prompta)
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {profile.tensions.map((tension) => (
              <div
                key={tension.id}
                className="border-line bg-paper-soft/65 space-y-1 rounded-2xl border p-4"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle className="text-accent mt-0.5 h-4 w-4 shrink-0" />
                  <p className="text-ink text-sm font-semibold">
                    {tension.title}
                  </p>
                </div>
                <p className="text-ink-muted text-xs leading-relaxed">
                  {tension.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
