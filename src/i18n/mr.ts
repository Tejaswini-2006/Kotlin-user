import type { UiStrings } from './types';

export const MR_STRINGS: UiStrings = {
  appTitle: 'ScamShield (स्कॅमशील्ड)',
  appTagline: 'त्वरित फसवणूक आणि स्कॅम तपासणी — तुमच्या ब्राउझरमध्येच',
  skipToContent: 'मुख्य मजकुराकडे जा',
  tabs: {
    analyze: 'संदेश तपासा',
    trainer: 'स्कॅम ओळख सराव',
    recovery: 'क्लिक / पैसे भरले?',
    history: 'इतिहास',
  },
  accessibility: {
    languageLabel: 'भाषा',
    largeText: 'मोठा मजकूर',
    highContrast: 'हाय कॉन्ट्रास्ट',
    readAloud: 'निर्णय ऐका',
    stopReading: 'वाचन थांबवा',
    speechUnsupported: 'या ब्राउझरमध्ये आवाज वाचन उपलब्ध नाही',
  },
  analyzer: {
    heading: 'संशयास्पद संदेश किंवा लिंक तपासा',
    subheading:
      'कोणताही SMS, WhatsApp संदेश किंवा लिंक पेस्ट करा. मुख्य तपासणी 100% तुमच्या डिव्हाइसवर होते—काहीही आपोआप अपलोड होत नाही.',
    senderLabel: 'पाठवणाऱ्याचे नाव किंवा नंबर (ऐच्छिक)',
    senderPlaceholder: 'उदा. +91-9876501234 किंवा VM-HDFCBK',
    messageLabel: 'संशयास्पद संदेश मजकूर',
    messagePlaceholder: 'येथे SMS, WhatsApp संदेश किंवा ईमेल पेस्ट करा...',
    linkLabel: 'लिंक स्वतंत्रपणे तपासा (ऐच्छिक)',
    linkPlaceholder: 'उदा. http://sbi-kyc-verify.xyz/update',
    loadSamples: 'नमुना संदेश लोड करा',
    clearAll: 'साफ करा',
    privacyBadge: '100% लोकल तपासणी • खाजगी डेटा सुरक्षित',
    emptyTitle: 'तपासणी सुरू करण्यासाठी संदेश पेस्ट करा किंवा नमुना निवडा',
    emptyBody:
      'येथे त्वरित धोका गुण (0–100), लाल खुणा केलेले शब्द आणि लिंक न उघडता सुरक्षित तपासणी दिसेल.',
    riskScore: 'धोका गुण',
    copyWarning: 'कुटुंबासाठी चेतावणी कॉपी करा',
    copied: 'कॉपी झाले!',
    scoreBreakdown: 'श्रेणीनुसार गुण विभागणी',
    highlightedTitle: 'संदेशातील संशयास्पद भाग',
    triggeredRules: 'हा संदेश का धोकादायक आहे',
    urlInspectorTitle: 'लोकल लिंक तपासणी (लिंक कधीही उघडली जात नाही)',
    noUrlsFound: 'या संदेशात कोणतीही लिंक आढळली नाही.',
    truncatedNotice: 'सुरक्षिततेसाठी 4,000 अक्षरांपेक्षा मोठा मजकूर मर्यादित केला आहे.',
  },
  aiPanel: {
    title: 'ऐच्छिक AI दुसरे मत (खाजगी माहिती लपवून)',
    subtitle:
      'पाठवण्यापूर्वी OTP, कार्ड नंबर, आधार/पॅन, फोन नंबर, ईमेल आणि UPI ID तुमच्या डिव्हाइसवरच लपवले जातात.',
    redactedPreview: 'पाठवला जाणारा सुरक्षित (Redacted) मजकूर:',
    askButton: 'सोप्या भाषेत समजावून सांगा',
    loading: 'माहिती तयार होत आहे...',
    sourceGemini: 'Gemini AI सल्ला',
    sourceOffline: 'ऑफलाइन मार्गदर्शन',
    nextStepsTitle: 'पुढील महत्त्वाची पावले',
  },
  verdicts: {
    Safe: 'सुरक्षित (Safe)',
    Suspicious: 'संशयास्पद (Suspicious)',
    'Likely Scam': 'फसवणुकीची शक्यता (Likely Scam)',
  },
};
