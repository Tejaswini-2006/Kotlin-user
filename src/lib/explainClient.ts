import { z } from 'zod';
import type { ExplainRequestPayload, ExplainResponse } from '../types';
import { buildOfflineExplanation } from './advice';

const CLIENT_TIMEOUT_MS = 10_000;

const ExplainResponseSchema = z.object({
  source: z.enum(['gemini', 'offline']),
  language: z.enum(['en', 'hi', 'mr']),
  headline: z.string().min(1).max(200),
  explanation: z.string().min(1).max(1200),
  nextSteps: z.array(z.string().min(1).max(300)).min(1).max(6),
  notice: z.string().max(300).optional(),
});

/**
 * Calls the hardened /api/explain proxy with redacted text and falls back
 * gracefully to offline multilingual explanations on any error or timeout.
 */
export async function fetchSecondOpinion(
  payload: ExplainRequestPayload,
  fetchImpl: typeof fetch = fetch
): Promise<ExplainResponse> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);

  try {
    const response = await fetchImpl('/api/explain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      return buildOfflineExplanation(
        payload.language,
        payload.verdict,
        payload.reasons,
        'AI proxy unavailable — showing verified offline explanation.'
      );
    }

    const rawJson: unknown = await response.json();
    const parsed = ExplainResponseSchema.safeParse(rawJson);
    if (!parsed.success) {
      return buildOfflineExplanation(
        payload.language,
        payload.verdict,
        payload.reasons,
        'AI response did not match safety schema — showing offline explanation.'
      );
    }

    return parsed.data;
  } catch {
    return buildOfflineExplanation(
      payload.language,
      payload.verdict,
      payload.reasons,
      'Offline or timeout — showing verified offline explanation.'
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
