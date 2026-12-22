import { DIMENSION_LIST, DIMENSIONS } from './dimensions';
import { TEST_QUESTIONS } from './questions';
import { CHAPTERS, type AnswersMap, type ScoringProfile } from './types';

export type PromptTone = 'direct' | 'auditor' | 'gentle';

interface MasterPromptOptions {
  tone: PromptTone;
  useChatMemory: boolean;
  includeFollowUpMode: boolean;
}

interface MasterPromptInput {
  profile: ScoringProfile;
  answers: AnswersMap;
  options: MasterPromptOptions;
}

const TONE_INSTRUCTIONS: Record<PromptTone, string> = {
  direct:
    'Pisz po polsku, bezpośrednio, po imieniu i z pełnym przekonaniem — bez asekuracji, bez lania wody i bez korporacyjnego żargonu. Mów jak mądry przyjaciel-strateg, który przeczytał człowieka na wylot.',
  auditor:
    'Pisz po polsku, po imieniu, brutalnie szczerze i bez owijania w bawełnę. Zero słodzenia. Punktuj racjonalizacje, wymówki, złotą klatkę, koszty utopione i każdą sprzeczność między deklaracjami a tym, jak człowiek realnie funkcjonuje.',
  gentle:
    'Pisz po polsku, po imieniu, ciepło, spokojnie i wspierająco, ale nadal konkretnie. Zdejmij z tej osoby presję produktywności i poczucie winy, zostawiając jasny, ludzki kierunek.',
};

function summarizeForcedChoices(answers: AnswersMap): string[] {
  const lines: string[] = [];
  for (const q of TEST_QUESTIONS) {
    if (q.type !== 'forced-choice') continue;
    const ans = answers[q.id];
    if (!ans || ans.kind !== 'forced-choice') continue;
    const chosen = ans.choice === 'A' ? q.optionA.label : q.optionB.label;
    const rejected = ans.choice === 'A' ? q.optionB.label : q.optionA.label;
    lines.push(`- Wybrał: **${chosen}** (zamiast: ${rejected})`);
  }
  return lines;
}

export function estimateTokenCount(text: string): number {
  // Polish text averages ~3.6–4.0 chars per token across modern BPE tokenizers
  return Math.max(1, Math.round(text.length / 3.8));
}

export function buildMasterPrompt(input: MasterPromptInput): string {
  const { profile, answers, options } = input;
  const name = profile.userName;
  const sections: string[] = [];

  sections.push(
    [
      '# ROLA I ZASADY',
      `Przeanalizuj poniższe wyniki wielkiego, 48-pytaniowego testu kierunku i sensu życia („Kompas”), który właśnie wypełniła osoba o imieniu **${name}**.`,
      'Oprzyj swoją analizę na empirycznych ramach ACT (Acceptance and Commitment Therapy), Designing Your Life oraz Teorii Autodeterminacji (SDT).',
      '',
      `**Styl odpowiedzi:** ${TONE_INSTRUCTIONS[options.tone]}`,
      '',
      '**Twarde zakazy:**',
      '- ZERO efektu Barnuma / horoskopu i pustych komplementów („jesteś wyjątkową osobą o wielkim potencjale”).',
      '- ZERO coachingowych frazesów („wyjdź ze strefy komfortu”, „uwierz w siebie”, „podążaj za marzeniami”).',
      '- NIE dawaj trzech rozmytych, bezpiecznych opcji typu „możesz iść w A, B albo C”. Zajmij jasne stanowisko i nazwij jeden wyraźny rdzeń kierunku poparty twardymi dowodami z odpowiedzi.',
      '- Każda główna teza ma wynikać bezpośrednio z konkretnych liczb (paliwo vs deklaracje), wyborów albo własnych cytatów z poniższego materiału.',
      '- To jest narzędzie do autorefleksji i projektowania codziennych działań, nie diagnoza medyczna ani terapia.',
    ].join('\n')
  );

  if (options.useChatMemory) {
    sections.push(
      [
        '## WYKORZYSTANIE TWOJEJ PAMIĘCI O MNIE (WAŻNE)',
        `Jeśli masz dostęp do zapisanej pamięci lub historii wcześniejszych rozmów z osobą **${name}**:`,
        '1. Połącz ten test z tym, co już o mnie wiesz (moje projekty, nawyki, powtarzające się frustracje, praca, styl myślenia).',
        '2. Wskaż wprost, gdzie moje odpowiedzi w teście **potwierdzają**, a gdzie **zaprzeczają** temu, o czym zwykle z Tobą rozmawiam.',
        '3. Jeśli nie masz żadnej wcześniejszej pamięci o mnie — wspomnij o tym krótko w jednym zdaniu i oprzyj się w 100% na poniższych danych.',
      ].join('\n')
    );
  }

  const dimensionRows = DIMENSION_LIST.map((dim) => {
    const overall = profile.scores[dim.key];
    const fuel = profile.fuelScores[dim.key];
    const declared = profile.declaredScores[dim.key];
    const diff = fuel - declared;
    const diffLabel =
      diff > 0
        ? `+${diff} (więcej paliwa niż deklaracji)`
        : diff < 0
          ? `${diff} (więcej deklaracji niż paliwa)`
          : '0 (spójne)';
    return `| ${dim.label} | ${overall}/100 | ${fuel}/100 | ${declared}/100 | ${diffLabel} |`;
  });

  const top3Names = profile.rankedDimensions
    .slice(0, 3)
    .map((key) => `${DIMENSIONS[key].shortLabel} (${profile.scores[key]})`)
    .join(' → ');

  sections.push(
    [
      '---',
      `# DANE Z TESTU — ${name.toUpperCase()}`,
      '',
      '## 1. Kontekst życiowy i 9 wskaźników bazowych',
      `- **Imię:** ${name}`,
      `- **Powód wykonania testu:** ${profile.context.intentLabel}`,
      `- **Przestrzeń ograniczeń życiowych:** ${profile.context.lifeStageLabel}`,
      `- **Rola pracy w szczęściu:** ${profile.context.workRoleLabel}`,
      `- **Preferowany rytm dnia:** ${profile.context.dayRhythmLabel}`,
      `- **Optymalna dawka kontaktu z ludźmi:** ${profile.context.socialDoseLabel}`,
      `- **Pierwsza myśl blokująca zmianę:** ${profile.context.changeReactionLabel}`,
      `- **Poczucie sensu dziś:** ${profile.metrics.meaningBaseline}/10`,
      `- **Sprawczość (świadome wybory vs autopilot):** ${profile.metrics.agencyScore}/7`,
      `- **Częstość stanu Flow (ostatnie 3 mies.):** ${profile.metrics.flowFrequency}/7`,
      `- **Wykorzystanie naturalnych talentów:** ${profile.metrics.talentUsage}/7`,
      `- **Spójność tygodnia z wartościami:** ${profile.metrics.valuesAlignment}/7`,
      `- **Poczucie bezpieczeństwa finansowego:** ${profile.metrics.financialSafety}/10`,
      `- **Jakość najbliższych relacji:** ${profile.metrics.relationshipQuality}/10`,
      `- **Wpływ oceny innych na decyzje:** ${profile.metrics.socialPressure}/7`,
      `- **Gotowość na dyskomfort w imię zmiany (6 mies.):** ${profile.metrics.changeReadiness}/10`,
      '',
      '## 2. Profil 6 osi (0–100) — Realne paliwo vs Deklarowane wartości',
      `Dominująca kolejność: **${top3Names}**`,
      '',
      '| Oś | Wynik łączny | Realne paliwo | Deklaracje | Rozjazd |',
      '| :--- | :---: | :---: | :---: | :--- |',
      ...dimensionRows,
    ].join('\n')
  );

  const listsBlock: string[] = [
    '## 3. Wybrane priorytety, talenty, paliwo i blokery',
  ];
  if (profile.selectedValues.length > 0) {
    listsBlock.push(
      `- **Brutalny filtr wartości (dokładnie 3 nienegocjowalne):** ${profile.selectedValues.join('; ')}`
    );
  }
  if (profile.selectedEnergizers.length > 0) {
    listsBlock.push(
      `- **Codzienne źródła żywej energii:** ${profile.selectedEnergizers.join('; ')}`
    );
  }
  if (profile.selectedTalents.length > 0) {
    listsBlock.push(
      `- **Z czym inni naturalnie przychodzą po pomoc:** ${profile.selectedTalents.join('; ')}`
    );
  }
  if (profile.selectedWorkKillers.length > 0) {
    listsBlock.push(
      `- **Zabójcy motywacji w pracy i obowiązkach:** ${profile.selectedWorkKillers.join('; ')}`
    );
  }
  if (profile.selectedRelationshipGaps.length > 0) {
    listsBlock.push(
      `- **Czego brakuje w relacjach:** ${profile.selectedRelationshipGaps.join('; ')}`
    );
  }
  if (profile.selectedDrains.length > 0) {
    listsBlock.push(
      `- **Główne wampiry energetyczne tygodnia:** ${profile.selectedDrains.join('; ')}`
    );
  }
  sections.push(listsBlock.join('\n'));

  const forcedChoiceLines = summarizeForcedChoices(answers);
  if (forcedChoiceLines.length > 0) {
    sections.push(
      [
        '## 4. Twarde pojedynki „Wolisz X czy Y” (trade-offs)',
        ...forcedChoiceLines,
      ].join('\n')
    );
  }

  if (profile.tensions.length > 0) {
    sections.push(
      [
        '## 5. Automatycznie wykryte napięcia strukturalne',
        ...profile.tensions.map(
          (t, i) => `${i + 1}. **${t.title}** — ${t.summary}`
        ),
      ].join('\n')
    );
  }

  if (profile.openResponses.length > 0) {
    const chapterLines: string[] = [
      `## 6. Własne słowa — odpowiedzi otwarte (${name})`,
    ];
    for (const chapter of CHAPTERS) {
      const inChapter = profile.openResponses.filter(
        (r) => r.chapter === chapter.id
      );
      if (inChapter.length === 0) continue;
      chapterLines.push('', `### Rozdział ${chapter.roman}: ${chapter.title}`);
      for (const r of inChapter) {
        chapterLines.push(`**${r.questionPrompt}**`, `> ${r.answer}`, '');
      }
    }
    sections.push(chapterLines.join('\n').trim());
  }

  const outputTask: string[] = [
    '---',
    '# TWOJE ZADANIE — DOKŁADNY FORMAT ODPOWIEDZI',
    '',
    `Napisz osobisty, bezpośredni list-werdykt skierowany wprost do **${name}**. Trzymaj się dokładnie tej struktury:`,
    '',
    `### 1. „${name}, Twoim sensem w życiu jest…”`,
    'Zacznij od bezpośredniego zwrotu po imieniu i nazwij w 1 mocnym akapicie (5–7 zdań) główny rdzeń kierunku tej osoby — w którą stronę ma iść i dlaczego dokładnie to wynika z połączenia jej Flow, przeszłości, talentów, wartości i wymarzonego wtorku.',
    '',
    '### 2. Co daje Ci szczęście i za czym masz podążać (rób to jak najczęściej)',
    'Konkretna lista 5–6 rzeczy (typy działań, rytm pracy, środowisko, rodzaj relacji, sposób spędzania czasu), które dla tej konkretnej osoby są prawdziwym paliwem. Przy każdym punkcie dopisz krótko, z którego sygnału w teście to wynika.',
    '',
    '### 3. Czego masz unikać przede wszystkim (unikaj jak najczęściej)',
    'Konkretna lista 5–6 pułapek, wampirów energetycznych, fałszywych tropów i elementów z anty-wizji, które będą systematycznie wysysać sens z jej życia — nawet jeśli wyglądają „rozsądnie” z zewnątrz.',
    '',
    '### 4. Twoje 2–3 ukryte sprzeczności (bez lukru)',
    'Wypunktuj najważniejsze wewnętrzne tarcia widoczne w liczbach (paliwo vs deklaracje), własnych cytatach oraz — jeśli masz pamięć naszych rozmów — w rozjeździe między tym testem a naszą historią.',
    '',
    '### 5. Konkretna lista TO-DO na start (najbliższe 14 dni)',
    'Odhaczalna lista 5–7 małych, konkretnych kroków offline (`- [ ] ...`), które można zrobić od razu bez wywracania całego życia: co uciąć jako pierwsze, co dodać do zwykłego tygodnia, jaką jedną odkładaną decyzję lub rozmowę odbyć i jak sprawdzić po 14 dniach, czy kierunek naprawdę działa.',
  ];

  if (options.includeFollowUpMode) {
    outputTask.push(
      '',
      '### 6. Dalsza rozmowa',
      `Na samym końcu zadaj **${name}** dokładnie **2 najcelniejsze, lekko niewygodne pytania pogłębiające**, na które odpowiedź pozwoli nam w kolejnej wiadomości zamienić ten kierunek w konkretny plan na najbliższe 3 miesiące.`
    );
  }

  sections.push(outputTask.join('\n'));

  return sections.join('\n\n');
}
