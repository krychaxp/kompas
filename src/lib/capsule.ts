import { DIMENSIONS } from './dimensions';
import { detectCrisisSignals } from './safety';
import {
  computeScoringProfile,
  extractAllOpenTexts,
  isTestComplete,
} from './scoring';
import {
  capsuleFileV2Schema,
  type AnswersMap,
  type CapsuleFileV2,
  type ScoringProfile,
} from './types';

export function buildCapsuleFile(answers: AnswersMap): CapsuleFileV2 {
  return {
    app: 'kompas',
    version: 2,
    exportedAt: new Date().toISOString(),
    completed: isTestComplete(answers),
    answers,
  };
}

export type ParseCapsuleResult =
  | {
      ok: true;
      capsule: CapsuleFileV2;
      profile: ScoringProfile;
      crisisDetected: boolean;
    }
  | {
      ok: false;
      error: string;
    };

export function parseCapsuleJson(rawText: string): ParseCapsuleResult {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      error: 'Wybrany plik nie jest poprawnym plikiem JSON.',
    };
  }

  const validated = capsuleFileV2Schema.safeParse(parsedJson);
  if (!validated.success) {
    return {
      ok: false,
      error:
        'Ten plik nie pasuje do formatu Kapsuły Kompas (wersja 2). Upewnij się, że wgrywasz plik .json pobrany z aplikacji.',
    };
  }

  const capsule = validated.data;
  const profile = computeScoringProfile(capsule.answers);
  const crisisDetected = detectCrisisSignals(
    extractAllOpenTexts(capsule.answers)
  ).flagged;

  return {
    ok: true,
    capsule,
    profile,
    crisisDetected,
  };
}

const MAX_MAILTO_URL_LENGTH = 1480;

/**
 * Builds a concise mailto: URI guaranteed to stay below cross-client URL length limits
 * (~1500 chars encoded). Keeps the user's top axes, values, tensions, and a reminder
 * to attach the downloaded .txt / .json capsule files.
 */
export function buildSafeMailtoHref(profile: ScoringProfile): string {
  const dateStr = new Date().toISOString().slice(0, 10);
  const subject = `Moja Mapa Sensu — Kompas (${profile.userName}, ${dateStr})`;

  const top3Axes = profile.rankedDimensions
    .slice(0, 3)
    .map((key) => `${DIMENSIONS[key].shortLabel} (${profile.scores[key]}/100)`)
    .join(', ');

  const valuesLine =
    profile.selectedValues.length > 0
      ? profile.selectedValues.join(', ')
      : 'nie wybrano';

  const tensionsBlock = profile.tensions
    .slice(0, 3)
    .map((t, idx) => `${idx + 1}. ${t.title}`)
    .join('\n');

  const lines = [
    `Kompas — podsumowanie dla: ${profile.userName} (${dateStr})`,
    '',
    `Top 3 osie: ${top3Axes}`,
    `Wybrane 3 wartości: ${valuesLine}`,
    `Sens dziś: ${profile.metrics.meaningBaseline}/10 | Sprawczość: ${profile.metrics.agencyScore}/7 | Flow: ${profile.metrics.flowFrequency}/7`,
    '',
    'Wykryte główne napięcia:',
    tensionsBlock || '- brak',
    '',
    'Wskazówka: załącz do tej wiadomości pobrany plik „kompas-prompt.txt” oraz „kompas-kapsula.json”, żeby za 2 miesiące móc wgrać sesję z powrotem na https://kompas.krystianfrydryk.pl',
  ];

  const baseBody = lines.join('\n');
  let href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(baseBody)}`;

  if (href.length <= MAX_MAILTO_URL_LENGTH) {
    return href;
  }

  // Deterministic trim if user supplied an unusually long name or custom text
  let trimmedBody = baseBody;
  while (href.length > MAX_MAILTO_URL_LENGTH && trimmedBody.length > 120) {
    trimmedBody = `${trimmedBody.slice(0, trimmedBody.length - 40).trimEnd()}…`;
    href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(trimmedBody)}`;
  }

  return href;
}
