import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  BookOpenCheck,
  Bot,
  Briefcase,
  Compass,
  GraduationCap,
  LockKeyhole,
  School,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import BlurText from "@/components/BlurText";
import SpotlightCard from "@/components/SpotlightCard";
import { getCurrentUserProfile, isOnboardingComplete } from "@/lib/supabase/profile";

const PILLARS = [
  {
    icon: Bot,
    accent: "text-emerald-400 border-emerald-400/25 bg-emerald-500/10",
    spotlight: "#10b981",
    title: "AI-First Doubt Panel",
    body: "Ask JEE, NEET, or Board questions with formulas or photos. Our AI drafts an instant step-by-step response, then verified seniors and professionals refine it.",
  },
  {
    icon: ShieldCheck,
    accent: "text-cyan-400 border-cyan-400/25 bg-cyan-500/10",
    spotlight: "#06b6d4",
    title: "True Layered Identity",
    body: "College .ac.in / .edu.in OTP, company domain checks, and moderator-reviewed school IDs prevent spam and fake professionals.",
  },
  {
    icon: Users,
    accent: "text-amber-400 border-amber-400/25 bg-amber-500/10",
    spotlight: "#f59e0b",
    title: "Exam & Field Communities",
    body: "Join focused channels for JEE-PCM, NEET-PCB, Engineering, IT, Mechanical, Medical, and Career guidance with verified meetups.",
  },
  {
    icon: LockKeyhole,
    accent: "text-rose-400 border-rose-400/25 bg-rose-500/10",
    spotlight: "#f43f5e",
    title: "Minor-Safe Architecture",
    body: "No private direct messages. Under-18 learners stay protected from adult-only channels and require guardian consent before verification.",
  },
];

const TRUST_TIERS = [
  {
    level: "0",
    name: "Signed Up",
    desc: "Email not yet confirmed. Read-only access to public Q&A.",
  },
  {
    level: "1",
    name: "Email Confirmed",
    desc: "Ask doubts, upvote answers, and join open student communities.",
  },
  {
    level: "2",
    name: "Verified",
    desc: "Institution/work email or approved ID. Answer doubts, host meetups, create communities.",
  },
  {
    level: "3",
    name: "Trusted",
    desc: "High-reputation contributor or moderator-promoted. Answers publish immediately.",
  },
];

async function LandingHeroActions() {
  const { configured, user, profile } = await getCurrentUserProfile();
  const onboarded = isOnboardingComplete(profile);

  const primaryHref = user ? (onboarded ? "/profile" : "/onboarding") : "/signup";
  const primaryLabel = user
    ? onboarded
      ? "Open Your Profile"
      : "Complete Onboarding"
    : "Get Started Free";

  return (
    <>
      {!configured && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-xs text-amber-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <div>
            <p className="font-semibold">Supabase dev environment not linked yet</p>
            <p className="mt-0.5 text-amber-200/80">
              Copy <code className="font-mono">.env.example</code> to{" "}
              <code className="font-mono">.env.local</code>, apply{" "}
              <code className="font-mono">supabase/migrations/0001_init.sql</code>, and add your
              Supabase keys to enable live email OTP signup.
            </p>
          </div>
        </div>
      )}

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Link
          href={primaryHref}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-400 px-6 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-300"
        >
          <span>{primaryLabel}</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
        {!user && (
          <Link
            href="/login"
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-white/15 bg-white/[0.03] px-6 py-3 text-sm font-medium text-zinc-200 transition hover:border-white/25 hover:bg-white/[0.07]"
          >
            Already have an account? Log in
          </Link>
        )}
      </div>
    </>
  );
}

export default function LandingPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 pb-20 pt-8 sm:px-6 sm:pt-14">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0a0a0d] p-6 sm:p-10 md:p-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-emerald-500/15 blur-3xl"
        />

        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          India · Class 9 to Working Professionals
        </div>

        <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-5xl sm:leading-[1.08]">
          <BlurText
            text="Verified doubts. Real mentors. Zero noise."
            delay={70}
            animateBy="words"
            direction="bottom"
            trigger="load"
            className="text-white"
          />
        </h1>

        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
          An identity-verified learning and career hub for JEE, NEET, Board students, college
          learners, and industry professionals. AI answers first for speed; verified humans step in
          for depth.
        </p>

        <Suspense
          fallback={
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <div className="h-12 w-44 animate-pulse rounded-xl bg-emerald-400/20" />
              <div className="h-12 w-56 animate-pulse rounded-xl bg-white/10" />
            </div>
          }
        >
          <LandingHeroActions />
        </Suspense>

        {/* Audience Strip */}
        <div className="mt-8 grid grid-cols-1 gap-3 border-t border-white/10 pt-6 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3">
            <School className="h-5 w-5 shrink-0 text-emerald-400" />
            <div>
              <p className="text-xs font-semibold text-white">Class 9–12 Students</p>
              <p className="text-[11px] text-zinc-400">JEE, NEET, Boards · Guardian-safe</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3">
            <GraduationCap className="h-5 w-5 shrink-0 text-cyan-400" />
            <div>
              <p className="text-xs font-semibold text-white">College (UG & PG)</p>
              <p className="text-[11px] text-zinc-400">.ac.in / .edu.in verified peers</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3">
            <Briefcase className="h-5 w-5 shrink-0 text-amber-400" />
            <div>
              <p className="text-xs font-semibold text-white">Working Professionals</p>
              <p className="text-[11px] text-zinc-400">Engineers, Doctors & Career Mentors</p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
            Built for trust, speed, and student safety
          </h2>
          <span className="hidden items-center gap-1.5 text-xs text-zinc-400 sm:inline-flex">
            <Compass className="h-3.5 w-3.5 text-emerald-400" />
            Study & career only · No DMs
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <SpotlightCard
                key={item.title}
                spotlightColor={item.spotlight}
                intensity={0.14}
                className="!rounded-2xl !p-5 sm:!p-6"
              >
                <div className="flex items-start gap-4">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${item.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-white">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{item.body}</p>
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </section>

      {/* Trust Levels */}
      <section className="mt-10 rounded-3xl border border-white/10 bg-[#09090c] p-6 sm:p-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              How Verification Works
            </p>
            <h2 className="mt-1 text-lg font-semibold text-white sm:text-xl">
              Four transparent trust levels
            </h2>
          </div>
          <p className="text-xs text-zinc-400">
            Trust levels are enforced by Postgres RLS and server-side verification only.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_TIERS.map((tier) => (
            <div
              key={tier.level}
              className="rounded-2xl border border-white/10 bg-white/[0.02] p-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-zinc-400">LEVEL {tier.level}</span>
                <BookOpenCheck className="h-4 w-4 text-emerald-400/80" />
              </div>
              <p className="mt-2 text-sm font-semibold text-white">{tier.name}</p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">{tier.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
