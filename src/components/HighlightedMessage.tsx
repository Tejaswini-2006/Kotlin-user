import { buildHighlightSegments } from '../lib/textUtils';
import type { RuleMatch } from '../types';

interface HighlightedMessageProps {
  readonly title: string;
  readonly text: string;
  readonly matches: readonly RuleMatch[];
}

/**
 * Renders message text using React nodes only (zero innerHTML / dangerouslySetInnerHTML).
 */
export function HighlightedMessage({ title, text, matches }: HighlightedMessageProps) {
  if (!text) return null;
  const segments = buildHighlightSegments(text, matches);

  return (
    <section className="hc-surface rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-base font-bold text-slate-900">{title}</h3>
      <p className="mt-2 whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-900 hc-input">
        {segments.map((seg, idx) =>
          seg.isMatch ? (
            <mark
              key={`${idx}-${seg.text}`}
              title={seg.matchLabel}
              className="rounded bg-rose-200 px-1 py-0.5 font-semibold text-rose-950"
            >
              {seg.text}
            </mark>
          ) : (
            <span key={`${idx}-${seg.text.slice(0, 8)}`}>{seg.text}</span>
          )
        )}
      </p>
    </section>
  );
}
