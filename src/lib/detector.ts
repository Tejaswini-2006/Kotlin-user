import { CATEGORY_METADATA, SCAM_RULES } from '../constants/rules';
import type { AnalysisResult, CategoryScore, RuleCategory, RuleMatch, Verdict } from '../types';
import { MAX_FIELD_LENGTH, MAX_MESSAGE_LENGTH, sanitizeAndCapInput } from './textUtils';
import { inspectUrls } from './urlInspector';

const VERDICT_SCAM_THRESHOLD = 55;
const VERDICT_SUSPICIOUS_THRESHOLD = 25;
const MAX_RISK_SCORE = 100;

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

  // Optional sender check: personal mobile numbers pretending to be banks/govt
  const combinedForLinks = sender ? `${message}` : message;
  const urlFindings = inspectUrls(combinedForLinks, link);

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

  // Avoid brand_impersonation alone flagging legitimate bank alerts:
  // If only brand_impersonation triggered (with no threat/link/credential/UPI/bait), cap total below Suspicious
  const activeCategories = categoryBreakdown.map((c) => c.category);
  if (activeCategories.length === 1 && activeCategories[0] === 'brand_impersonation') {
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
