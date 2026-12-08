import { Link2, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { UrlFinding } from '../types';

interface UrlFindingsCardProps {
  readonly title: string;
  readonly emptyText: string;
  readonly findings: readonly UrlFinding[];
}

export function UrlFindingsCard({ title, emptyText, findings }: UrlFindingsCardProps) {
  return (
    <section className="hc-surface rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2">
        <Link2 className="h-5 w-5 text-blue-700" aria-hidden="true" />
        <h3 className="text-base font-bold text-slate-900">{title}</h3>
      </div>

      {findings.length === 0 ? (
        <p className="hc-muted mt-3 text-sm text-slate-600">{emptyText}</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {findings.map((finding) => {
            const hasFlags = finding.flags.length > 0;
            return (
              <li
                key={finding.rawUrl}
                className={`rounded-xl border p-3.5 ${
                  hasFlags
                    ? 'border-amber-300 bg-amber-50 text-amber-950'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-950'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs font-semibold">{finding.rawUrl}</p>
                    <p className="mt-0.5 text-xs opacity-80">
                      Host: {finding.normalizedHost || 'Unknown'} • Protocol: {finding.protocol}
                    </p>
                  </div>
                  {hasFlags ? (
                    <ShieldAlert className="h-5 w-5 shrink-0 text-amber-800" aria-hidden="true" />
                  ) : (
                    <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                  )}
                </div>

                {hasFlags ? (
                  <ul className="mt-2.5 space-y-1.5 border-t border-black/10 pt-2 text-sm">
                    {finding.flags.map((flag) => (
                      <li key={flag.type} className="flex items-start justify-between gap-2">
                        <span>
                          <strong>{flag.label}:</strong> {flag.detail}
                        </span>
                        <span className="shrink-0 rounded bg-amber-200 px-1.5 py-0.5 text-xs font-bold">
                          +{flag.weight}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-xs font-medium">
                    No suspicious URL structure or brand lookalike detected.
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
