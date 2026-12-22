import { describe, expect, it } from 'vitest';
import { detectCrisisSignals } from '@/lib/safety';

describe('detectCrisisSignals', () => {
  it('does not trigger on ordinary existential reflection', () => {
    const result = detectCrisisSignals([
      'Szukam sensu życia i czuję wypalenie w obecnej pracy.',
      'Na papierze mam wszystko, ale brakuje mi kierunku i energii.',
    ]);
    expect(result.flagged).toBe(false);
    expect(result.matchedCount).toBe(0);
  });

  it('flags explicit self-harm or suicidal phrases with Polish diacritics and in English', () => {
    expect(
      detectCrisisSignals(['Nie chcę już żyć, wszystko straciło znaczenie'])
        .flagged
    ).toBe(true);
    expect(detectCrisisSignals(['Czasami myślę o samobójstwie']).flagged).toBe(
      true
    );
    expect(detectCrisisSignals(['I want to die and end my life']).flagged).toBe(
      true
    );
  });
});
