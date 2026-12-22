import type { AnswersMap, TestQuestion } from './types';

export const TEST_QUESTIONS: readonly TestQuestion[] = [
  // =========================================================================
  // ROZDZIAŁ I — PUNKT ZERO (6 pytań)
  // =========================================================================
  {
    id: 'q1_name',
    chapter: 1,
    type: 'short-text',
    prompt: 'Jak masz na imię?',
    helper:
      'Twoje imię zostanie użyte wyłącznie lokalnie w Twojej Karcie DNA oraz w Master Prompcie, żeby model AI zwrócił się do Ciebie bezpośrednio.',
    placeholder: 'Np. Krystian, Anna, Michał...',
    minLength: 2,
    maxLength: 40,
  },
  {
    id: 'q1_intent',
    chapter: 1,
    type: 'single-choice',
    prompt: 'Co najlepiej opisuje powód, dla którego robisz dziś ten test?',
    helper:
      'Wybierz zdanie najbliższe Twojemu obecnemu stanowi — nie temu, jak „powinno” być.',
    options: [
      {
        id: 'empty_despite_ok',
        label:
          'Na papierze wszystko jest w porządku, ale w środku czuję pustkę lub rutynę',
        description: 'Życie działa na autopilocie, brakuje wyraźnego „po co”.',
      },
      {
        id: 'burnout',
        label:
          'Jestem zmęczony obecnym tempem lub pracą i czuję, że to mnie drenuje',
        description:
          'Potrzebuję nazwać, co zabiera energię i co ma ją zastąpić.',
      },
      {
        id: 'crossroads',
        label: 'Stoję na rozdrożu i nie wiem, w którą stronę iść dalej',
        description:
          'Mam za dużo opcji albo żadna nie brzmi wystarczająco prawdziwie.',
      },
      {
        id: 'calibrate',
        label: 'Mam ogólny kierunek, ale chcę go uczciwie zweryfikować',
        description:
          'Chcę sprawdzić, czy idę za własnymi wartościami, czy z rozpędu.',
      },
    ],
  },
  {
    id: 'q1_stage',
    chapter: 1,
    type: 'single-choice',
    prompt:
      'W jakiej przestrzeni ograniczeń życiowych obecnie podejmujesz decyzje?',
    helper:
      'Dzięki temu wskazówki i plan działania będą dopasowane do Twoich realiów, a nie abstrakcyjnych haseł.',
    options: [
      {
        id: 'high_flex',
        label:
          'Duża elastyczność — niewiele twardych zobowiązań, mogę śmiało testować nowe kierunki',
      },
      {
        id: 'building',
        label:
          'Faza budowania — rozwijam karierę, firmę lub relacje, czas jest bardzo napięty',
      },
      {
        id: 'anchored',
        label:
          'Mocne zobowiązania — rodzina, kredyt lub odpowiedzialność za innych wymagają rozwagi',
      },
      {
        id: 'transition',
        label:
          'Moment przejścia — jestem świeżo po dużej zmianie albo na progu nowego etapu',
      },
    ],
  },
  {
    id: 'q1_meaning_scale',
    chapter: 1,
    type: 'scale',
    prompt: 'Jak oceniasz dziś ogólne poczucie sensu w swoim życiu?',
    helper:
      'Nie chodzi o dzisiejszy humor, tylko o głębsze poczucie, że Twoje życie zmierza we właściwą stronę.',
    min: 1,
    max: 10,
    minLabel: 'Pustka / autopilot',
    maxLabel: 'Wyraźny sens i kierunek',
    metricKey: 'meaningBaseline',
  },
  {
    id: 'q1_agency_scale',
    chapter: 1,
    type: 'scale',
    prompt:
      'Na ile Twoje obecne dni przypominają życie, które świadomie wybrałeś?',
    helper:
      'Porównaj swój typowy tydzień z tym, jak naprawdę chciałbyś dysponować czasem.',
    min: 1,
    max: 7,
    minLabel: 'Płynę z prądem / cudze oczekiwania',
    maxLabel: 'Świadomie projektuję swoje dni',
    metricKey: 'agencyScore',
  },
  {
    id: 'q1_open_friction',
    chapter: 1,
    type: 'open-text',
    prompt:
      'Gdybyś miał w 1–2 zdaniach powiedzieć, co dziś najbardziej uwiera Cię w Twoim życiu — co by to było?',
    helper:
      'Pytanie pogłębiające (możesz pominąć, ale konkretne zdanie daje świetny punkt startu).',
    placeholder:
      'Np. czuję, że marnuję potencjał na rzeczy, które nikogo nie obchodzą, a wieczorem nie mam już siły na nic własnego...',
    minLength: 10,
    optional: true,
  },

  // =========================================================================
  // ROZDZIAŁ II — PALIWO I FLOW (8 pytań)
  // =========================================================================
  {
    id: 'q2_energizers',
    chapter: 2,
    type: 'multi-select',
    prompt:
      'Które z poniższych doświadczeń najczęściej dają Ci prawdziwy przypływ energii?',
    helper:
      'Wybierz od 1 do 3 opcji — liczą się te, po których czujesz się bardziej żywy, nie tylko „zadowolony z odhaczenia”.',
    minSelect: 1,
    maxSelect: 3,
    options: [
      {
        id: 'deep_craft',
        label: 'Zanurzenie się w trudnym problemie i zbudowanie czegoś od zera',
        signalRole: 'fuel',
        weights: { creation: 3, autonomy: 1 },
      },
      {
        id: 'real_talk',
        label: 'Głęboka rozmowa 1:1 bez udawania i small talku',
        signalRole: 'fuel',
        weights: { connection: 3 },
      },
      {
        id: 'help_concrete',
        label: 'Widzenie realnej ulgi lub postępu u kogoś, komu pomogłem',
        signalRole: 'fuel',
        weights: { impact: 3, connection: 1 },
      },
      {
        id: 'unstructured_day',
        label:
          'Dzień bez narzuconego grafiku, w którym sam decyduję o każdym ruchu',
        signalRole: 'fuel',
        weights: { autonomy: 3 },
      },
      {
        id: 'new_territory',
        label: 'Odkrywanie nowej dziedziny, podróży lub nieznanego środowiska',
        signalRole: 'fuel',
        weights: { exploration: 3 },
      },
      {
        id: 'calm_rhythm',
        label: 'Spokojny, uporządkowany dzień bez pośpiechu i nagłych pożarów',
        signalRole: 'fuel',
        weights: { stability: 3 },
      },
      {
        id: 'team_momentum',
        label: 'Wspólne pchanie ambitnego projektu ze zgraną grupą ludzi',
        signalRole: 'fuel',
        weights: { connection: 2, impact: 2 },
      },
      {
        id: 'teaching_mentoring',
        label:
          'Tłumaczenie, uczenie lub otwieranie komuś oczu na nowe spojrzenie',
        signalRole: 'fuel',
        weights: { impact: 2, creation: 1, connection: 1 },
      },
      {
        id: 'tinkering_ideas',
        label:
          'Łączenie odległych pomysłów i prototypowanie czegoś eksperymentalnego',
        signalRole: 'fuel',
        weights: { exploration: 2, creation: 2 },
      },
    ],
  },
  {
    id: 'q2_fc_autonomy_connection',
    chapter: 2,
    type: 'forced-choice',
    signalRole: 'fuel',
    prompt:
      'Gdybyś musiał wybrać jeden z tych dwóch światów na najbliższe lata — który byłby Ci bliższy?',
    helper:
      'Nie ma odpowiedzi „trochę tego i tego”. Wybierz opcję, przy której szybciej czujesz ulgę.',
    optionA: {
      label: 'Pełna niezależność własnego rytmu',
      detail:
        'Sam ustalasz zasady, kalendarz i kierunek — nawet jeśli najczęściej działasz w pojedynkę.',
      weights: { autonomy: 3 },
    },
    optionB: {
      label: 'Silna przynależność i wspólny cel',
      detail:
        'Działasz ramię w ramię ze zgranymi ludźmi — nawet jeśli musisz dopasować się do wspólnego rytmu.',
      weights: { connection: 3 },
    },
  },
  {
    id: 'q2_fc_creation_exploration',
    chapter: 2,
    type: 'forced-choice',
    signalRole: 'fuel',
    prompt: 'Co bardziej karmi Twoją głowę i serce w długim terminie?',
    optionA: {
      label: 'Wejście na poziom mistrzowski w jednej dziedzinie',
      detail:
        'Lata szlifowania jednego rzemiosła aż do głębokiej biegłości i rozpoznawalnej jakości.',
      weights: { creation: 3, stability: 1 },
    },
    optionB: {
      label: 'Życie złożone z różnych rozdziałów i odkryć',
      detail:
        'Regularne zmienianie kontekstu, uczenie się nowych światów i unikanie zamknięcia w jednej szufladce.',
      weights: { exploration: 3, autonomy: 1 },
    },
  },
  {
    id: 'q2_fc_impact_creation',
    chapter: 2,
    type: 'forced-choice',
    signalRole: 'fuel',
    prompt: 'Które z tych zdań wywołuje w Tobie silniejszy rezonans?',
    optionA: {
      label: '„Pomogłem konkretnym ludziom zmienić ich codzienność”',
      detail:
        'Liczy się bezpośredni ślad w życiu innych, nawet jeśli samo narzędzie nie jest idealne.',
      weights: { impact: 3, connection: 1 },
    },
    optionB: {
      label: '„Stworzyłem dzieło, system albo produkt, z którego jestem dumny”',
      detail:
        'Liczy się jakość, spójność i kunszt tego, co po sobie zostawiasz.',
      weights: { creation: 3 },
    },
  },
  {
    id: 'q2_fc_stability_exploration',
    chapter: 2,
    type: 'forced-choice',
    signalRole: 'fuel',
    prompt: 'W jakim środowisku Twój układ nerwowy funkcjonuje najlepiej?',
    optionA: {
      label: 'Przewidywalna baza i duży margines spokoju',
      detail:
        'Wiesz, na czym stoisz finansowo i organizacyjnie — wtedy masz głowę na życie.',
      weights: { stability: 3 },
    },
    optionB: {
      label: 'Ruch, wyzwanie i brak utartej ścieżki',
      detail:
        'Zbyt duża przewidywalność szybko Cię usypia; potrzebujesz stawki i poczucia przygody.',
      weights: { exploration: 3 },
    },
  },
  {
    id: 'q2_flow_scale',
    chapter: 2,
    type: 'scale',
    prompt: 'Jak często w ostatnich 3 miesiącach doświadczyłeś stanu Flow?',
    helper:
      'Moment, w którym jesteś tak pochłonięty działaniem, że zapominasz o telefonie i upływie czasu.',
    min: 1,
    max: 7,
    minLabel: 'Prawie wcale',
    maxLabel: 'Kilka razy w tygodniu',
    metricKey: 'flowFrequency',
  },
  {
    id: 'q2_open_flow',
    chapter: 2,
    type: 'open-text',
    prompt:
      'Przypomnij sobie jedną konkretną sytuację z ostatnich 2 lat, gdy straciłeś poczucie czasu robiąc coś z własnej woli. Co dokładnie wtedy robiłeś?',
    helper:
      'Pytanie kluczowe — im bardziej konkretny opis (czynność, kontekst, czy sam czy z kimś), tym trafniejszy werdykt.',
    placeholder:
      'Np. w sobotę przez 5 godzin prototypowałem małe narzędzie od zera — bez spotkań, bez raportowania, czysta frajda z budowania...',
    minLength: 10,
  },
  {
    id: 'q2_open_envy',
    chapter: 2,
    type: 'open-text',
    prompt:
      'Komu w ostatnim czasie (choćby po cichu) szczerze zazdrościłeś sposobu życia — i którego dokładnie elementu?',
    helper:
      'Pytanie kluczowe — zdrowa zazdrość to surowy kompas ukrytych pragnień.',
    placeholder:
      'Np. znajomemu, który zrezygnował z korporacji i sam decyduje, kiedy pracuje — zazdroszczę mu nie pieniędzy, tylko wolnych poniedziałków...',
    minLength: 10,
  },

  // =========================================================================
  // ROZDZIAŁ III — PRZESZŁOŚĆ I TALENTY (7 pytań)
  // =========================================================================
  {
    id: 'q3_open_childhood',
    chapter: 3,
    type: 'open-text',
    prompt:
      'Co najbardziej pochłaniało Cię w wieku 8–16 lat, zanim zaczęło się myślenie o pieniądzach, statusie i tym, co „wypada”?',
    helper:
      'Pytanie pogłębiające — dziecięce fascynacje bardzo często zdradzają nasz naturalny motor działania.',
    placeholder:
      'Np. rozkręcanie sprzętów, rysowanie map i światów, organizowanie gier dla kolegów, pisanie opowiadań, sport drużynowy...',
    minLength: 10,
    optional: true,
  },
  {
    id: 'q3_help_requests',
    chapter: 3,
    type: 'multi-select',
    prompt:
      'Z czym inni ludzie najczęściej i najbardziej naturalnie przychodzą do Ciebie po pomoc?',
    helper:
      'Wybierz od 1 do 3 obszarów, w których otoczenie instynktownie Ci ufa.',
    minSelect: 1,
    maxSelect: 3,
    options: [
      {
        id: 'help_solve_complex',
        label:
          'Rozwiązanie skomplikowanego problemu technicznego lub logicznego',
        signalRole: 'talent',
        weights: { creation: 2 },
      },
      {
        id: 'help_listen',
        label: 'Wysłuchanie, wsparcie w kryzysie i spokojna rozmowa',
        signalRole: 'talent',
        weights: { connection: 2, impact: 1 },
      },
      {
        id: 'help_organize',
        label: 'Uporządkowanie chaosu, zrobienie planu i dowiezienie rzeczy',
        signalRole: 'talent',
        weights: { stability: 2, creation: 1 },
      },
      {
        id: 'help_ideas',
        label: 'Wymyślenie nieszablonowego pomysłu albo nowej perspektywy',
        signalRole: 'talent',
        weights: { exploration: 2, creation: 1 },
      },
      {
        id: 'help_explain',
        label: 'Wytłumaczenie trudnego tematu prostym językiem',
        signalRole: 'talent',
        weights: { impact: 2 },
      },
      {
        id: 'help_connect_people',
        label:
          'Połączenie ludzi, rozładowanie napięcia albo poprowadzenie grupy',
        signalRole: 'talent',
        weights: { connection: 2 },
      },
      {
        id: 'help_decide',
        label: 'Szczera, trzeźwa ocena sytuacji przed trudną decyzją',
        signalRole: 'talent',
        weights: { autonomy: 2 },
      },
      {
        id: 'help_aesthetic',
        label: 'Smak, estetyka, dopracowanie formy i detali',
        signalRole: 'talent',
        weights: { creation: 2 },
      },
    ],
  },
  {
    id: 'q3_open_easy',
    chapter: 3,
    type: 'open-text',
    prompt:
      'Co przychodzi Ci naturalnie i lekko, podczas gdy widzisz, że większość ludzi wokół bardzo się przy tym męczy?',
    helper:
      'Pytanie pogłębiające — możesz pominąć, jeśli nic konkretnego nie przychodzi do głowy.',
    placeholder:
      'Np. szybkie wyłapywanie sedna w chaosie informacji / nawiązywanie kontaktu z obcymi / spokojne działanie pod presją...',
    minLength: 10,
    optional: true,
  },
  {
    id: 'q3_fc_zero_improve',
    chapter: 3,
    type: 'forced-choice',
    signalRole: 'fuel',
    prompt: 'W jakiej fazie projektu czujesz większy ogień?',
    optionA: {
      label: 'Od zera do pierwszej działającej wersji',
      detail:
        'Biała kartka, eksperyment, odkrywanie co w ogóle zadziała — nawet kosztem bałaganu.',
      weights: { exploration: 2, creation: 2 },
    },
    optionB: {
      label: 'Porządkowanie, szlifowanie i rozwijanie czegoś istniejącego',
      detail:
        'Doprowadzanie rzeczy do niezawodności, wysokiej jakości i spokojnej skali.',
      weights: { stability: 2, creation: 1 },
    },
  },
  {
    id: 'q3_fc_concrete_people',
    chapter: 3,
    type: 'forced-choice',
    signalRole: 'fuel',
    prompt: 'Na czym wolisz pracować przez większość swojego tygodnia?',
    optionA: {
      label: 'Na konkretach, systemach, rzeczach i mierzalnych efektach',
      detail:
        'Wolisz tworzyć, kodować, projektować, budować albo analizować twardą materię.',
      weights: { creation: 2, autonomy: 1 },
    },
    optionB: {
      label: 'Na ludziach, relacjach, emocjach i historiach',
      detail:
        'Najbardziej ożywasz w kontakcie z drugim człowiekiem, rozmowie, nauczaniu lub prowadzeniu.',
      weights: { connection: 2, impact: 2 },
    },
  },
  {
    id: 'q3_talent_scale',
    chapter: 3,
    type: 'scale',
    prompt:
      'Na ile w swoim obecnym życiu wykorzystujesz swoje najsilniejsze naturalne talenty?',
    min: 1,
    max: 7,
    minLabel: 'Prawie wcale — marnują się',
    maxLabel: 'W pełni — używam ich codziennie',
    metricKey: 'talentUsage',
  },
  {
    id: 'q3_open_two_hours',
    chapter: 3,
    type: 'open-text',
    prompt:
      'O jakim temacie lub dziedzinie mógłbyś rozmawiać albo opowiadać przez 2 godziny bez żadnego przygotowania?',
    helper:
      'Pytanie pogłębiające — nie musi mieć nic wspólnego z Twoim zawodem.',
    placeholder:
      'Np. projektowanie produktów, psychologia nawyków, historia, gotowanie, architektura, gry, inwestowanie, sport...',
    minLength: 10,
    optional: true,
  },

  // =========================================================================
  // ROZDZIAŁ IV — BRUTALNY FILTR WARTOŚCI (7 pytań)
  // =========================================================================
  {
    id: 'q4_core_values',
    chapter: 4,
    type: 'multi-select',
    prompt:
      'Brutalny filtr wartości: wybierz DOKŁADNIE 3 wartości, które mają wygrywać, gdy wszystko inne wchodzi z nimi w konflikt.',
    helper:
      'Celowo nie możesz wybrać pięciu. Rezygnacja z pozostałych dziewięciu mówi o Tobie więcej niż sama lista.',
    minSelect: 3,
    maxSelect: 3,
    options: [
      {
        id: 'val_autonomy',
        label: 'Wolność i autonomia',
        description: 'Własny czas, brak kontroli z góry, decyzyjność.',
        signalRole: 'declared',
        weights: { autonomy: 3 },
      },
      {
        id: 'val_connection',
        label: 'Bliskość i głębokie relacje',
        description: 'Rodzina, prawdziwe przyjaźnie, poczucie bycia kochanym.',
        signalRole: 'declared',
        weights: { connection: 3 },
      },
      {
        id: 'val_mastery',
        label: 'Mistrzostwo i tworzenie',
        description: 'Budowanie wartościowych rzeczy i doskonalenie kunsztu.',
        signalRole: 'declared',
        weights: { creation: 3 },
      },
      {
        id: 'val_impact',
        label: 'Użyteczność i wpływ',
        description: 'Zmienianie czyjegoś świata na lepsze, sens poza sobą.',
        signalRole: 'declared',
        weights: { impact: 3 },
      },
      {
        id: 'val_peace',
        label: 'Spokój, prostota i bezpieczeństwo',
        description: 'Brak chronicznego stresu, stabilny grunt, oddech.',
        signalRole: 'declared',
        weights: { stability: 3 },
      },
      {
        id: 'val_curiosity',
        label: 'Ciekawość, rozwój i przygoda',
        description: 'Nowe doświadczenia, podróże, brak zastoju.',
        signalRole: 'declared',
        weights: { exploration: 3 },
      },
      {
        id: 'val_truth',
        label: 'Autentyczność i życie po swojemu',
        description:
          'Spójność między myślami, uczuciami i czynami — bez masek.',
        signalRole: 'declared',
        weights: { autonomy: 2, connection: 1 },
      },
      {
        id: 'val_vitality',
        label: 'Zdrowie, ciało i witalność',
        description: 'Energia fizyczna, sen, ruch, długowieczność.',
        signalRole: 'declared',
        weights: { stability: 2, autonomy: 1 },
      },
      {
        id: 'val_recognition',
        label: 'Uznanie, ambicja i duży kaliber',
        description: 'Bycie zauważonym za ponadprzeciętne rezultaty i skalę.',
        signalRole: 'declared',
        weights: { impact: 2, creation: 1 },
      },
      {
        id: 'val_community',
        label: 'Wspólnota i budowanie więzi',
        description:
          'Tworzenie grupy lub miejsca, do którego ludzie chcą należeć.',
        signalRole: 'declared',
        weights: { connection: 2, impact: 2 },
      },
      {
        id: 'val_beauty',
        label: 'Estetyka, sztuka i zachwyt',
        description: 'Otaczanie się pięknem, kulturą, naturą i wrażliwością.',
        signalRole: 'declared',
        weights: { creation: 2, exploration: 1 },
      },
      {
        id: 'val_wealth',
        label: 'Niezależność finansowa i obfitość',
        description:
          'Duży kapitał dający opcje i brak liczenia każdej złotówki.',
        signalRole: 'declared',
        weights: { stability: 2, autonomy: 2 },
      },
    ],
  },
  {
    id: 'q4_fc_calendar_scale',
    chapter: 4,
    type: 'forced-choice',
    signalRole: 'declared',
    prompt:
      'Który kompromis jesteś realnie gotów zaakceptować w najbliższych 3 latach?',
    optionA: {
      label:
        'Mniejsza skala i skromniejszy styl życia, ale kalendarz należy do mnie',
      detail:
        'Rezygnujesz z wyścigu o maksymalne zarobki i prestiż w zamian za kontrolę nad czasem.',
      weights: { autonomy: 3, stability: 1 },
    },
    optionB: {
      label:
        'Mniej wolnego czasu, ale grasz w lidze o dużym wpływie i zasobach',
      detail:
        'Godzisz się na intensywność i zobowiązania, bo stawka i skala naprawdę Cię kręcą.',
      weights: { impact: 3, creation: 1 },
    },
  },
  {
    id: 'q4_fc_quiet_public',
    chapter: 4,
    type: 'forced-choice',
    signalRole: 'declared',
    prompt: 'Co na końcu życia dałoby Ci głębszy spokój?',
    optionA: {
      label: 'Ciche, spełnione życie znane tylko garstce najbliższych',
      detail:
        'Zero parcia na rozpoznawalność — liczy się jakość codziennych chwil i relacji.',
      weights: { connection: 2, stability: 2 },
    },
    optionB: {
      label:
        'Świadomość, że odważyłem się wyjść przed szereg i zostawić widoczny ślad',
      detail:
        'Wolałbyś zaryzykować krytykę i potknięcia, niż przeżyć życie zbyt ostrożnie.',
      weights: { exploration: 2, impact: 2 },
    },
  },
  {
    id: 'q4_dilemma_work',
    chapter: 4,
    type: 'single-choice',
    prompt:
      'Dylemat: masz przed sobą cztery realne propozycje na najbliższe 2 lata. Którą wybierasz?',
    helper: 'Załóż, że każda z nich swobodnie pokrywa Twoje koszty życia.',
    options: [
      {
        id: 'craft_lab',
        label:
          'Mały, autonomiczny projekt, w którym budujesz coś własnymi rękami od A do Z',
        signalRole: 'declared',
        weights: { creation: 3, autonomy: 2 },
      },
      {
        id: 'mission_org',
        label:
          'Rola w organizacji rozwiązującej ważny problem społeczny lub ludzki',
        signalRole: 'declared',
        weights: { impact: 3, connection: 1 },
      },
      {
        id: 'calm_parttime',
        label:
          'Spokojna, przewidywalna praca na 3/4 etatu i mnóstwo czasu na bliskich oraz życie poza pracą',
        signalRole: 'declared',
        weights: { stability: 3, connection: 2 },
      },
      {
        id: 'nomad_experiments',
        label:
          'Dwa lata rotacji — nowe miasta, projekty i branże, bez jednego stałego toru',
        signalRole: 'declared',
        weights: { exploration: 3, autonomy: 2 },
      },
    ],
  },
  {
    id: 'q4_dilemma_buffer',
    chapter: 4,
    type: 'single-choice',
    prompt:
      'Gdybyś dostał 18 miesięcy pełnego bufora finansowego bez żadnych warunków — co zrobiłbyś w pierwszym kwartale?',
    options: [
      {
        id: 'rest_rebuild',
        label:
          'Najpierw wyciszyłbym głowę, naprawił zdrowie, sen i relacje, zanim podejmę kolejną decyzję',
        signalRole: 'declared',
        weights: { stability: 3, connection: 1 },
      },
      {
        id: 'build_own',
        label:
          'Zacząłbym budować własny produkt, firmę, książkę albo projekt, który od lat odkładam',
        signalRole: 'declared',
        weights: { creation: 3, autonomy: 2 },
      },
      {
        id: 'explore_world',
        label:
          'Wyjechałbym, uczył się zupełnie nowych rzeczy i rozmawiał z ludźmi z innych światów',
        signalRole: 'declared',
        weights: { exploration: 3 },
      },
      {
        id: 'mentor_serve',
        label:
          'Zaangażowałbym się w realną pomoc, edukację lub budowanie lokalnej społeczności',
        signalRole: 'declared',
        weights: { impact: 3, connection: 2 },
      },
    ],
  },
  {
    id: 'q4_values_alignment_scale',
    chapter: 4,
    type: 'scale',
    prompt:
      'Na ile Twój obecny zwykły tydzień naprawdę odzwierciedla 3 wartości, które wybrałeś przed chwilą?',
    min: 1,
    max: 7,
    minLabel: 'Kompletny rozjazd',
    maxLabel: 'Pełna spójność',
    metricKey: 'valuesAlignment',
  },
  {
    id: 'q4_open_regret_80',
    chapter: 4,
    type: 'open-text',
    prompt:
      'Wyobraź sobie, że masz 80 lat i patrzysz wstecz. Czego żałowałbyś najbardziej, gdybyś nigdy tego nie spróbował albo nie przeżył?',
    helper: 'Pytanie pogłębiające — krótka, szczera odpowiedź wystarczy.',
    placeholder:
      'Np. że nigdy nie spróbowałem zrobić czegoś na własnych zasadach / że pracowałem tyle, iż przegapiłem dorastanie dzieci / że nie pomieszkałem za granicą...',
    minLength: 10,
    optional: true,
  },

  // =========================================================================
  // ROZDZIAŁ V — PRACA, PIENIĄDZE I STYL DNIA (7 pytań)
  // =========================================================================
  {
    id: 'q5_work_role',
    chapter: 5,
    type: 'single-choice',
    prompt:
      'Jaką rolę praca zawodowa powinna grać w Twoim szczęściu — uczciwie, bez ideologii?',
    options: [
      {
        id: 'work_as_calling',
        label:
          'Główne źródło sensu — muszę czuć, że to, co robię zawodowo, ma znaczenie',
        signalRole: 'declared',
        weights: { impact: 2, creation: 2 },
      },
      {
        id: 'work_as_craft',
        label:
          'Pole do mistrzostwa i twórczej frajdy — lubię budować świetne rzeczy',
        signalRole: 'declared',
        weights: { creation: 3 },
      },
      {
        id: 'work_as_fuel',
        label:
          'Dobrze opłacane narzędzie — ma dawać spokój i finansować prawdziwe życie po godzinach',
        signalRole: 'declared',
        weights: { stability: 3, connection: 1 },
      },
      {
        id: 'work_as_freedom',
        label:
          'Wehikuł wolności — chcę projektować własne źródło dochodu, by odzyskać kontrolę nad czasem',
        signalRole: 'declared',
        weights: { autonomy: 3, exploration: 1 },
      },
    ],
  },
  {
    id: 'q5_day_rhythm',
    chapter: 5,
    type: 'single-choice',
    prompt: 'Jaki codzienny rytm działania najlepiej pasuje do Twojej natury?',
    options: [
      {
        id: 'deep_blocks',
        label:
          'Długie, nieprzerywane bloki głębokiego skupienia i minimum spotkań',
        signalRole: 'fuel',
        weights: { creation: 2, autonomy: 2 },
      },
      {
        id: 'people_variety',
        label:
          'Dynamiczny dzień pełen rozmów, ludzi, spotkań i zmieniających się spraw',
        signalRole: 'fuel',
        weights: { connection: 2, exploration: 2 },
      },
      {
        id: 'sprints_breaks',
        label:
          'Intensywne kilkutygodniowe sprinty przeplatane długim odpoczynkiem i resetem',
        signalRole: 'fuel',
        weights: { exploration: 2, autonomy: 2 },
      },
      {
        id: 'steady_predictable',
        label:
          'Stały, spokojny rytm z wyraźnym końcem pracy i nienaruszalnym czasem dla siebie',
        signalRole: 'fuel',
        weights: { stability: 3 },
      },
    ],
  },
  {
    id: 'q5_fc_money_peace',
    chapter: 5,
    type: 'forced-choice',
    signalRole: 'declared',
    prompt:
      'Jak ustawiasz suwak między pieniędzmi a spokojem w codziennym życiu?',
    optionA: {
      label: 'Wystarczająco dużo pieniędzy + dużo spokoju i wolnej głowy',
      detail:
        'Gdy podstawy i komfort są pokryte, wolisz kupić sobie czas i spokój niż wyższy status.',
      weights: { stability: 2, autonomy: 2 },
    },
    optionB: {
      label:
        'Wyraźnie wyższe dochody i ambicja, nawet za cenę większego napięcia',
      detail:
        'Pieniądze i skala gry dają Ci poczucie mocy, opcji i bezpieczeństwa w przyszłości.',
      weights: { impact: 2, exploration: 1, creation: 1 },
    },
  },
  {
    id: 'q5_work_killers',
    chapter: 5,
    type: 'multi-select',
    prompt:
      'Co w pracy albo codziennych obowiązkach najszybciej zabija Twoją motywację?',
    helper: 'Wybierz od 1 do 3 najgorszych dla Ciebie czynników.',
    minSelect: 1,
    maxSelect: 3,
    options: [
      {
        id: 'kill_micromanagement',
        label: 'Mikro-zarządzanie, sztywne procedury i brak zaufania',
        signalRole: 'work-killer',
        weights: { autonomy: 2 },
      },
      {
        id: 'kill_bullshit',
        label: 'Robienie rzeczy „do szuflady”, bez realnego sensu i odbiorcy',
        signalRole: 'work-killer',
        weights: { impact: 2 },
      },
      {
        id: 'kill_monotony',
        label: 'Powtarzalna rutyna bez nauki i nowych wyzwań',
        signalRole: 'work-killer',
        weights: { exploration: 2 },
      },
      {
        id: 'kill_chaos',
        label: 'Ciągły chaos, gaszenie pożarów i brak jasnych priorytetów',
        signalRole: 'work-killer',
        weights: { stability: 2 },
      },
      {
        id: 'kill_shallow_work',
        label:
          'Rozdrobnienie dnia na dziesiątki spotkań i powiadomień bez chwili głębi',
        signalRole: 'work-killer',
        weights: { creation: 2 },
      },
      {
        id: 'kill_cold_culture',
        label:
          'Toksyczna rywalizacja, polityka albo brak ludzkiego ciepła w zespole',
        signalRole: 'work-killer',
        weights: { connection: 2 },
      },
    ],
  },
  {
    id: 'q5_financial_scale',
    chapter: 5,
    type: 'scale',
    prompt: 'Jak oceniasz dziś swoje poczucie bezpieczeństwa finansowego?',
    helper:
      'Chodzi o Twoje realne odczucie spokoju, nie o porównywanie się z innymi.',
    min: 1,
    max: 10,
    minLabel: 'Ciągły stres o rachunki',
    maxLabel: 'Pełny spokój i poduszka bezpieczeństwa',
    metricKey: 'financialSafety',
  },
  {
    id: 'q5_open_tuesday',
    chapter: 5,
    type: 'open-text',
    prompt:
      'Opisz swój wymarzony, ale realistyczny zwykły wtorek za 3 lata — od pobudki aż do wieczora.',
    helper:
      'Pytanie kluczowe — nie opisuj wakacji na Bali, tylko zwykły dzień roboczy, po którym zasypiasz naprawdę zadowolony.',
    placeholder:
      'Np. budzę się bez budzika o 7:30, spokojna kawa, 4 godziny głębokiej pracy nad własnym produktem, trening w południe, po południu bez pośpiechu czas z bliskimi...',
    minLength: 10,
  },
  {
    id: 'q5_open_no_applause',
    chapter: 5,
    type: 'open-text',
    prompt:
      'Gdybyś miał pewność, że nikt nigdy się o tym nie dowie i nie dostaniesz za to żadnego poklasku ani statusu — na co przeznaczałbyś najwięcej swojego czasu?',
    helper:
      'Pytanie kluczowe — zdejmuje warstwę ego i zostawia czyste pragnienie.',
    placeholder:
      'Np. budowałbym małe użyteczne projekty, czytał, uczył się muzyki, spędzał długie poranki z rodziną, pomagał młodszym osobom...',
    minLength: 10,
  },

  // =========================================================================
  // ROZDZIAŁ VI — RELACJE I LUDZIE (6 pytań)
  // =========================================================================
  {
    id: 'q6_social_dose',
    chapter: 6,
    type: 'single-choice',
    prompt: 'Jaka dawka kontaktu z ludźmi w tygodniu realnie Cię ładuje?',
    options: [
      {
        id: 'mostly_solo',
        label:
          'Dużo ciszy i czasu w pojedynkę + 1–2 wybrane, bliskie spotkania w tygodniu',
        signalRole: 'fuel',
        weights: { autonomy: 2 },
      },
      {
        id: 'balanced_small',
        label:
          'Zrównoważony miks: codzienna bliskość z kilkoma zaufanymi osobami, bez tłumów',
        signalRole: 'fuel',
        weights: { connection: 2, stability: 1 },
      },
      {
        id: 'active_community',
        label:
          'Regularne bycie w grupie, wspólnocie lub zgranym zespole — samotność szybko mnie gasi',
        signalRole: 'fuel',
        weights: { connection: 3, impact: 1 },
      },
      {
        id: 'fresh_faces',
        label: 'Ciągłe poznawanie nowych, ciekawych ludzi z różnych środowisk',
        signalRole: 'fuel',
        weights: { exploration: 2, connection: 2 },
      },
    ],
  },
  {
    id: 'q6_relationship_scale',
    chapter: 6,
    type: 'scale',
    prompt:
      'Jak oceniasz dziś głębokość i jakość swoich najbliższych relacji (partner, rodzina, przyjaciele)?',
    min: 1,
    max: 10,
    minLabel: 'Czuję samotność / dystans',
    maxLabel: 'Mam głębokie, oparte na prawdzie więzi',
    metricKey: 'relationshipQuality',
  },
  {
    id: 'q6_fc_depth_breadth',
    chapter: 6,
    type: 'forced-choice',
    signalRole: 'fuel',
    prompt: 'Który model życia społecznego jest bardziej Twój?',
    optionA: {
      label: '2–3 bardzo głębokie, wieloletnie więzi',
      detail:
        'Wąski krąg ludzi, przed którymi nie musisz niczego udawać i możesz zadzwonić o 3 w nocy.',
      weights: { connection: 3, stability: 1 },
    },
    optionB: {
      label: 'Szeroka, żywa sieć znajomych i różnorodnych środowisk',
      detail:
        'Inspirujące rozmowy z wieloma osobami, wydarzenia, wymiana pomysłów i energia grupy.',
      weights: { exploration: 2, impact: 1, connection: 1 },
    },
  },
  {
    id: 'q6_relationship_gaps',
    chapter: 6,
    type: 'multi-select',
    prompt: 'Czego dziś najbardziej brakuje Ci w relacjach z ludźmi?',
    helper: 'Wybierz od 1 do 3 opcji.',
    minSelect: 1,
    maxSelect: 3,
    options: [
      {
        id: 'gap_depth',
        label:
          'Prawdziwej głębi — rozmów o tym, co ważne, zamiast powierzchownej gadki',
        signalRole: 'relationship-gap',
      },
      {
        id: 'gap_peers',
        label: 'Ludzi o podobnych ambicjach, wartościach lub sposobie myślenia',
        signalRole: 'relationship-gap',
      },
      {
        id: 'gap_time',
        label: 'Spokojnego, niespiesznego czasu dla osób, które już kocham',
        signalRole: 'relationship-gap',
      },
      {
        id: 'gap_boundaries',
        label: 'Zdrowych granic — często dopasowuję się kosztem siebie',
        signalRole: 'relationship-gap',
      },
      {
        id: 'gap_closeness',
        label:
          'Bliskiej relacji partnerskiej lub poczucia bycia naprawdę wybranym',
        signalRole: 'relationship-gap',
      },
      {
        id: 'gap_none',
        label: 'Relacje są u mnie mocne — problem leży w innych obszarach',
        signalRole: 'relationship-gap',
      },
    ],
  },
  {
    id: 'q6_open_no_mask',
    chapter: 6,
    type: 'open-text',
    prompt:
      'Przy jakich ludziach (lub jakich cechach ludzi) czujesz, że możesz całkowicie zdjąć maskę i odetchnąć?',
    helper:
      'Pytanie pogłębiające — pomaga precyzyjnie nazwać, jakiego środowiska potrzebujesz.',
    placeholder:
      'Np. przy osobach bezpośrednich, bez zadęcia i udawania sukcesu, z którymi można pośmiać się z własnych wpadek i pogadać o pomysłach...',
    minLength: 10,
    optional: true,
  },
  {
    id: 'q6_social_pressure_scale',
    chapter: 6,
    type: 'scale',
    prompt:
      'Jak silnie w ważnych decyzjach życiowych kierujesz się tym, jak ocenią Cię inni?',
    helper:
      'Bądź brutalnie szczery — to jedno z najważniejszych pytań w całym teście.',
    min: 1,
    max: 7,
    minLabel: 'Prawie w ogóle mnie to nie hamuje',
    maxLabel: 'Bardzo silnie filtruję decyzje przez ocenę innych',
    metricKey: 'socialPressure',
  },

  // =========================================================================
  // ROZDZIAŁ VII — CIEŃ, LĘKI I ANTY-WIZJA (7 pytań)
  // =========================================================================
  {
    id: 'q7_drains',
    chapter: 7,
    type: 'multi-select',
    prompt:
      'Które „wampiry energetyczne” najbardziej wysysają dziś sens z Twojego tygodnia?',
    helper: 'Wybierz od 1 do 3 najsilniejszych źródeł drenażu.',
    minSelect: 1,
    maxSelect: 3,
    options: [
      {
        id: 'drain_meaningless_work',
        label:
          'Praca lub zadania, w których nie widzę realnego efektu ani sensu',
        signalRole: 'drain',
      },
      {
        id: 'drain_no_control',
        label: 'Brak wpływu na decyzje i cudzy kalendarz rządzący moim dniem',
        signalRole: 'drain',
      },
      {
        id: 'drain_expectations',
        label:
          'Życie pod oczekiwania rodziny, otoczenia lub wizerunku „człowieka sukcesu”',
        signalRole: 'drain',
      },
      {
        id: 'drain_isolation',
        label:
          'Poczucie samotności lub powierzchownych relacji mimo ludzi wokół',
        signalRole: 'drain',
      },
      {
        id: 'drain_noise',
        label: 'Ciągły hałas informacyjny, scrollowanie i brak mentalnej ciszy',
        signalRole: 'drain',
      },
      {
        id: 'drain_perfectionism',
        label:
          'Perfekcjonizm i analizowanie w kółko bez przechodzenia do działania',
        signalRole: 'drain',
      },
      {
        id: 'drain_money_stress',
        label:
          'Napięcie finansowe lub lęk o utratę wypracowanego poziomu życia',
        signalRole: 'drain',
      },
      {
        id: 'drain_stagnation',
        label:
          'Poczucie zastoju — każdy miesiąc wygląda identycznie jak poprzedni',
        signalRole: 'drain',
      },
    ],
  },
  {
    id: 'q7_change_reaction',
    chapter: 7,
    type: 'single-choice',
    prompt:
      'Kiedy poważnie myślisz o przestawieniu swojego życia na bardziej własne tory — jaka myśl blokująca pojawia się jako pierwsza?',
    options: [
      {
        id: 'fear_loss',
        label:
          '„Stracę bezpieczeństwo i stabilność, na które tak długo pracowałem”',
      },
      {
        id: 'fear_judgment',
        label:
          '„Zawiodę bliskich albo ludzie pomyślą, że zgłupiałem / cofnąłem się”',
      },
      {
        id: 'fear_wrong_choice',
        label: '„A jeśli wybiorę złą drogę i zmarnuję kolejne lata?”',
      },
      {
        id: 'fear_no_energy',
        label:
          '„Nawet gdybym wiedział co robić, nie mam teraz siły zaczynać od nowa”',
      },
    ],
  },
  {
    id: 'q7_fc_risk_certainty',
    chapter: 7,
    type: 'forced-choice',
    signalRole: 'declared',
    prompt: 'Jak naturalnie podchodzisz do dużych decyzji w niepewności?',
    optionA: {
      label: 'Wolę ruszyć z niepełnym planem i korygować kurs w locie',
      detail:
        'Działanie daje Ci najwięcej informacji; stania w miejscu boisz się bardziej niż pomyłki.',
      weights: { exploration: 2, autonomy: 2 },
    },
    optionB: {
      label: 'Wolę dobrze przemyśleć, zabezpieczyć tyły i dopiero wykonać ruch',
      detail:
        'Rozwaga i solidny plan dają Ci spokój — nie lubisz palić mostów bez poduszki.',
      weights: { stability: 3 },
    },
  },
  {
    id: 'q7_readiness_scale',
    chapter: 7,
    type: 'scale',
    prompt:
      'Jaka jest dziś Twoja realna gotowość na przejściowy dyskomfort w imię zmiany w najbliższych 6 miesiącach?',
    min: 1,
    max: 10,
    minLabel: 'Najpierw potrzebuję regeneracji i spokoju',
    maxLabel: 'Jestem gotów na odważny zwrot',
    metricKey: 'changeReadiness',
  },
  {
    id: 'q7_open_sunk_cost',
    chapter: 7,
    type: 'open-text',
    prompt:
      'Co w Twoim obecnym życiu zabiera Ci najwięcej energii, a utrzymujesz to już głównie z przyzwyczajenia, lęku lub poczucia winy?',
    helper:
      'Pytanie kluczowe — może to być rola, projekt, relacja, styl życia albo wewnętrzny standard.',
    placeholder:
      'Np. rola pełna spotkań statusowych, której nie znoszę, ale dobrze płaci i wygląda dobrze w CV / zobowiązania z poczucia obowiązku...',
    minLength: 10,
  },
  {
    id: 'q7_open_antivision',
    chapter: 7,
    type: 'open-text',
    prompt:
      'Twoja „anty-wizja”: jak absolutnie NIE chcesz, żeby wyglądało Twoje życie za 5 lat?',
    helper:
      'Pytanie kluczowe — ludzie często lepiej wiedzą, czego nie chcą, i to jest potężny materiał na listę „Czego masz unikać”.',
    placeholder:
      'Np. że za 5 lat dalej siedzę w tej samej rutynie, zmęczony w poniedziałek rano, odkładając własne pomysły „na kiedyś” i bez czasu na zdrowie i bliskich...',
    minLength: 10,
  },
  {
    id: 'q7_open_truth',
    chapter: 7,
    type: 'open-text',
    prompt:
      'Na sam koniec: jaka jest jedna prawda o Tobie lub Twoim życiu, którą podskórnie wiesz już od dawna, ale nadal odkładasz jej nazwanie na głos?',
    helper:
      'Pytanie pogłębiające — ostatnia szansa na pełną szczerość przed wygenerowaniem Master Promptu.',
    placeholder: 'Napisz bez cenzury — nikt poza Tobą tego nie przeczyta...',
    minLength: 10,
    optional: true,
  },
];

export const DEMO_ANSWERS: AnswersMap = {
  q1_name: { kind: 'short-text', text: 'Krystian' },
  q1_intent: { kind: 'single-choice', value: 'empty_despite_ok' },
  q1_stage: { kind: 'single-choice', value: 'building' },
  q1_meaning_scale: { kind: 'scale', value: 5 },
  q1_agency_scale: { kind: 'scale', value: 3 },
  q1_open_friction: {
    kind: 'open-text',
    text: 'Czuję, że większość tygodnia oddaję na cudze priorytety i spotkania, a na własne budowanie zostają mi tylko resztki energii późnym wieczorem.',
  },
  q2_energizers: {
    kind: 'multi-select',
    values: ['deep_craft', 'unstructured_day', 'tinkering_ideas'],
  },
  q2_fc_autonomy_connection: { kind: 'forced-choice', choice: 'A' },
  q2_fc_creation_exploration: { kind: 'forced-choice', choice: 'A' },
  q2_fc_impact_creation: { kind: 'forced-choice', choice: 'B' },
  q2_fc_stability_exploration: { kind: 'forced-choice', choice: 'B' },
  q2_flow_scale: { kind: 'scale', value: 3 },
  q2_open_flow: {
    kind: 'open-text',
    text: 'Kiedy w sobotę siadłem sam w ciszy i przez 5 godzin prototypowałem małe narzędzie od zera — bez spotkań, bez raportowania, czysta frajda z budowania.',
  },
  q2_open_envy: {
    kind: 'open-text',
    text: 'Znajomemu, który zrezygnował z wysokiego etatu i tworzy niezależne produkty. Nie zazdroszczę mu pieniędzy, tylko tego, że poniedziałki należą do niego.',
  },
  q3_open_childhood: {
    kind: 'open-text',
    text: 'Godzinami budowałem własne konstrukcje, rozkładałem elektronikę i tworzyłem małe gry oraz strony internetowe bez żadnej zachęty z zewnątrz.',
  },
  q3_help_requests: {
    kind: 'multi-select',
    values: ['help_solve_complex', 'help_ideas', 'help_decide'],
  },
  q3_open_easy: {
    kind: 'open-text',
    text: 'Szybkie zamienianie mglistego pomysłu w działający prototyp i oddzielanie rzeczy naprawdę istotnych od zbędnego szumu.',
  },
  q3_fc_zero_improve: { kind: 'forced-choice', choice: 'A' },
  q3_fc_concrete_people: { kind: 'forced-choice', choice: 'A' },
  q3_talent_scale: { kind: 'scale', value: 3 },
  q3_open_two_hours: {
    kind: 'open-text',
    text: 'O projektowaniu narzędzi, które realnie upraszczają ludziom życie, o technologii i o tym, jak budować niezależność bez wypalenia.',
  },
  q4_core_values: {
    kind: 'multi-select',
    values: ['val_autonomy', 'val_mastery', 'val_connection'],
  },
  q4_fc_calendar_scale: { kind: 'forced-choice', choice: 'A' },
  q4_fc_quiet_public: { kind: 'forced-choice', choice: 'B' },
  q4_dilemma_work: { kind: 'single-choice', value: 'craft_lab' },
  q4_dilemma_buffer: { kind: 'single-choice', value: 'build_own' },
  q4_values_alignment_scale: { kind: 'scale', value: 3 },
  q4_open_regret_80: {
    kind: 'open-text',
    text: 'Że całe życie budowałem cudze wizje ze strachu przed chwilową niepewnością i nigdy nie dałem pełnej szansy własnym pomysłom.',
  },
  q5_work_role: { kind: 'single-choice', value: 'work_as_freedom' },
  q5_day_rhythm: { kind: 'single-choice', value: 'deep_blocks' },
  q5_fc_money_peace: { kind: 'forced-choice', choice: 'A' },
  q5_work_killers: {
    kind: 'multi-select',
    values: ['kill_micromanagement', 'kill_bullshit', 'kill_shallow_work'],
  },
  q5_financial_scale: { kind: 'scale', value: 7 },
  q5_open_tuesday: {
    kind: 'open-text',
    text: 'Pobudka bez pośpiechu o 7:30, kawa, 4 godziny głębokiego budowania własnego projektu bez spotkań, w południe ruch lub siłownia, popołudnie na spokojne rozmowy i czas z bliskimi bez sprawdzania Slacka.',
  },
  q5_open_no_applause: {
    kind: 'open-text',
    text: 'Tworzyłbym użyteczne małe produkty open source, czytał, uczył się nowych rzeczy w swoim tempie i spędzał spokojny czas z najbliższymi.',
  },
  q6_social_dose: { kind: 'single-choice', value: 'mostly_solo' },
  q6_relationship_scale: { kind: 'scale', value: 6 },
  q6_fc_depth_breadth: { kind: 'forced-choice', choice: 'A' },
  q6_relationship_gaps: {
    kind: 'multi-select',
    values: ['gap_peers', 'gap_time'],
  },
  q6_open_no_mask: {
    kind: 'open-text',
    text: 'Przy osobach konkretnych, szczerych i ciekawych świata, które nie grają w wyścig o status.',
  },
  q6_social_pressure_scale: { kind: 'scale', value: 5 },
  q7_drains: {
    kind: 'multi-select',
    values: [
      'drain_meaningless_work',
      'drain_no_control',
      'drain_expectations',
    ],
  },
  q7_change_reaction: { kind: 'single-choice', value: 'fear_loss' },
  q7_fc_risk_certainty: { kind: 'forced-choice', choice: 'A' },
  q7_readiness_scale: { kind: 'scale', value: 7 },
  q7_open_sunk_cost: {
    kind: 'open-text',
    text: 'Utrzymuję tempo i rolę pełną spotkań statusowych głównie ze strachu, że po zmianie spadnie mi komfort finansowy i otoczenie uzna to za krok w tył.',
  },
  q7_open_antivision: {
    kind: 'open-text',
    text: 'Nie chcę za 5 lat budzić się w poniedziałek z ciężarem w brzuchu, patrzeć w kalendarz pełen bezsensownych spotkań i powtarzać sobie, że „kiedyś” zacznę robić coś po swojemu.',
  },
  q7_open_truth: {
    kind: 'open-text',
    text: 'Już dawno wiem, że bezpieczeństwo finansowe jest u mnie wystarczające, a prawdziwym hamulcem jest przyzwyczajenie i lęk przed tym, co powiedzą inni.',
  },
};
