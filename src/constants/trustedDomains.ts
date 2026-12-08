export interface TrustedBrandDomain {
  readonly brand: string;
  readonly domains: readonly string[];
}

export const TRUSTED_BRAND_DOMAINS: readonly TrustedBrandDomain[] = [
  { brand: 'State Bank of India', domains: ['sbi.co.in', 'onlinesbi.sbi', 'onlinesbi.com'] },
  { brand: 'HDFC Bank', domains: ['hdfcbank.com', 'hdfc.com'] },
  { brand: 'ICICI Bank', domains: ['icicibank.com'] },
  { brand: 'Axis Bank', domains: ['axisbank.com'] },
  { brand: 'Kotak Mahindra Bank', domains: ['kotak.com'] },
  { brand: 'Reserve Bank of India', domains: ['rbi.org.in'] },
  { brand: 'NPCI / BHIM', domains: ['npci.org.in', 'bhimupi.org.in'] },
  { brand: 'Income Tax India', domains: ['incometax.gov.in', 'incometaxindiaefiling.gov.in'] },
  { brand: 'UIDAI Aadhaar', domains: ['uidai.gov.in', 'myaadhaar.uidai.gov.in'] },
  { brand: 'EPFO', domains: ['epfindia.gov.in'] },
  { brand: 'India Post', domains: ['indiapost.gov.in'] },
  { brand: 'Cyber Crime Portal', domains: ['cybercrime.gov.in'] },
  { brand: 'Jio', domains: ['jio.com'] },
  { brand: 'Airtel', domains: ['airtel.in'] },
  { brand: 'Amazon', domains: ['amazon.in', 'amazon.com'] },
  { brand: 'Flipkart', domains: ['flipkart.com'] },
  { brand: 'Paytm', domains: ['paytm.com'] },
  { brand: 'PhonePe', domains: ['phonepe.com'] },
  { brand: 'Google', domains: ['google.com', 'accounts.google.com'] },
  { brand: 'WhatsApp', domains: ['whatsapp.com'] },
  { brand: 'BlueDart', domains: ['bluedart.com'] },
  { brand: 'PayPal', domains: ['paypal.com'] },
];

export const URL_SHORTENERS: ReadonlySet<string> = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'buff.ly',
  'cutt.ly',
  'rb.gy',
  'shorturl.at',
  'tiny.cc',
  'rebrand.ly',
  's.id',
  'v.gd',
]);

export const SUSPICIOUS_TLDS: ReadonlySet<string> = new Set([
  'xyz',
  'top',
  'click',
  'tk',
  'ml',
  'ga',
  'cf',
  'gq',
  'buzz',
  'work',
  'loan',
  'win',
  'vip',
  'icu',
  'cam',
  'zip',
  'mov',
  'club',
  'rest',
  'fit',
]);
