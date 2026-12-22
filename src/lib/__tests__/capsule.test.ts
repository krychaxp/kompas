import { describe, expect, it } from 'vitest';
import {
  buildCapsuleFile,
  buildSafeMailtoHref,
  parseCapsuleJson,
} from '@/lib/capsule';
import { DEMO_ANSWERS } from '@/lib/questions';
import { computeScoringProfile } from '@/lib/scoring';

describe('Capsule export and import', () => {
  it('round-trips a valid v2 Capsule JSON and recomputes profile cleanly', () => {
    const capsule = buildCapsuleFile(DEMO_ANSWERS);
    expect(capsule.app).toBe('kompas');
    expect(capsule.version).toBe(2);
    expect(capsule.completed).toBe(true);

    const parsed = parseCapsuleJson(JSON.stringify(capsule));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(parsed.crisisDetected).toBe(false);
    expect(parsed.profile.userName).toBe('Krystian');
    expect(parsed.profile.selectedValues).toHaveLength(3);
  });

  it('rejects invalid JSON or mismatched capsule schema', () => {
    expect(parseCapsuleJson('{not-json').ok).toBe(false);
    expect(
      parseCapsuleJson(JSON.stringify({ app: 'other', version: 1 })).ok
    ).toBe(false);
  });

  it('flags crisis signals during capsule import', () => {
    const capsule = buildCapsuleFile({
      ...DEMO_ANSWERS,
      q7_open_truth: {
        kind: 'open-text',
        text: 'Nie chcę już żyć, wszystko straciło sens.',
      },
    });
    const parsed = parseCapsuleJson(JSON.stringify(capsule));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.crisisDetected).toBe(true);
  });
});

describe('buildSafeMailtoHref', () => {
  it('always stays below 1500 encoded characters even for unusually long names', () => {
    const profile = computeScoringProfile({
      ...DEMO_ANSWERS,
      q1_name: {
        kind: 'short-text',
        text: 'BardzoDługieImięTestoweZPolskimiZnakamiĄĆĘŁŃÓŚŹŻ',
      },
    });

    const href = buildSafeMailtoHref(profile);
    expect(href.startsWith('mailto:?subject=')).toBe(true);
    expect(href.length).toBeLessThan(1500);
  });
});
