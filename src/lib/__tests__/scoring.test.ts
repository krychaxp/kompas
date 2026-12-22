import { describe, expect, it } from 'vitest';
import { DEMO_ANSWERS, TEST_QUESTIONS } from '@/lib/questions';
import {
  computeScoringProfile,
  getChapterProgressList,
  isQuestionAnswered,
  isTestComplete,
} from '@/lib/scoring';
import type { AnswersMap } from '@/lib/types';

describe('TEST_QUESTIONS structure', () => {
  it('contains exactly 48 unique questions across all 7 chapters and all 6 input types', () => {
    expect(TEST_QUESTIONS).toHaveLength(48);

    const ids = TEST_QUESTIONS.map((q) => q.id);
    expect(new Set(ids).size).toBe(48);

    const countsByChapter = new Map<number, number>();
    const types = new Set<string>();
    for (const q of TEST_QUESTIONS) {
      countsByChapter.set(q.chapter, (countsByChapter.get(q.chapter) ?? 0) + 1);
      types.add(q.type);
    }

    expect(countsByChapter.get(1)).toBe(6);
    expect(countsByChapter.get(2)).toBe(8);
    expect(countsByChapter.get(3)).toBe(7);
    expect(countsByChapter.get(4)).toBe(7);
    expect(countsByChapter.get(5)).toBe(7);
    expect(countsByChapter.get(6)).toBe(6);
    expect(countsByChapter.get(7)).toBe(7);

    expect(types).toEqual(
      new Set([
        'short-text',
        'single-choice',
        'multi-select',
        'forced-choice',
        'scale',
        'open-text',
      ])
    );
  });

  it('completes the entire 48-question test with DEMO_ANSWERS', () => {
    expect(isTestComplete(DEMO_ANSWERS)).toBe(true);
    const chapters = getChapterProgressList(DEMO_ANSWERS);
    expect(chapters).toHaveLength(7);
    expect(chapters.every((c) => c.isComplete)).toBe(true);
  });
});

describe('computeScoringProfile', () => {
  it('computes user name, top axes, all 9 metrics, and structural tensions for DEMO_ANSWERS', () => {
    const profile = computeScoringProfile(DEMO_ANSWERS);

    expect(profile.userName).toBe('Krystian');
    expect(profile.rankedDimensions.slice(0, 2)).toEqual(
      expect.arrayContaining(['autonomy', 'creation'])
    );
    expect(profile.metrics.meaningBaseline).toBe(5);
    expect(profile.metrics.talentUsage).toBe(3);
    expect(profile.metrics.valuesAlignment).toBe(3);
    expect(profile.metrics.financialSafety).toBe(7);
    expect(profile.metrics.relationshipQuality).toBe(6);
    expect(profile.selectedValues).toHaveLength(3);
    expect(profile.selectedTalents).toHaveLength(3);
    expect(profile.selectedWorkKillers).toHaveLength(3);
    expect(profile.openResponses.length).toBeGreaterThanOrEqual(10);

    const tensionIds = profile.tensions.map((t) => t.id);
    expect(tensionIds).toContain('autonomy_vs_approval');
    expect(tensionIds).toContain('values_week_gap');
  });

  it('detects declared vs behavioral fuel divergence and relationship deficit', () => {
    const answers: AnswersMap = {
      q1_name: { kind: 'short-text', text: 'Anna' },
      q2_energizers: {
        kind: 'multi-select',
        values: ['unstructured_day', 'new_territory', 'tinkering_ideas'],
      },
      q2_fc_autonomy_connection: { kind: 'forced-choice', choice: 'A' },
      q2_fc_creation_exploration: { kind: 'forced-choice', choice: 'B' },
      q2_fc_stability_exploration: { kind: 'forced-choice', choice: 'B' },
      q4_core_values: {
        kind: 'multi-select',
        values: ['val_peace', 'val_connection', 'val_community'],
      },
      q4_dilemma_work: { kind: 'single-choice', value: 'calm_parttime' },
      q4_dilemma_buffer: { kind: 'single-choice', value: 'rest_rebuild' },
      q6_relationship_scale: { kind: 'scale', value: 3 },
      q6_social_dose: { kind: 'single-choice', value: 'active_community' },
      q6_fc_depth_breadth: { kind: 'forced-choice', choice: 'A' },
    };

    const profile = computeScoringProfile(answers);
    expect(profile.userName).toBe('Anna');
    expect(profile.fuelScores.exploration).toBeGreaterThan(
      profile.declaredScores.exploration + 24
    );
    expect(profile.tensions.some((t) => t.id.startsWith('gap_'))).toBe(true);
  });
});

describe('isQuestionAnswered', () => {
  it('enforces exact 3 selections for brutal values filter and allows skipping optional open questions', () => {
    const valuesQ = TEST_QUESTIONS.find((q) => q.id === 'q4_core_values');
    const optionalOpenQ = TEST_QUESTIONS.find(
      (q) => q.id === 'q3_open_childhood'
    );
    const requiredOpenQ = TEST_QUESTIONS.find(
      (q) => q.id === 'q5_open_tuesday'
    );

    expect(valuesQ).toBeDefined();
    expect(optionalOpenQ).toBeDefined();
    expect(requiredOpenQ).toBeDefined();
    if (!valuesQ || !optionalOpenQ || !requiredOpenQ) return;

    expect(
      isQuestionAnswered(valuesQ, {
        kind: 'multi-select',
        values: ['val_autonomy', 'val_mastery'],
      })
    ).toBe(false);
    expect(
      isQuestionAnswered(valuesQ, {
        kind: 'multi-select',
        values: ['val_autonomy', 'val_mastery', 'val_connection'],
      })
    ).toBe(true);

    expect(isQuestionAnswered(optionalOpenQ, undefined)).toBe(true);
    expect(
      isQuestionAnswered(requiredOpenQ, { kind: 'open-text', text: 'krótko' })
    ).toBe(false);
    expect(
      isQuestionAnswered(requiredOpenQ, {
        kind: 'open-text',
        text: 'Spokojny poranek i 4 godziny głębokiego budowania.',
      })
    ).toBe(true);
  });
});
