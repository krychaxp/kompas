'use client';

import { Check } from 'lucide-react';
import type { ChoiceOption } from '@/lib/types';

interface MultiSelectInputProps {
  options: readonly ChoiceOption[];
  selectedValues: readonly string[];
  minSelect: number;
  maxSelect: number;
  onChange: (values: string[]) => void;
}

export function MultiSelectInput({
  options,
  selectedValues,
  minSelect,
  maxSelect,
  onChange,
}: MultiSelectInputProps) {
  const selectedSet = new Set(selectedValues);
  const selectedCount = selectedValues.length;
  const reachedMax = selectedCount >= maxSelect;
  const isExactRequirement = minSelect === maxSelect;

  const counterText = isExactRequirement
    ? `Wybrano ${selectedCount} z dokładnie ${maxSelect}`
    : `Wybrano ${selectedCount} (od ${minSelect} do ${maxSelect})`;

  const isRequirementMet =
    selectedCount >= minSelect && selectedCount <= maxSelect;

  function toggleOption(optionId: string) {
    if (selectedSet.has(optionId)) {
      onChange(selectedValues.filter((id) => id !== optionId));
      return;
    }
    if (reachedMax) {
      return;
    }
    onChange([...selectedValues, optionId]);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center rounded-full border px-3 py-1 font-mono text-xs ${
            isRequirementMet
              ? 'border-sage/40 bg-sage-soft text-sage'
              : 'border-line bg-paper-soft text-ink-muted'
          }`}
        >
          {counterText}
        </span>
        {reachedMax ? (
          <span className="text-ink-subtle font-mono text-[11px]">
            Odznacz coś, aby zmienić wybór
          </span>
        ) : null}
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {options.map((option) => {
          const isSelected = selectedSet.has(option.id);
          const isDisabled = !isSelected && reachedMax;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={isSelected}
              disabled={isDisabled}
              onClick={() => toggleOption(option.id)}
              className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                isSelected
                  ? 'border-accent bg-accent-soft/65 shadow-xs'
                  : isDisabled
                    ? 'border-line/70 bg-paper-soft/40 cursor-not-allowed opacity-50'
                    : 'border-line bg-surface hover:border-line-strong hover:bg-paper-soft/40'
              }`}
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                  isSelected
                    ? 'border-accent bg-accent text-paper'
                    : 'border-line-strong bg-paper'
                }`}
              >
                {isSelected ? <Check className="h-3.5 w-3.5" /> : null}
              </span>
              <span className="flex-1 space-y-0.5">
                <span className="text-ink block text-sm leading-snug font-medium">
                  {option.label}
                </span>
                {option.description ? (
                  <span className="text-ink-muted block text-xs leading-relaxed">
                    {option.description}
                  </span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
