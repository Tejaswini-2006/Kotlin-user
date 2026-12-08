import { Contrast, Globe, ShieldCheck, Type } from 'lucide-react';
import type { UiStrings } from '../i18n/types';
import type { AccessibilityPrefs, SupportedLanguage } from '../types';

interface HeaderProps {
  readonly strings: UiStrings;
  readonly prefs: AccessibilityPrefs;
  readonly onLanguageChange: (lang: SupportedLanguage) => void;
  readonly onToggleLargeText: () => void;
  readonly onToggleHighContrast: () => void;
}

export function Header({
  strings,
  prefs,
  onLanguageChange,
  onToggleLargeText,
  onToggleHighContrast,
}: HeaderProps) {
  return (
    <header className="hc-surface border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {strings.appTitle}
            </h1>
            <p className="hc-muted text-xs text-slate-600 sm:text-sm">{strings.appTagline}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2" aria-label="Accessibility controls">
          <label className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-sm font-medium text-slate-800 hc-input">
            <Globe className="h-4 w-4 text-blue-700" aria-hidden="true" />
            <span className="sr-only">{strings.accessibility.languageLabel}</span>
            <select
              aria-label={strings.accessibility.languageLabel}
              value={prefs.language}
              onChange={(e) => onLanguageChange(e.target.value as SupportedLanguage)}
              className="bg-transparent text-sm font-medium focus:outline-none"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
              <option value="mr">मराठी</option>
            </select>
          </label>

          <button
            type="button"
            aria-pressed={prefs.largeText}
            onClick={onToggleLargeText}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
              prefs.largeText
                ? 'border-blue-700 bg-blue-700 text-white'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
            }`}
          >
            <Type className="h-4 w-4" aria-hidden="true" />
            <span>{strings.accessibility.largeText}</span>
          </button>

          <button
            type="button"
            aria-pressed={prefs.highContrast}
            onClick={onToggleHighContrast}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
              prefs.highContrast
                ? 'border-yellow-400 bg-black text-yellow-300'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
            }`}
          >
            <Contrast className="h-4 w-4" aria-hidden="true" />
            <span>{strings.accessibility.highContrast}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
