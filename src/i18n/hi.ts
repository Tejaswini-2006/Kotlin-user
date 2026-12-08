import type { UiStrings } from './types';

export const HI_STRINGS: UiStrings = {
  appTitle: 'ScamShield (स्कैमशील्ड)',
  appTagline: 'तुरंत स्कैम और धोखाधड़ी जांच — पूरी तरह आपके ब्राउज़र में',
  skipToContent: 'मुख्य सामग्री पर जाएं',
  tabs: {
    analyze: 'संदेश जांचें',
    trainer: 'स्कैम पहचान अभ्यास',
    recovery: 'क्लिक / भुगतान हो गया?',
    history: 'इतिहास',
  },
  accessibility: {
    languageLabel: 'भाषा',
    largeText: 'बड़ा टेक्स्ट',
    highContrast: 'हाई कॉन्ट्रास्ट',
    readAloud: 'परिणाम सुनें',
    stopReading: 'पढ़ना रोकें',
    speechUnsupported: 'इस ब्राउज़र में वॉइस रीडिंग उपलब्ध नहीं है',
  },
  analyzer: {
    heading: 'संदिग्ध संदेश या लिंक जांचें',
    subheading:
      'कोई भी SMS, WhatsApp संदेश या लिंक पेस्ट करें। मुख्य जांच 100% आपके डिवाइस पर होती है—कुछ भी अपने आप अपलोड नहीं होता।',
    senderLabel: 'भेजने वाले का नाम या नंबर (वैकल्पिक)',
    senderPlaceholder: 'जैसे +91-9876501234 या VM-HDFCBK',
    messageLabel: 'संदिग्ध संदेश लिखें या पेस्ट करें',
    messagePlaceholder: 'यहाँ SMS, WhatsApp संदेश या ईमेल पेस्ट करें...',
    linkLabel: 'अलग से लिंक जांचें (वैकल्पिक)',
    linkPlaceholder: 'जैसे http://sbi-kyc-verify.xyz/update',
    loadSamples: 'उदाहरण संदेश लोड करें',
    clearAll: 'साफ़ करें',
    privacyBadge: '100% लोकल जांच • निजी जानकारी सुरक्षित',
    emptyTitle: 'जांच शुरू करने के लिए संदेश पेस्ट करें या उदाहरण चुनें',
    emptyBody:
      'यहाँ तुरंत जोखिम स्कोर (0–100), लाल निशान वाले शब्द और बिना लिंक खोले सुरक्षित जांच दिखेगी।',
    riskScore: 'जोखिम स्कोर',
    copyWarning: 'परिवार को भेजने के लिए चेतावनी कॉपी करें',
    copied: 'कॉपी हो गया!',
    scoreBreakdown: 'श्रेणी के अनुसार स्कोर',
    highlightedTitle: 'संदेश में चिह्नित संदिग्ध हिस्से',
    triggeredRules: 'यह क्यों खतरनाक या संदिग्ध है',
    urlInspectorTitle: 'लोकल लिंक जांच (लिंक कभी खोला नहीं जाता)',
    noUrlsFound: 'इस संदेश में कोई लिंक नहीं मिला।',
    truncatedNotice: '4,000 अक्षरों से बड़ा संदेश सुरक्षा के लिए सीमित किया गया है।',
  },
  aiPanel: {
    title: 'वैकल्पिक AI दूसरी राय (निजी डेटा छुपाकर)',
    subtitle:
      'भेजने से पहले OTP, कार्ड नंबर, आधार/पैन, फोन नंबर, ईमेल और UPI ID अपने आप छुपा दिए जाते हैं।',
    redactedPreview: 'भेजा जाने वाला सुरक्षित (Redacted) टेक्स्ट:',
    askButton: 'सरल भाषा में समझाएं',
    loading: 'जानकारी तैयार हो रही है...',
    sourceGemini: 'Gemini AI राय',
    sourceOffline: 'ऑफ़लाइन मार्गदर्शन',
    nextStepsTitle: 'अगले ज़रूरी कदम',
  },
  verdicts: {
    Safe: 'सुरक्षित (Safe)',
    Suspicious: 'संदिग्ध (Suspicious)',
    'Likely Scam': 'स्कैम की संभावना (Likely Scam)',
  },
};
