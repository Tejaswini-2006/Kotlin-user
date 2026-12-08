import { Lock, RotateCcw, Sparkles } from 'lucide-react';
import { SAMPLE_MESSAGES } from '../constants/samples';
import type { UiStrings } from '../i18n/types';
import { MAX_MESSAGE_LENGTH } from '../lib/textUtils';
import type { SampleMessage } from '../types';

interface AnalyzerInputProps {
  readonly strings: UiStrings;
  readonly sender: string;
  readonly message: string;
  readonly link: string;
  readonly onSenderChange: (val: string) => void;
  readonly onMessageChange: (val: string) => void;
  readonly onLinkChange: (val: string) => void;
  readonly onLoadSample: (sample: SampleMessage) => void;
  readonly onClear: () => void;
}

export function AnalyzerInput({
  strings,
  sender,
  message,
  link,
  onSenderChange,
  onMessageChange,
  onLinkChange,
  onLoadSample,
  onClear,
}: AnalyzerInputProps) {
  return (
    <section
      aria-labelledby="analyzer-heading"
      className="hc-surface rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 id="analyzer-heading" className="text-lg font-bold text-slate-900">
            {strings.analyzer.heading}
          </h2>
          <p className="hc-muted mt-1 text-sm text-slate-600">{strings.analyzer.subheading}</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 border border-emerald-200">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          {strings.analyzer.privacyBadge}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-600 hc-muted">
          <Sparkles className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
          {strings.analyzer.loadSamples}:
        </span>
        {SAMPLE_MESSAGES.map((sample) => (
          <button
            key={sample.id}
            type="button"
            onClick={() => onLoadSample(sample)}
            className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-900 transition hover:bg-blue-100"
          >
            {sample.label}
          </button>
        ))}
        {(message || sender || link) && (
          <button
            type="button"
            onClick={onClear}
            className="ml-auto inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {strings.analyzer.clearAll}
          </button>
        )}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sender-input" className="block text-sm font-semibold text-slate-800">
            {strings.analyzer.senderLabel}
          </label>
          <input
            id="sender-input"
            type="text"
            maxLength={300}
            value={sender}
            onChange={(e) => onSenderChange(e.target.value)}
            placeholder={strings.analyzer.senderPlaceholder}
            className="hc-input mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
          />
        </div>

        <div>
          <label htmlFor="link-input" className="block text-sm font-semibold text-slate-800">
            {strings.analyzer.linkLabel}
          </label>
          <input
            id="link-input"
            type="text"
            maxLength={300}
            value={link}
            onChange={(e) => onLinkChange(e.target.value)}
            placeholder={strings.analyzer.linkPlaceholder}
            className="hc-input mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
          />
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between">
          <label htmlFor="message-input" className="block text-sm font-semibold text-slate-800">
            {strings.analyzer.messageLabel}
          </label>
          <span className="hc-muted text-xs text-slate-500">
            {message.length} / {MAX_MESSAGE_LENGTH}
          </span>
        </div>
        <textarea
          id="message-input"
          rows={5}
          value={message}
          onChange={(e) => onMessageChange(e.target.value)}
          placeholder={strings.analyzer.messagePlaceholder}
          className="hc-input mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
        />
      </div>
    </section>
  );
}
