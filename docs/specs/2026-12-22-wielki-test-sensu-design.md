# Design: Kompas — Wielki Test Sensu (Local-First + Master Prompt)

- **Data:** 2026-12-22
- **Status:** Zatwierdzony
- **Nazwa i domena:** Kompas · `https://kompas.krystianfrydryk.pl`
- **Repozytorium (Open Source, MIT):** `https://github.com/krychaxp/kompas`
- **Hosting:** Vercel (`https://vercel.com/krystian-frydryk`)

## 1. Intencja i cel

**Kompas** to darmowy, otwartoźródłowy i w 100% lokalny (Local-First) jednorazowy test kierunku i sensu życia dla każdego. Zamiast płytkich afirmacji, codziennych streakaów i chłodnego dashboardu z kilkoma asekuracyjnymi hipotezami, prowadzi użytkownika przez **48 przemyślanych pytań w 7 rozdziałach** (ok. 25–40 min, z możliwością robienia na raty) i tworzy jeden dopracowany **Master Prompt** gotowy do wklejenia do własnego **ChatGPT, Claude lub Gemini**.

Docelowy format odpowiedzi z modelu użytkownika to **osobisty, bezpośredni list-werdykt po imieniu**:

- `"[Imię], Twoim sensem w życiu jest..."` (jeden wyraźny rdzeń kierunku zamiast trzech rozmytych opcji),
- **Za czym masz podążać (rób to jak najczęściej)**,
- **Czego masz unikać przede wszystkim (unikaj jak najczęściej)**,
- **2–3 ukryte sprzeczności** (poparte liczbami z testu, cytatami użytkownika i pamięcią jego czatu),
- **Konkretna checklista TO-DO na start (14 dni)**.

Architektura danych (`ScoringProfile`, `AnswersMap`, `buildMasterPrompt`) jest czysto odseparowana od UI, co zostawia proste gniazdo pod przyszłą **Opcję 3** (opcjonalne wygenerowanie tego samego listu-werdyktu bezpośrednio w aplikacji przez API AI).

## 2. Wybrane podejście i decyzje

- **Podejście 1 (100% Local-First + Kapsuła powrotu):** zero baz danych, zero kont, zero płatnych API i zero trackingu. Wszystko zapisuje się lokalnie w `localStorage` (`kompas_sensu:session:v2`).
- **Powrót po 2 miesiącach:** eksport i import **Kapsuły (.json)** z pełną walidacją Zod (przeliczającej deterministycznie profil i uruchamiającej `detectCrisisSignals` przy wczytaniu), pobieranie gotowego prompta jako `.txt`, oraz przycisk `mailto:` mieszczący się bezpiecznie poniżej limitu 1500 znaków po zakodowaniu URL.
- **Stack i konwencje open source:** Next.js 16 (App Router), React 19, TypeScript strict (`noUncheckedIndexedAccess`), Tailwind CSS v4 (`@theme`), Zod v4, Vitest, `oxlint`, `oxfmt`, `knip`, `pnpm`, licencja MIT, GitHub Actions CI + Dependabot + szablony PR/Issues.

## 3. Struktura testu: 7 rozdziałów (48 pytań)

Wszystkie 5 głównych typów pytań (`single-choice`, `multi-select`, `forced-choice`, `scale` 1–7 i 1–10, `open-text`) + pole `short-text` na imię w Rozdziale 1:

1. **Punkt zero** (6 pytań): imię, powód testu, przestrzeń ograniczeń, sens (1–10), sprawczość (1–7), co dziś najbardziej uwiera.
2. **Paliwo i Flow** (8 pytań): źródła żywej energii (1–3), 4 pojedynki X czy Y, częstość Flow (1–7), konkretna sytuacja Flow, zdrowa zazdrość.
3. **Przeszłość i talenty** (7 pytań): fascynacje z dzieciństwa/młodości, w czym inni proszą o pomoc (1–3), co przychodzi łatwiej niż innym, 2 pojedynki X czy Y (od zera vs ulepszanie; konkret vs idee/ludzie), wykorzystanie talentów (1–7), temat na 2h rozmowy.
4. **Brutalny filtr wartości** (7 pytań): dokładnie 3 wartości z 12, 2 pojedynki o kompromisy, dylemat 4 propozycji, dylemat 18 mies. bufora, spójność tygodnia z wartościami (1–7), czego żałowałbyś w wieku 80 lat.
5. **Praca, pieniądze i styl dnia** (7 pytań): rola pracy, preferowany rytm dnia, spokój za mniej vs wysokie dochody i napięcie, zabójcy motywacji (1–3), bezpieczeństwo finansowe (1–10), wymarzony zwykły wtorek za 3 lata, działanie bez poklasku.
6. **Relacje i ludzie** (6 pytań): optymalna dawka kontaktu, jakość bliskich relacji (1–10), 2–3 głębokie więzi vs szeroka sieć, braki w relacjach (1–3), przy kim zdejmujesz maskę, wpływ oceny innych (1–7).
7. **Cień, lęki i anty-wizja** (7 pytań): główne wampiry energetyczne (1–3), pierwsza myśl blokująca zmianę, ryzyko vs czekanie na pewność, gotowość na dyskomfort (1–10), koszt utopiony, anty-wizja za 5 lat, jedna odkładana prawda o sobie.

Pytania zamknięte + imię + 6 kluczowych pytań otwartych (Flow, zazdrość, wymarzony wtorek, działanie bez poklasku, koszt utopiony, anty-wizja) są wymagane; pozostałe pytania otwarte są pogłębiające (opcjonalne z przyciskiem „Pomiń to pytanie”).

## 4. Bezpieczeństwo

Deterministyczny `detectCrisisSignals` (Unicode-aware regexy PL/EN) sprawdza odpowiedzi otwarte w czasie rzeczywistym i przy wczytaniu Kapsuły `.json`. W razie wykrycia wyraźnych sygnałów kryzysu/autoagresji zatrzymuje test i pokazuje spokojny ekran z polskimi numerami wsparcia (`116 123`, `800 70 2222`, `116 111`, `112`).
