'use client';

import { useEffect } from 'react';
import { Check } from 'lucide-react';
import type { ChoiceOption } from '@/lib/types';

interface SingleChoiceInputProps {
  options: readonly ChoiceOption[];
  selectedValue: string | null;
  onChange: (value: string) => void;
}

export function SingleChoiceInput({
  options,
  selectedValue,
  onChange,
}: SingleChoiceInputProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (
        event.target instanceof HTMLTextAreaElement ||
        event.target instanceof HTMLInputElement
      ) {
        return;
      }
      const num = Number.parseInt(event.key, 10);
      if (Number.isInteger(num) && num >= 1 && num <= options.length) {
        const option = options[num - 1];
        if (option) {
          event.preventDefault();
          onChange(option.id);
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [options, onChange]);

  return (
    <div className="space-y-3">
      {options.map((option, index) => {
        const isSelected = selectedValue === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange(option.id)}
            className={`group flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition-all ${
              isSelected
                ? 'border-accent bg-accent-soft/65 shadow-xs'
                : 'border-line bg-surface hover:border-line-strong hover:bg-paper-soft/40'
            }`}
          >
            <span
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs transition-colors ${
                isSelected
                  ? 'border-accent bg-accent text-paper'
                  : 'border-line-strong bg-paper text-ink-subtle group-hover:border-ink-muted'
              }`}
            >
              {isSelected ? <Check className="h-3.5 w-3.5" /> : index + 1}
            </span>
            <span className="flex-1 space-y-1">
              <span className="text-ink block text-sm leading-snug font-medium sm:text-base">
                {option.label}
              </span>
              {option.description ? (
                <span className="text-ink-muted block text-xs leading-relaxed sm:text-sm">
                  {option.description}
                </span>
              ) : null}
            </span>
          </button>
        );
      })}
      <p className="text-ink-subtle pt-1 font-mono text-[11px]">
        Skrót klawiszowy: klawisze 1–{options.length}
      </p>
    </div>
  );
}
