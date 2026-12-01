import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Lock, ShieldCheck, Users } from "lucide-react";
import { DoubtWorkspace } from "@/components/dashboard/doubt-workspace";
import { getCurrentUserProfile, isOnboardingComplete } from "@/lib/supabase/profile";
import { TRUST_LEVEL_LABELS, USER_TYPE_LABELS } from "@/lib/supabase/types";

const COMMUNITIES = [
  { slug: "jee-pcm", name: "JEE / PCM Doubts", audience: "School & College" },
  { slug: "neet-pcb", name: "NEET / PCB Prep", audience: "School & College" },
  { slug: "engineering", name: "Engineering & B.Tech", audience: "College & Pro" },
  { slug: "it-software", name: "IT & Software Careers", audience: "Adults & Pro" },
  { slug: "medical", name: "Medical & MBBS Path", audience: "College & Pro" },
  { slug: "career", name: "Career Guidance", audience: "All Verified" },
];

const TRUST_ROWS = [
  { level: "0", label: "Unconfirmed", rule: "Read-only public Q&A" },
  { level: "1", label: "Confirmed", rule: "Ask questions, join open groups" },
  { level: "2", label: "Verified", rule: "Answer doubts, create groups & meetups" },
  { level: "3", label: "Trusted", rule: "Answers skip pre-moderation" },
];

async function DashboardContent() {
  const { previewMode, user, profile } = await getCurrentUserProfile();
  const onboarded = isOnboardingComplete(profile);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Top Workspace Header */}
      <div className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg font-semibold tracking-tight text-zinc-900 sm:text-xl">
              {user && onboarded
                ? `Welcome, ${profile?.display_name}`
                : "Student & Professional Workspace"}
            </h1>
            {previewMode && (
              <span className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                Preview mode · Auth bypassed
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-zinc-600">
            Verified Q&amp;A, exam communities (JEE, NEET, Boards), and career mentorship from
            Class 9 to working professionals.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {!user ? (
            <>
              <Link
                href="/signup"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-zinc-900 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
              >
                <span>Start Signup</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/onboarding"
                className="inline-flex min-h-[40px] items-center rounded-md border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
              >
                Open Onboarding
              </Link>
            </>
          ) : !onboarded ? (
            <Link
              href="/onboarding"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-teal-700 px-4 py-2 text-xs font-medium text-white hover:bg-teal-800"
            >
              <span>Complete Onboarding</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <Link
              href="/profile"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs font-medium text-zinc-900 hover:bg-zinc-100"
            >
              <span>View Profile</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Compact Metric Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium text-zinc-500">Account Track</p>
          <p className="mt-1 text-sm font-semibold text-zinc-900">
            {profile?.user_type ? USER_TYPE_LABELS[profile.user_type] : "Class 9–12 / UG / Pro"}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium text-zinc-500">Current Trust</p>
          <p className="mt-1 text-sm font-semibold text-zinc-900">
            {profile
              ? `Level ${profile.trust_level} · ${TRUST_LEVEL_LABELS[profile.trust_level] ?? ""}`
              : "Not signed up"}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium text-zinc-500">Exam &amp; Focus</p>
          <p className="mt-1 text-sm font-semibold text-zinc-900">
            {profile?.target_exam || profile?.profession || "JEE · NEET · Boards"}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium text-zinc-500">Safety Policy</p>
          <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-zinc-900">
            <Lock className="h-3.5 w-3.5 text-teal-700" />
            {profile?.is_minor ? "Minor-safe · No DMs" : "Public Q&A · No DMs"}
          </p>
        </div>
      </div>

      {/* Main 2-Column Dashboard Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <DoubtWorkspace canSignup={!user} />

        <aside className="space-y-4">
          {/* Account Summary Panel */}
          <div className="rounded-xl border border-zinc-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-900">Your Account</h2>
              <ShieldCheck className="h-4 w-4 text-teal-700" />
            </div>

            {user && profile && onboarded ? (
              <div className="mt-3 space-y-2 text-xs">
                <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
                  <p className="font-semibold text-zinc-900">{profile.display_name}</p>
                  <p className="font-mono text-zinc-500">@{profile.username}</p>
                  <p className="mt-1.5 text-zinc-600">{profile.institution}</p>
                </div>
                <div className="flex gap-2">
                  <Link
                    href="/profile"
                    className="inline-flex flex-1 min-h-[36px] items-center justify-center rounded-md bg-zinc-900 px-3 py-1.5 font-medium text-white hover:bg-zinc-800"
                  >
                    Open Profile
                  </Link>
                  <Link
                    href="/onboarding"
                    className="inline-flex min-h-[36px] items-center justify-center rounded-md border border-zinc-200 px-3 py-1.5 font-medium text-zinc-700 hover:bg-zinc-50"
                  >
                    Edit
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                <p className="text-xs leading-relaxed text-zinc-600">
                  Start signup to choose your track (School Class 9–12, College, or Professional)
                  and configure your profile. No authentication required in preview mode.
                </p>
                <Link
                  href="/signup"
                  className="inline-flex min-h-[38px] w-full items-center justify-center rounded-md bg-zinc-900 px-3 py-2 text-xs font-medium text-white hover:bg-zinc-800"
                >
                  Start Signup
                </Link>
              </div>
            )}
          </div>

          {/* Communities Directory */}
          <div className="rounded-xl border border-zinc-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-900">Communities</h2>
              <Users className="h-4 w-4 text-zinc-400" />
            </div>
            <ul className="mt-3 divide-y divide-zinc-100">
              {COMMUNITIES.map((c) => (
                <li key={c.slug} className="flex items-center justify-between py-2 text-xs">
                  <span className="font-medium text-zinc-800">{c.name}</span>
                  <span className="text-[11px] text-zinc-500">{c.audience}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Trust Levels Table */}
          <div className="rounded-xl border border-zinc-200 bg-white p-4">
            <h2 className="text-sm font-semibold text-zinc-900">Trust Levels</h2>
            <ul className="mt-3 space-y-2">
              {TRUST_ROWS.map((row) => (
                <li
                  key={row.level}
                  className="flex items-start gap-2.5 text-xs leading-snug"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-zinc-100 font-mono text-[11px] font-semibold text-zinc-700">
                    {row.level}
                  </span>
                  <div>
                    <span className="font-medium text-zinc-900">{row.label}: </span>
                    <span className="text-zinc-600">{row.rule}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
          <div className="h-24 animate-pulse rounded-xl border border-zinc-200 bg-white" />
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
