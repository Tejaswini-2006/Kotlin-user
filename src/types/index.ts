export type Verdict = 'Safe' | 'Suspicious' | 'Likely Scam';

export type SupportedLanguage = 'en' | 'hi' | 'mr';

export type RuleCategory =
  | 'urgency_threats'
  | 'credential_theft'
  | 'fake_kyc_utility'
  | 'bait_jobs_prizes'
  | 'remote_access'
  | 'upi_payment_tricks'
  | 'brand_impersonation'
  | 'suspicious_links'
  | 'style_signals';

export interface ScamRule {
  readonly id: string;
  readonly category: RuleCategory;
  readonly label: string;
  readonly weight: number;
  readonly pattern: RegExp;
  readonly explanation: string;
  readonly negativePattern?: RegExp;
}

export interface RuleMatch {
  readonly ruleId: string;
  readonly category: RuleCategory;
  readonly label: string;
  readonly weight: number;
  readonly matchedText: string;
  readonly startIndex: number;
  readonly endIndex: number;
  readonly explanation: string;
}

export interface CategoryScore {
  readonly category: RuleCategory;
  readonly label: string;
  readonly rawScore: number;
  readonly cappedScore: number;
  readonly maxCap: number;
  readonly matchCount: number;
}

export type UrlFlagType =
  | 'shortener'
  | 'ip_host'
  | 'punycode'
  | 'mixed_script'
  | 'suspicious_tld'
  | 'excessive_subdomains'
  | 'at_symbol_trick'
  | 'non_https'
  | 'brand_lookalike'
  | 'malformed';

export interface UrlFlag {
  readonly type: UrlFlagType;
  readonly weight: number;
  readonly label: string;
  readonly detail: string;
}

export interface UrlFinding {
  readonly rawUrl: string;
  readonly normalizedHost: string;
  readonly protocol: string;
  readonly flags: readonly UrlFlag[];
  readonly totalWeight: number;
}

export interface AnalysisResult {
  readonly score: number;
  readonly verdict: Verdict;
  readonly matches: readonly RuleMatch[];
  readonly categoryBreakdown: readonly CategoryScore[];
  readonly urlFindings: readonly UrlFinding[];
  readonly analyzedText: string;
  readonly wasTruncated: boolean;
}

export interface RedactionCounts {
  readonly otps: number;
  readonly cards: number;
  readonly aadhaar: number;
  readonly phones: number;
  readonly emails: number;
  readonly upiIds: number;
  readonly panIds: number;
  readonly accounts: number;
}

export interface RedactionResult {
  readonly redactedText: string;
  readonly counts: RedactionCounts;
  readonly totalRedacted: number;
}

export interface ExplainRequestPayload {
  readonly text: string;
  readonly language: SupportedLanguage;
  readonly verdict: Verdict;
  readonly score: number;
  readonly reasons: readonly string[];
}

export interface ExplainResponse {
  readonly source: 'gemini' | 'offline';
  readonly language: SupportedLanguage;
  readonly headline: string;
  readonly explanation: string;
  readonly nextSteps: readonly string[];
  readonly notice?: string;
}

export interface TrainerItem {
  readonly id: string;
  readonly title: string;
  readonly sender: string;
  readonly message: string;
  readonly link?: string;
  readonly isScam: boolean;
  readonly explanation: string;
}

export interface SampleMessage {
  readonly id: string;
  readonly label: string;
  readonly sender: string;
  readonly message: string;
  readonly link: string;
}

export interface HistoryEntry {
  readonly id: string;
  readonly timestamp: string;
  readonly verdict: Verdict;
  readonly score: number;
  readonly snippet: string;
}

export interface AccessibilityPrefs {
  readonly largeText: boolean;
  readonly highContrast: boolean;
  readonly language: SupportedLanguage;
  readonly historyEnabled: boolean;
}
