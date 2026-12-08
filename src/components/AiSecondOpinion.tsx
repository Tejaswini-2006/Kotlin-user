import { useEffect, useMemo, useState } from 'react';
import { Bot, EyeOff, Loader2, Shield } from 'lucide-react';
import type { UiStrings } from '../i18n/types';
import { fetchSecondOpinion } from '../lib/explainClient';
import { redactSensitiveData } from '../lib/redact';
import type { AnalysisResult, ExplainResponse, SupportedLanguage } from '../types';

interface AiSecondOpinionProps {
  readonly strings: UiStrings;
  readonly analysis: AnalysisResult;
  readonly language: SupportedLanguage;
}

export function AiSecondOpinion({ strings, analysis, language }: AiSecondOpinionProps) {
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<ExplainResponse | null>(null);

  const redaction = useMemo(
    () => redactSensitiveData(analysis.analyzedText),
    [analysis.analyzedText]
  );

  useEffect(() => {
    setResponse(null);
  }, [analysis.analyzedText, language]);

  const handleRequest = async () => {
    if (!redaction.redactedText.trim()) return;
    setLoading(true);
    const reasons = analysis.matches.map((m) => m.label);
    const result = await fetchSecondOpinion({
      text: redaction.redactedText,
      language,
      verdict: analysis.verdict,
      score: analysis.score,
      reasons,
    });
    setResponse(result);
    setLoading(false);
  };

  return (
    <section className="hc-surface rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-blue-700" aria-hidden="true" />
            <h3 className="text-base font-bold text-slate-900">{strings.aiPanel.title}</h3>
          </div>
          <p className="hc-muted mt-1 text-sm text-slate-600">{strings.aiPanel.subtitle}</p>
        </div>
        <button
          type="button"
          disabled={loading || !redaction.redactedText.trim()}
          onClick={() => void handleRequest()}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          <span>{loading ? strings.aiPanel.loading : strings.aiPanel.askButton}</span>
        </button>
      </div>

      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 hc-input">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700 hc-muted">
          <span className="inline-flex items-center gap-1.5">
            <EyeOff className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
            {strings.aiPanel.redactedPreview}
          </span>
          <span>{redaction.totalRedacted} sensitive item(s) masked</span>
        </div>
        <p className="mt-1.5 whitespace-pre-wrap break-words font-mono text-xs text-slate-800 hc-muted">
          {redaction.redactedText || '—'}
        </p>
      </div>

      {response && (
        <div
          aria-live="polite"
          className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4 text-slate-900"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-bold text-blue-950">{response.headline}</h4>
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-blue-900 border border-blue-200">
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              {response.source === 'gemini'
                ? strings.aiPanel.sourceGemini
                : strings.aiPanel.sourceOffline}
            </span>
          </div>
          {response.notice && (
            <p className="mt-1 text-xs font-medium text-blue-900">{response.notice}</p>
          )}
          <p className="mt-2 text-sm leading-relaxed text-slate-800">{response.explanation}</p>
          <h5 className="mt-3 text-xs font-bold uppercase tracking-wide text-blue-950">
            {strings.aiPanel.nextStepsTitle}
          </h5>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-slate-800">
            {response.nextSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
