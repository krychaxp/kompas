'use client';

import type { AnswerValue, TestQuestion } from '@/lib/types';
import { ForcedChoiceInput } from './forced-choice-input';
import { MultiSelectInput } from './multi-select-input';
import { OpenTextInput } from './open-text-input';
import { ScaleInput } from './scale-input';
import { ShortTextInput } from './short-text-input';
import { SingleChoiceInput } from './single-choice-input';

interface QuestionCardProps {
  question: TestQuestion;
  answer: AnswerValue | undefined;
  onAnswer: (value: AnswerValue) => void;
  onSubmitShortcut?: () => void;
}

const TYPE_LABEL: Record<TestQuestion['type'], string> = {
  'short-text': 'Twoje imię',
  'single-choice': 'Wybierz jedną odpowiedź',
  'multi-select': 'Wybór wielokrotny',
  'forced-choice': 'Wolisz X czy Y',
  scale: 'Skala',
  'open-text': 'Pytanie otwarte',
};

export function QuestionCard({
  question,
  answer,
  onAnswer,
  onSubmitShortcut,
}: QuestionCardProps) {
  const typeBadge =
    question.type === 'scale'
      ? `Skala ${question.min}–${question.max}`
      : question.type === 'open-text' && question.optional
        ? 'Pytanie otwarte · opcjonalne'
        : TYPE_LABEL[question.type];

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <span className="border-line bg-paper-soft text-ink-muted inline-flex rounded-full border px-3 py-1 font-mono text-[11px] tracking-wider uppercase">
          {typeBadge}
        </span>
        <h2 className="text-ink font-serif text-2xl leading-[1.25] font-normal sm:text-3xl">
          {question.prompt}
        </h2>
        {question.helper ? (
          <p className="text-ink-muted text-sm leading-relaxed sm:text-base">
            {question.helper}
          </p>
        ) : null}
      </div>

      <div>
        {question.type === 'short-text' ? (
          <ShortTextInput
            value={answer?.kind === 'short-text' ? answer.text : ''}
            placeholder={question.placeholder}
            minLength={question.minLength}
            maxLength={question.maxLength}
            onChange={(text) => onAnswer({ kind: 'short-text', text })}
            onSubmitShortcut={onSubmitShortcut}
          />
        ) : null}

        {question.type === 'single-choice' ? (
          <SingleChoiceInput
            options={question.options}
            selectedValue={
              answer?.kind === 'single-choice' ? answer.value : null
            }
            onChange={(value) => onAnswer({ kind: 'single-choice', value })}
          />
        ) : null}

        {question.type === 'multi-select' ? (
          <MultiSelectInput
            options={question.options}
            selectedValues={
              answer?.kind === 'multi-select' ? answer.values : []
            }
            minSelect={question.minSelect}
            maxSelect={question.maxSelect}
            onChange={(values) => onAnswer({ kind: 'multi-select', values })}
          />
        ) : null}

        {question.type === 'forced-choice' ? (
          <ForcedChoiceInput
            optionA={question.optionA}
            optionB={question.optionB}
            selectedChoice={
              answer?.kind === 'forced-choice' ? answer.choice : null
            }
            onChange={(choice) => onAnswer({ kind: 'forced-choice', choice })}
          />
        ) : null}

        {question.type === 'scale' ? (
          <ScaleInput
            min={question.min}
            max={question.max}
            minLabel={question.minLabel}
            maxLabel={question.maxLabel}
            value={answer?.kind === 'scale' ? answer.value : null}
            onChange={(value) => onAnswer({ kind: 'scale', value })}
          />
        ) : null}

        {question.type === 'open-text' ? (
          <OpenTextInput
            value={answer?.kind === 'open-text' ? answer.text : ''}
            placeholder={question.placeholder}
            minLength={question.minLength}
            optional={question.optional}
            onChange={(text) => onAnswer({ kind: 'open-text', text })}
            onSubmitShortcut={onSubmitShortcut}
          />
        ) : null}
      </div>
    </div>
  );
}
