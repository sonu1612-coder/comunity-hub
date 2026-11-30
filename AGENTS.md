# AGENTS.md — Verified Student & Professional Community Hub

Put this file in the repo root. Antigravity reads it as project rules. If your Antigravity version does not pick it up automatically, copy the content into Customizations → Rules (workspace).

## 1. Product in one paragraph

A verified community website for India, from Class 9 students to working professionals. Main features:
1. Doubt-solving panel: students post questions, an AI answers first, verified humans can answer after.
2. Identity-verified accounts, so there is no spam and no fake professionals.
3. Communities by profession or exam (JEE/PCM, NEET/PCB, Engineers, IT, Mechanical, Doctors) with meetup announcements.
4. Career guidance: students can find and learn from verified professionals.

Exam focus for launch: JEE / engineering (Physics, Chemistry, Maths) and NEET / medical (Physics, Chemistry, Biology).

## 2. User types and trust levels

| user_type | Who |
|---|---|
| school_student | Class 9–12 |
| college_student | UG or PG |
| professional | Working person |

`staff_role`: none, moderator, admin (set only by an admin, never by the user).

| trust_level | Meaning | Can do |
|---|---|---|
| 0 | Signed up, email not confirmed | Read only |
| 1 | Email confirmed | Ask questions, join open communities |
| 2 | Verified (institution email, work email, or approved document) | Answer questions, create communities, post meetups |
| 3 | Trusted (reputation threshold or moderator promoted) | Answers skip pre-moderation |

## 3. Tech stack (all free tier)

| Need | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript strict |
| UI | Tailwind CSS + shadcn/ui + lucide-react |
| Math | KaTeX (`react-katex` or `katex`) for formulas |
| Database, Auth, Storage, Realtime | Supabase (Postgres + RLS + pgvector) |
| AI | Google Gemini API via `@google/genai`, model name in env var `AI_MODEL` |
| Validation | Zod |
| Forms | react-hook-form |
| Data fetching | Server Components + Server Actions; TanStack Query only for realtime lists |
| Email | Resend (free tier) |
| Bot protection | Cloudflare Turnstile |
| Errors | Sentry (free) |
| Tests | Vitest + Playwright (smoke only) |
| Hosting | Vercel for prototype; see Section 8 for the commercial-use caveat |
| Source control | GitHub |

Do not add a paid service or a new major dependency without asking.

## 4. Environment variables (`.env.local`, never commit)

```
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=      # server only
GEMINI_API_KEY=                 # server only
AI_MODEL=                       # a current Flash-class model from Google AI Studio
AI_MODEL_FALLBACK=
RESEND_API_KEY=
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
```
Keep `.env.example` updated with names only.

## 5. Non-negotiable rules

Security
- RLS is enabled on every table. No table is created without policies.
- The service role key is used only in server code (`lib/supabase/admin.ts`), never imported in client components.
- Users can never write `staff_role`, `trust_level`, `verification`, `moderation_status` or `is_ai`. Only server code with the service role changes them.
- Validate every input with Zod on the server. Rate limit every AI route and every write route (per user and per IP).
- Add Turnstile on signup and on posting for trust_level < 2.

AI
- All AI calls go through `app/api/ai/*` or server actions, never from the browser.
- Ask the model for structured JSON (use a response schema) and validate it with Zod. If parsing fails, treat the content as `pending` for human review. Never auto-publish on failure.
- AI answers are always labelled "AI answer" and show a "may contain mistakes" note. The AI is never described as verified or correct.
- AI moderation can reject clear spam or abuse automatically. For academic disagreement or low confidence, send to the moderator queue instead of rejecting.
- Keep prompts in `lib/ai/prompts/*.ts`, one file per task, with the model name only from `process.env.AI_MODEL`.

Child safety and privacy (many users are under 18)
- There are NO private direct messages in the MVP. Only public Q&A and moderated community channels.
- Minors cannot join `professional`-audience communities and are never shown to adults as contactable.
- Collect the minimum personal data. Never store Aadhaar numbers or government ID numbers. ID or school-card images are stored in a private bucket, reviewed by a moderator, then deleted after 30 days (scheduled job).
- No behavioural tracking or ad targeting of minors. Analytics must be anonymous.
- Under-18 signup requires a parent or guardian consent step (email confirmation from a parent address). Before launch, get legal advice on India's DPDP Act 2023 and its rules.

Code quality
- Folder layout: `app/`, `components/`, `lib/` (supabase, ai, validators, utils), `supabase/migrations/`, `tests/`.
- After every task: run `npm run lint`, `npm run typecheck`, `npm run test`, fix errors, then commit with a clear message.
- Schema changes only through new files in `supabase/migrations/`, never by editing old ones.
- Mobile-first layouts (most Indian users are on phones). Keep pages fast; use skeletons and pagination.
- Public pages for approved questions must be server-rendered with proper metadata (SEO).

## 6. Verification design (what "true identity" realistically means on a free budget)

Fully automatic government-grade verification is paid. Use layered trust instead:

1. Email OTP (Supabase Auth) → trust 1.
2. College student: institution email (domains ending in `.edu.in`, `.ac.in`, `.edu`, or an admin-maintained allowlist table) with OTP → trust 2.
3. Professional: work email on a company domain (block gmail/yahoo/outlook and other free domains) with OTP → trust 2. Optional LinkedIn OpenID sign-in as supporting evidence only; it does not prove employment.
4. School student: school ID card photo + parent email consent → moderator approval → trust 2.
5. Anyone without those: upload a document; AI pre-checks readability and name match and writes `ai_notes`, a human moderator makes the final decision. AI never grants trust 2 alone.
6. Re-verification and revocation: moderators can downgrade trust at any time; a rejected answer pattern lowers trust automatically.

## 7. Answer pipeline

```
question submitted
 → Turnstile + rate limit
 → AI moderation (spam/abuse/PII/off-topic) → approved | pending | rejected
 → AI classifies: subject (physics/chemistry/maths/biology/other), exam (JEE/NEET/boards/other), grade, chapter tag
 → embedding created → show similar existing questions before posting (duplicate check)
 → AI draft answer stored (is_ai = true)
verified human answers
 → AI check: spam, abuse, contact details, off-topic, obvious factual error flag
 → trust 3: publish; trust 2: publish if AI says ok, else moderator queue
 → asker can mark one answer accepted; others upvote
```

## 8. Known free-tier limits (check current pricing pages before launch)

- Supabase free projects pause after a period of inactivity and have DB size, storage and bandwidth caps.
- Gemini free tier is rate limited; the AI route must queue, cache, and fall back gracefully. Free-tier data terms can differ from paid; do not send personal data to the model.
- Vercel Hobby is for non-commercial use. When the startup earns money or runs commercially, move to a plan that allows commercial use (Vercel Pro, or another host with a free commercial tier).
- Resend free tier has daily and monthly send caps.
- Plan to pay for the AI API and a bigger database when real traffic arrives.
