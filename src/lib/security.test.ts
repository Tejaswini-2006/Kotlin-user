import { describe, expect, it } from 'vitest';
import { redactSensitiveData } from './redact';
import {
  appendHistoryEntry,
  clearHistory,
  createSanitizedSnippet,
  DEFAULT_PREFS,
  loadHistory,
  loadPreferences,
  savePreferences,
} from './storage';
import { buildComplaintSummary, buildFamilyShareWarning, buildOfflineExplanation } from './advice';
import { analyzeMessage } from './detector';
import { fetchSecondOpinion } from './explainClient';
import { computeTrainerSummary, evaluateTrainerGuess } from './trainer';
import { TRAINER_ITEMS } from '../constants/samples';

describe('redactSensitiveData', () => {
  it('redacts OTPs, cards, Aadhaar, PAN, account numbers, phones, emails, and UPI IDs', () => {
    const raw =
      'My OTP is 492011, A/C No: 98765432101, card 4111-2222-3333-4444, Aadhaar 1234 5678 9012, PAN ABCDE1234F, phone +91 9876543210, email user@example.com, UPI raju@okaxis';
    const res = redactSensitiveData(raw);
    expect(res.redactedText).not.toContain('492011');
    expect(res.redactedText).not.toContain('98765432101');
    expect(res.redactedText).not.toContain('4111-2222-3333-4444');
    expect(res.redactedText).not.toContain('1234 5678 9012');
    expect(res.redactedText).not.toContain('ABCDE1234F');
    expect(res.redactedText).not.toContain('9876543210');
    expect(res.redactedText).not.toContain('user@example.com');
    expect(res.redactedText).not.toContain('raju@okaxis');
    expect(res.counts.accounts).toBe(1);
    expect(res.totalRedacted).toBeGreaterThanOrEqual(8);
  });
});

describe('localStorage Zod validation & corruption recovery', () => {
  it('resets corrupted history JSON to empty array safely', () => {
    const store = new Map<string, string>([['scamshield_history_v1', '{broken-json']]);
    const mockStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      removeItem: (k: string) => {
        store.delete(k);
      },
    };
    expect(loadHistory(mockStorage)).toEqual([]);
    expect(store.has('scamshield_history_v1')).toBe(false);
  });

  it('resets invalid Zod schema history entries to empty array', () => {
    const store = new Map<string, string>([
      ['scamshield_history_v1', JSON.stringify([{ bad: 'schema' }])],
    ]);
    const mockStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      removeItem: (k: string) => {
        store.delete(k);
      },
    };
    expect(loadHistory(mockStorage)).toEqual([]);
  });

  it('resets corrupted preferences to DEFAULT_PREFS', () => {
    const mockStorage = {
      getItem: () => JSON.stringify({ largeText: 'not-a-bool' }),
    };
    expect(loadPreferences(mockStorage)).toEqual(DEFAULT_PREFS);
  });

  it('stores only short sanitized snippet in history, never raw OTP or phone', () => {
    const store = new Map<string, string>();
    const mockStorage = {
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    };
    const next = appendHistoryEntry(
      [],
      {
        verdict: 'Likely Scam',
        score: 80,
        rawMessage: 'Share OTP 998877 immediately or call +91 9876543210 now!',
      },
      mockStorage
    );
    expect(next[0]?.snippet).not.toContain('998877');
    expect(next[0]?.snippet).not.toContain('9876543210');
    expect(createSanitizedSnippet('a'.repeat(150)).length).toBeLessThanOrEqual(80);

    // Deduplicates consecutive identical entries
    const deduped = appendHistoryEntry(
      next,
      {
        verdict: 'Likely Scam',
        score: 80,
        rawMessage: 'Share OTP 998877 immediately or call +91 9876543210 now!',
      },
      mockStorage
    );
    expect(deduped).toHaveLength(1);
  });

  it('saves/loads valid preferences and loads/clears valid history', () => {
    const store = new Map<string, string>();
    const mockStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    };
    const customPrefs = {
      largeText: true,
      highContrast: true,
      language: 'hi' as const,
      historyEnabled: true,
    };
    savePreferences(customPrefs, mockStorage);
    expect(loadPreferences(mockStorage)).toEqual(customPrefs);

    appendHistoryEntry([], { verdict: 'Safe', score: 0, rawMessage: 'Hello' }, mockStorage);
    expect(loadHistory(mockStorage)).toHaveLength(1);
    clearHistory(mockStorage);
    expect(loadHistory(mockStorage)).toEqual([]);
  });
});

describe('multilingual offline fallback, share, and complaint builder', () => {
  it('generates offline explanations in English, Hindi, and Marathi', () => {
    const en = buildOfflineExplanation('en', 'Likely Scam', ['Fake KYC']);
    const hi = buildOfflineExplanation('hi', 'Suspicious', ['Urgency']);
    const mr = buildOfflineExplanation('mr', 'Safe', []);
    expect(en.source).toBe('offline');
    expect(hi.headline.length).toBeGreaterThan(5);
    expect(mr.nextSteps.length).toBeGreaterThanOrEqual(3);
  });

  it('builds family share warning and 1930 complaint summary', () => {
    const msg = 'Your SBI KYC blocked. Click http://sbi-kyc.xyz';
    const analysis = analyzeMessage(msg);
    const share = buildFamilyShareWarning(analysis, '+91-9999999999');
    expect(share).toContain('ScamShield Alert');
    expect(share).toContain('1930');

    const complaint = buildComplaintSummary({
      sender: '+91-9999999999',
      sanitizedSnippet: 'Your SBI KYC blocked',
      analysis,
      amountLost: '5000',
    });
    expect(complaint).toContain('1930');
    expect(complaint).toContain('cybercrime.gov.in');
  });
});

describe('Spot-the-Scam trainer scoring', () => {
  it('tracks correct answers, false positives, and missed scams accurately', () => {
    const scamItem = TRAINER_ITEMS.find((t) => t.isScam)!;
    const safeItem = TRAINER_ITEMS.find((t) => !t.isScam)!;

    const a1 = evaluateTrainerGuess(scamItem, true); // correct
    const a2 = evaluateTrainerGuess(safeItem, true); // false positive
    const a3 = evaluateTrainerGuess(scamItem, false); // missed scam

    expect(a1.correct).toBe(true);
    expect(a2.correct).toBe(false);

    const summary = computeTrainerSummary(TRAINER_ITEMS, [a1, a2, a3]);
    expect(summary.answeredCount).toBe(3);
    expect(summary.correctCount).toBe(1);
    expect(summary.falsePositives).toBe(1);
    expect(summary.missedScams).toBe(1);
    expect(summary.accuracyPercent).toBe(33);
  });
});

describe('fetchSecondOpinion client fallback & validation', () => {
  it('returns validated Gemini response when proxy succeeds', async () => {
    const fakeFetch = (async () =>
      ({
        ok: true,
        json: async () => ({
          source: 'gemini',
          language: 'en',
          headline: 'Be careful',
          explanation: 'Fake KYC scam.',
          nextSteps: ['Delete message'],
        }),
      }) as Response) as typeof fetch;

    const res = await fetchSecondOpinion(
      {
        text: 'Redacted text',
        language: 'en',
        verdict: 'Likely Scam',
        score: 80,
        reasons: ['Fake KYC'],
      },
      fakeFetch
    );
    expect(res.source).toBe('gemini');
    expect(res.headline).toBe('Be careful');
  });

  it('falls back to offline explanation when proxy fails or returns malformed schema', async () => {
    const failingFetch = (async () => {
      throw new Error('Network down');
    }) as unknown as typeof fetch;

    const res = await fetchSecondOpinion(
      {
        text: 'Redacted text',
        language: 'hi',
        verdict: 'Suspicious',
        score: 40,
        reasons: ['Urgency'],
      },
      failingFetch
    );
    expect(res.source).toBe('offline');
    expect(res.language).toBe('hi');

    const non200Fetch = (async () => ({ ok: false, status: 500 }) as Response) as typeof fetch;
    const resNon200 = await fetchSecondOpinion(
      { text: 'Redacted', language: 'mr', verdict: 'Safe', score: 0, reasons: [] },
      non200Fetch
    );
    expect(resNon200.source).toBe('offline');
    expect(resNon200.language).toBe('mr');

    const badSchemaFetch = (async () =>
      ({ ok: true, json: async () => ({ bad: true }) }) as Response) as typeof fetch;
    const resBadSchema = await fetchSecondOpinion(
      { text: 'Redacted', language: 'en', verdict: 'Safe', score: 0, reasons: [] },
      badSchemaFetch
    );
    expect(resBadSchema.source).toBe('offline');
  });
});
