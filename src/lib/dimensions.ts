export const DIMENSION_KEYS = [
  'autonomy',
  'creation',
  'connection',
  'impact',
  'exploration',
  'stability',
] as const;

export type DimensionKey = (typeof DIMENSION_KEYS)[number];

export interface DimensionMeta {
  key: DimensionKey;
  label: string;
  shortLabel: string;
  tagline: string;
  highSignal: string;
  shadowRisk: string;
}

export const DIMENSIONS: Record<DimensionKey, DimensionMeta> = {
  autonomy: {
    key: 'autonomy',
    label: 'Autonomia i sprawczość',
    shortLabel: 'Autonomia',
    tagline: 'Poczucie, że sam decydujesz o swoim czasie, metodach i kierunku.',
    highSignal:
      'Ładuje Cię niezależność, własny rytm i możliwość podejmowania decyzji bez mikro-zarządzania.',
    shadowRisk:
      'W nadmiarze lub pod presją może zamieniać się w izolację, trudność z proszeniem o pomoc albo paraliż od nadmiaru opcji.',
  },
  creation: {
    key: 'creation',
    label: 'Mistrzostwo i tworzenie',
    shortLabel: 'Tworzenie',
    tagline:
      'Budowanie trwałych rzeczy, rzemiosło, głębia i widoczny efekt własnej pracy.',
    highSignal:
      'Najwięcej Flow daje Ci skupienie na wymagającym problemie i zamienianie pomysłów w konkretny rezultat.',
    shadowRisk:
      'Pułapką bywa perfekcjonizm oraz mierzenie własnej wartości wyłącznie produktywnością.',
  },
  connection: {
    key: 'connection',
    label: 'Głębokie relacje',
    shortLabel: 'Relacje',
    tagline:
      'Bliskość, zaufanie, współdziałanie i poczucie bycia naprawdę rozumianym.',
    highSignal:
      'Sens rośnie u Ciebie w kontakcie z ludźmi, wspólnej drodze i autentycznej obecności.',
    shadowRisk:
      'Ryzykiem jest branie na siebie cudzych oczekiwań i rezygnowanie z własnych granic w imię zgody.',
  },
  impact: {
    key: 'impact',
    label: 'Wpływ i użyteczność',
    shortLabel: 'Wpływ',
    tagline:
      'Świadomość, że Twoje działania realnie poprawiają czyjąś sytuację lub zostawiają ślad.',
    highSignal:
      'Potrzebujesz widzieć, że Twoja energia służy czemuś większemu niż samo odhaczanie zadań.',
    shadowRisk:
      'Nadmierne poczucie odpowiedzialności za innych lub frustracja, gdy świat zmienia się wolniej niż byś chciał.',
  },
  exploration: {
    key: 'exploration',
    label: 'Eksploracja i ciekawość',
    shortLabel: 'Eksploracja',
    tagline:
      'Uczenie się, zmienność, przekraczanie rutyny i sprawdzanie nieznanych ścieżek.',
    highSignal:
      'Ożywasz wtedy, gdy świat przestaje być przewidywalny — nowe tematy, projekty, miejsca i perspektywy.',
    shadowRisk:
      'Skakanie między pomysłami przed zebraniem owoców albo ucieczka przed nudą, która bywa potrzebna do głębi.',
  },
  stability: {
    key: 'stability',
    label: 'Stabilność i spokój',
    shortLabel: 'Stabilność',
    tagline:
      'Przewidywalny rytm, bezpieczeństwo emocjonalne i finansowe, brak ciągłego pożaru.',
    highSignal:
      'Rozkwitasz na solidnym fundamencie — gdy układ nerwowy ma spokój, pojawia się przestrzeń na radość.',
    shadowRisk:
      'Złota klatka: utrzymywanie wygodnego status quo długo po tym, jak przestało Cię karmić.',
  },
};

export const DIMENSION_LIST: readonly DimensionMeta[] = DIMENSION_KEYS.map(
  (key) => DIMENSIONS[key]
);
