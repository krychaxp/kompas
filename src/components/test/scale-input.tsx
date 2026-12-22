'use client';

import { useEffect } from 'react';

interface ScaleInputProps {
  min: number;
  max: number;
  minLabel: string;
  maxLabel: string;
  value: number | null;
  onChange: (value: number) => void;
}

export function ScaleInput({
  min,
  max,
  minLabel,
  maxLabel,
  value,
  onChange,
}: ScaleInputProps) {
  const steps = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        event.target instanceof HTMLTextAreaElement ||
        event.target instanceof HTMLInputElement
      ) {
        return;
      }
      if (event.key === '0' && max === 10) {
        event.preventDefault();
        onChange(10);
        return;
      }
      const parsed = Number.parseInt(event.key, 10);
      if (Number.isInteger(parsed) && parsed >= min && parsed <= max) {
        event.preventDefault();
        onChange(parsed);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [min, max, onChange]);

  const isWideScale = steps.length > 7;

  return (
    <div className="space-y-4">
      <div
        className={`grid gap-2 ${
          isWideScale ? 'grid-cols-5 sm:grid-cols-10' : 'grid-cols-7'
        }`}
      >
        {steps.map((step) => {
          const isSelected = value === step;
          return (
            <button
              key={step}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onChange(step)}
              className={`flex h-13 flex-col items-center justify-center rounded-xl border font-mono text-base font-medium transition-all sm:h-14 ${
                isSelected
                  ? 'border-accent bg-accent text-paper shadow-xs'
                  : 'border-line bg-surface text-ink hover:border-line-strong hover:bg-paper-soft'
              }`}
            >
              {step}
            </button>
          );
        })}
      </div>

      <div className="text-ink-muted flex items-start justify-between gap-4 text-xs leading-snug sm:text-sm">
        <span className="max-w-[44%]">
          <strong className="text-ink font-mono">{min}</strong> — {minLabel}
        </span>
        <span className="max-w-[44%] text-right">
          {maxLabel} — <strong className="text-ink font-mono">{max}</strong>
        </span>
      </div>

      <p className="text-ink-subtle font-mono text-[11px]">
        Skrót klawiszowy: cyfry {min}–{max === 10 ? '9 oraz 0 dla 10' : max}
      </p>
    </div>
  );
}
