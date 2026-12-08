import type { RuleMatch } from '../types';

export const MAX_MESSAGE_LENGTH = 4000;
export const MAX_FIELD_LENGTH = 300;

export interface HighlightSegment {
  readonly text: string;
  readonly isMatch: boolean;
  readonly matchLabel?: string;
}

/**
 * Caps input length and strips dangerous ASCII control characters before analysis.
 */
export function sanitizeAndCapInput(
  raw: string,
  maxLength: number = MAX_MESSAGE_LENGTH
): { readonly text: string; readonly wasTruncated: boolean } {
  // eslint-disable-next-line no-control-regex
  const cleaned = raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ').trim();
  if (cleaned.length <= maxLength) {
    return { text: cleaned, wasTruncated: false };
  }
  return {
    text: cleaned.slice(0, maxLength),
    wasTruncated: true,
  };
}

/**
 * Computes Levenshtein edit distance between two strings.
 */
export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  let prev = new Array<number>(n + 1);
  let curr = new Array<number>(n + 1);

  for (let j = 0; j <= n; j++) {
    prev[j] = j;
  }

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    const charA = a.charAt(i - 1);
    for (let j = 1; j <= n; j++) {
      const cost = charA === b.charAt(j - 1) ? 0 : 1;
      const del = (prev[j] ?? 0) + 1;
      const ins = (curr[j - 1] ?? 0) + 1;
      const sub = (prev[j - 1] ?? 0) + cost;
      curr[j] = Math.min(del, ins, sub);
    }
    [prev, curr] = [curr, prev];
  }

  return prev[n] ?? 0;
}

/**
 * Splits plain text into safe non-overlapping React segments for highlighting matches.
 * Never produces HTML strings.
 */
export function buildHighlightSegments(
  text: string,
  matches: readonly RuleMatch[]
): readonly HighlightSegment[] {
  if (!text) return [];
  if (matches.length === 0) {
    return [{ text, isMatch: false }];
  }

  const sorted = [...matches]
    .filter((m) => m.startIndex >= 0 && m.endIndex > m.startIndex && m.endIndex <= text.length)
    .sort((a, b) => a.startIndex - b.startIndex || b.endIndex - a.endIndex);

  const segments: HighlightSegment[] = [];
  let cursor = 0;

  for (const match of sorted) {
    if (match.startIndex < cursor) {
      // Skip overlapping range to preserve clean non-overlapping text segments
      continue;
    }
    if (match.startIndex > cursor) {
      segments.push({
        text: text.slice(cursor, match.startIndex),
        isMatch: false,
      });
    }
    segments.push({
      text: text.slice(match.startIndex, match.endIndex),
      isMatch: true,
      matchLabel: match.label,
    });
    cursor = match.endIndex;
  }

  if (cursor < text.length) {
    segments.push({
      text: text.slice(cursor),
      isMatch: false,
    });
  }

  return segments;
}
