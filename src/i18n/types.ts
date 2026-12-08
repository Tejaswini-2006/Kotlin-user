export interface UiStrings {
  readonly appTitle: string;
  readonly appTagline: string;
  readonly skipToContent: string;
  readonly tabs: {
    readonly analyze: string;
    readonly trainer: string;
    readonly recovery: string;
    readonly history: string;
  };
  readonly accessibility: {
    readonly languageLabel: string;
    readonly largeText: string;
    readonly highContrast: string;
    readonly readAloud: string;
    readonly stopReading: string;
    readonly speechUnsupported: string;
  };
  readonly analyzer: {
    readonly heading: string;
    readonly subheading: string;
    readonly senderLabel: string;
    readonly senderPlaceholder: string;
    readonly messageLabel: string;
    readonly messagePlaceholder: string;
    readonly linkLabel: string;
    readonly linkPlaceholder: string;
    readonly loadSamples: string;
    readonly clearAll: string;
    readonly privacyBadge: string;
    readonly emptyTitle: string;
    readonly emptyBody: string;
    readonly riskScore: string;
    readonly copyWarning: string;
    readonly copied: string;
    readonly scoreBreakdown: string;
    readonly highlightedTitle: string;
    readonly triggeredRules: string;
    readonly urlInspectorTitle: string;
    readonly noUrlsFound: string;
    readonly truncatedNotice: string;
  };
  readonly aiPanel: {
    readonly title: string;
    readonly subtitle: string;
    readonly redactedPreview: string;
    readonly askButton: string;
    readonly loading: string;
    readonly sourceGemini: string;
    readonly sourceOffline: string;
    readonly nextStepsTitle: string;
  };
  readonly verdicts: {
    readonly Safe: string;
    readonly Suspicious: string;
    readonly 'Likely Scam': string;
  };
}
