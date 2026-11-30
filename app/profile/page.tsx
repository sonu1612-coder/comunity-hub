import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import {
  BadgeCheck,
  Building2,
  Compass,
  Edit3,
  GraduationCap,
  Lock,
  ShieldAlert,
  ShieldCheck,
  UserCircle2,
} from "lucide-react";
import { signOutAction } from "@/app/auth/actions";
import {
  getCurrentUserProfile,
  isOnboardingComplete,
} from "@/lib/supabase/profile";
import {
  TRUST_LEVEL_LABELS,
  USER_TYPE_LABELS,
} from "@/lib/supabase/types";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "Profile",
};

async function ProfileContent() {
  const { configured, user, profile } = await getCurrentUserProfile();

  if (!configured) {
    redirect("/login");
  }

  if (!user) {
    redirect("/login?next=/profile");
  }

  if (!profile || !isOnboardingComplete(profile)) {
    redirect("/onboarding");
  }

  const isVerified =
    profile.trust_level >= 2 || profile.verification === "verified";
  const trustLabel =
    TRUST_LEVEL_LABELS[profile.trust_level] ?? `Level ${profile.trust_level}`;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
      {/* Main Profile Card */}
      <section className="rounded-3xl border border-white/10 bg-[#0a0a0d] p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.04] text-emerald-400">
              <UserCircle2 className="h-8 w-8" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                  {profile.display_name}
                </h1>
                {isVerified ? (
                  <Badge className="gap-1 border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Verified
                  </Badge>
                ) : (
                  <Badge
                    variant="outline"
                    className="gap-1 border-white/15 text-zinc-300"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />
                    {trustLabel}
                  </Badge>
                )}
              </div>
              <p className="mt-0.5 font-mono text-xs text-zinc-400">
                @{profile.username} · {user.email}
              </p>
              {profile.user_type && (
                <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs font-medium text-zinc-200">
                  <GraduationCap className="h-3.5 w-3.5 text-emerald-400" />
                  {USER_TYPE_LABELS[profile.user_type]}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/onboarding"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-white transition hover:border-white/25 hover:bg-white/[0.08]"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Edit Profile
            </Link>
            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex min-h-[40px] items-center rounded-xl border border-white/10 px-3.5 py-2 text-xs font-medium text-zinc-400 transition hover:bg-white/[0.05] hover:text-white"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>

        <Separator className="my-6 bg-white/10" />

        {/* Academic / Career Details */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
            <p className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Building2 className="h-3.5 w-3.5 text-emerald-400" />
              Institution / Organization
            </p>
            <p className="mt-1.5 text-sm font-semibold text-white">
              {profile.institution}
            </p>
          </div>

          {profile.grade && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
              <p className="text-xs text-zinc-400">Class / Grade</p>
              <p className="mt-1.5 text-sm font-semibold text-white">
                Class {profile.grade}
              </p>
            </div>
          )}

          {profile.stream && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
              <p className="text-xs text-zinc-400">
                {profile.user_type === "professional" ? "Domain" : "Stream / Branch"}
              </p>
              <p className="mt-1.5 text-sm font-semibold text-white">
                {profile.stream}
              </p>
            </div>
          )}

          {profile.target_exam && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
              <p className="flex items-center gap-1.5 text-xs text-zinc-400">
                <Compass className="h-3.5 w-3.5 text-cyan-400" />
                Target Exam
              </p>
              <p className="mt-1.5 text-sm font-semibold text-white">
                {profile.target_exam}
              </p>
            </div>
          )}

          {profile.profession && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
              <p className="text-xs text-zinc-400">Profession / Role</p>
              <p className="mt-1.5 text-sm font-semibold text-white">
                {profile.profession}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Trust & Safety Status */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-[#0a0a0d] p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Trust Level {profile.trust_level}
          </p>
          <p className="mt-1 text-base font-semibold text-white">{trustLabel}</p>
          <p className="mt-2 text-xs leading-relaxed text-zinc-400">
            {profile.trust_level >= 2
              ? "Your account is verified. You can answer questions, create communities, and host meetups."
              : profile.trust_level === 1
                ? "Your email is confirmed. You can ask doubts and join open student communities. Institution/work verification unlocks answering in Phase 2."
                : "Confirm your email via OTP to unlock Trust Level 1."}
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#0a0a0d] p-5">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-400">
            {profile.is_minor ? (
              <Lock className="h-3.5 w-3.5" />
            ) : (
              <ShieldAlert className="h-3.5 w-3.5" />
            )}
            Safety & Privacy
          </p>
          <p className="mt-1 text-base font-semibold text-white">
            {profile.is_minor ? "Minor Protection Active" : "Standard Community Mode"}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-zinc-400">
            {profile.is_minor
              ? `No private DMs, blocked from professional-only channels, and parent consent is ${
                  profile.parental_consent ? "confirmed" : "pending verification"
                }.`
              : "All interactions stay in public Q&A and moderated community channels."}
          </p>
        </div>
      </section>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
          <div className="h-72 animate-pulse rounded-3xl border border-white/10 bg-[#0a0a0d]" />
        </div>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
