import { describe, expect, it } from 'vitest';
import { analyzeMessage, scoreToVerdict } from './detector';
import { buildHighlightSegments, MAX_MESSAGE_LENGTH } from './textUtils';

describe('scoreToVerdict', () => {
  it('maps scores to Safe, Suspicious, and Likely Scam thresholds', () => {
    expect(scoreToVerdict(0)).toBe('Safe');
    expect(scoreToVerdict(24)).toBe('Safe');
    expect(scoreToVerdict(25)).toBe('Suspicious');
    expect(scoreToVerdict(54)).toBe('Suspicious');
    expect(scoreToVerdict(55)).toBe('Likely Scam');
    expect(scoreToVerdict(100)).toBe('Likely Scam');
  });
});

describe('analyzeMessage rule categories', () => {
  it('returns Safe with 0 score for empty or whitespace input', () => {
    const res = analyzeMessage('   ');
    expect(res.score).toBe(0);
    expect(res.verdict).toBe('Safe');
    expect(res.matches).toHaveLength(0);
  });

  it('detects urgency and legal/arrest threats', () => {
    const res = analyzeMessage(
      'Final notice! Legal action and arrest warrant issued. Your account will be blocked within 24 hours!'
    );
    expect(res.score).toBeGreaterThanOrEqual(35);
    expect(res.matches.some((m) => m.category === 'urgency_threats')).toBe(true);
  });

  it('detects OTP/PIN/CVV sharing requests while ignoring "do not share OTP" warnings', () => {
    const scam = analyzeMessage('Please share your OTP and CVV immediately to verify your card.');
    expect(scam.matches.some((m) => m.category === 'credential_theft')).toBe(true);
    expect(scam.score).toBeGreaterThanOrEqual(35);

    const safeOtp = analyzeMessage(
      'Your OTP for login is 492011. Do NOT share this OTP with anyone.'
    );
    expect(safeOtp.matches.some((m) => m.category === 'credential_theft')).toBe(false);
    expect(safeOtp.verdict).toBe('Safe');
  });

  it('detects fake KYC and electricity disconnection threats', () => {
    const kyc = analyzeMessage(
      'Your SBI KYC expired. Update your PAN KYC today or account blocked.'
    );
    expect(kyc.matches.some((m) => m.category === 'fake_kyc_utility')).toBe(true);
    expect(kyc.verdict).toBe('Likely Scam');

    const utility = analyzeMessage(
      'Your electricity power will be disconnected tonight 9 PM. Call officer immediately.'
    );
    expect(utility.matches.some((m) => m.category === 'fake_kyc_utility')).toBe(true);
  });

  it('detects prize, lottery, and work-from-home task bait', () => {
    const lottery = analyzeMessage('Congratulations, you won ₹25 lakh in KBC lottery lucky draw!');
    expect(lottery.matches.some((m) => m.category === 'bait_jobs_prizes')).toBe(true);

    const taskJob = analyzeMessage(
      'Work from home part-time job: like YouTube videos and earn Rs 3000 daily on Telegram task.'
    );
    expect(taskJob.matches.some((m) => m.category === 'bait_jobs_prizes')).toBe(true);
  });

  it('detects remote-access app requests (AnyDesk / TeamViewer / QuickSupport)', () => {
    const res = analyzeMessage('Install AnyDesk and TeamViewer to receive your bank refund.');
    expect(res.matches.some((m) => m.category === 'remote_access')).toBe(true);
    expect(res.score).toBeGreaterThanOrEqual(40);
  });

  it('detects UPI PIN / QR receive-money tricks', () => {
    const res = analyzeMessage(
      'Scan this QR code and enter your UPI PIN to receive money into your account.'
    );
    expect(res.matches.some((m) => m.category === 'upi_payment_tricks')).toBe(true);
    expect(res.score).toBeGreaterThanOrEqual(35);
  });

  it('detects brand/government impersonation and deceptive style signals', () => {
    const res = analyzeMessage(
      'TRAI SIM blocked!! Enter 0TP or click http://trai-verify.xyz 🚨⚠️💰'
    );
    expect(res.matches.some((m) => m.category === 'brand_impersonation')).toBe(true);
    expect(res.matches.some((m) => m.category === 'style_signals')).toBe(true);
    expect(res.verdict).toBe('Likely Scam');
  });

  it('caps per-category scores to prevent double counting and caps total at 100', () => {
    const extreme = analyzeMessage(
      'URGENT expires today legal action arrest warrant blocked within 24 hours share OTP CVV ATM PIN AnyDesk TeamViewer QuickSupport scan QR to receive money http://sbi-kyc.xyz/123 🚨⚠️💰'
    );
    expect(extreme.score).toBeLessThanOrEqual(100);
    for (const cat of extreme.categoryBreakdown) {
      expect(cat.cappedScore).toBeLessThanOrEqual(cat.maxCap);
    }
  });

  it('handles very long text safely by capping at MAX_MESSAGE_LENGTH', () => {
    const longText = `${'Normal update. '.repeat(400)} Share your OTP now!`;
    const res = analyzeMessage(longText);
    expect(res.wasTruncated).toBe(true);
    expect(res.analyzedText.length).toBeLessThanOrEqual(MAX_MESSAGE_LENGTH);
  });

  it('handles Hinglish scam messages accurately', () => {
    const hinglish = analyzeMessage(
      'Aapka SBI KYC pending hai, turant update karein warna account block hoga. OTP batao aur paise pane ke liye pin dalna.'
    );
    expect(hinglish.verdict).toBe('Likely Scam');
  });

  it('does not over-flag legitimate bank alert mentioning brand name alone', () => {
    const legit = analyzeMessage(
      'HDFC Bank: INR 500.00 debited from A/C XX1234. Visit https://hdfcbank.com if unauthorized.'
    );
    expect(legit.verdict).toBe('Safe');
  });
  it('handles emoji-heavy and mixed-language messages without crashing', () => {
    const res = analyzeMessage('🚨⚠️💰🔥 नमस्ते! Check https://hdfcbank.com');
    expect(res.score).toBeGreaterThanOrEqual(0);
    expect(res.score).toBeLessThanOrEqual(100);
  });

  it('combines message rules with explicit link inspection', () => {
    const res = analyzeMessage('Please review this link', '', 'http://192.168.1.10/login');
    expect(res.urlFindings).toHaveLength(1);
    expect(res.score).toBeGreaterThanOrEqual(40);
    expect(res.verdict).toBe('Suspicious');
  });

  it('flags personal mobile number senders impersonating banks or utilities', () => {
    const res = analyzeMessage('Your SBI KYC is pending, update today.', '+91-9876543210');
    expect(res.matches.some((m) => m.ruleId === 'sender-personal-number')).toBe(true);
    expect(res.score).toBeGreaterThanOrEqual(40);
  });
});

describe('buildHighlightSegments', () => {
  it('splits matched text into safe plain-text segments without HTML', () => {
    const msg = 'Urgent: share your OTP now!';
    const analysis = analyzeMessage(msg);
    const segments = buildHighlightSegments(analysis.analyzedText, analysis.matches);
    const reconstructed = segments.map((s) => s.text).join('');
    expect(reconstructed).toBe(msg);
    expect(segments.some((s) => s.isMatch)).toBe(true);
  });

  it('handles empty text, overlapping matches, and out-of-range indices safely', () => {
    expect(buildHighlightSegments('', [])).toEqual([]);
    const segments = buildHighlightSegments('Hello world!', [
      {
        ruleId: 'r1',
        category: 'urgency_threats',
        label: 'A',
        weight: 10,
        matchedText: 'Hello',
        startIndex: 0,
        endIndex: 5,
        explanation: 'A',
      },
      {
        ruleId: 'r2',
        category: 'urgency_threats',
        label: 'B',
        weight: 5,
        matchedText: 'llo',
        startIndex: 2,
        endIndex: 5,
        explanation: 'B',
      },
      {
        ruleId: 'r3',
        category: 'brand_impersonation',
        label: 'Sender',
        weight: 14,
        matchedText: '9876543210',
        startIndex: -1,
        endIndex: -1,
        explanation: 'Sender',
      },
    ]);
    expect(segments.map((s) => s.text).join('')).toBe('Hello world!');
  });
});
