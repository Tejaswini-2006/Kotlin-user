import { useState } from 'react';
import { LifeBuoy, PhoneCall } from 'lucide-react';
import type { AnalysisResult } from '../types';
import { ComplaintBuilder } from './ComplaintBuilder';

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

  const toggleStep = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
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
          <PhoneCall className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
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

      <ComplaintBuilder sender={sender} analysis={analysis} />
    </div>
  );
}
