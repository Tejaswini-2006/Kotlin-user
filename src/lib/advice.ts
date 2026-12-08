import type { AnalysisResult, ExplainResponse, SupportedLanguage, Verdict } from '../types';

type OfflineTemplateMap = Record<
  SupportedLanguage,
  Record<
    Verdict,
    {
      readonly headline: string;
      readonly explanation: string;
      readonly nextSteps: readonly string[];
    }
  >
>;

const OFFLINE_TEMPLATES: OfflineTemplateMap = {
  en: {
    Safe: {
      headline: 'No major scam signs detected, but stay cautious',
      explanation:
        'This message did not trigger high-risk fraud rules. Still, never share an OTP, PIN, or CVV, and verify links by opening the official app directly.',
      nextSteps: [
        'Double-check the sender ID against previous messages from your bank or service.',
        'If there is a link, prefer opening the official app or typing the website yourself.',
        'Never share an OTP or enter your UPI PIN to receive money.',
      ],
    },
    Suspicious: {
      headline: 'Caution: Several warning signs found',
      explanation:
        'This message contains patterns often used in scams—such as urgency, unusual links, or verification prompts. Pause before clicking or replying.',
      nextSteps: [
        'Do NOT click any link or call phone numbers written inside the message.',
        'Check your actual status inside the official bank/utility app or website.',
        'Ask a trusted family member if you feel pressured to act quickly.',
      ],
    },
    'Likely Scam': {
      headline: 'High Risk: Strong signs of online fraud',
      explanation:
        'This message matches multiple known scam tactics (such as fake KYC blocks, OTP/PIN theft, remote-access apps, or lookalike links). Do not interact with it.',
      nextSteps: [
        'Block the sender and delete the message without clicking any link.',
        'Do NOT install AnyDesk, TeamViewer, or QuickSupport, and never share OTP/PIN.',
        'If you already paid or shared details, open the Recovery Guide tab and call 1930 immediately.',
      ],
    },
  },
  hi: {
    Safe: {
      headline: 'कोई बड़ा धोखाधड़ी संकेत नहीं मिला, फिर भी सावधान रहें',
      explanation:
        'इस संदेश में बड़े स्कैम के संकेत नहीं मिले हैं। फिर भी किसी को भी OTP, PIN या CVV न बताएं और हमेशा आधिकारिक ऐप से ही जांच करें।',
      nextSteps: [
        'भेजने वाले का नाम या नंबर पिछले असली संदेशों से मिलाकर देखें।',
        'यदि कोई लिंक है, तो उस पर क्लिक करने के बजाय आधिकारिक ऐप खोलें।',
        'पैसे प्राप्त करने के लिए कभी भी UPI PIN न डालें।',
      ],
    },
    Suspicious: {
      headline: 'सावधान: इस संदेश में संदिग्ध संकेत मिले हैं',
      explanation:
        'इस संदेश में जल्दबाजी, संदिग्ध लिंक या वेरिफिकेशन की मांग जैसे पैटर्न हैं जिनका उपयोग ठग करते हैं। क्लिक या जवाब देने से पहले रुकें।',
      nextSteps: [
        'संदेश में दिए गए किसी भी लिंक पर क्लिक न करें और न ही दिए गए नंबर पर कॉल करें।',
        'अपने बैंक या सेवा के आधिकारिक ऐप में जाकर असली स्थिति जांचें।',
        'जल्दबाजी होने पर परिवार के किसी भरोसेमंद सदस्य से सलाह लें।',
      ],
    },
    'Likely Scam': {
      headline: 'उच्च जोखिम: यह ऑनलाइन ठगी (स्कैम) हो सकता है',
      explanation:
        'इस संदेश में नकली KYC, OTP/PIN मांगने, रिमोट-एक्सेस ऐप या नकली लिंक जैसे कई खतरनाक संकेत मिले हैं। इस पर कोई कार्रवाई न करें।',
      nextSteps: [
        'भेजने वाले को ब्लॉक करें और बिना किसी लिंक पर क्लिक किए संदेश हटा दें।',
        'AnyDesk या TeamViewer जैसे ऐप इंस्टॉल न करें और OTP/PIN साझा न करें।',
        'यदि आपने पैसे भेजे हैं या जानकारी दी है, तो तुरंत 1930 पर कॉल करें और रिकवरी गाइड देखें।',
      ],
    },
  },
  mr: {
    Safe: {
      headline: 'मोठे फसवणुकीचे संकेत आढळले नाहीत, तरीही सावध राहा',
      explanation:
        'या संदेशात मोठ्या फसवणुकीचे नियम आढळले नाहीत. तरीही कधीही OTP, PIN किंवा CVV शेअर करू नका आणि अधिकृत अ‍ॅपवरूनच खात्री करा.',
      nextSteps: [
        'पाठवणाऱ्याचे नाव किंवा नंबर मागील खऱ्या संदेशांशी तपासा.',
        'लिंकवर क्लिक करण्याऐवजी अधिकृत अ‍ॅप किंवा वेबसाइट स्वतः उघडा.',
        'पैसे मिळवण्यासाठी कधीही UPI PIN टाकू नका.',
      ],
    },
    Suspicious: {
      headline: 'सावधगिरी: या संदेशात संशयास्पद संकेत आहेत',
      explanation:
        'या संदेशात घाई, संशयास्पद लिंक किंवा पडताळणीची मागणी यांसारखे फसवणुकीचे संकेत आहेत. क्लिक किंवा उत्तर देण्यापूर्वी थांबा.',
      nextSteps: [
        'संदेशातील कोणत्याही लिंकवर क्लिक करू नका किंवा त्या नंबरवर कॉल करू नका.',
        'तुमच्या बँक किंवा सेवेच्या अधिकृत अ‍ॅपमध्ये जाऊन खरी स्थिती तपासा.',
        'घाई असल्यास घरातील विश्वासू व्यक्तीशी सल्लामसलत करा.',
      ],
    },
    'Likely Scam': {
      headline: 'उच्च धोका: ही ऑनलाइन फसवणूक (स्कॅम) असण्याची दाट शक्यता आहे',
      explanation:
        'या संदेशात बनावट KYC, OTP/PIN मागणी, रिमोट-अ‍ॅक्सेस अ‍ॅप किंवा बनावट लिंक यांसारखे अनेक गंभीर संकेत आढळले आहेत.',
      nextSteps: [
        'पाठवणाऱ्याला ब्लॉक करा आणि लिंकवर क्लिक न करता संदेश हटवा.',
        'AnyDesk किंवा TeamViewer इंस्टॉल करू नका आणि OTP/PIN देऊ नका.',
        'तुम्ही आधीच पैसे भरले असल्यास किंवा माहिती दिली असल्यास लगेच 1930 वर कॉल करा.',
      ],
    },
  },
};

/**
 * Returns an offline explanation in the selected language for the given verdict.
 */
export function buildOfflineExplanation(
  language: SupportedLanguage,
  verdict: Verdict,
  reasons: readonly string[],
  notice?: string
): ExplainResponse {
  const tpl = OFFLINE_TEMPLATES[language][verdict];
  const reasonSuffix = reasons.length > 0 ? ` (${reasons.slice(0, 2).join('; ')})` : '';

  return {
    source: 'offline',
    language,
    headline: tpl.headline,
    explanation: `${tpl.explanation}${reasonSuffix}`,
    nextSteps: tpl.nextSteps,
    notice,
  };
}

/**
 * Generates a short, family-friendly warning message ready to copy to WhatsApp/SMS.
 */
export function buildFamilyShareWarning(analysis: AnalysisResult, sender: string): string {
  const topReasons = analysis.matches
    .slice(0, 2)
    .map((m) => m.label)
    .join(', ');
  const urlWarning = analysis.urlFindings.some((u) => u.flags.length > 0)
    ? ' It also contains a suspicious link.'
    : '';

  return [
    `⚠️ ScamShield Alert (${analysis.verdict} - ${analysis.score}/100):`,
    sender ? `Suspicious message claiming to be from "${sender}".` : 'Suspicious message detected.',
    topReasons ? `Red flags: ${topReasons}.${urlWarning}` : `Please be careful.${urlWarning}`,
    'Never share OTP, PIN, CVV, install AnyDesk/TeamViewer, or scan QR codes to receive money. Verify directly via official bank apps or call 1930 if scammed.',
  ].join(' ');
}

/**
 * Builds a structured complaint summary for cybercrime reporting (1930 / cybercrime.gov.in).
 */
export function buildComplaintSummary(params: {
  readonly sender: string;
  readonly sanitizedSnippet: string;
  readonly analysis: AnalysisResult;
  readonly amountLost?: string;
  readonly transactionRef?: string;
}): string {
  const timestamp = new Date().toISOString();
  const flaggedLinks = params.analysis.urlFindings
    .filter((u) => u.flags.length > 0)
    .map((u) => u.rawUrl)
    .join(', ');
  const triggers = params.analysis.matches.map((m) => m.label).join('; ');

  return [
    '=== CYBERCRIME INCIDENT SUMMARY (FOR 1930 / cybercrime.gov.in) ===',
    `Date/Time Logged: ${timestamp}`,
    `Suspected Sender / Number: ${params.sender || 'Not specified'}`,
    `Amount Lost (if any): ${params.amountLost || 'Not specified'}`,
    `UPI / Bank Transaction Ref: ${params.transactionRef || 'Not specified'}`,
    `ScamShield Risk Assessment: ${params.analysis.verdict} (${params.analysis.score}/100)`,
    `Detected Indicators: ${triggers || 'Suspicious communication'}`,
    `Flagged Links: ${flaggedLinks || 'None'}`,
    `Redacted Message Excerpt: ${params.sanitizedSnippet || 'N/A'}`,
    'Note: Please verify official helpline 1930 and https://cybercrime.gov.in before submitting.',
  ].join('\n');
}
