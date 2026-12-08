import { Award, RotateCcw } from 'lucide-react';
import type { TrainerSummary } from '../lib/trainer';

interface TrainerCompleteCardProps {
  readonly summary: TrainerSummary;
  readonly onRestart: () => void;
}

export function TrainerCompleteCard({ summary, onRestart }: TrainerCompleteCardProps) {
  return (
    <section className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <Award className="h-8 w-8 text-blue-700" aria-hidden="true" />
        <div>
          <h2 className="text-xl font-bold text-slate-900">Spot-the-Scam Training Complete!</h2>
          <p className="hc-muted text-sm text-slate-600">
            Practicing with both scams and genuine messages builds safe instincts.
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center hc-input">
          <p className="text-xs font-semibold uppercase text-slate-600 hc-muted">Score</p>
          <p className="mt-1 text-2xl font-extrabold text-blue-800">
            {summary.correctCount} / {summary.totalQuestions}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center hc-input">
          <p className="text-xs font-semibold uppercase text-slate-600 hc-muted">Accuracy</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-700">
            {summary.accuracyPercent}%
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center hc-input">
          <p className="text-xs font-semibold uppercase text-slate-600 hc-muted">False Alarms</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-700">{summary.falsePositives}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center hc-input">
          <p className="text-xs font-semibold uppercase text-slate-600 hc-muted">Missed Scams</p>
          <p className="mt-1 text-2xl font-extrabold text-rose-700">{summary.missedScams}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onRestart}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        Restart 12-Message Drill
      </button>
    </section>
  );
}
