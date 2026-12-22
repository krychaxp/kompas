'use client';

interface ShortTextInputProps {
  value: string;
  placeholder: string;
  minLength: number;
  maxLength: number;
  onChange: (text: string) => void;
  onSubmitShortcut?: () => void;
}

export function ShortTextInput({
  value,
  placeholder,
  minLength,
  maxLength,
  onChange,
  onSubmitShortcut,
}: ShortTextInputProps) {
  const trimmed = value.trim().length;
  const meetsMinimum = trimmed >= minLength;

  return (
    <div className="space-y-3">
      <input
        type="text"
        value={value}
        maxLength={maxLength}
        autoComplete="name"
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && meetsMinimum && onSubmitShortcut) {
            e.preventDefault();
            onSubmitShortcut();
          }
        }}
        className="border-line-strong bg-surface text-ink placeholder:text-ink-subtle/80 focus:border-accent w-full rounded-2xl border px-5 py-4 font-serif text-xl focus:outline-none sm:text-2xl"
      />
      <div className="text-ink-subtle flex items-center justify-between font-mono text-xs">
        <span className={meetsMinimum ? 'text-sage' : 'text-ink-subtle'}>
          {meetsMinimum
            ? 'Gotowe — naciśnij Enter lub kliknij Dalej'
            : `Wpisz co najmniej ${minLength} znaki`}
        </span>
        <span>
          {trimmed}/{maxLength}
        </span>
      </div>
    </div>
  );
}
