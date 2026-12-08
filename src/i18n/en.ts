import type { UiStrings } from './types';

export const EN_STRINGS: UiStrings = {
  appTitle: 'ScamShield',
  appTagline: 'Instant Scam & Fraud Detector — runs locally in your browser',
  skipToContent: 'Skip to main content',
  tabs: {
    analyze: 'Check Message',
    trainer: 'Spot-the-Scam Trainer',
    recovery: 'I Already Clicked / Paid',
    history: 'History',
  },
  accessibility: {
    languageLabel: 'Language',
    largeText: 'Large Text',
    highContrast: 'High Contrast',
    readAloud: 'Read Verdict Aloud',
    stopReading: 'Stop Reading',
    speechUnsupported: 'Read-aloud not supported in this browser',
  },
  analyzer: {
    heading: 'Check a Suspicious Message or Link',
    subheading:
      'Paste any SMS, WhatsApp forward, email, or link. Core detection happens 100% on your device—nothing is uploaded automatically.',
    senderLabel: 'Sender name or number (optional)',
    senderPlaceholder: 'e.g., +91-9876501234 or VM-HDFCBK',
    messageLabel: 'Suspicious message text',
    messagePlaceholder: 'Paste the SMS, WhatsApp message, or email here...',
    linkLabel: 'Link to inspect separately (optional)',
    linkPlaceholder: 'e.g., http://sbi-kyc-verify.xyz/update',
    loadSamples: 'Load sample messages',
    clearAll: 'Clear',
    privacyBadge: '100% Local Analysis • Private Data Never Auto-Uploaded',
    emptyTitle: 'Paste a message or load a sample to begin',
    emptyBody:
      'You will see an instant risk score (0–100), highlighted red flags in plain language, and link inspection without ever opening the link.',
    riskScore: 'Risk Score',
    copyWarning: 'Copy warning to forward to family',
    copied: 'Copied!',
    scoreBreakdown: 'Score Breakdown by Category',
    highlightedTitle: 'Highlighted Red Flags in Message',
    triggeredRules: 'Why This Was Flagged',
    urlInspectorTitle: 'Local Link Inspection (Never Opened or Fetched)',
    noUrlsFound: 'No URLs detected in this message.',
    truncatedNotice: 'Input exceeded 4,000 characters and was safely capped before analysis.',
  },
  aiPanel: {
    title: 'Optional AI Second Opinion (Privacy-Redacted)',
    subtitle:
      'OTPs, card numbers, Aadhaar/PAN, phone numbers, emails, and UPI IDs are redacted on your device before sending.',
    redactedPreview: 'Text that will be sent (redacted preview):',
    askButton: 'Explain Simply',
    loading: 'Generating explanation...',
    sourceGemini: 'Gemini Second Opinion',
    sourceOffline: 'Offline Guidance Mode',
    nextStepsTitle: 'Recommended Next Steps',
  },
  verdicts: {
    Safe: 'Safe',
    Suspicious: 'Suspicious',
    'Likely Scam': 'Likely Scam',
  },
};
