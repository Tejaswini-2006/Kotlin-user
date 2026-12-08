import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  ShieldAlert,
  ShieldCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { VERDICT_STYLES } from '../constants/verdictStyles';
import type { UiStrings } from '../i18n/types';
import { buildFamilyShareWarning, buildOfflineExplanation } from '../lib/advice';
import type { AnalysisResult, SupportedLanguage } from '../types';
import { CategoryBreakdown } from './CategoryBreakdown';

interface VerdictCardProps {
  readonly strings: UiStrings;
  readonly language: SupportedLanguage;
  readonly analysis: AnalysisResult;
  readonly sender: string;
  readonly speechSupported: boolean;
  readonly isSpeaking: boolean;
  readonly onSpeak: (text: string) => void;
  readonly onStopSpeak: () => void;
}

export function VerdictCard({
  strings,
  language,
  analysis,
  sender,
  speechSupported,
  isSpeaking,
  onSpeak,
  onStopSpeak,
}: VerdictCardProps) {
  const [copied, setCopied] = useState(false);
  const style = VERDICT_STYLES[analysis.verdict];

  const VerdictIcon =
    analysis.verdict === 'Safe'
      ? ShieldCheck
      : analysis.verdict === 'Suspicious'
        ? AlertTriangle
        : ShieldAlert;

  const handleCopyWarning = async () => {
    const warning = buildFamilyShareWarning(analysis, sender);
    try {
      await navigator.clipboard.writeText(warning);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleReadAloud = () => {
    if (isSpeaking) {
      onStopSpeak();
      return;
    }
    const localizedGuidance = buildOfflineExplanation(
      language,
      analysis.verdict,
      analysis.matches.slice(0, 2).map((m) => m.label)
    );
    const spoken = `${strings.verdicts[analysis.verdict]}. ${strings.analyzer.riskScore} ${analysis.score} / 100. ${localizedGuidance.headline}. ${localizedGuidance.explanation}`;
    onSpeak(spoken);
  };

  return (
    <section
      aria-live="polite"
      className={`rounded-2xl border p-5 shadow-sm ${style.bg} ${style.border} ${style.text}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <VerdictIcon className="h-9 w-9 shrink-0" aria-hidden="true" />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider opacity-80">
              {strings.analyzer.riskScore}: {analysis.score} / 100
            </p>
            <h3 className="text-2xl font-extrabold">{strings.verdicts[analysis.verdict]}</h3>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!speechSupported}
            onClick={handleReadAloud}
            title={!speechSupported ? strings.accessibility.speechUnsupported : undefined}
            className="inline-flex items-center gap-1.5 rounded-lg border border-current bg-white/80 px-3 py-1.5 text-sm font-semibold text-slate-900 hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSpeaking ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {isSpeaking ? strings.accessibility.stopReading : strings.accessibility.readAloud}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopyWarning()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            {copied ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{copied ? strings.analyzer.copied : strings.analyzer.copyWarning}</span>
          </button>
        </div>
      </div>

      <div className="mt-4">
        <div
          role="progressbar"
          aria-label={`${strings.analyzer.riskScore}: ${analysis.score} out of 100`}
          aria-valuenow={analysis.score}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-3 w-full overflow-hidden rounded-full border border-black/10 bg-white/80"
        >
          <div
            className={`h-full transition-all ${style.bar}`}
            style={{ width: `${analysis.score}%` }}
          />
        </div>
      </div>

      <CategoryBreakdown
        title={strings.analyzer.scoreBreakdown}
        categories={analysis.categoryBreakdown}
      />
    </section>
  );
}
