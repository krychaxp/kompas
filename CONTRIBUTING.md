# Contributing

Use the Node.js and pnpm versions specified in [package.json](package.json). Run `pnpm install --frozen-lockfile` and `pnpm dev` to start Kompas locally (no environment variables or external services required).

## Before opening a pull request

Run the full local quality gate:

```sh
pnpm run typecheck
pnpm run lint
pnpm run format:check
pnpm run test
pnpm run knip
pnpm run build
```

## Improving questions, scoring, or the Master Prompt

Content and scoring logic live in clean, UI-free modules under `src/lib/`:

- `src/lib/questions.ts` — the 48 questions across 7 chapters (`DEMO_ANSWERS` must stay in sync with every required question).
- `src/lib/scoring.ts` — deterministic 6-axis scoring (`fuelScores` vs `declaredScores`) and tension detectors.
- `src/lib/prompt-builder.ts` — Master Prompt structure and tone presets.
- `src/lib/capsule.ts` — `.json` Capsule validation and safe `mailto:` builder.

When changing questions, weights, or prompt rules, update or add Vitest unit tests under `src/lib/__tests__/`.

## Commit style

Use descriptive Conventional Commits in English, e.g. `feat(questions): add childhood curiosity prompt in chapter 3` or `fix(capsule): guard mailto length for long names`.

## Public repository hygiene

Protect `master` with pull requests and the CI quality check. Enable private vulnerability reporting, secret scanning with push protection, and Dependabot alerts.
