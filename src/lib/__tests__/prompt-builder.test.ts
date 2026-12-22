import { describe, expect, it } from 'vitest';
import { buildMasterPrompt, estimateTokenCount } from '@/lib/prompt-builder';
import { DEMO_ANSWERS } from '@/lib/questions';
import { computeScoringProfile } from '@/lib/scoring';

describe('buildMasterPrompt', () => {
  it('enforces personal verdict format by user name and includes all 7 chapters of data', () => {
    const profile = computeScoringProfile(DEMO_ANSWERS);
    const prompt = buildMasterPrompt({
      profile,
      answers: DEMO_ANSWERS,
      options: {
        tone: 'direct',
        useChatMemory: true,
        includeFollowUpMode: true,
      },
    });

    expect(prompt).toContain('„Krystian, Twoim sensem w życiu jest…”');
    expect(prompt).toContain('Co daje Ci szczęście i za czym masz podążać');
    expect(prompt).toContain('Czego masz unikać przede wszystkim');
    expect(prompt).toContain('Konkretna lista TO-DO na start');
    expect(prompt).toContain('WYKORZYSTANIE TWOJEJ PAMIĘCI O MNIE');
    expect(prompt).toContain('| Autonomia i sprawczość |');
    expect(prompt).toContain('Rozdział V: Praca, pieniądze i styl dnia');
    expect(prompt).toContain('Rozdział VII: Cień, lęki i anty-wizja');
    expect(prompt).toContain('Dalsza rozmowa');
    expect(estimateTokenCount(prompt)).toBeGreaterThan(1000);
  });

  it('respects auditor/gentle tones and omits optional memory/follow-up blocks when toggled off', () => {
    const profile = computeScoringProfile(DEMO_ANSWERS);
    const prompt = buildMasterPrompt({
      profile,
      answers: DEMO_ANSWERS,
      options: {
        tone: 'auditor',
        useChatMemory: false,
        includeFollowUpMode: false,
      },
    });

    expect(prompt).toContain('brutalnie szczerze');
    expect(prompt).not.toContain('WYKORZYSTANIE TWOJEJ PAMIĘCI O MNIE');
    expect(prompt).not.toContain('### 6. Dalsza rozmowa');
  });
});
