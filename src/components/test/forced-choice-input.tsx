'use client';

import { useEffect } from 'react';
import { Check } from 'lucide-react';
import type { ForcedChoiceOption } from '@/lib/types';

interface ForcedChoiceInputProps {
  optionA: ForcedChoiceOption;
  optionB: ForcedChoiceOption;
  selectedChoice: 'A' | 'B' | null;
  onChange: (choice: 'A' | 'B') => void;
}

export function ForcedChoiceInput({
  optionA,
  optionB,
  selectedChoice,
  onChange,
}: ForcedChoiceInputProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        event.target instanceof HTMLTextAreaElement ||
        event.target instanceof HTMLInputElement
      ) {
        return;
      }
      const key = event.key.toLowerCase();
      if (key === 'a' || event.key === 'ArrowLeft' || event.key === '1') {
        event.preventDefault();
        onChange('A');
      } else if (
        key === 'b' ||
        event.key === 'ArrowRight' ||
        event.key === '2'
      ) {
        event.preventDefault();
        onChange('B');
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onChange]);

  const cards: readonly { key: 'A' | 'B'; option: ForcedChoiceOption }[] = [
    { key: 'A', option: optionA },
    { key: 'B', option: optionB },
  ];

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-stretch">
        {cards.map((item, idx) => {
          const isSelected = selectedChoice === item.key;
          return (
            <div key={item.key} className="contents">
              <button
                key={item.key}
                type="button"
                aria-label={`Opcja ${item.key}: ${item.option.label}`}
                aria-pressed={isSelected}
                onClick={() => onChange(item.key)}
                className={`flex flex-col justify-between rounded-2xl border p-5 text-left transition-all ${
                  isSelected
                    ? 'border-accent bg-accent-soft/70 shadow-xs'
                    : 'border-line bg-surface hover:border-line-strong hover:bg-paper-soft/40'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-full border font-mono text-xs font-medium ${
                        isSelected
                          ? 'border-accent bg-accent text-paper'
                          : 'border-line-strong bg-paper text-ink-subtle'
                      }`}
                    >
                      {isSelected ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        item.key
                      )}
                    </span>
                    <span className="text-ink-subtle font-mono text-[11px] tracking-wider uppercase">
                      Opcja {item.key}
                    </span>
                  </div>
                  <p className="text-ink font-serif text-xl leading-snug">
                    {item.option.label}
                  </p>
                  <p className="text-ink-muted text-sm leading-relaxed">
                    {item.option.detail}
                  </p>
                </div>
              </button>
              {idx === 0 ? (
                <div className="flex items-center justify-center py-1 sm:px-1">
                  <span className="border-line bg-paper-soft text-ink-subtle rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium tracking-widest uppercase">
                    czy
                  </span>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      <p className="text-ink-subtle font-mono text-[11px]">
        Skrót klawiszowy: A / B lub strzałki ← / →
      </p>
    </div>
  );
}
