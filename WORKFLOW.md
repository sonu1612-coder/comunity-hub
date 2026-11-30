# COMMUNITY HUB — Merged BuildWorkflow
> A verified community website for Class 9, 10, 11, 12, UG, PG students and working professionals — connecting people, shaping career paths, and solving doubts with AI-checked answers.

---

## 1. Product Core & Identity Rules
- **Target Audience:** Class 9, 10, 11, 12, Undergraduate (UG), Postgraduate (PG), and Working Professionals.
- **Hard Restriction:** Below Class 9 is blocked at signup. Fake identity / unverified accounts blocked from posting.
- **No Dating:** Connect is for study and career matching only. No dating language, no dating features. No private direct messages in the MVP.

## 2. Trust Levels (0–3)
- `trust_level 0`: Signed up, email not confirmed. Read-only.
- `trust_level 1`: Email confirmed (OTP). Can ask questions, join open communities.
- `trust_level 2`: Verified (institution email, work email, or moderator-approved document). Can answer questions, create communities, post meetups.
- `trust_level 3`: Trusted (reputation threshold reached or moderator promoted). Answers skip pre-moderation.
- **Rule:** Normal users NEVER update `trust_level`, `staff_role`, `verification`, or `moderation_status`. Only server code using `SUPABASE_SERVICE_ROLE_KEY` can change them.

## 3. Tech Stack (100% Free Tier)
- **Framework:** Next.js (App Router) + TypeScript (strict)
- **UI:** Tailwind CSS + shadcn/ui + lucide-react
- **Formulas:** KaTeX (`katex` / `react-katex`)
- **Backend / Database:** Supabase (Postgres + RLS + pgvector + Auth + Storage + Realtime)
- **AI Engine:** Google Gemini API (`@google/genai`) via `AI_MODEL` env var (with Groq API as fast backup)
- **Email:** Resend (free tier)
- **Bot Defense:** Cloudflare Turnstile
- **Validation:** Zod + react-hook-form
- **Hosting & Version Control:** Vercel + GitHub

## 4. Key Feature Pipelines
1. **Identity-First Onboarding & Layered Trust:**
   - College: `.edu.in`, `.ac.in`, `.edu` domain OTP → Trust 2.
   - Professional: Company email domain OTP → Trust 2.
   - School student: School ID card photo + parent email consent → Moderator approval → Trust 2.
   - Document upload: AI pre-checks readability + name match (writes `ai_notes`). Moderator approves/rejects.
2. **Doubt-Solving Pipeline:**
   - Turnstile + rate limit → AI moderation (spam/abuse/PII) → AI classification (subject, exam, grade, chapter) → pgvector duplicate check → AI answers FIRST (labeled with confidence). Low confidence = open to verified humans.
3. **Open Q&A:**
   - Human answers require Trust ≥ 2 and start as `pending`. AI checks for abuse/PII/contact sharing before publishing. Asker accepts best answer → reputation points.
4. **Communities & Realtime:**
   - Stream & field channels (JEE-PCM, NEET-PCB, Engineering, IT, Mechanical, Medical, Career). Realtime chat with AI moderation. Minors cannot join professional-audience groups.
5. **Meetups & Career Guidance:**
   - Events with RSVP, `.ics` export, and Resend email reminders. Events open to minors require moderator approval. Career roadmaps & AI career guide with counsellor disclaimers.
6. **Connect (Peer Matching):**
   - Verified profile cards (name, grade/role, stream, city, goal). Connect/Skip/Save with icebreaker starter questions. Moderated community channel conversations, never private DMs. Class 9–10 group-only. Requires `0002_connect.sql`.

## 5. Build Phases (0 to 8)
- **Phase 0:** Setup accounts, keys, GitHub, place `AGENTS.md` and `0001_init.sql`.
- **Phase 1:** Foundation (Next.js scaffold, Supabase clients, Landing, Login OTP, Onboarding, Profile).
- **Phase 2:** Identity verification (email domain check, document upload, parent consent, admin queue).
- **Phase 3:** Doubt panel (/ask, /questions, /questions/[id], AI first answer, human answers, KaTeX).
- **Phase 4:** Communities (realtime channels, moderation, member lists).
- **Phase 5:** Meetups & Career guidance (events, RSVP, .ics, roadmaps).
- **Phase 6:** Connect matching (new migration `0002_connect.sql`, profile cards, starter questions).
- **Phase 7:** Safety, moderation, legal & RLS attack tests.
- **Phase 8:** Launch hardening (Sentry, Lighthouse, error boundaries, deployment checklist).
