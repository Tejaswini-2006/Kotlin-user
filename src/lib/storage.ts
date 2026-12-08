import { z } from 'zod';
import type { AccessibilityPrefs, HistoryEntry, Verdict } from '../types';
import { redactSensitiveData } from './redact';

const HISTORY_KEY = 'scamshield_history_v1';
const PREFS_KEY = 'scamshield_prefs_v1';
const MAX_HISTORY_ENTRIES = 25;
const MAX_SNIPPET_LENGTH = 80;

const VerdictSchema = z.enum(['Safe', 'Suspicious', 'Likely Scam']);
const LanguageSchema = z.enum(['en', 'hi', 'mr']);

const HistoryEntrySchema = z.object({
  id: z.string().min(1).max(64),
  timestamp: z.string().min(1).max(40),
  verdict: VerdictSchema,
  score: z.number().min(0).max(100),
  snippet: z.string().max(100),
});

const HistoryListSchema = z.array(HistoryEntrySchema).max(MAX_HISTORY_ENTRIES);

const PrefsSchema = z.object({
  largeText: z.boolean(),
  highContrast: z.boolean(),
  language: LanguageSchema,
  historyEnabled: z.boolean(),
});

export const DEFAULT_PREFS: AccessibilityPrefs = {
  largeText: false,
  highContrast: false,
  language: 'en',
  historyEnabled: false,
};

/**
 * Creates a short, redacted snippet safe to store in optional local history.
 */
export function createSanitizedSnippet(rawMessage: string): string {
  const { redactedText } = redactSensitiveData(rawMessage);
  const singleLine = redactedText.replace(/\s+/g, ' ').trim();
  if (singleLine.length <= MAX_SNIPPET_LENGTH) {
    return singleLine;
  }
  return `${singleLine.slice(0, MAX_SNIPPET_LENGTH - 3)}...`;
}

/**
 * Reads accessibility & history preferences from storage, resetting safely if corrupted.
 */
export function loadPreferences(storage?: Pick<Storage, 'getItem'>): AccessibilityPrefs {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!store) return DEFAULT_PREFS;
    const raw = store.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = PrefsSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

/**
 * Persists accessibility and privacy preferences safely to localStorage.
 */
export function savePreferences(
  prefs: AccessibilityPrefs,
  storage?: Pick<Storage, 'setItem'>
): void {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!store) return;
    store.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

/**
 * Reads sanitized scan history from storage, validating with Zod and resetting on corruption.
 */
export function loadHistory(
  storage?: Pick<Storage, 'getItem' | 'removeItem'>
): readonly HistoryEntry[] {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!store) return [];
    const raw = store.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = HistoryListSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      store.removeItem?.(HISTORY_KEY);
      return [];
    }
    return parsed.data;
  } catch {
    try {
      storage?.removeItem?.(HISTORY_KEY);
    } catch {
      // ignore
    }
    return [];
  }
}

/**
 * Appends a sanitized scan summary to history, deduplicating consecutive identical entries.
 */
export function appendHistoryEntry(
  current: readonly HistoryEntry[],
  entry: { readonly verdict: Verdict; readonly score: number; readonly rawMessage: string },
  storage?: Pick<Storage, 'setItem'>
): readonly HistoryEntry[] {
  const safeScore = Math.min(100, Math.max(0, Math.round(entry.score)));
  const snippet = createSanitizedSnippet(entry.rawMessage) || '(Link inspection)';

  const latest = current[0];
  if (
    latest &&
    latest.verdict === entry.verdict &&
    latest.score === safeScore &&
    latest.snippet === snippet
  ) {
    return current;
  }

  const newItem: HistoryEntry = {
    id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    verdict: entry.verdict,
    score: safeScore,
    snippet,
  };

  const next = [newItem, ...current].slice(0, MAX_HISTORY_ENTRIES);
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    store?.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors gracefully
  }
  return next;
}

/**
 * Removes all locally saved scan history entries.
 */
export function clearHistory(storage?: Pick<Storage, 'removeItem'>): void {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    store?.removeItem(HISTORY_KEY);
  } catch {
    // Ignore storage errors gracefully
  }
}
