import type { RedactionCounts, RedactionResult } from '../types';

const EMAIL_REGEX = /\b[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9.-]{1,120}\.[A-Za-z]{2,12}\b/g;
const UPI_ID_REGEX =
  /\b[A-Za-z0-9._-]{2,40}@(?:okaxis|okicici|okhdfcbank|oksbi|ybl|ibl|axl|paytm|upi|apl|barodampay|sbi|icici|hdfc)\b/gi;
const PAN_REGEX = /\b[A-Z]{5}\d{4}[A-Z]\b/g;
const CARD_REGEX = /\b(?:\d{4}[ -]?){3}\d{1,7}\b/g;
const AADHAAR_REGEX = /\b\d{4}[ -]?\d{4}[ -]?\d{4}\b/g;
const PHONE_REGEX = /(?:\+91[-.\s]?|0)?\b[6-9]\d{4}[-.\s]?\d{5}\b/g;
const ACCOUNT_REGEX =
  /\b((?:a\/c|ac|acct|account)\s*(?:no\.?|number|#)?\s*[:-]?\s*)(?:[xX*]{0,8}\d{4,18})\b/gi;
const OTP_CONTEXT_REGEX = /\b(otp|code|pin|cvv|mpin)\b([^0-9\n]{0,20})\b(\d{3,8})\b/gi;

/**
 * Redacts sensitive personal/financial identifiers (OTPs, cards, Aadhaar, PAN,
 * account numbers, phones, emails, and UPI IDs) locally before any text leaves the browser.
 */
export function redactSensitiveData(rawText: string): RedactionResult {
  let otps = 0;
  let cards = 0;
  let aadhaar = 0;
  let phones = 0;
  let emails = 0;
  let upiIds = 0;
  let panIds = 0;
  let accounts = 0;

  let text = rawText;

  text = text.replace(UPI_ID_REGEX, () => {
    upiIds += 1;
    return '[REDACTED_UPI]';
  });

  text = text.replace(EMAIL_REGEX, () => {
    emails += 1;
    return '[REDACTED_EMAIL]';
  });

  text = text.replace(PAN_REGEX, () => {
    panIds += 1;
    return '[REDACTED_PAN]';
  });

  text = text.replace(ACCOUNT_REGEX, (_full, prefix: string) => {
    accounts += 1;
    return `${prefix}[REDACTED_ACCOUNT]`;
  });

  // Order matters: cards (13-19 digits) -> Aadhaar (12 digits) -> Phones (10 digits)
  text = text.replace(CARD_REGEX, (match) => {
    const digitsOnly = match.replace(/\D/g, '');
    if (digitsOnly.length >= 13 && digitsOnly.length <= 19) {
      cards += 1;
      return '[REDACTED_CARD]';
    }
    return match;
  });

  text = text.replace(AADHAAR_REGEX, (match) => {
    const digitsOnly = match.replace(/\D/g, '');
    if (digitsOnly.length === 12) {
      aadhaar += 1;
      return '[REDACTED_AADHAAR]';
    }
    return match;
  });

  text = text.replace(PHONE_REGEX, () => {
    phones += 1;
    return '[REDACTED_PHONE]';
  });

  text = text.replace(OTP_CONTEXT_REGEX, (_full, keyword: string, sep: string) => {
    otps += 1;
    return `${keyword}${sep}[REDACTED_CODE]`;
  });

  const counts: RedactionCounts = {
    otps,
    cards,
    aadhaar,
    phones,
    emails,
    upiIds,
    panIds,
    accounts,
  };

  const totalRedacted = otps + cards + aadhaar + phones + emails + upiIds + panIds + accounts;

  return {
    redactedText: text,
    counts,
    totalRedacted,
  };
}
