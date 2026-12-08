import { useMemo, useState } from 'react';
import { CheckCircle2, ShieldAlert, ShieldCheck, XCircle } from 'lucide-react';
import { TRAINER_ITEMS } from '../constants/samples';
import {
  computeTrainerSummary,
  evaluateTrainerGuess,
  type TrainerAnswerRecord,
} from '../lib/trainer';
import { TrainerCompleteCard } from './TrainerCompleteCard';

export default function TrainerTab() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<readonly TrainerAnswerRecord[]>([]);

  const item = TRAINER_ITEMS[currentIndex];
  const currentAnswer = item ? answers.find((a) => a.itemId === item.id) : undefined;
  const isFinished =
    answers.length === TRAINER_ITEMS.length && currentIndex >= TRAINER_ITEMS.length;

  const summary = useMemo(() => computeTrainerSummary(TRAINER_ITEMS, answers), [answers]);

  const handleGuess = (guessedScam: boolean) => {
    if (!item || currentAnswer) return;
    setAnswers((prev) => [...prev, evaluateTrainerGuess(item, guessedScam)]);
  };

  const handleRestart = () => {
    setAnswers([]);
    setCurrentIndex(0);
  };

  if (isFinished || !item) {
    return <TrainerCompleteCard summary={summary} onRestart={handleRestart} />;
  }

  return (
    <section className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-slate-900">
          Spot-the-Scam Trainer ({currentIndex + 1} of {TRAINER_ITEMS.length})
        </h2>
        <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-900">
          Score: {summary.correctCount} / {summary.answeredCount}
        </span>
      </div>

      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 hc-input">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 hc-muted">
          Sender: {item.sender} • {item.title}
        </p>
        <p className="mt-2 text-base leading-relaxed text-slate-900">{item.message}</p>
        {item.link && (
          <p className="mt-2 font-mono text-xs text-slate-700 hc-muted">Link: {item.link}</p>
        )}
      </div>

      {!currentAnswer ? (
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => handleGuess(false)}
            className="inline-flex items-center gap-2 rounded-xl border-2 border-emerald-600 bg-emerald-50 px-5 py-2.5 text-sm font-bold text-emerald-900 hover:bg-emerald-100"
          >
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            Looks Safe / Legitimate
          </button>
          <button
            type="button"
            onClick={() => handleGuess(true)}
            className="inline-flex items-center gap-2 rounded-xl border-2 border-rose-600 bg-rose-50 px-5 py-2.5 text-sm font-bold text-rose-900 hover:bg-rose-100"
          >
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            Likely Scam / Fraud
          </button>
        </div>
      ) : (
        <div
          aria-live="polite"
          className={`mt-5 rounded-xl border p-4 ${
            currentAnswer.correct
              ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
              : 'border-rose-300 bg-rose-50 text-rose-950'
          }`}
        >
          <div className="flex items-center gap-2 font-bold">
            {currentAnswer.correct ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            ) : (
              <XCircle className="h-5 w-5 text-rose-700" aria-hidden="true" />
            )}
            <span>
              {currentAnswer.correct ? 'Correct!' : 'Not quite.'} This message is{' '}
              {item.isScam ? 'a SCAM' : 'LEGITIMATE'}.
            </span>
          </div>
          <p className="mt-2 text-sm">{item.explanation}</p>
          <button
            type="button"
            onClick={() => setCurrentIndex((idx) => idx + 1)}
            className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            {currentIndex + 1 === TRAINER_ITEMS.length ? 'See Final Score' : 'Next Example'}
          </button>
        </div>
      )}
    </section>
  );
}
