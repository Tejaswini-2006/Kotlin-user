import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { buildComplaintSummary } from '../lib/advice';
import { redactSensitiveData } from '../lib/redact';
import type { AnalysisResult } from '../types';

interface ComplaintBuilderProps {
  readonly sender: string;
  readonly analysis: AnalysisResult;
}

export function ComplaintBuilder({ sender, analysis }: ComplaintBuilderProps) {
  const [amountLost, setAmountLost] = useState('');
  const [transactionRef, setTransactionRef] = useState('');
  const [copied, setCopied] = useState(false);

  const complaintText = buildComplaintSummary({
    sender,
    sanitizedSnippet: redactSensitiveData(analysis.analyzedText).redactedText.slice(0, 240),
    analysis,
    amountLost: amountLost.trim(),
    transactionRef: transactionRef.trim(),
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(complaintText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="hc-surface rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="text-lg font-bold text-slate-900">Generate Copyable Complaint Summary</h3>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="amount-lost" className="block text-sm font-semibold text-slate-800">
            Amount lost (optional)
          </label>
          <input
            id="amount-lost"
            type="text"
            maxLength={40}
            value={amountLost}
            onChange={(e) => setAmountLost(e.target.value)}
            placeholder="e.g., INR 5,000"
            className="hc-input mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="txn-ref" className="block text-sm font-semibold text-slate-800">
            UPI / UTR / Reference ID (optional)
          </label>
          <input
            id="txn-ref"
            type="text"
            maxLength={60}
            value={transactionRef}
            onChange={(e) => setTransactionRef(e.target.value)}
            placeholder="e.g., 432198765432"
            className="hc-input mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <pre className="mt-4 whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-slate-800 hc-input">
        {complaintText}
      </pre>

      <button
        type="button"
        onClick={() => void handleCopy()}
        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
      >
        {copied ? (
          <Check className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4" aria-hidden="true" />
        )}
        <span>{copied ? 'Complaint Summary Copied!' : 'Copy Complaint Summary'}</span>
      </button>
    </section>
  );
}
