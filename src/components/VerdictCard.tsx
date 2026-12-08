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
import type { UiStrings } from '../i18n/types';
import { buildFamilyShareWarning } from '../lib/advice';
import type { AnalysisResult, Verdict } from '../types';

interface VerdictCardProps {
  readonly strings: UiStrings;
  readonly analysis: AnalysisResult;
  readonly sender: string;
  readonly speechSupported: boolean;
  readonly isSpeaking: boolean;
  readonly onSpeak: (text: string) => void;
  readonly onStopSpeak: () => void;
}

const VERDICT_STYLES: Record<
  Verdict,
  { readonly bg: string; readonly border: string; readonly text: string; readonly bar: string }
> = {
  Safe: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-300',
    text: 'text-emerald-900',
    bar: 'bg-emerald-600',
  },
  Suspicious: {
    bg: 'bg-amber-50',
    border: 'border-amber-300',
    text: 'text-amber-950',
    bar: 'bg-amber-600',
  },
  'Likely Scam': {
    bg: 'bg-rose-50',
    border: 'border-rose-300',
    text: 'text-rose-950',
    bar: 'bg-rose-600',
  },
};

export function VerdictCard({
  strings,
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
      // Clipboard blocked in restricted context
    }
  };

  const handleReadAloud = () => {
    if (isSpeaking) {
      onStopSpeak();
      return;
    }
    const reasons = analysis.matches
      .slice(0, 3)
      .map((m) => m.explanation)
      .join(' ');
    const spoken = `Verdict: ${analysis.verdict}. Risk score ${analysis.score} out of 100. ${
      reasons || 'No major scam indicators were detected, but always verify links independently.'
    }`;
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

      {/* Accessible progress bar with explicit text alternative */}
      <div className="mt-4">
        <div
          role="progressbar"
          aria-label={`${strings.analyzer.riskScore}: ${analysis.score} out of 100`}
          aria-valuenow={analysis.score}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-3 w-full overflow-hidden rounded-full bg-white/80 border border-black/10"
        >
          <div
            className={`h-full transition-all ${style.bar}`}
            style={{ width: `${analysis.score}%` }}
          />
        </div>
      </div>

      {analysis.categoryBreakdown.length > 0 && (
        <div className="mt-4 border-t border-black/10 pt-4">
          <h4 className="text-xs font-bold uppercase tracking-wider opacity-85">
            {strings.analyzer.scoreBreakdown}
          </h4>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {analysis.categoryBreakdown.map((cat) => (
              <li
                key={cat.category}
                className="flex items-center justify-between rounded-lg bg-white/75 px-3 py-1.5 text-sm text-slate-900"
              >
                <span className="font-medium">{cat.label}</span>
                <span className="font-bold">
                  +{cat.cappedScore}
                  <span className="text-xs font-normal text-slate-500">/{cat.maxCap}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
