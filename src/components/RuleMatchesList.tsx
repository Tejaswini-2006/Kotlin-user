import { AlertCircle, CheckCircle2 } from 'lucide-react';
import type { RuleMatch } from '../types';

interface RuleMatchesListProps {
  readonly title: string;
  readonly matches: readonly RuleMatch[];
}

export function RuleMatchesList({ title, matches }: RuleMatchesListProps) {
  return (
    <section className="hc-surface rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-base font-bold text-slate-900">{title}</h3>
      {matches.length === 0 ? (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>No fraud rule patterns matched in the message text.</span>
        </div>
      ) : (
        <ul className="mt-3 space-y-2.5">
          {matches.map((match) => (
            <li
              key={`${match.ruleId}-${match.startIndex}`}
              className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-slate-900"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold text-rose-950">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
                  <span>{match.label}</span>
                </div>
                <span className="shrink-0 rounded-full bg-rose-200 px-2 py-0.5 text-xs font-bold text-rose-950">
                  +{match.weight}
                </span>
              </div>
              <p className="mt-1 text-xs font-mono text-rose-900">
                Matched: &ldquo;{match.matchedText}&rdquo;
              </p>
              <p className="mt-1 text-sm text-slate-800">{match.explanation}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
