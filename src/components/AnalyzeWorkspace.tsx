import { Shield } from 'lucide-react';
import type { UiStrings } from '../i18n/types';
import type { AnalysisResult, SampleMessage, SupportedLanguage } from '../types';
import { AiSecondOpinion } from './AiSecondOpinion';
import { AnalyzerInput } from './AnalyzerInput';
import { HighlightedMessage } from './HighlightedMessage';
import { RuleMatchesList } from './RuleMatchesList';
import { UrlFindingsCard } from './UrlFindingsCard';
import { VerdictCard } from './VerdictCard';

interface AnalyzeWorkspaceProps {
  readonly strings: UiStrings;
  readonly language: SupportedLanguage;
  readonly sender: string;
  readonly message: string;
  readonly link: string;
  readonly debouncedSender: string;
  readonly hasInput: boolean;
  readonly analysis: AnalysisResult;
  readonly speechSupported: boolean;
  readonly isSpeaking: boolean;
  readonly onSenderChange: (val: string) => void;
  readonly onMessageChange: (val: string) => void;
  readonly onLinkChange: (val: string) => void;
  readonly onLoadSample: (sample: SampleMessage) => void;
  readonly onClear: () => void;
  readonly onSpeak: (text: string) => void;
  readonly onStopSpeak: () => void;
}

export function AnalyzeWorkspace({
  strings,
  language,
  sender,
  message,
  link,
  debouncedSender,
  hasInput,
  analysis,
  speechSupported,
  isSpeaking,
  onSenderChange,
  onMessageChange,
  onLinkChange,
  onLoadSample,
  onClear,
  onSpeak,
  onStopSpeak,
}: AnalyzeWorkspaceProps) {
  return (
    <div className="space-y-6">
      <AnalyzerInput
        strings={strings}
        sender={sender}
        message={message}
        link={link}
        onSenderChange={onSenderChange}
        onMessageChange={onMessageChange}
        onLinkChange={onLinkChange}
        onLoadSample={onLoadSample}
        onClear={onClear}
      />

      {analysis.wasTruncated && (
        <p
          role="status"
          className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm font-medium text-amber-950"
        >
          {strings.analyzer.truncatedNotice}
        </p>
      )}

      {!hasInput ? (
        <div className="hc-surface rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Shield className="mx-auto h-10 w-10 text-blue-700" aria-hidden="true" />
          <h3 className="mt-3 text-lg font-bold text-slate-900">{strings.analyzer.emptyTitle}</h3>
          <p className="hc-muted mx-auto mt-1 max-w-xl text-sm text-slate-600">
            {strings.analyzer.emptyBody}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <VerdictCard
            strings={strings}
            language={language}
            analysis={analysis}
            sender={debouncedSender}
            speechSupported={speechSupported}
            isSpeaking={isSpeaking}
            onSpeak={onSpeak}
            onStopSpeak={onStopSpeak}
          />

          <div className="grid gap-6 lg:grid-cols-2">
            <HighlightedMessage
              title={strings.analyzer.highlightedTitle}
              text={analysis.analyzedText}
              matches={analysis.matches}
            />
            <RuleMatchesList title={strings.analyzer.triggeredRules} matches={analysis.matches} />
          </div>

          <UrlFindingsCard
            title={strings.analyzer.urlInspectorTitle}
            emptyText={strings.analyzer.noUrlsFound}
            findings={analysis.urlFindings}
          />

          <AiSecondOpinion strings={strings} analysis={analysis} language={language} />
        </div>
      )}
    </div>
  );
}
