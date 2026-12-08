import { describe, expect, it } from 'vitest';
import { extractCandidateUrls, inspectSingleUrl, inspectUrls } from './urlInspector';

describe('extractCandidateUrls', () => {
  it('extracts URLs from message text and explicit link field without duplicates', () => {
    const urls = extractCandidateUrls(
      'Check http://bit.ly/demo-link now.',
      'http://bit.ly/demo-link'
    );
    expect(urls).toEqual(['http://bit.ly/demo-link']);
  });
});

describe('inspectSingleUrl', () => {
  it('flags URL shorteners', () => {
    const finding = inspectSingleUrl('https://bit.ly/3xPrize');
    expect(finding.flags.some((f) => f.type === 'shortener')).toBe(true);
  });

  it('flags raw IP address hosts', () => {
    const finding = inspectSingleUrl('http://192.168.1.45/sbi-login');
    expect(finding.flags.some((f) => f.type === 'ip_host')).toBe(true);
    expect(finding.flags.some((f) => f.type === 'non_https')).toBe(true);
  });

  it('flags punycode domains (xn--)', () => {
    const finding = inspectSingleUrl('https://xn--sbi-kyc-9ta.com/login');
    expect(finding.flags.some((f) => f.type === 'punycode')).toBe(true);
  });

  it('flags mixed-script Cyrillic/Latin lookalike URLs', () => {
    const finding = inspectSingleUrl('https://аmazon.in/verify'); // Cyrillic 'а'
    expect(finding.flags.some((f) => f.type === 'mixed_script')).toBe(true);
  });

  it('flags suspicious TLDs like .xyz and .top', () => {
    const finding = inspectSingleUrl('https://verify-account.xyz/kyc');
    expect(finding.flags.some((f) => f.type === 'suspicious_tld')).toBe(true);
  });

  it('flags excessive subdomains', () => {
    const finding = inspectSingleUrl('https://login.secure.verify.account.example.com/auth');
    expect(finding.flags.some((f) => f.type === 'excessive_subdomains')).toBe(true);
  });

  it('flags "@" credential-masking tricks', () => {
    const finding = inspectSingleUrl('https://sbi.co.in@evil-phish.com/login');
    expect(finding.flags.some((f) => f.type === 'at_symbol_trick')).toBe(true);
  });

  it('flags brand lookalike domains using Levenshtein distance', () => {
    const typosquat = inspectSingleUrl('https://hdfcbnak.com/login');
    expect(typosquat.flags.some((f) => f.type === 'brand_lookalike')).toBe(true);

    const hyphenBrand = inspectSingleUrl('https://sbi-kyc-update.com/verify');
    expect(hyphenBrand.flags.some((f) => f.type === 'brand_lookalike')).toBe(true);
  });

  it('passes official trusted HTTPS domains cleanly', () => {
    const official = inspectSingleUrl('https://sbi.co.in/web/personal-banking');
    expect(official.flags).toHaveLength(0);
    expect(official.totalWeight).toBe(0);

    const officialGov = inspectUrls('Visit https://cybercrime.gov.in');
    expect(officialGov[0]?.flags).toHaveLength(0);
  });

  it('flags malformed URLs without throwing', () => {
    const malformed = inspectSingleUrl('http://[::1');
    expect(malformed.flags.some((f) => f.type === 'malformed')).toBe(true);
  });
});
