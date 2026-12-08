import type { RuleCategory, ScamRule } from '../types';

export interface CategoryMeta {
  readonly category: RuleCategory;
  readonly label: string;
  readonly maxCap: number;
}

export const CATEGORY_METADATA: readonly CategoryMeta[] = [
  { category: 'credential_theft', label: 'OTP / PIN / Credential Requests', maxCap: 45 },
  { category: 'remote_access', label: 'Remote Access Apps', maxCap: 45 },
  { category: 'upi_payment_tricks', label: 'UPI / QR Payment Tricks', maxCap: 40 },
  { category: 'fake_kyc_utility', label: 'Fake KYC / Utility / SIM Threats', maxCap: 35 },
  { category: 'urgency_threats', label: 'Urgency & Legal Threats', maxCap: 35 },
  { category: 'bait_jobs_prizes', label: 'Prize / Lottery / Task Job Bait', maxCap: 35 },
  { category: 'suspicious_links', label: 'Suspicious Links', maxCap: 45 },
  { category: 'brand_impersonation', label: 'Brand / Authority Impersonation', maxCap: 20 },
  { category: 'style_signals', label: 'Deceptive Formatting Signals', maxCap: 15 },
];

/**
 * Bounded, ReDoS-safe rule definitions.
 * Avoids nested quantifiers and unbounded backtracking.
 */
export const SCAM_RULES: readonly ScamRule[] = [
  // 1. Urgency & Threats
  {
    id: 'urg-account-blocked',
    category: 'urgency_threats',
    label: 'Account/Service Threat',
    weight: 18,
    pattern:
      /\b(?:will be (?:blocked|suspended|deactivated|frozen|disconnected)|account (?:blocked|suspended|frozen|on hold)|sim (?:will be )?(?:blocked|closed)|power (?:will be )?disconnected)\b/i,
    explanation:
      'Threatens immediate suspension or disconnection to panic you into acting without checking.',
  },
  {
    id: 'urg-deadline',
    category: 'urgency_threats',
    label: 'Artificial Deadline',
    weight: 14,
    pattern:
      /\b(?:expires? today|within (?:24|12|2) hours?|last chance|final notice|urgent action required|act immediately|aaj hi|turant)\b/i,
    explanation:
      'Pressures you with a fake deadline so you do not have time to verify with family or your bank.',
  },
  {
    id: 'urg-legal-arrest',
    category: 'urgency_threats',
    label: 'Legal / Police / Arrest Threat',
    weight: 28,
    pattern:
      /\b(?:legal action|arrest warrant|digital arrest|police complaint|cbi inquiry|narcotics|customs seizure|fir registered|court summon)\b/i,
    explanation:
      'Real police, CBI, or courts never demand instant money or video calls via SMS/WhatsApp to cancel an arrest.',
  },

  // 2. Credential Theft
  {
    id: 'cred-share-otp',
    category: 'credential_theft',
    label: 'Asks to Share OTP / Code',
    weight: 38,
    pattern:
      /\b(?:share|send|tell|provide|reply|forward|batao|bhejo|enter)\b[^.\n]{0,35}\b(?:otp|one[- ]time password|verification code|mpin|upi pin|atm pin|cvv|password)\b/i,
    negativePattern:
      /\b(?:do not|don't|never|mat)\s+(?:share|tell|disclose|forward)\b[^.\n]{0,35}\b(?:otp|pin|cvv|password)\b/i,
    explanation:
      'Banks and officials NEVER ask you to share or forward your OTP, PIN, CVV, or password.',
  },
  {
    id: 'cred-otp-reverse',
    category: 'credential_theft',
    label: 'OTP / PIN / CVV Demand',
    weight: 34,
    pattern:
      /\b(?:otp|cvv|atm pin|upi pin|netbanking password|card number|expiry date)\b[^.\n]{0,30}\b(?:required|needed|verify|confirm|submit|dalna|bhejiye|share)\b/i,
    negativePattern: /\b(?:do not|don't|never)\s+share\b/i,
    explanation: 'Demands confidential banking credentials that let attackers empty your account.',
  },

  // 3. Fake KYC / Utility / SIM
  {
    id: 'kyc-update',
    category: 'fake_kyc_utility',
    label: 'Fake KYC / PAN / Aadhaar Update',
    weight: 26,
    pattern:
      /\b(?:kyc (?:is )?(?:update|pending|expired|verify|complete)|update (?:your )?(?:kyc|pan|aadhaar)|pan card (?:update|link)|re-?kyc|kyc karaye)\b/i,
    explanation:
      'Fake KYC alerts are one of the most common Indian banking scams. Always update KYC only inside your official bank app or branch.',
  },
  {
    id: 'kyc-utility-bill',
    category: 'fake_kyc_utility',
    label: 'Fake Electricity / Bill / FASTag Block',
    weight: 26,
    pattern:
      /\b(?:electricity (?:bill|connection|power)|bijli (?:bill|connection)|fastag (?:blocked|blacklisted)|gas connection)\b[^.\n]{0,45}\b(?:disconnect|update|pay|call|tonight|9\s?pm)\b/i,
    explanation:
      'Scammers pose as electricity or FASTag officers threatening disconnection tonight unless you call a personal mobile number.',
  },

  // 4. Bait: Prize / Lottery / Jobs / Cashback
  {
    id: 'bait-prize-lottery',
    category: 'bait_jobs_prizes',
    label: 'Lottery / Prize Winner Claim',
    weight: 28,
    pattern:
      /\b(?:congratulations[,! ]+(?:you (?:have )?won|you are selected)|lottery winner|kbc (?:winner|lottery)|lucky draw|unclaimed prize|bumper prize)\b/i,
    explanation:
      'You cannot win a lottery or prize you never entered. Processing fees for prizes are always a scam.',
  },
  {
    id: 'bait-task-job',
    category: 'bait_jobs_prizes',
    label: 'Work-from-Home / Paid Task Bait',
    weight: 26,
    pattern:
      /\b(?:work from home|part[- ]time job|earn (?:rs\.?|₹|inr)?\s?\d{3,6}\s*(?:daily|per day|per task)|like (?:youtube )?videos? and earn|telegram task|ghar baithe kamaye)\b/i,
    explanation:
      'Prepaid task scams start with small payouts for liking videos, then trap victims into depositing large sums.',
  },
  {
    id: 'bait-refund-loan',
    category: 'bait_jobs_prizes',
    label: 'Unsolicited Refund / Instant Loan',
    weight: 22,
    pattern:
      /\b(?:tax refund (?:approved|pending)|claim (?:your )?(?:refund|cashback|reward|bonus)|instant loan (?:approved|without documents)|0% interest loan)\b/i,
    explanation:
      'Unsolicited refund or zero-document loan messages lure victims into clicking phishing links or paying advance fees.',
  },

  // 5. Remote Access Apps
  {
    id: 'remote-app',
    category: 'remote_access',
    label: 'Remote Screen-Share App Request',
    weight: 42,
    pattern:
      /\b(?:anydesk|teamviewer|quicksupport|rustdesk|ammyy|ultraviewer|screen ?share app)\b/i,
    explanation:
      'Installing AnyDesk, TeamViewer, or QuickSupport lets a stranger view your screen, read OTPs, and control your bank apps.',
  },

  // 6. UPI / Payment Tricks
  {
    id: 'upi-pin-to-receive',
    category: 'upi_payment_tricks',
    label: 'PIN / QR to Receive Money Trick',
    weight: 38,
    pattern:
      /\b(?:enter (?:your )?(?:upi )?pin to receive|scan (?:this )?qr (?:code )?to (?:receive|claim|get)|approve (?:collect )?request to get money|paise pane ke liye pin)\b/i,
    explanation:
      'You NEVER need to enter a UPI PIN or scan a QR code to RECEIVE money—doing so sends money OUT of your account.',
  },
  {
    id: 'upi-collect-personal',
    category: 'upi_payment_tricks',
    label: 'Suspicious Fee / Personal Account Payment',
    weight: 24,
    pattern:
      /\b(?:pay (?:registration|processing|customs|courier|verification) fee|send rs\.?\s?\d{2,5} to verify|collect request|pay to personal upi)\b/i,
    explanation:
      'Paying a small "verification" or "customs" fee to unlock a larger payout or parcel is a classic advance-fee trap.',
  },

  // 7. Brand / Authority Impersonation
  {
    id: 'brand-bank-impersonation',
    category: 'brand_impersonation',
    label: 'Bank / Regulator Name Mentioned with Action',
    weight: 14,
    pattern:
      /\b(?:sbi|hdfc|icici|axis bank|rbi|npci|paytm|phonepe|gpay)\b[^.\n]{0,45}\b(?:kyc|blocked|suspend|verify|update|click|officer|helpline)\b/i,
    explanation:
      'Claims to be a bank or payment app asking for urgent verification—always verify inside the official app.',
  },
  {
    id: 'brand-govt-courier',
    category: 'brand_impersonation',
    label: 'Government / Courier / Telecom Impersonation',
    weight: 16,
    pattern:
      /\b(?:trai|income tax|epfo|india post|bluedart|dhl|fedex|aadhaar|uidai)\b[^.\n]{0,45}\b(?:customs|seized|pending|update|blocked|disconnect|click)\b/i,
    explanation:
      'Scammers impersonate TRAI, India Post, customs, or couriers to create fear or demand fake clearance fees.',
  },

  // 8. Style Signals
  {
    id: 'style-obfuscated-keywords',
    category: 'style_signals',
    label: 'Obfuscated Scam Keywords',
    weight: 10,
    pattern: /\b(?:0tp|k\.y\.c|u\.p\.i|p1n|l0ttery|b[a@]nk)\b/i,
    explanation:
      'Uses deliberate misspellings or punctuation (like 0TP or K.Y.C) to evade spam filters.',
  },
  {
    id: 'style-excess-urgency-punct',
    category: 'style_signals',
    label: 'Excessive Exclamation / Urgency Symbols',
    weight: 8,
    pattern: /(?:!{3,}|(?:🚨|⚠️|💰|🎁|🔥){2,})/u,
    explanation:
      'Uses excessive exclamation marks or alarm emojis typical of mass-forwarded scam blasts.',
  },
];
