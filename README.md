# Kompas

**Wielki, jednorazowy test kierunku i sensu życia (48 pytań w 7 rozdziałach) — 100% Local-First, Open Source (MIT).**

Live: **[kompas.krystianfrydryk.pl](https://kompas.krystianfrydryk.pl)**

Kompas prowadzi użytkownika przez głęboki, przekrojowy audyt całego życia (energia i Flow, przeszłość i talenty, brutalny filtr wartości, codzienność i pieniądze, relacje oraz cienie/anty-wizja), liczy deterministyczny profil na 6 osiach (_Realne paliwo_ kontra _Deklarowane wartości_) i buduje **jeden dopracowany Master Prompt** do wklejenia w własnego **ChatGPT, Claude lub Gemini**.

## Dlaczego Local-First + własny model AI (BYO-LLM)?

1. **Lokalny zapis bez konta** — Kompas przechowuje i przetwarza odpowiedzi w przeglądarce. Kod jest otwarty, więc każdy może to zweryfikować.
2. **Pamięć Twojego własnego czatu** — Master Prompt zawiera opcję konfrontacji wyników testu z tym, co Twój ChatGPT / Claude / Gemini już o Tobie pamięta z wcześniejszych rozmów.
3. **Konkretny, bezpośredni werdykt po imieniu** — prompt wymusza jasny list zamiast generycznego horoskopu: _„[Imię], Twoim sensem w życiu jest…”_, co robić jak najczęściej, czego unikać przede wszystkim, 2–3 ukryte sprzeczności oraz listę TO-DO na 14 dni.
4. **Kapsuła powrotu (`.json`)** — możesz pobrać jeden plik z całą sesją i wgrać go z powrotem za kilka miesięcy na dowolnym urządzeniu bez zakładania konta.

Wersja hostowana na Vercel używa [Speed Insights](https://vercel.com/docs/speed-insights/privacy-policy) do pomiaru wydajności strony. Kompas usuwa parametry i fragmenty z adresów URL przekazywanych w pomiarach. Odpowiedzi oraz wygenerowany Master Prompt są przetwarzane lokalnie.

## Struktura testu (7 rozdziałów · 48 pytań)

Test wykorzystuje 5 głównych formatów pytań (wybór z listy, multiselect z limitem, pojedynki „wolisz X czy Y”, skale 1–7 / 1–10, pytania otwarte z opcjonalnym dyktowaniem głosowym) + imię użytkownika:

1. **Punkt zero** (6 pytań) — imię, kontekst, poczucie sensu i sprawczości.
2. **Paliwo i Flow** (8 pytań) — realne źródła energii, pojedynki osi, Flow i zdrowa zazdrość.
3. **Przeszłość i talenty** (7 pytań) — dziecięce ślady, naturalne predyspozycje i to, co przychodzi lekko.
4. **Brutalny filtr wartości** (7 pytań) — wybór dokładnie 3 z 12 wartości, trudne dylematy i spójność tygodnia.
5. **Praca, pieniądze i styl dnia** (7 pytań) — rola pracy, rytm dnia, zabójcy motywacji i wymarzony zwykły wtorek.
6. **Relacje i ludzie** (6 pytań) — dawka kontaktu, jakość więzi, braki i presja cudzej oceny.
7. **Cień, lęki i anty-wizja** (7 pytań) — wampiry energetyczne, koszty utopione i czego absolutnie nie chcesz za 5 lat.

> **Ważna granica:** Kompas jest narzędziem do autorefleksji i porządkowania decyzji — nie zastępuje psychoterapii ani pomocy kryzysowej. Aplikacja zawiera lokalny guardrail (`src/lib/safety.ts`), który po wykryciu wyraźnych sygnałów kryzysu zatrzymuje test i wyświetla bezpłatne polskie numery wsparcia.

## Uruchomienie lokalne

Wymagania: Node.js `>= 26.14.0` i `pnpm`.

```sh
pnpm install
pnpm dev
```

Aplikacja uruchomi się pod `http://localhost:3000` (bez żadnych zmiennych `.env`).
Aby od razu obejrzeć ekran finałowy i Master Prompt na pełnym 48-pytaniowym profilu demo, wejdź na `/test?demo=1`.

`pnpm build` generuje pliki do statycznego hostingu w katalogu `out/`.

## Kontrola jakości

```sh
pnpm run typecheck
pnpm run lint
pnpm run format:check
pnpm run test
pnpm run knip
pnpm run build
```

## Jak współtworzyć pytania lub prompt?

Największa wartość tego projektu siedzi w samych pytaniach, wagach osi i konstrukcji Master Promptu — są one czysto oddzielone od warstwy UI:

- `src/lib/dimensions.ts` — definicje 6 osi psychologicznych.
- `src/lib/questions.ts` — kompletna baza 48 pytań i profil demo.
- `src/lib/scoring.ts` — silnik scoringu (_Paliwo vs Deklaracje_) i reguły wykrywania napięć.
- `src/lib/prompt-builder.ts` — szablon Master Promptu i 3 warianty tonu.

Zobacz [CONTRIBUTING.md](CONTRIBUTING.md), zanim otworzysz Pull Request.

## Licencja

[MIT](LICENSE) © 2026 Krystian Frydryk
