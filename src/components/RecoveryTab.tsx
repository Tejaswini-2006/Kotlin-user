import { useState } from 'react';
import { Check, Copy, LifeBuoy, PhoneCall } from 'lucide-react';
import { buildComplaintSummary } from '../lib/advice';
import { redactSensitiveData } from '../lib/redact';
import type { AnalysisResult } from '../types';

interface RecoveryTabProps {
  readonly sender: string;
  readonly analysis: AnalysisResult;
}

const RECOVERY_STEPS: readonly {
  readonly id: string;
  readonly title: string;
  readonly detail: string;
}[] = [
  {
    id: 'step-bank',
    title: '1. Call your bank immediately to block cards & UPI',
    detail:
      'Use the official helpline on the back of your debit/credit card or inside your official banking app to freeze UPI/netbanking.',
  },
  {
    id: 'step-1930',
    title: '2. Report within the golden hour on 1930 & cybercrime.gov.in',
    detail:
      'Calling India National Cyber Crime Helpline 1930 quickly can help freeze stolen funds before scammers withdraw them.',
  },
  {
    id: 'step-passwords',
    title: '3. Change passwords & uninstall any remote-access app',
    detail:
      'Remove AnyDesk, TeamViewer, or QuickSupport if installed, and reset banking, email, and UPI PINs from a clean device.',
  },
  {
    id: 'step-evidence',
    title: '4. Preserve screenshots, transaction IDs & sender info',
    detail:
      'Take screenshots of the SMS/WhatsApp chat, suspicious link, bank debit SMS, and UTR/UPI reference number for your complaint.',
  },
];

export default function RecoveryTab({ sender, analysis }: RecoveryTabProps) {
  const [checkedIds, setCheckedIds] = useState<readonly string[]>([]);
  const [amountLost, setAmountLost] = useState('');
  const [transactionRef, setTransactionRef] = useState('');
  const [copied, setCopied] = useState(false);

  const toggleStep = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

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
      // Clipboard blocked
    }
  };

  return (
    <div className="space-y-6">
      <section className="hc-surface rounded-2xl border border-rose-200 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <LifeBuoy className="h-7 w-7 shrink-0 text-rose-700" aria-hidden="true" />
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Emergency Recovery Checklist (If You Clicked or Paid)
            </h2>
            <p className="hc-muted mt-1 text-sm text-slate-600">
              Act calmly and quickly. Time matters most for freezing fraudulent bank transfers.
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-medium text-amber-950">
          <PhoneCall className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Important: Always verify official bank numbers on your physical card/passbook and
            confirm official government portals (<strong>1930</strong> and{' '}
            <strong>https://cybercrime.gov.in</strong>) directly in your browser.
          </span>
        </div>

        <ul className="mt-5 space-y-3">
          {RECOVERY_STEPS.map((step) => {
            const done = checkedIds.includes(step.id);
            return (
              <li key={step.id} className="rounded-xl border border-slate-200 p-3.5 hc-input">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() => toggleStep(step.id)}
                    className="mt-1 h-4 w-4 rounded border-slate-400 text-blue-700"
                  />
                  <div>
                    <span className={`font-semibold ${done ? 'line-through opacity-70' : ''}`}>
                      {step.title}
                    </span>
                    <p className="hc-muted mt-0.5 text-sm text-slate-600">{step.detail}</p>
                  </div>
                </label>
              </li>
            );
          })}
        </ul>
      </section>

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
    </div>
  );
}
