import {
  SUSPICIOUS_TLDS,
  TRUSTED_BRAND_DOMAINS,
  URL_SHORTENERS,
} from '../constants/trustedDomains';
import type { UrlFinding, UrlFlag } from '../types';
import { levenshteinDistance, MAX_MESSAGE_LENGTH } from './textUtils';

const URL_EXTRACT_REGEX = /\b(?:https?:\/\/|www\.)[^\s<>"'()]{3,200}/gi;
const BARE_DOMAIN_REGEX =
  /\b(?:[a-z0-9-]{2,30}\.)+(?:com|in|org|net|xyz|top|click|tk|ml|ga|cf|gq|buzz|work|info|ly|co)(?:\/[^\s<>"'()]{0,120})?/gi;

const IPV4_REGEX = /^(?:\d{1,3}\.){3}\d{1,3}$/;
const DECIMAL_IP_REGEX = /^\d{8,12}$/;
const CYRILLIC_OR_GREEK_REGEX = /[\u0400-\u04FF\u0370-\u03FF]/;
const LATIN_REGEX = /[a-zA-Z]/;

/**
 * Extracts unique candidate URLs from message text and an optional link field.
 * Never fetches or opens any URL.
 */
export function extractCandidateUrls(text: string, explicitLink = ''): readonly string[] {
  const cappedText = text.slice(0, MAX_MESSAGE_LENGTH);
  const combined = `${cappedText}\n${explicitLink.slice(0, 500)}`;
  const seen = new Set<string>();
  const results: string[] = [];

  const pushCandidate = (raw: string) => {
    const cleaned = raw.replace(/[.,!?;:]+$/, '').trim();
    if (!cleaned || seen.has(cleaned.toLowerCase())) return;
    seen.add(cleaned.toLowerCase());
    results.push(cleaned);
  };

  for (const match of combined.matchAll(URL_EXTRACT_REGEX)) {
    pushCandidate(match[0]);
  }
  for (const match of combined.matchAll(BARE_DOMAIN_REGEX)) {
    // Avoid duplicating substrings already captured by http(s)://...
    const candidate = match[0].replace(/[.,!?;:]+$/, '').trim();
    const alreadyCovered = results.some((existing) =>
      existing.toLowerCase().includes(candidate.toLowerCase())
    );
    if (!alreadyCovered) {
      pushCandidate(candidate);
    }
  }

  return results;
}

function getRegistrableDomain(host: string): string {
  const parts = host.split('.').filter(Boolean);
  if (parts.length <= 2) return host;
  const lastTwo = parts.slice(-2).join('.');
  // Handle common two-level ccTLDs like .co.in, .gov.in, .org.in
  if (['co.in', 'gov.in', 'org.in', 'ac.in', 'net.in'].includes(lastTwo) && parts.length >= 3) {
    return parts.slice(-3).join('.');
  }
  return lastTwo;
}

function isExactTrustedOrSubdomain(host: string, trustedDomain: string): boolean {
  return host === trustedDomain || host.endsWith(`.${trustedDomain}`);
}

/**
 * Inspects a single URL purely locally using structural, IDN, and Levenshtein brand checks.
 */
export function inspectSingleUrl(rawUrl: string): UrlFinding {
  const flags: UrlFlag[] = [];
  const hadExplicitHttp = /^http:\/\//i.test(rawUrl);
  const hadExplicitScheme = /^https?:\/\//i.test(rawUrl);
  const candidate = hadExplicitScheme ? rawUrl : `https://${rawUrl}`;

  // Detect "@" credential-masking trick before URL normalization hides it
  const afterScheme = rawUrl.replace(/^https?:\/\//i, '');
  const authorityPart = afterScheme.split('/')[0] ?? '';
  if (authorityPart.includes('@')) {
    flags.push({
      type: 'at_symbol_trick',
      weight: 30,
      label: '"@" Credential Masking Trick',
      detail: 'Contains "@" in the host portion to disguise the real destination domain.',
    });
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    flags.push({
      type: 'malformed',
      weight: 20,
      label: 'Malformed URL',
      detail: 'Link syntax is malformed or deliberately obfuscated.',
    });
    return {
      rawUrl,
      normalizedHost: '',
      protocol: hadExplicitHttp ? 'http:' : 'unknown',
      flags,
      totalWeight: 20,
    };
  }

  const host = parsed.hostname.toLowerCase().replace(/\.$/, '');
  const protocol = hadExplicitScheme ? parsed.protocol : 'unspecified';

  if (hadExplicitHttp) {
    flags.push({
      type: 'non_https',
      weight: 10,
      label: 'Unencrypted HTTP Link',
      detail: 'Uses insecure http:// instead of https://, which genuine banks avoid.',
    });
  }

  if (URL_SHORTENERS.has(host)) {
    flags.push({
      type: 'shortener',
      weight: 20,
      label: 'URL Shortener',
      detail: `Shortened link (${host}) hides the real destination website.`,
    });
  }

  if (IPV4_REGEX.test(host) || DECIMAL_IP_REGEX.test(host) || host.startsWith('[')) {
    flags.push({
      type: 'ip_host',
      weight: 32,
      label: 'Raw IP Address Host',
      detail: `Uses a raw IP address (${host}) instead of a registered domain name.`,
    });
  }

  if (host.includes('xn--')) {
    flags.push({
      type: 'punycode',
      weight: 26,
      label: 'Punycode / Internationalized Lookalike',
      detail: 'Uses punycode ("xn--") encoding, commonly abused to spoof trusted characters.',
    });
  }

  if (CYRILLIC_OR_GREEK_REGEX.test(rawUrl) && LATIN_REGEX.test(rawUrl)) {
    flags.push({
      type: 'mixed_script',
      weight: 30,
      label: 'Mixed-Script Homograph Characters',
      detail: 'Mixes Latin and Cyrillic/Greek characters to visually impersonate a real domain.',
    });
  }

  const labels = host.split('.').filter(Boolean);
  const tld = labels[labels.length - 1] ?? '';
  if (SUSPICIOUS_TLDS.has(tld)) {
    flags.push({
      type: 'suspicious_tld',
      weight: 16,
      label: `High-Risk TLD (.${tld})`,
      detail: `Uses the ".${tld}" top-level domain frequently seen in disposable phishing sites.`,
    });
  }

  const nonWwwLabels = labels[0] === 'www' ? labels.slice(1) : labels;
  if (nonWwwLabels.length >= 4) {
    flags.push({
      type: 'excessive_subdomains',
      weight: 14,
      label: 'Excessive Subdomains',
      detail: `Contains ${nonWwwLabels.length} domain levels, often used to bury the real host.`,
    });
  }

  // Brand lookalike check via Levenshtein distance & brand keyword embedding
  const registrable = getRegistrableDomain(host);
  const registrableStem = registrable.split('.')[0] ?? '';

  if (host && !IPV4_REGEX.test(host) && !URL_SHORTENERS.has(host)) {
    let matchedLookalike = false;

    for (const entry of TRUSTED_BRAND_DOMAINS) {
      if (entry.domains.some((d) => isExactTrustedOrSubdomain(host, d))) {
        matchedLookalike = false;
        break;
      }

      for (const trusted of entry.domains) {
        const trustedStem = trusted.split('.')[0] ?? '';
        const distFull = levenshteinDistance(registrable, trusted);
        const distStem = levenshteinDistance(registrableStem, trustedStem);

        const hasBrandTokenInUntrustedHost =
          trustedStem.length >= 3 &&
          (host.includes(`${trustedStem}-`) ||
            host.includes(`-${trustedStem}`) ||
            registrableStem.includes(trustedStem));

        if (
          (distFull >= 1 && distFull <= 2) ||
          (trustedStem.length >= 4 && distStem >= 1 && distStem <= 2) ||
          hasBrandTokenInUntrustedHost
        ) {
          flags.push({
            type: 'brand_lookalike',
            weight: 32,
            label: `Possible ${entry.brand} Lookalike Domain`,
            detail: `"${host}" closely resembles official domain "${trusted}" but is NOT an official ${entry.brand} site.`,
          });
          matchedLookalike = true;
          break;
        }
      }

      if (matchedLookalike) break;
    }
  }

  const totalWeight = flags.reduce((sum, f) => sum + f.weight, 0);
  return {
    rawUrl,
    normalizedHost: host,
    protocol,
    flags,
    totalWeight,
  };
}

/**
 * Extracts and locally inspects all URLs found in the message and optional link field.
 */
export function inspectUrls(text: string, explicitLink = ''): readonly UrlFinding[] {
  const candidates = extractCandidateUrls(text, explicitLink);
  return candidates.map(inspectSingleUrl);
}
