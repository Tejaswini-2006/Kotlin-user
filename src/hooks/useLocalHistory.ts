import { useCallback, useState } from 'react';
import { appendHistoryEntry, clearHistory, loadHistory } from '../lib/storage';
import type { HistoryEntry, Verdict } from '../types';

export function useLocalHistory(historyEnabled: boolean) {
  const [entries, setEntries] = useState<readonly HistoryEntry[]>(() => loadHistory());

  const recordScan = useCallback(
    (verdict: Verdict, score: number, rawMessage: string) => {
      if (!historyEnabled || !rawMessage.trim()) return;
      setEntries((prev) => appendHistoryEntry(prev, { verdict, score, rawMessage }));
    },
    [historyEnabled]
  );

  const wipeHistory = useCallback(() => {
    clearHistory();
    setEntries([]);
  }, []);

  return { entries, recordScan, wipeHistory };
}
