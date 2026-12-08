# ScamShield – Instant Scam & Fraud Detector

> **Live Demo URL:** _[Deploy on Vercel and paste your public URL here]_

---

## 1. Problem & Real-World Impact

Online financial fraud—fake KYC/bank alerts, OTP/PIN theft, UPI "collect request" and QR-to-receive-money tricks, remote-access app takeovers (AnyDesk/TeamViewer), fake electricity/SIM disconnection threats, and WhatsApp task/lottery scams—costs everyday citizens their life savings. Elderly users and first-time internet users are hit hardest because they have no fast way to verify a suspicious message, do not understand **why** a link or message is dangerous, and do not know what steps to take within the critical "golden hour" after clicking or paying.

## 2. Solution

**ScamShield** is a privacy-first, instant scam & fraud detector built with **React + TypeScript + Vite + Tailwind CSS**.

- **100% Local Core Analysis:** Paste any SMS, WhatsApp forward, email, or URL and get an immediate risk score (`0–100`), a clear verdict (**Safe**, **Suspicious**, or **Likely Scam**), exact highlighted red flags, and local URL inspection—without uploading private messages to any server.
- **Privacy-Redacted AI Second Opinion:** An optional button redacts OTPs, card numbers, Aadhaar/PAN IDs, phone numbers, emails, and UPI IDs **in the browser** before calling a hardened Vercel serverless proxy (`/api/explain`) backed by Gemini, explaining the verdict in **English, Hindi, or Marathi**, with automatic offline template fallback.
- **Recovery & Prevention Ecosystem:** Includes a step-by-step **"I Already Clicked / Paid"** emergency checklist (1930 / `cybercrime.gov.in` complaint summary generator), a **12-message Spot-the-Scam Trainer**, **Family Share** alert copy, opt-in sanitized history, and **WCAG 2.1 AA** accessibility (read-aloud, large text, high contrast, keyboard tabs).

## 3. Innovation

1. **Zero-Upload Explainable Engine + Privacy-First AI:** Unlike cloud-only checkers that send raw banking SMS messages containing OTPs and account numbers to external LLMs, ScamShield resolves detection deterministically on-device and masks PII locally before optional AI summarization.
2. **Anti-False-Positive Design:** Combines negative-pattern guards (e.g., legitimate *"Do NOT share this OTP"* notices) with per-category score caps and brand-alone damping so genuine bank alerts are not over-flagged.
3. **Resilient Multilingual Offline Fallback:** Works end-to-end even with zero API key or no internet connection, providing plain-language guidance in English, Hindi, and Marathi.

## 4. Architecture

```text
+-----------------------------------------------------------------------+
|                       Browser (100% Client-Side)                      |
|                                                                       |
|  [AnalyzerInput] ---> [detector.ts] ---> [Score 0-100 & Verdict]      |
|        |                   |                                          |
|        |                   +--> [urlInspector.ts] (Levenshtein/IDN)   |
|        |                   +--> [HighlightedMessage] (React nodes)    |
|        |                                                              |
|        +--> [redact.ts] (Masks OTP/Card/Aadhaar/PAN/Phone/Email/UPI)  |
|                  |                                                    |
|                  v (Optional User Click Only)                         |
|            [explainClient.ts] ---> Fallback: [advice.ts (EN/HI/MR)]   |
+------------------|----------------------------------------------------+
                   | HTTPS POST /api/explain (Redacted text only)
                   v
+-----------------------------------------------------------------------+
|             Vercel Serverless Function (api/explain.ts)               |
|  • POST & Content-Type checks   • 16 KB body & 4000 char caps         |
|  • Zod request validation       • Per-IP sliding-window rate limit    |
|  • Prompt-injection delimiters  • 8s AbortController timeout          |
|  • Server-only GEMINI_API_KEY   • Strict Zod output check + fallback  |
+-----------------------------------------------------------------------+
```

## 5. How Scoring Works (With Example)

ScamShield evaluates **9 weighted categories** using data-driven rules (`src/constants/rules.ts`) and local URL inspection (`src/lib/urlInspector.ts`). Each category has a maximum cap (`maxCap`) to prevent double-counting similar phrases, and the combined score is capped at **100**:

- **0 – 24:** `Safe`
- **25 – 54:** `Suspicious`
- **55 – 100:** `Likely Scam`

### Worked Example

Input message:
> *"URGENT: Dear SBI customer, your YONO account will be BLOCKED today due to pending PAN KYC update! Click http://sbi-kyc-verify.xyz/update"*

1. `urgency_threats` (`Account/Service Threat` +18) → category score **18** (cap 35)
2. `fake_kyc_utility` (`Fake KYC / PAN / Aadhaar Update` +26) → category score **26** (cap 35)
3. `brand_impersonation` (`Bank / Regulator Name Mentioned with Action` +14) → category score **14** (cap 20)
4. `suspicious_links` (`http://sbi-kyc-verify.xyz/update`: non-HTTPS +10, `.xyz` TLD +16, SBI brand lookalike +32 = raw 58) → capped at **45** (cap 45)

Total Score = `min(100, 18 + 26 + 14 + 45)` = **100 / 100 → Likely Scam**.

## 6. Security & Privacy Measures

- **No client-side secrets:** `GEMINI_API_KEY` exists only on the server in `api/explain.ts` (`process.env.GEMINI_API_KEY`); no `VITE_` AI keys exist.
- **PII redaction before AI:** OTPs, 13–19 digit cards, bank account numbers, 12-digit Aadhaar numbers, PAN IDs, phone numbers, emails, and UPI IDs are masked before leaving the browser.
- **No `innerHTML` / `dangerouslySetInnerHTML`:** Highlights split plain strings into React `<span>` and `<mark>` nodes.
- **ReDoS protection:** Inputs are capped (`4000` chars message, `300` chars sender/link) before running bounded, non-nested regular expressions.
- **Validated storage:** `localStorage` history is **off by default**, stores only redacted 80-char snippets, and uses `zod` validation with automatic corruption reset.
- **HTTP security headers:** `vercel.json` sets strict `Content-Security-Policy` (`default-src 'self'; connect-src 'self'`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy`.

See [SECURITY.md](./SECURITY.md) for the full threat model.

## 7. Accuracy Results (54-Message Labeled Benchmark)

Evaluated via `npm test` against `tests/fixtures/labeled-messages.json` (34 varied scams including English & Hinglish SMS/WhatsApp + 20 legitimate bank, OTP, government, courier, and personal messages):

| Metric | Result |
| :--- | :--- |
| **Total Labeled Messages** | **54** (34 scam, 20 legitimate) |
| **Accuracy** | **100.0%** (`TP=34, FP=0, TN=20, FN=0`) |
| **Precision** | **100.0%** |
| **Recall** | **100.0%** |
| **False Positive Rate (FPR)** | **0.0%** |

Unit test suite: **51 passed tests** across 5 test files (`src/lib/` + `api/`), **95.69%** statement coverage (**97.47%** line coverage) via `npm run test:coverage`.

## 8. Tech Stack

- **Frontend:** React 18, TypeScript (`strict: true`), Vite 6, Tailwind CSS 3, Lucide React
- **Validation & Security:** Zod 4, Vercel HTTP security headers (`vercel.json`), serverless proxy (`api/explain.ts`)
- **Quality & Testing:** Vitest 5 (`@vitest/coverage-v8`), ESLint 9, Prettier 3

## 9. Setup, Run & Test Instructions

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Configure server-side Gemini key for Vercel local dev
cp .env.example .env
# Edit .env and set GEMINI_API_KEY=... (never prefix with VITE_)

# 3. Start local frontend dev server (offline fallback works with zero API keys)
npm run dev

# 4. Run quality & test gates
npm run lint
npm run format:check
npm run typecheck
npm run test:coverage
npm run build
```

## 10. Deployment Steps (Vercel)

1. Push the repository to GitHub (ensure `.env` is never committed; it is listed in `.gitignore`).
2. Import the repository in **Vercel** (Framework Preset: **Vite**).
3. In Vercel Project Settings → **Environment Variables**, add `GEMINI_API_KEY` (Server-side only — do **not** use `VITE_GEMINI_API_KEY`).
4. Deploy. `vercel.json` automatically applies CSP and security headers, and `api/explain.ts` deploys as a serverless function at `/api/explain`.

## 11. Assumptions & Limitations

- Rule-based scoring prioritizes explainability and zero-latency offline privacy; novel zero-day social-engineering scripts without financial/urgency/link signals may score lower without human review.
- `api/explain.ts` uses in-memory per-IP rate limiting per serverless instance; for high-scale multi-region traffic, back it with Redis/Upstash.
- Recovery helpline numbers (`1930`, `cybercrime.gov.in`) are tailored for India; users in other regions should verify their local cybercrime authority.
