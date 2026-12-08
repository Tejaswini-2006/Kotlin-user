import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Shield } from 'lucide-react';
import { AiSecondOpinion } from './components/AiSecondOpinion';
import { AnalyzerInput } from './components/AnalyzerInput';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HighlightedMessage } from './components/HighlightedMessage';
import { HistoryTab } from './components/HistoryTab';
import { RuleMatchesList } from './components/RuleMatchesList';
import { TabNav, type ActiveTab } from './components/TabNav';
import { UrlFindingsCard } from './components/UrlFindingsCard';
import { VerdictCard } from './components/VerdictCard';
import { useAccessibility } from './hooks/useAccessibility';
import { useDebouncedValue } from './hooks/useDebouncedValue';
import { useLocalHistory } from './hooks/useLocalHistory';
import { getStrings } from './i18n';
import { analyzeMessage } from './lib/detector';
import type { SampleMessage } from './types';

const TrainerTab = lazy(() => import('./components/TrainerTab'));
const RecoveryTab = lazy(() => import('./components/RecoveryTab'));

export default function App() {
  const {
    prefs,
    speechSupported,
    isSpeaking,
    speakText,
    stopSpeaking,
    toggleLargeText,
    toggleHighContrast,
    setLanguage,
    setHistoryEnabled,
  } = useAccessibility();

  const strings = useMemo(() => getStrings(prefs.language), [prefs.language]);
  const { entries, recordScan, wipeHistory } = useLocalHistory(prefs.historyEnabled);

  const [activeTab, setActiveTab] = useState<ActiveTab>('analyze');
  const [sender, setSender] = useState('');
  const [message, setMessage] = useState('');
  const [link, setLink] = useState('');

  const debouncedMessage = useDebouncedValue(message, 180);
  const debouncedSender = useDebouncedValue(sender, 180);
  const debouncedLink = useDebouncedValue(link, 180);

  const analysis = useMemo(
    () => analyzeMessage(debouncedMessage, debouncedSender, debouncedLink),
    [debouncedMessage, debouncedSender, debouncedLink]
  );

  const hasInput = Boolean(debouncedMessage.trim() || debouncedLink.trim());

  // Record to opt-in local history only when user loads a sample or pauses on non-empty input
  useEffect(() => {
    if (!prefs.historyEnabled || !hasInput) return;
    const timer = setTimeout(() => {
      recordScan(analysis.verdict, analysis.score, debouncedMessage || debouncedLink);
    }, 1200);
    return () => clearTimeout(timer);
  }, [
    prefs.historyEnabled,
    hasInput,
    analysis.verdict,
    analysis.score,
    debouncedMessage,
    debouncedLink,
    recordScan,
  ]);

  const handleLoadSample = (sample: SampleMessage) => {
    setSender(sample.sender);
    setMessage(sample.message);
    setLink(sample.link);
  };

  const handleClear = () => {
    stopSpeaking();
    setSender('');
    setMessage('');
    setLink('');
  };

  return (
    <ErrorBoundary>
      <div className={`min-h-screen flex flex-col ${prefs.largeText ? 'text-lg' : 'text-base'}`}>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-blue-700 focus:px-4 focus:py-2 focus:text-white"
        >
          {strings.skipToContent}
        </a>

        <Header
          strings={strings}
          prefs={prefs}
          onLanguageChange={setLanguage}
          onToggleLargeText={toggleLargeText}
          onToggleHighContrast={toggleHighContrast}
        />

        <TabNav
          activeTab={activeTab}
          strings={strings}
          historyCount={entries.length}
          onSelectTab={setActiveTab}
        />

        <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
          {activeTab === 'analyze' && (
            <div
              id="panel-analyze"
              role="tabpanel"
              aria-labelledby="tab-analyze"
              className="space-y-6"
            >
              <AnalyzerInput
                strings={strings}
                sender={sender}
                message={message}
                link={link}
                onSenderChange={setSender}
                onMessageChange={setMessage}
                onLinkChange={setLink}
                onLoadSample={handleLoadSample}
                onClear={handleClear}
              />

              {analysis.wasTruncated && (
                <p
                  role="status"
                  className="rounded-xl bg-amber-50 p-3 text-sm font-medium text-amber-950 border border-amber-200"
                >
                  {strings.analyzer.truncatedNotice}
                </p>
              )}

              {!hasInput ? (
                <div className="hc-surface rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                  <Shield className="mx-auto h-10 w-10 text-blue-700" aria-hidden="true" />
                  <h3 className="mt-3 text-lg font-bold text-slate-900">
                    {strings.analyzer.emptyTitle}
                  </h3>
                  <p className="hc-muted mx-auto mt-1 max-w-xl text-sm text-slate-600">
                    {strings.analyzer.emptyBody}
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  <VerdictCard
                    strings={strings}
                    analysis={analysis}
                    sender={debouncedSender}
                    speechSupported={speechSupported}
                    isSpeaking={isSpeaking}
                    onSpeak={speakText}
                    onStopSpeak={stopSpeaking}
                  />

                  <div className="grid gap-6 lg:grid-cols-2">
                    <HighlightedMessage
                      title={strings.analyzer.highlightedTitle}
                      text={analysis.analyzedText}
                      matches={analysis.matches}
                    />
                    <RuleMatchesList
                      title={strings.analyzer.triggeredRules}
                      matches={analysis.matches}
                    />
                  </div>

                  <UrlFindingsCard
                    title={strings.analyzer.urlInspectorTitle}
                    emptyText={strings.analyzer.noUrlsFound}
                    findings={analysis.urlFindings}
                  />

                  <AiSecondOpinion
                    strings={strings}
                    analysis={analysis}
                    language={prefs.language}
                  />
                </div>
              )}
            </div>
          )}

          {activeTab === 'trainer' && (
            <div id="panel-trainer" role="tabpanel" aria-labelledby="tab-trainer">
              <Suspense
                fallback={
                  <div className="p-8 text-center text-sm text-slate-600">Loading trainer...</div>
                }
              >
                <TrainerTab />
              </Suspense>
            </div>
          )}

          {activeTab === 'recovery' && (
            <div id="panel-recovery" role="tabpanel" aria-labelledby="tab-recovery">
              <Suspense
                fallback={
                  <div className="p-8 text-center text-sm text-slate-600">
                    Loading recovery guide...
                  </div>
                }
              >
                <RecoveryTab sender={debouncedSender} analysis={analysis} />
              </Suspense>
            </div>
          )}

          {activeTab === 'history' && (
            <div id="panel-history" role="tabpanel" aria-labelledby="tab-history">
              <HistoryTab
                historyEnabled={prefs.historyEnabled}
                entries={entries}
                onToggleEnabled={setHistoryEnabled}
                onClearAll={wipeHistory}
              />
            </div>
          )}
        </main>

        <footer className="hc-surface border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-600">
          ScamShield • Privacy-first local fraud detector • Official India Cyber Helpline: 1930
          &amp; cybercrime.gov.in (verify directly)
        </footer>
      </div>
    </ErrorBoundary>
  );
}
