# PLAN.md — Build workflow for Antigravity

How to use: open the repo folder in Antigravity, keep `AGENTS.md` in the root, and give the agent ONE phase prompt at a time. Review the plan/artifacts it produces, let it build, run the app, and only then move to the next phase. If a model's free quota runs out, switch the model in the picker and continue.

Rule of thumb: ship a small verified core first (Phases 0–3), then add community features.

---

## Phase 0 — Accounts and setup (you do this by hand, ~1 hour)

Create free accounts and keep the keys in a password manager:

1. GitHub: new private repo.
2. Supabase: new project (note the URL, anon key, service role key).
3. Google AI Studio: create a Gemini API key.
4. Resend: API key (verify a domain later).
5. Cloudflare Turnstile: site key and secret.
6. Vercel (or another host) connected to the GitHub repo.
7. Sentry: one Next.js project (optional until Phase 7).

Antigravity connections (optional but helpful, add from its MCP/integrations settings if available in your version):
- GitHub MCP: lets the agent create branches and PRs.
- Supabase MCP: lets the agent inspect the schema and run migrations. Point it ONLY at the dev project and use read-only where possible.
- Context7 or a docs MCP: gives the agent up-to-date library docs.

Copy this kit into the repo: `AGENTS.md`, `PLAN.md`, `supabase/migrations/0001_init.sql`.

**Done when:** repo exists, keys are ready, `AGENTS.md` is in the root.

---

## Phase 1 — Foundation

Prompt:
> Read AGENTS.md and PLAN.md. Scaffold a Next.js App Router + TypeScript (strict) project with Tailwind and shadcn/ui in this repo. Add Supabase clients (browser, server, admin) under lib/supabase, middleware for session refresh, and `.env.example`. Apply `supabase/migrations/0001_init.sql` to my Supabase dev project. Build: landing page, signup/login (email OTP), an onboarding page where the user chooses school_student / college_student / professional and fills the matching profile fields (grade, stream, target exam, institution, profession), and a profile page. Mobile-first. Run lint, typecheck, tests, then commit.

**Done when:** you can sign up on your phone, confirm email, finish onboarding, and see your profile.

---

## Phase 2 — Identity verification

Prompt:
> Implement the verification design in AGENTS.md section 6. Build: email-domain verification for college students and professionals (allowlist table for institutions, blocklist of free email domains), a document upload flow to a private Supabase Storage bucket, a parent-consent email flow for minors, `verification_requests` handling, a moderator page at /admin/verification to approve or reject with a reason, and a scheduled job that deletes ID images after 30 days. Add an AI pre-check route that reads the uploaded image, returns structured JSON (readable, name match, concerns) and stores it in `ai_notes`. The AI never sets trust_level; only moderators or the domain-OTP flow do. Show a verified badge on profiles. Add tests for the trust rules.

**Done when:** a test college student with a .ac.in-style address gets trust 2, a test professional with a work email gets trust 2, and a document request shows up in the moderator queue.

---

## Phase 3 — Doubt-solving panel (the core product)

Prompt:
> Build the Q&A system per AGENTS.md section 7. Pages: /ask (title, body with KaTeX preview, subject, exam, optional photo of the problem), /questions (filters: exam, subject, grade, unanswered), /questions/[id] (question, AI answer labelled "AI answer", human answers, voting, accept answer). Pipeline in server routes: moderation, classification, embedding with pgvector duplicate suggestions before posting, AI draft answer using the image if present, answer-check for human answers. All AI output must be validated JSON via Zod. Add rate limits and Turnstile for trust < 2. Questions and answers use the moderation_status workflow from the schema. Server-render approved question pages with SEO metadata. Add a /admin/moderation queue for pending and reported items.

**Done when:** you ask a physics question, get an AI answer in seconds, a verified user answers, spam text gets blocked, and a duplicate question shows a "similar questions" suggestion.

---

## Phase 4 — Communities

Prompt:
> Build communities: create (trust >= 2), browse by category (JEE-PCM, NEET-PCB, Engineering, IT, Mechanical, Medical, Career), join/leave, member list (respect minors' privacy: adults never see minors' profile details), and a realtime channel chat using Supabase Realtime with AI moderation on each message and a report button. Minors cannot join audience=professional communities. No private DMs. Add community moderators and a pin/announce feature.

**Done when:** two test accounts chat in real time in a community and a flagged message is hidden pending review.

---

## Phase 5 — Meetups and career guidance

Prompt:
> Add events: verified users (trust >= 2) create meetups (online or offline, date, location/link, capacity) inside a community, others RSVP, show an .ics download, send reminder emails through Resend, list upcoming events. For safety, events open to minors require a moderator approval and show a safety notice. Add career guidance: "Ask a professional" tag on questions, public profiles for verified professionals with fields and experience summary, a career-path explorer page for JEE→engineering branches and NEET→medical paths, and an AI career-guide chat that gives general guidance and always suggests talking to a teacher or counsellor for major decisions.

**Done when:** an event can be created, RSVPed, and exported to a calendar.

---

## Phase 6 — Safety, moderation, legal

Prompt:
> Add: report flow on every content type, moderator dashboard with bulk actions, user suspension, audit log table, privacy policy and terms pages (placeholders for me to review with a lawyer), cookie-free anonymous analytics only, data export and account deletion for users, and a "report a safety concern" page. Review every RLS policy and write tests that try to break them (a user changing their own trust_level, reading another user's private data, answering without verification).

**Done when:** the RLS attack tests pass and a banned user can no longer post.

---

## Phase 7 — Launch hardening

Prompt:
> Add Sentry, error boundaries, loading and empty states, sitemap and robots, Open Graph images, Lighthouse mobile pass (target 90+), a seed script with demo data, a README with setup steps, and a deployment checklist. Review env var handling and make sure no secret reaches the client bundle.

Then: deploy, invite 20–50 real students from one school or coaching group, watch the moderation queue daily, and fix what breaks before growing.

---

## What you still must do yourself

- Get legal advice on DPDP Act compliance and parental consent before launching to under-18 users.
- Have a human moderator (you or a trusted person) active, especially in the first months.
- Read AI-generated code for auth and RLS before trusting it, and run the attack tests.
- Expect to pay for AI usage and a larger database once real traffic arrives.
