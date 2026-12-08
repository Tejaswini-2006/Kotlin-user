import type { Verdict } from '../types';

export interface VerdictStyle {
  readonly bg: string;
  readonly border: string;
  readonly text: string;
  readonly bar: string;
}

export const VERDICT_STYLES: Record<Verdict, VerdictStyle> = {
  Safe: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-300',
    text: 'text-emerald-900',
    bar: 'bg-emerald-600',
  },
  Suspicious: {
    bg: 'bg-amber-50',
    border: 'border-amber-300',
    text: 'text-amber-950',
    bar: 'bg-amber-600',
  },
  'Likely Scam': {
    bg: 'bg-rose-50',
    border: 'border-rose-300',
    text: 'text-rose-950',
    bar: 'bg-rose-600',
  },
};
