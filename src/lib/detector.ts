import { CATEGORY_METADATA, SCAM_RULES } from '../constants/rules';
import type { AnalysisResult, CategoryScore, RuleCategory, RuleMatch, Verdict } from '../types';
import { MAX_FIELD_LENGTH, MAX_MESSAGE_LENGTH, sanitizeAndCapInput } from './textUtils';
import { inspectUrls } from './urlInspector';

const VERDICT_SCAM_THRESHOLD = 55;
const VERDICT_SUSPICIOUS_THRESHOLD = 25;
const MAX_RISK_SCORE = 100;
const PERSONAL_MOBILE_SENDER_REGEX = /(?:\+91[-.\s]?|0)?[6-9]\d{4}[-.\s]?\d{5}/;
const INSTITUTION_CLAIM_REGEX =
  /\b(?:sbi|hdfc|icici|axis|rbi|npci|paytm|phonepe|gpay|trai|uidai|aadhaar|epfo|electricity|msedcl|bescom|kyc|income tax|bluedart|india post|fedex)\b/i;

/**
 * Maps a bounded 0-100 risk score to a human-readable Verdict.
 */
export function scoreToVerdict(score: number): Verdict {
  if (score >= VERDICT_SCAM_THRESHOLD) return 'Likely Scam';
  if (score >= VERDICT_SUSPICIOUS_THRESHOLD) return 'Suspicious';
  return 'Safe';
}

/**
 * Deterministic, explainable, ReDoS-safe local fraud analysis engine.
 * Runs 100% locally in the browser with category score capping to avoid double counting.
 */
export function analyzeMessage(rawMessage: string, rawSender = '', rawLink = ''): AnalysisResult {
  const { text: message, wasTruncated } = sanitizeAndCapInput(rawMessage, MAX_MESSAGE_LENGTH);
  const { text: sender } = sanitizeAndCapInput(rawSender, MAX_FIELD_LENGTH);
  const { text: link } = sanitizeAndCapInput(rawLink, MAX_FIELD_LENGTH);

  if (!message && !link) {
    return {
      score: 0,
      verdict: 'Safe',
      matches: [],
      categoryBreakdown: [],
      urlFindings: [],
      analyzedText: '',
      wasTruncated: false,
    };
  }

  const matches: RuleMatch[] = [];
  const rawCategoryTotals = new Map<RuleCategory, number>();
  const categoryMatchCounts = new Map<RuleCategory, number>();

  for (const rule of SCAM_RULES) {
    if (rule.negativePattern && rule.negativePattern.test(message)) {
      continue;
    }

    const hit = rule.pattern.exec(message);
    if (!hit || hit[0].length === 0) continue;

    matches.push({
      ruleId: rule.id,
      category: rule.category,
      label: rule.label,
      weight: rule.weight,
      matchedText: hit[0],
      startIndex: hit.index,
      endIndex: hit.index + hit[0].length,
      explanation: rule.explanation,
    });

    rawCategoryTotals.set(rule.category, (rawCategoryTotals.get(rule.category) ?? 0) + rule.weight);
    categoryMatchCounts.set(rule.category, (categoryMatchCounts.get(rule.category) ?? 0) + 1);
  }

  // Check if a personal mobile number sender claims to be a bank, utility, or government agency
  if (
    sender &&
    PERSONAL_MOBILE_SENDER_REGEX.test(sender) &&
    INSTITUTION_CLAIM_REGEX.test(message)
  ) {
    rawCategoryTotals.set(
      'brand_impersonation',
      (rawCategoryTotals.get('brand_impersonation') ?? 0) + 14
    );
    categoryMatchCounts.set(
      'brand_impersonation',
      (categoryMatchCounts.get('brand_impersonation') ?? 0) + 1
    );
    matches.push({
      ruleId: 'sender-personal-number',
      category: 'brand_impersonation',
      label: 'Personal Mobile Number Impersonating Official Sender',
      weight: 14,
      matchedText: sender,
      startIndex: -1,
      endIndex: -1,
      explanation:
        'Official banks, utilities, and government agencies send alerts via verified shortcodes, not personal 10-digit mobile numbers.',
    });
  }

  const urlFindings = inspectUrls(message, link);

  let linkRawScore = 0;
  let linkFlagCount = 0;
  for (const finding of urlFindings) {
    if (finding.totalWeight > 0) {
      linkRawScore += finding.totalWeight;
      linkFlagCount += finding.flags.length;
    }
  }

  if (linkRawScore > 0) {
    rawCategoryTotals.set('suspicious_links', linkRawScore);
    categoryMatchCounts.set('suspicious_links', linkFlagCount);
  }

  // Build category breakdown with per-category caps to prevent double-counting inflation
  const categoryBreakdown: CategoryScore[] = [];
  let combinedScore = 0;

  for (const meta of CATEGORY_METADATA) {
    const rawScore = rawCategoryTotals.get(meta.category) ?? 0;
    const matchCount = categoryMatchCounts.get(meta.category) ?? 0;
    if (rawScore <= 0) continue;

    const cappedScore = Math.min(meta.maxCap, rawScore);
    combinedScore += cappedScore;
    categoryBreakdown.push({
      category: meta.category,
      label: meta.label,
      rawScore,
      cappedScore,
      maxCap: meta.maxCap,
      matchCount,
    });
  }

  // Avoid brand_impersonation alone flagging legitimate bank alerts,
  // unless a personal 10-digit mobile number is impersonating an official institution
  const activeCategories = categoryBreakdown.map((c) => c.category);
  const hasPersonalSenderImpersonation = matches.some((m) => m.ruleId === 'sender-personal-number');
  if (
    activeCategories.length === 1 &&
    activeCategories[0] === 'brand_impersonation' &&
    !hasPersonalSenderImpersonation
  ) {
    combinedScore = Math.min(combinedScore, 15);
  }

  const finalScore = Math.min(MAX_RISK_SCORE, Math.max(0, Math.round(combinedScore)));
  const verdict = scoreToVerdict(finalScore);

  return {
    score: finalScore,
    verdict,
    matches: matches.sort((a, b) => b.weight - a.weight),
    categoryBreakdown: categoryBreakdown.sort((a, b) => b.cappedScore - a.cappedScore),
    urlFindings,
    analyzedText: message,
    wasTruncated,
  };
}
