import { useRef, type KeyboardEvent } from 'react';
import { BookOpen, History, LifeBuoy, SearchCheck } from 'lucide-react';
import type { UiStrings } from '../i18n/types';

export type ActiveTab = 'analyze' | 'trainer' | 'recovery' | 'history';

interface TabNavProps {
  readonly activeTab: ActiveTab;
  readonly strings: UiStrings;
  readonly historyCount: number;
  readonly onSelectTab: (tab: ActiveTab) => void;
}

const TAB_ORDER: readonly ActiveTab[] = ['analyze', 'trainer', 'recovery', 'history'];

export function TabNav({ activeTab, strings, historyCount, onSelectTab }: TabNavProps) {
  const buttonRefs = useRef<Partial<Record<ActiveTab, HTMLButtonElement | null>>>({});

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const delta = e.key === 'ArrowRight' ? 1 : -1;
    const nextIndex = (index + delta + TAB_ORDER.length) % TAB_ORDER.length;
    const nextTab = TAB_ORDER[nextIndex];
    if (nextTab) {
      onSelectTab(nextTab);
      buttonRefs.current[nextTab]?.focus();
    }
  };

  const tabs: ReadonlyArray<{
    readonly id: ActiveTab;
    readonly label: string;
    readonly icon: typeof SearchCheck;
  }> = [
    { id: 'analyze', label: strings.tabs.analyze, icon: SearchCheck },
    { id: 'trainer', label: strings.tabs.trainer, icon: BookOpen },
    { id: 'recovery', label: strings.tabs.recovery, icon: LifeBuoy },
    {
      id: 'history',
      label: historyCount > 0 ? `${strings.tabs.history} (${historyCount})` : strings.tabs.history,
      icon: History,
    },
  ];

  return (
    <nav aria-label="Main sections" className="border-b border-slate-200 bg-white hc-surface">
      <div
        role="tablist"
        aria-label="ScamShield workspaces"
        className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pt-2"
      >
        {tabs.map((tab, idx) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                buttonRefs.current[tab.id] = el;
              }}
              id={`tab-${tab.id}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onSelectTab(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                selected
                  ? 'border-blue-700 text-blue-800'
                  : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900 hc-muted'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
