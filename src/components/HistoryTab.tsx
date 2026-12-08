import { History, Trash2 } from 'lucide-react';
import type { HistoryEntry } from '../types';

interface HistoryTabProps {
  readonly historyEnabled: boolean;
  readonly entries: readonly HistoryEntry[];
  readonly onToggleEnabled: (enabled: boolean) => void;
  readonly onClearAll: () => void;
}

export function HistoryTab({
  historyEnabled,
  entries,
  onToggleEnabled,
  onClearAll,
}: HistoryTabProps) {
  return (
    <section className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <History className="h-6 w-6 text-blue-700" aria-hidden="true" />
          <div>
            <h2 className="text-lg font-bold text-slate-900">Optional Local Scan History</h2>
            <p className="hc-muted text-sm text-slate-600">
              Off by default. When enabled, stores only the verdict, score, and a short redacted
              snippet in your browser.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={historyEnabled}
              onChange={(e) => onToggleEnabled(e.target.checked)}
              className="h-4 w-4 rounded border-slate-400 text-blue-700"
            />
            <span>Save History Locally</span>
          </label>
          {entries.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-900 hover:bg-rose-100"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear All
            </button>
          )}
        </div>
      </div>

      {entries.length === 0 ? (
        <p className="hc-muted mt-6 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600">
          {historyEnabled
            ? 'No scans saved yet. Analyze a message or load a sample to record its sanitized summary.'
            : 'History saving is currently turned off for maximum privacy.'}
        </p>
      ) : (
        <ul className="mt-5 space-y-2.5">
          {entries.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-1 rounded-xl border border-slate-200 p-3.5 sm:flex-row sm:items-center sm:justify-between hc-input"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900">{item.snippet}</p>
                <p className="hc-muted text-xs text-slate-500">
                  {new Date(item.timestamp).toLocaleString()}
                </p>
              </div>
              <span className="shrink-0 self-start rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-900 sm:self-center">
                {item.verdict} ({item.score}/100)
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
