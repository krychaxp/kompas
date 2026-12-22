# AGENTS.md — Kompas

## Overview

**Kompas** (`https://kompas.krystianfrydryk.pl`, repo `krychaxp/kompas`) is a 100% local-first, open-source (MIT) 48-question life direction and meaning assessment built with Next.js App Router, React 19, TypeScript strict, Tailwind CSS v4, and Zod v4.

The app runs completely client-side with zero backend database and zero required `.env` variables. It produces a visual DNA summary card, a structured **Master Prompt** for external LLMs (ChatGPT / Claude / Gemini) requesting a direct personal verdict by name, and an exportable/importable `.json` Capsule.

## Architecture

- `src/lib/dimensions.ts` — 6 core psychological axes (`autonomy`, `creation`, `connection`, `impact`, `exploration`, `stability`).
- `src/lib/types.ts` — strict discriminated unions & Zod v4 schemas (`StoredSessionV2`, `CapsuleFileV2`, `ScoringProfile`).
- `src/lib/questions.ts` — 48 questions across 7 chapters + `DEMO_ANSWERS`.
- `src/lib/scoring.ts` — deterministic scoring (`fuelScores` vs `declaredScores`), 9 calibration metrics, tension detection, chapter progress helpers.
- `src/lib/prompt-builder.ts` — Master Prompt generator with tone presets and chat memory / follow-up toggles.
- `src/lib/capsule.ts` — `.json` Capsule serializer/validator (with crisis re-check) and safe `< 1500`-char `mailto:` generator.
- `src/lib/safety.ts` — Unicode-aware Polish/English crisis guardrail.
- `src/lib/storage.ts` — versioned `localStorage` (`kompas_sensu:session:v2`) with `useSyncExternalStore` support.
- `src/components/test/` — 7-chapter runner, 6 input components, chapter drawer, transition insight cards, crisis screen.
- `src/components/summary/` — DNA summary card, SVG radar chart, Master Prompt panel, Capsule export/import panel.

## Conventions & Quality Checks

- Package manager: `pnpm` only.
- Strict TypeScript: no `any`, no `@ts-ignore`, avoid `as` casts.
- Keep `src/lib/*` pure and UI-free so a future hybrid mode (optional server-side verdict generation) can consume `ScoringProfile` and `AnswersMap` directly.
- Verify every change with:

```sh
pnpm run typecheck && pnpm run lint && pnpm run format:check && pnpm run test && pnpm run knip && pnpm run build
```
