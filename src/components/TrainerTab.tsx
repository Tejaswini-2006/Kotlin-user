import { useMemo, useState } from 'react';
import { Award, CheckCircle2, RotateCcw, ShieldAlert, ShieldCheck, XCircle } from 'lucide-react';
import { TRAINER_ITEMS } from '../constants/samples';
import {
  computeTrainerSummary,
  evaluateTrainerGuess,
  type TrainerAnswerRecord,
} from '../lib/trainer';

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
    const record = evaluateTrainerGuess(item, guessedScam);
    setAnswers((prev) => [...prev, record]);
  };

  const handleNext = () => {
    setCurrentIndex((idx) => idx + 1);
  };

  const handleRestart = () => {
    setAnswers([]);
    setCurrentIndex(0);
  };

  if (isFinished || !item) {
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
          onClick={handleRestart}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Restart 12-Message Drill
        </button>
      </section>
    );
  }

  return (
    <section className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-slate-900">
          Spot-the-Scam Trainer ({currentIndex + 1} of {TRAINER_ITEMS.length})
        </h2>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-900 border border-blue-200">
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
            onClick={handleNext}
            className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            {currentIndex + 1 === TRAINER_ITEMS.length ? 'See Final Score' : 'Next Example'}
          </button>
        </div>
      )}
    </section>
  );
}
