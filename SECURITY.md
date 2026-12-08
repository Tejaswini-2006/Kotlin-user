# Security Policy & Threat Model — ScamShield

## 1. Privacy-First Architecture

- **Zero automatic uploads:** All core message analysis (`src/lib/detector.ts`) and URL inspection (`src/lib/urlInspector.ts`) execute 100% client-side in the browser.
- **No external link fetching:** The Link Inspector parses URL strings locally using `URL()` and Levenshtein distance. It never performs HTTP requests, DNS lookups, or redirects against suspicious domains.
- **Opt-in sanitized history:** Scan history in `localStorage` is **disabled by default**. When enabled by the user, only the verdict, risk score, timestamp, and a redacted snippet (max 80 characters) are stored—never raw OTPs, phone numbers, card digits, or full messages.
- **Corrupted storage recovery:** All `localStorage` reads are wrapped in `try/catch` and validated against strict `zod` schemas, resetting safely to defaults if tampered with or malformed.

## 2. Threat Model & Mitigations

| Threat | Mitigation |
| :--- | :--- |
| **API key exposure in browser** | `GEMINI_API_KEY` is read strictly on the server inside `api/explain.ts`. No `VITE_GEMINI_*` key exists in client code or bundles. |
| **Sensitive PII/OTP leakage to LLM** | Before calling `/api/explain`, `src/lib/redact.ts` masks OTPs, card numbers, Aadhaar-like numbers, PAN IDs, phone numbers, emails, and UPI IDs and shows the redacted text preview to the user. |
| **Prompt injection in suspicious SMS** | `api/explain.ts` wraps user text in `<UNTRUSTED_USER_MESSAGE>` delimiters, strips closing delimiter tags, instructs the model to ignore commands inside user data, and validates output against a strict `zod` JSON schema. |
| **XSS / HTML injection via message text** | `dangerouslySetInnerHTML` and `innerHTML` are banned. Highlighted matches are rendered by splitting strings into plain React `<span>` and `<mark>` nodes (`src/lib/textUtils.ts`). |
| **ReDoS (Regular Expression Denial of Service)** | Inputs are capped (`MAX_MESSAGE_LENGTH = 4000`, `MAX_FIELD_LENGTH = 300`) before rule execution, and all rules use bounded, non-nested quantifiers. |
| **API abuse / DoS against proxy** | `api/explain.ts` enforces `POST` only (405), `application/json` (415), 16 KB body limit (413), `zod` schema validation (400), per-IP rate limiting (429), and an 8-second upstream `AbortController` timeout. |
| **Clickjacking / MIME sniffing / Script injection** | `vercel.json` enforces `Content-Security-Policy` (`default-src 'self'; connect-src 'self'`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy`. |

## 3. Responsible Disclosure & User Safety Notes

- ScamShield is a decision-support tool, not a replacement for official bank fraud teams or law enforcement.
- Always verify official helpline numbers (**1930** in India) and government portals (**https://cybercrime.gov.in**) directly before submitting sensitive incident details.
