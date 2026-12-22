import { DIMENSION_KEYS, DIMENSIONS, type DimensionKey } from './dimensions';
import { TEST_QUESTIONS } from './questions';
import {
  CHAPTERS,
  type AnswersMap,
  type ChapterId,
  type ChoiceOption,
  type DetectedTension,
  type DimensionWeights,
  type OpenResponseSummary,
  type ScoringProfile,
  type TestQuestion,
} from './types';

function emptyDimensionRecord(): Record<DimensionKey, number> {
  return {
    autonomy: 0,
    creation: 0,
    connection: 0,
    impact: 0,
    exploration: 0,
    stability: 0,
  };
}

function addWeights(
  target: Record<DimensionKey, number>,
  weights: DimensionWeights | undefined
): void {
  if (!weights) return;
  for (const key of DIMENSION_KEYS) {
    const delta = weights[key];
    if (typeof delta === 'number') {
      target[key] += delta;
    }
  }
}

function normalizeRecord(
  raw: Record<DimensionKey, number>,
  maxPossible: Record<DimensionKey, number>
): Record<DimensionKey, number> {
  const result = emptyDimensionRecord();
  for (const key of DIMENSION_KEYS) {
    const cap = maxPossible[key];
    if (cap <= 0) {
      result[key] = 50;
      continue;
    }
    const ratio = Math.min(1, Math.max(0, raw[key] / cap));
    // Map into 18..96 for legible radar geometry without zero-spike collapse
    result[key] = Math.round(18 + ratio * 78);
  }
  return result;
}

function findOptionById(
  options: readonly ChoiceOption[],
  id: string
): ChoiceOption | undefined {
  return options.find((opt) => opt.id === id);
}

function isFuelRole(role: ChoiceOption['signalRole']): boolean {
  return role === 'fuel' || role === 'talent' || role === 'work-killer';
}

export function computeScoringProfile(answers: AnswersMap): ScoringProfile {
  const overallRaw = emptyDimensionRecord();
  const overallMax = emptyDimensionRecord();
  const fuelRaw = emptyDimensionRecord();
  const fuelMax = emptyDimensionRecord();
  const declaredRaw = emptyDimensionRecord();
  const declaredMax = emptyDimensionRecord();

  const metrics: ScoringProfile['metrics'] = {
    meaningBaseline: 5,
    agencyScore: 4,
    flowFrequency: 4,
    talentUsage: 4,
    valuesAlignment: 4,
    financialSafety: 5,
    relationshipQuality: 5,
    socialPressure: 4,
    changeReadiness: 5,
  };

  let userName = 'Przyjacielu';
  let intent = 'unknown';
  let intentLabel = 'Kalibracja kierunku';
  let lifeStage = 'unknown';
  let lifeStageLabel = 'Nie określono';
  let workRole = 'unknown';
  let workRoleLabel = 'Nie określono';
  let dayRhythm = 'unknown';
  let dayRhythmLabel = 'Nie określono';
  let socialDose = 'unknown';
  let socialDoseLabel = 'Nie określono';
  let changeReaction = 'unknown';
  let changeReactionLabel = 'Ostrożność wobec zmiany';

  const selectedValues: string[] = [];
  const selectedEnergizers: string[] = [];
  const selectedTalents: string[] = [];
  const selectedWorkKillers: string[] = [];
  const selectedRelationshipGaps: string[] = [];
  const selectedDrains: string[] = [];
  const openResponses: OpenResponseSummary[] = [];

  for (const question of TEST_QUESTIONS) {
    const answer = answers[question.id];

    // Accumulate theoretical max ceilings per dimension for stable normalization
    if (question.type === 'forced-choice') {
      for (const key of DIMENSION_KEYS) {
        const wA = question.optionA.weights[key] ?? 0;
        const wB = question.optionB.weights[key] ?? 0;
        const best = Math.max(wA, wB);
        overallMax[key] += best;
        if (question.signalRole === 'fuel') {
          fuelMax[key] += best;
        } else {
          declaredMax[key] += best;
        }
      }
    } else if (question.type === 'single-choice') {
      const perDimMax = emptyDimensionRecord();
      let hasFuel = false;
      let hasDeclared = false;
      for (const opt of question.options) {
        if (isFuelRole(opt.signalRole)) hasFuel = true;
        if (opt.signalRole === 'declared') hasDeclared = true;
        if (!opt.weights) continue;
        for (const key of DIMENSION_KEYS) {
          const w = opt.weights[key] ?? 0;
          if (w > perDimMax[key]) {
            perDimMax[key] = w;
          }
        }
      }
      for (const key of DIMENSION_KEYS) {
        overallMax[key] += perDimMax[key];
        if (hasFuel) fuelMax[key] += perDimMax[key];
        if (hasDeclared) declaredMax[key] += perDimMax[key];
      }
    } else if (question.type === 'multi-select') {
      const hasFuel = question.options.some((o) => isFuelRole(o.signalRole));
      const hasDeclared = question.options.some(
        (o) => o.signalRole === 'declared'
      );
      for (const key of DIMENSION_KEYS) {
        const weights = question.options
          .map((opt) => opt.weights?.[key] ?? 0)
          .filter((w) => w > 0)
          .toSorted((a, b) => b - a);
        const topSum = weights
          .slice(0, question.maxSelect)
          .reduce((acc, val) => acc + val, 0);
        overallMax[key] += topSum;
        if (hasFuel) fuelMax[key] += topSum;
        if (hasDeclared) declaredMax[key] += topSum;
      }
    }

    if (!answer) continue;

    if (question.type === 'short-text' && answer.kind === 'short-text') {
      const cleaned = answer.text.trim();
      if (question.id === 'q1_name' && cleaned.length > 0) {
        userName = cleaned;
      }
    } else if (
      question.type === 'single-choice' &&
      answer.kind === 'single-choice'
    ) {
      const selected = findOptionById(question.options, answer.value);
      if (selected) {
        addWeights(overallRaw, selected.weights);
        if (isFuelRole(selected.signalRole)) {
          addWeights(fuelRaw, selected.weights);
        } else if (selected.signalRole === 'declared') {
          addWeights(declaredRaw, selected.weights);
        }

        if (question.id === 'q1_intent') {
          intent = selected.id;
          intentLabel = selected.label;
        } else if (question.id === 'q1_stage') {
          lifeStage = selected.id;
          lifeStageLabel = selected.label;
        } else if (question.id === 'q5_work_role') {
          workRole = selected.id;
          workRoleLabel = selected.label;
        } else if (question.id === 'q5_day_rhythm') {
          dayRhythm = selected.id;
          dayRhythmLabel = selected.label;
        } else if (question.id === 'q6_social_dose') {
          socialDose = selected.id;
          socialDoseLabel = selected.label;
        } else if (question.id === 'q7_change_reaction') {
          changeReaction = selected.id;
          changeReactionLabel = selected.label;
        }
      }
    } else if (
      question.type === 'multi-select' &&
      answer.kind === 'multi-select'
    ) {
      for (const optId of answer.values) {
        const selected = findOptionById(question.options, optId);
        if (!selected) continue;
        addWeights(overallRaw, selected.weights);
        if (isFuelRole(selected.signalRole)) {
          addWeights(fuelRaw, selected.weights);
        } else if (selected.signalRole === 'declared') {
          addWeights(declaredRaw, selected.weights);
        }

        if (selected.signalRole === 'fuel') {
          selectedEnergizers.push(selected.label);
        } else if (selected.signalRole === 'talent') {
          selectedTalents.push(selected.label);
        } else if (selected.signalRole === 'declared') {
          selectedValues.push(selected.label);
        } else if (selected.signalRole === 'work-killer') {
          selectedWorkKillers.push(selected.label);
        } else if (selected.signalRole === 'relationship-gap') {
          selectedRelationshipGaps.push(selected.label);
        } else if (selected.signalRole === 'drain') {
          selectedDrains.push(selected.label);
        }
      }
    } else if (
      question.type === 'forced-choice' &&
      answer.kind === 'forced-choice'
    ) {
      const picked =
        answer.choice === 'A' ? question.optionA : question.optionB;
      addWeights(overallRaw, picked.weights);
      if (question.signalRole === 'fuel') {
        addWeights(fuelRaw, picked.weights);
      } else {
        addWeights(declaredRaw, picked.weights);
      }
    } else if (question.type === 'scale' && answer.kind === 'scale') {
      metrics[question.metricKey] = answer.value;
    } else if (question.type === 'open-text' && answer.kind === 'open-text') {
      const cleaned = answer.text.trim();
      if (cleaned.length > 0) {
        openResponses.push({
          questionId: question.id,
          chapter: question.chapter,
          questionPrompt: question.prompt,
          answer: cleaned,
        });
      }
    }
  }

  const scores = normalizeRecord(overallRaw, overallMax);
  const fuelScores = normalizeRecord(fuelRaw, fuelMax);
  const declaredScores = normalizeRecord(declaredRaw, declaredMax);
  const rankedDimensions = [...DIMENSION_KEYS].toSorted(
    (a, b) => scores[b] - scores[a]
  );

  const tensions = detectTensions({
    scores,
    fuelScores,
    declaredScores,
    metrics,
    changeReaction,
    rankedDimensions,
  });

  return {
    userName,
    scores,
    fuelScores,
    declaredScores,
    rankedDimensions,
    metrics,
    context: {
      intent,
      intentLabel,
      lifeStage,
      lifeStageLabel,
      workRole,
      workRoleLabel,
      dayRhythm,
      dayRhythmLabel,
      socialDose,
      socialDoseLabel,
      changeReaction,
      changeReactionLabel,
    },
    selectedValues,
    selectedEnergizers,
    selectedTalents,
    selectedWorkKillers,
    selectedRelationshipGaps,
    selectedDrains,
    tensions,
    openResponses,
  };
}

interface TensionInput {
  scores: Record<DimensionKey, number>;
  fuelScores: Record<DimensionKey, number>;
  declaredScores: Record<DimensionKey, number>;
  metrics: ScoringProfile['metrics'];
  changeReaction: string;
  rankedDimensions: readonly DimensionKey[];
}

function detectTensions(input: TensionInput): DetectedTension[] {
  const tensions: DetectedTension[] = [];
  const { scores, fuelScores, declaredScores, metrics, changeReaction } = input;

  // 1. Autonomy vs social approval
  if (scores.autonomy >= 60 && metrics.socialPressure >= 5) {
    tensions.push({
      id: 'autonomy_vs_approval',
      title: 'Pragnienie wolności kontra filtr cudzej oceny',
      summary:
        'Twoim silnym paliwem jest autonomia i decydowanie po swojemu, a jednocześnie wysoko oceniasz wpływ opinii innych na własne wybory.',
      severity: 'high',
      dimensions: ['autonomy', 'connection'],
    });
  }

  // 2. Declared vs Behavioral Fuel divergence on strongest gap
  let biggestGapDim: DimensionKey | null = null;
  let biggestGap = 0;
  for (const key of DIMENSION_KEYS) {
    const gap = Math.abs(declaredScores[key] - fuelScores[key]);
    if (gap > biggestGap) {
      biggestGap = gap;
      biggestGapDim = key;
    }
  }
  if (biggestGapDim !== null && biggestGap >= 24) {
    const meta = DIMENSIONS[biggestGapDim];
    const declaredHigher =
      declaredScores[biggestGapDim] > fuelScores[biggestGapDim];
    tensions.push({
      id: `gap_${biggestGapDim}`,
      title: declaredHigher
        ? `„Powinienem” wokół osi: ${meta.shortLabel}`
        : `Niedoszacowane paliwo: ${meta.shortLabel}`,
      summary: declaredHigher
        ? `W deklaracjach i wartościach stawiasz wysoko „${meta.label}”, ale w codziennym paliwie i wyborach X czy Y ta oś ładuje Cię słabiej niż zakładasz.`
        : `W pytaniach o realną energię „${meta.label}” wyraźnie Cię ładuje, choć rzadziej nazywasz ją wprost jako swój oficjalny priorytet.`,
      severity: biggestGap >= 36 ? 'high' : 'medium',
      dimensions: [biggestGapDim],
    });
  }

  // 3. Values-Week Misalignment
  if (metrics.valuesAlignment <= 3) {
    tensions.push({
      id: 'values_week_gap',
      title: 'Twój tydzień rozmija się z wybraną trójką wartości',
      summary: `Oceniasz spójność obecnego tygodnia ze swoimi wartościami na ${metrics.valuesAlignment}/7 — to jedno z najczystszych źródeł wewnętrznego tarcia.`,
      severity: 'high',
      dimensions: [input.rankedDimensions[0] ?? 'autonomy'],
    });
  }

  // 4. Unused talents
  if (
    metrics.talentUsage <= 3 &&
    (scores.creation >= 56 || scores.exploration >= 56)
  ) {
    tensions.push({
      id: 'unused_talents',
      title: 'Niewykorzystane naturalne talenty',
      summary: `Masz wyraźny głód tworzenia lub odkrywania, a wykorzystanie własnych talentów oceniasz na ${metrics.talentUsage}/7 — marnująca się energia szybko zamienia się w frustrację.`,
      severity: 'high',
      dimensions: ['creation', 'exploration'],
    });
  }

  // 5. Golden cage: good financial safety + fear of loss + low agency
  if (
    metrics.financialSafety >= 7 &&
    changeReaction === 'fear_loss' &&
    metrics.agencyScore <= 4
  ) {
    tensions.push({
      id: 'golden_cage',
      title: 'Złota klatka bezpieczeństwa',
      summary: `Twoje bezpieczeństwo finansowe jest relatywnie solidne (${metrics.financialSafety}/10), a mimo to głównym hamulcem przed zmianą pozostaje lęk przed stratą wypracowanego poziomu.`,
      severity: 'high',
      dimensions: ['stability', 'autonomy'],
    });
  }

  // 6. Relationship hunger
  if (scores.connection >= 58 && metrics.relationshipQuality <= 5) {
    tensions.push({
      id: 'connection_deficit',
      title: 'Głód głębszych relacji',
      summary: `Relacje są dla Ciebie ważnym paliwem, ale ich obecną jakość oceniasz na ${metrics.relationshipQuality}/10 — samotność w tłumie mocno podcina Twoje poczucie sensu.`,
      severity: 'high',
      dimensions: ['connection'],
    });
  }

  // 7. Exploration vs Safety
  if (
    scores.exploration >= 58 &&
    (scores.stability >= 58 || changeReaction === 'fear_loss')
  ) {
    tensions.push({
      id: 'exploration_vs_safety',
      title: 'Głód zmiany kontra potrzeba bezpiecznego gruntu',
      summary:
        'Ciągnie Cię w stronę nowości i wyjścia z rutyny, ale jednocześnie silnie chronisz przewidywalną bazę.',
      severity: 'medium',
      dimensions: ['exploration', 'stability'],
    });
  }

  // 8. Exhaustion before reinvention
  if (metrics.meaningBaseline <= 4 && metrics.changeReadiness <= 4) {
    tensions.push({
      id: 'depletion_before_direction',
      title: 'Wyczerpanie zasłania kompas',
      summary:
        'Niskie poczucie sensu łączy się u Ciebie z niską gotowością na dokładanie dyskomfortu — najpierw potrzebujesz odzyskać zasoby, zanim wywrócisz życie.',
      severity: 'high',
      dimensions: ['stability'],
    });
  }

  // Fallback so every profile surfaces at least 2 meaningful structural tensions
  const top1 = input.rankedDimensions[0] ?? 'autonomy';
  const top2 = input.rankedDimensions[1] ?? 'creation';
  const bottom =
    input.rankedDimensions[input.rankedDimensions.length - 1] ?? 'stability';

  if (tensions.length < 2) {
    tensions.push({
      id: `polarity_${top1}_${top2}`,
      title: `Napięcie między „${DIMENSIONS[top1].shortLabel}” a „${DIMENSIONS[top2].shortLabel}”`,
      summary: `Twoje dwa najsilniejsze motory to ${DIMENSIONS[top1].label.toLowerCase()} oraz ${DIMENSIONS[top2].label.toLowerCase()}. W praktyce często konkurują o ten sam zasób: czas i uwagę.`,
      severity: 'medium',
      dimensions: [top1, top2],
    });
  }

  if (tensions.length < 2) {
    tensions.push({
      id: `shadow_${bottom}`,
      title: `Ślepy punkt na osi: ${DIMENSIONS[bottom].shortLabel}`,
      summary: `Oś „${DIMENSIONS[bottom].label}” ma u Ciebie najniższy wynik — warto sprawdzić, czy to świadomy wybór, czy zaniedbany fundament.`,
      severity: 'medium',
      dimensions: [bottom],
    });
  }

  return tensions.slice(0, 4);
}

export interface ChapterTransitionInsight {
  signalTag: string;
  headline: string;
  body: string;
}

export function getChapterTransitionInsight(
  completedChapter: ChapterId,
  answers: AnswersMap
): ChapterTransitionInsight {
  const profile = computeScoringProfile(answers);
  const top1 = profile.rankedDimensions[0] ?? 'autonomy';
  const top2 = profile.rankedDimensions[1] ?? 'creation';
  const namePrefix =
    profile.userName !== 'Przyjacielu' ? `${profile.userName}, ` : '';

  switch (completedChapter) {
    case 1: {
      const { meaningBaseline, agencyScore } = profile.metrics;
      if (meaningBaseline <= 4 && agencyScore <= 3) {
        return {
          signalTag: 'Punkt startowy',
          headline: `${namePrefix}niskie poczucie sensu łączy się u Ciebie z życiem na autopilocie`,
          body: 'To bardzo konkretna wskazówka: często nie brakuje „wielkiego powołania”, tylko odzyskania codziennej sprawczości. W Rozdziale II sprawdzimy, co realnie daje Ci energię.',
        };
      }
      if (meaningBaseline >= 7) {
        return {
          signalTag: 'Punkt startowy',
          headline: `${namePrefix}masz już solidny fundament — szukamy precyzji, nie rewolucji`,
          body: 'Zamiast wywracać życie do góry nogami, w kolejnych rozdziałach wyłapiemy drobne rozjazdy między tym, co Cię ładuje, a tym, na co wydajesz czas.',
        };
      }
      return {
        signalTag: 'Punkt startowy',
        headline: `${namePrefix}jesteś w strefie „pomiędzy” — wystarczająco dobrze, by nie uciekać, za mało, by czuć pełnię`,
        body: 'Właśnie dlatego ten test wchodzi głębiej niż zwykłe quizy. W Rozdziale II zejdziemy z ogólnych deklaracji do twardych śladów energii i Flow.',
      };
    }

    case 2:
      return {
        signalTag: 'Wzorzec energii',
        headline: `Twoje paliwo skupia się wokół: ${DIMENSIONS[top1].shortLabel} i ${DIMENSIONS[top2].shortLabel}`,
        body: `${DIMENSIONS[top1].highSignal} Teraz w Rozdziale III sięgniemy po przeszłość i naturalne talenty — rzeczy, które przychodziły Ci lekko, zanim pojawiła się presja zarobków.`,
      };

    case 3:
      return {
        signalTag: 'Ślady talentów',
        headline:
          profile.metrics.talentUsage <= 3
            ? 'Wygląda na to, że spora część Twoich naturalnych talentów leży dziś odłogiem'
            : 'Zebrałeś mocne sygnały swoich naturalnych predyspozycji',
        body: 'W Rozdziale IV poddamy to brutalnemu filtrowi wartości: będziesz musiał zrezygnować z większości kuszących opcji i zostawić tylko 3 nienegocjowalne.',
      };

    case 4: {
      const valuesText =
        profile.selectedValues.length > 0
          ? profile.selectedValues.join(' · ')
          : `${DIMENSIONS[top1].shortLabel} · ${DIMENSIONS[top2].shortLabel}`;
      return {
        signalTag: 'Filtr wartości',
        headline: `Twoja trójka nienegocjowalnych wartości: ${valuesText}`,
        body:
          profile.metrics.valuesAlignment <= 3
            ? 'Zaznaczyłeś duży rozjazd między tymi wartościami a obecnym tygodniem — w Rozdziale V sprawdzimy, jak powinna wyglądać Twoja praca, pieniądze i zwykły wtorek.'
            : 'W Rozdziale V przełożymy te wartości na konkretną codzienność: rolę pracy, pieniędzy i wygląd idealnego wtorku.',
      };
    }

    case 5:
      return {
        signalTag: 'Codzienność i rytm',
        headline: `Rola pracy i rytm dnia są już zmapowane (${profile.metrics.financialSafety}/10 bezpieczeństwa finansowego)`,
        body: 'Sama praca nigdy nie załatwia szczęścia w pojedynkę. W Rozdziale VI sprawdzimy, ilu i jakich ludzi potrzebujesz wokół siebie, by móc zdjąć maskę.',
      };

    case 6:
      return {
        signalTag: 'Relacje i otoczenie',
        headline:
          profile.metrics.socialPressure >= 5
            ? 'Widać u Ciebie silny wpływ oceny otoczenia na ważne decyzje'
            : 'Został już tylko ostatni rozdział — najuczciwszy ze wszystkich',
        body: 'W Rozdziale VII nazwiemy wprost Twoje wampiry energetyczne, lęki i „anty-wizję” — czyli czego absolutnie nie chcesz za 5 lat. Zaraz potem dostaniesz Kartę DNA i gotowy Master Prompt.',
      };

    case 7:
      return {
        signalTag: 'Komplet danych',
        headline: `${namePrefix}wszystkie 7 rozdziałów ukończone`,
        body: 'Twoja Karta DNA i spersonalizowany Master Prompt są gotowe.',
      };
  }
}

export function isQuestionAnswered(
  question: TestQuestion,
  answer: AnswersMap[string] | undefined
): boolean {
  if (!answer) {
    return question.type === 'open-text' && Boolean(question.optional);
  }
  switch (question.type) {
    case 'short-text':
      return (
        answer.kind === 'short-text' &&
        answer.text.trim().length >= question.minLength &&
        answer.text.trim().length <= question.maxLength
      );
    case 'single-choice':
      return answer.kind === 'single-choice' && answer.value.length > 0;
    case 'multi-select':
      return (
        answer.kind === 'multi-select' &&
        answer.values.length >= question.minSelect &&
        answer.values.length <= question.maxSelect
      );
    case 'forced-choice':
      return answer.kind === 'forced-choice';
    case 'scale':
      return (
        answer.kind === 'scale' &&
        answer.value >= question.min &&
        answer.value <= question.max
      );
    case 'open-text':
      if (answer.kind !== 'open-text') return false;
      if (question.optional) return true;
      return answer.text.trim().length >= question.minLength;
  }
}

export function isQuestionExplicitlyFilled(
  question: TestQuestion,
  answer: AnswersMap[string] | undefined
): boolean {
  if (!answer) return false;
  if (question.type === 'open-text' && answer.kind === 'open-text') {
    return answer.text.trim().length > 0;
  }
  return isQuestionAnswered(question, answer);
}

export interface ChapterProgress {
  chapterId: ChapterId;
  firstQuestionIndex: number;
  totalQuestions: number;
  requiredAnswered: number;
  requiredTotal: number;
  filledCount: number;
  isComplete: boolean;
}

export function getChapterProgressList(answers: AnswersMap): ChapterProgress[] {
  return CHAPTERS.map((chapter) => {
    let firstQuestionIndex = -1;
    let totalQuestions = 0;
    let requiredTotal = 0;
    let requiredAnswered = 0;
    let filledCount = 0;

    for (let i = 0; i < TEST_QUESTIONS.length; i += 1) {
      const q = TEST_QUESTIONS[i];
      if (!q || q.chapter !== chapter.id) continue;
      if (firstQuestionIndex === -1) firstQuestionIndex = i;
      totalQuestions += 1;

      const ans = answers[q.id];
      const isOptional = q.type === 'open-text' && Boolean(q.optional);
      if (!isOptional) {
        requiredTotal += 1;
        if (isQuestionAnswered(q, ans)) {
          requiredAnswered += 1;
        }
      }
      if (isQuestionExplicitlyFilled(q, ans)) {
        filledCount += 1;
      }
    }

    return {
      chapterId: chapter.id,
      firstQuestionIndex: Math.max(0, firstQuestionIndex),
      totalQuestions,
      requiredAnswered,
      requiredTotal,
      filledCount,
      isComplete: requiredAnswered === requiredTotal && requiredTotal > 0,
    };
  });
}

export function isTestComplete(answers: AnswersMap): boolean {
  return TEST_QUESTIONS.every((q) => isQuestionAnswered(q, answers[q.id]));
}

export function findFirstIncompleteQuestionIndex(answers: AnswersMap): number {
  const idx = TEST_QUESTIONS.findIndex(
    (q) => !isQuestionAnswered(q, answers[q.id])
  );
  return idx === -1 ? TEST_QUESTIONS.length - 1 : idx;
}

export function extractAllOpenTexts(answers: AnswersMap): string[] {
  const texts: string[] = [];
  for (const answer of Object.values(answers)) {
    if (
      (answer.kind === 'open-text' || answer.kind === 'short-text') &&
      answer.text.trim().length > 0
    ) {
      texts.push(answer.text.trim());
    }
  }
  return texts;
}
