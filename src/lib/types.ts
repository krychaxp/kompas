import { z } from 'zod';
import type { DimensionKey } from './dimensions';

export type DimensionWeights = Partial<Record<DimensionKey, number>>;

export type ChapterId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface ChapterMeta {
  id: ChapterId;
  roman: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  estimatedMinutes: string;
}

export const CHAPTERS: readonly ChapterMeta[] = [
  {
    id: 1,
    roman: 'I',
    title: 'Punkt zero',
    shortTitle: 'Punkt zero',
    subtitle: 'Twoje imię, obecny etap i uczciwy stan wyjściowy.',
    estimatedMinutes: '3 min',
  },
  {
    id: 2,
    roman: 'II',
    title: 'Paliwo i Flow',
    shortTitle: 'Paliwo',
    subtitle: 'Co realnie ładuje Twoją energię i kiedy tracisz poczucie czasu.',
    estimatedMinutes: '6 min',
  },
  {
    id: 3,
    roman: 'III',
    title: 'Przeszłość i talenty',
    shortTitle: 'Talenty',
    subtitle:
      'Naturalne predyspozycje, dziecięce ślady i to, co przychodzi łatwo.',
    estimatedMinutes: '5 min',
  },
  {
    id: 4,
    roman: 'IV',
    title: 'Brutalny filtr wartości',
    shortTitle: 'Wartości',
    subtitle:
      'Wybory pod presją rezygnacji — co wygrywa, gdy nie można mieć wszystkiego.',
    estimatedMinutes: '6 min',
  },
  {
    id: 5,
    roman: 'V',
    title: 'Praca, pieniądze i styl dnia',
    shortTitle: 'Codzienność',
    subtitle:
      'Jak ma wyglądać Twój zwykły tydzień, rytm pracy i rola pieniędzy.',
    estimatedMinutes: '6 min',
  },
  {
    id: 6,
    roman: 'VI',
    title: 'Relacje i ludzie',
    shortTitle: 'Relacje',
    subtitle:
      'Ile kontaktu Cię ładuje, przy kim zdejmujesz maskę i czego Ci brakuje.',
    estimatedMinutes: '4 min',
  },
  {
    id: 7,
    roman: 'VII',
    title: 'Cień, lęki i anty-wizja',
    shortTitle: 'Cień',
    subtitle:
      'Co drenuje Cię najbardziej, czego się boisz i jakiego życia absolutnie nie chcesz.',
    estimatedMinutes: '6 min',
  },
] as const;

type MetricKey =
  | 'meaningBaseline'
  | 'agencyScore'
  | 'flowFrequency'
  | 'talentUsage'
  | 'valuesAlignment'
  | 'financialSafety'
  | 'relationshipQuality'
  | 'socialPressure'
  | 'changeReadiness';

type SignalRole =
  | 'fuel'
  | 'declared'
  | 'talent'
  | 'work-killer'
  | 'relationship-gap'
  | 'drain';

export interface ChoiceOption {
  id: string;
  label: string;
  description?: string;
  weights?: DimensionWeights;
  signalRole?: SignalRole;
}

interface BaseQuestion {
  id: string;
  chapter: ChapterId;
  prompt: string;
  helper?: string;
}

interface ShortTextQuestion extends BaseQuestion {
  type: 'short-text';
  placeholder: string;
  minLength: number;
  maxLength: number;
}

interface SingleChoiceQuestion extends BaseQuestion {
  type: 'single-choice';
  options: readonly ChoiceOption[];
}

interface MultiSelectQuestion extends BaseQuestion {
  type: 'multi-select';
  minSelect: number;
  maxSelect: number;
  options: readonly ChoiceOption[];
}

export interface ForcedChoiceOption {
  label: string;
  detail: string;
  weights: DimensionWeights;
}

interface ForcedChoiceQuestion extends BaseQuestion {
  type: 'forced-choice';
  /** Controls whether this trade-off contributes primarily to fuel or declared priorities. */
  signalRole: 'fuel' | 'declared';
  optionA: ForcedChoiceOption;
  optionB: ForcedChoiceOption;
}

interface ScaleQuestion extends BaseQuestion {
  type: 'scale';
  min: number;
  max: number;
  minLabel: string;
  maxLabel: string;
  metricKey: MetricKey;
}

interface OpenTextQuestion extends BaseQuestion {
  type: 'open-text';
  placeholder: string;
  minLength: number;
  optional?: boolean;
}

export type TestQuestion =
  | ShortTextQuestion
  | SingleChoiceQuestion
  | MultiSelectQuestion
  | ForcedChoiceQuestion
  | ScaleQuestion
  | OpenTextQuestion;

const answerValueSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('short-text'),
    text: z.string(),
  }),
  z.object({
    kind: z.literal('single-choice'),
    value: z.string().min(1),
  }),
  z.object({
    kind: z.literal('multi-select'),
    values: z.array(z.string().min(1)),
  }),
  z.object({
    kind: z.literal('forced-choice'),
    choice: z.enum(['A', 'B']),
  }),
  z.object({
    kind: z.literal('scale'),
    value: z.number().int().min(1).max(10),
  }),
  z.object({
    kind: z.literal('open-text'),
    text: z.string(),
  }),
]);

export type AnswerValue = z.infer<typeof answerValueSchema>;

const answersMapSchema = z.record(z.string(), answerValueSchema);
export type AnswersMap = z.infer<typeof answersMapSchema>;

export interface DetectedTension {
  id: string;
  title: string;
  summary: string;
  severity: 'high' | 'medium';
  dimensions: readonly DimensionKey[];
}

export interface OpenResponseSummary {
  questionId: string;
  chapter: ChapterId;
  questionPrompt: string;
  answer: string;
}

export interface ScoringProfile {
  userName: string;
  scores: Record<DimensionKey, number>;
  fuelScores: Record<DimensionKey, number>;
  declaredScores: Record<DimensionKey, number>;
  rankedDimensions: readonly DimensionKey[];
  metrics: Record<MetricKey, number>;
  context: {
    intent: string;
    intentLabel: string;
    lifeStage: string;
    lifeStageLabel: string;
    workRole: string;
    workRoleLabel: string;
    dayRhythm: string;
    dayRhythmLabel: string;
    socialDose: string;
    socialDoseLabel: string;
    changeReaction: string;
    changeReactionLabel: string;
  };
  selectedValues: readonly string[];
  selectedEnergizers: readonly string[];
  selectedTalents: readonly string[];
  selectedWorkKillers: readonly string[];
  selectedRelationshipGaps: readonly string[];
  selectedDrains: readonly string[];
  tensions: readonly DetectedTension[];
  openResponses: readonly OpenResponseSummary[];
}

const chapterIdSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
  z.literal(6),
  z.literal(7),
]);

export const storedSessionV2Schema = z.object({
  version: z.literal(2),
  updatedAt: z.string(),
  stage: z.enum(['questions', 'chapter-transition', 'summary', 'crisis']),
  questionIndex: z.number().int().min(0),
  transitionFromChapter: chapterIdSchema.nullable(),
  answers: answersMapSchema,
});

export type StoredSessionV2 = z.infer<typeof storedSessionV2Schema>;

export const capsuleFileV2Schema = z.object({
  app: z.literal('kompas'),
  version: z.literal(2),
  exportedAt: z.string(),
  completed: z.boolean(),
  answers: answersMapSchema,
});

export type CapsuleFileV2 = z.infer<typeof capsuleFileV2Schema>;
