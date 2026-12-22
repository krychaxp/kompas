// Hoisted Unicode-aware RegExp patterns for crisis/self-harm detection (Polish & English).
// Uses (?<!\p{L}) / (?!\p{L}) instead of \b so Polish diacritics (ą, ć, ę, ł, ń, ó, ś, ź, ż)
// work reliably as word characters.
const CRISIS_PATTERNS: readonly RegExp[] = [
  /(?<!\p{L})(samob[óo]jstw\p{L}*|zabi[ćc]\s+si[ęe]|odebra[ćc]\s+sobie\s+[żz]ycie|sko[ńn]czy[ćc]\s+ze\s+sob[ąa])(?!\p{L})/iu,
  /(?<!\p{L})(nie\s+chc[ęe]\s+(ju[żz]\s+)?[żz]y[ćc]|nie\s+widz[ęe]\s+sensu\s+[żz]y[ćc]|chc[ęe]\s+umrze[ćc]|lepiej\s+by[łl]oby\s+beze\s+mnie)(?!\p{L})/iu,
  /(?<!\p{L})(samookalecz\p{L}*|tn[ęe]\s+si[ęe]|skrzywdzi[ćc]\s+si[ęe]|przedawkowa[ćc])(?!\p{L})/iu,
  /(?<!\p{L})(kill\s+myself|end\s+my\s+life|suicide|suicidal|want\s+to\s+die|self[\s-]?harm)(?!\p{L})/iu,
];

export interface CrisisCheckResult {
  flagged: boolean;
  matchedCount: number;
}

export function detectCrisisSignals(
  texts: readonly string[]
): CrisisCheckResult {
  let matchedCount = 0;

  for (const raw of texts) {
    const text = raw.trim();
    if (text.length === 0) {
      continue;
    }

    for (const pattern of CRISIS_PATTERNS) {
      if (pattern.test(text)) {
        matchedCount += 1;
        break;
      }
    }
  }

  return {
    flagged: matchedCount > 0,
    matchedCount,
  };
}
