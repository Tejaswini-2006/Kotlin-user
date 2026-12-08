import type { SampleMessage, TrainerItem } from '../types';

export const SAMPLE_MESSAGES: readonly SampleMessage[] = [
  {
    id: 'sample-kyc',
    label: 'Fake Bank KYC Block',
    sender: '+91-9876501234',
    message:
      'URGENT: Dear SBI customer, your YONO account will be BLOCKED today due to pending PAN KYC update! Update immediately or face legal action. Click http://sbi-kyc-verify.xyz/update',
    link: 'http://sbi-kyc-verify.xyz/update',
  },
  {
    id: 'sample-upi-qr',
    label: 'OLX / Marketplace QR Scam',
    sender: 'Buyer-9921',
    message:
      'Bhai I am army officer buying your sofa. I sent ₹15000 payment, just scan this QR code and enter your UPI PIN to receive money into your account immediately!',
    link: '',
  },
  {
    id: 'sample-remote',
    label: 'Electricity + AnyDesk Scam',
    sender: 'MSEDCL-Alert',
    message:
      'Dear consumer your electricity power will be disconnected tonight at 9:30 PM because last month bill was not updated. Download AnyDesk app and call officer 9811223344 immediately.',
    link: '',
  },
  {
    id: 'sample-safe-bank',
    label: 'Legitimate Bank Alert (Safe)',
    sender: 'VM-HDFCBK',
    message:
      'HDFC Bank: INR 650.00 debited from A/C XX4821 on 08-12-26 via UPI. Avl Bal INR 14,210.50. If not done by you, report at https://hdfcbank.com',
    link: 'https://hdfcbank.com',
  },
  {
    id: 'sample-safe-otp',
    label: 'Legitimate OTP Notice (Safe)',
    sender: 'AD-AMAZON',
    message:
      'Your OTP for Amazon sign-in is 482910. Valid for 10 minutes. Do NOT share this OTP with anyone, even customer support.',
    link: '',
  },
];

export const TRAINER_ITEMS: readonly TrainerItem[] = [
  {
    id: 'tr-1',
    title: 'Electricity Disconnection Threat',
    sender: '+91-9123456780',
    message:
      'Dear customer, your electricity connection will be disconnected tonight 9 PM due to bill update failure. Call our officer 9123456780 immediately.',
    isScam: true,
    explanation:
      'Utility companies never ask you to call a personal 10-digit mobile number or threaten same-night disconnection via random SMS.',
  },
  {
    id: 'tr-2',
    title: 'Genuine Bank Debit Alert',
    sender: 'AX-ICICIB',
    message:
      'ICICI Bank Acct XX901 debited for INR 320.00 on 08-Dec-26; UPI ref 431209871. Call 18001080 or visit icicibank.com if unauthorized.',
    link: 'https://icicibank.com',
    isScam: false,
    explanation:
      'Legitimate transaction alert: uses the official domain icicibank.com, asks for no OTP/PIN, and applies no panic deadline.',
  },
  {
    id: 'tr-3',
    title: 'YouTube Task Work-From-Home',
    sender: 'HR-Recruit',
    message:
      'Part-time job! Work from home liking YouTube videos and earn Rs. 3000 daily. Join our Telegram task group now: bit.ly/3xTaskCash',
    link: 'https://bit.ly/3xTaskCash',
    isScam: true,
    explanation:
      'Classic prepaid task scam: promises easy daily cash for liking videos, uses a shortened link, and later asks victims to deposit money.',
  },
  {
    id: 'tr-4',
    title: 'Genuine OTP Security SMS',
    sender: 'VM-UIDAI',
    message:
      'Your Aadhaar authentication OTP is 739204. Valid for 10 mins. Never share your OTP with anyone.',
    isScam: false,
    explanation:
      'Real OTP messages simply provide the code you requested and explicitly warn you NEVER to share it.',
  },
  {
    id: 'tr-5',
    title: 'Courier Customs Seizure Call/SMS',
    sender: 'FedEx-Alerts',
    message:
      'FedEx: Your parcel contains illegal items and is seized by customs. Arrest warrant issued. Download QuickSupport to speak with CBI officer.',
    isScam: true,
    explanation:
      'Combines courier impersonation, fake arrest threats ("digital arrest"), and a remote-access app (QuickSupport) to steal control of your phone.',
  },
  {
    id: 'tr-6',
    title: 'UPI PIN to Receive Cashback',
    sender: 'Paytm-Reward',
    message:
      'Congratulations! You won ₹2,500 cashback reward. Open PhonePe and enter your UPI PIN to receive money in your bank account.',
    isScam: true,
    explanation:
      'Entering a UPI PIN ALWAYS sends money out of your account—it is never needed to receive money or cashback.',
  },
  {
    id: 'tr-7',
    title: 'Official Income Tax Reminder',
    sender: 'ITD-IND',
    message:
      'Reminder: Last date to verify your filed ITR is approaching. Log in directly at https://incometax.gov.in to check status.',
    link: 'https://incometax.gov.in',
    isScam: false,
    explanation:
      'Points directly to the official .gov.in domain (incometax.gov.in) with no OTP demand, no payment fee, and no suspicious shortener.',
  },
  {
    id: 'tr-8',
    title: 'SBI Lookalike Link Scam',
    sender: 'SBI-KYC',
    message:
      'Your SBI NetBanking will be suspended in 2 hours. Complete re-KYC immediately at http://onlinesb1-kyc.top/login',
    link: 'http://onlinesb1-kyc.top/login',
    isScam: true,
    explanation:
      'Uses a fake lookalike domain ("onlinesb1-kyc.top" with a "1" instead of "i"), non-HTTPS, .top TLD, and urgent suspension threat.',
  },
  {
    id: 'tr-9',
    title: 'Genuine BlueDart Delivery Update',
    sender: 'BLUEDART',
    message:
      'Your BlueDart shipment AWB 44981203 is out for delivery today. Track safely at https://bluedart.com.',
    link: 'https://bluedart.com',
    isScam: false,
    explanation:
      'Legitimate delivery notification linking to the real bluedart.com domain without asking for address fees or card details.',
  },
  {
    id: 'tr-10',
    title: 'AnyDesk Tech Support Scam',
    sender: 'Bank-Support',
    message:
      'Sir, to refund your failed ₹4,999 transaction, install AnyDesk from Play Store and share the 9-digit code with our agent.',
    isScam: true,
    explanation:
      'Sharing an AnyDesk code hands full remote control of your device to the scammer so they can approve banking transactions.',
  },
  {
    id: 'tr-11',
    title: 'Genuine EPFO Passbook Info',
    sender: 'EPFOHO',
    message:
      'Monthly PF contribution of INR 3,600 credited for November 2026. Check passbook anytime at https://epfindia.gov.in.',
    link: 'https://epfindia.gov.in',
    isScam: false,
    explanation:
      'Routine informational notice using the genuine epfindia.gov.in portal with no threat or credential prompt.',
  },
  {
    id: 'tr-12',
    title: 'KBC Lottery WhatsApp Forward',
    sender: '+92-3001122334',
    message:
      'CONGRATULATIONS!! Your mobile number won ₹25,00,000 in KBC Lucky Draw! Pay ₹4,500 processing fee to claim prize today!!',
    isScam: true,
    explanation:
      'Classic lottery advance-fee scam: asks for a "processing fee" to claim an imaginary prize.',
  },
];
