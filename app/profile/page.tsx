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
  const { configured, previewMode, user, profile } = await getCurrentUserProfile();

  if (!user) {
    redirect(configured ? "/login?next=/profile" : "/signup?next=/profile");
  }

  if (!profile || !isOnboardingComplete(profile)) {
    redirect("/onboarding");
  }

  const isVerified =
    profile.trust_level >= 2 || profile.verification === "verified";
  const trustLabel =
    TRUST_LEVEL_LABELS[profile.trust_level] ?? `Level ${profile.trust_level}`;

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-8 sm:px-6 sm:py-10">
      {/* Main Profile Card */}
      <section className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl">
                {profile.display_name}
              </h1>
              {isVerified ? (
                <Badge className="gap-1 border border-teal-200 bg-teal-50 text-teal-800">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  Verified
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="gap-1 border-zinc-300 bg-zinc-50 text-zinc-700"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-teal-700" />
                  {trustLabel}
                </Badge>
              )}
              {previewMode && (
                <span className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                  Preview Profile
                </span>
              )}
            </div>
            <p className="mt-1 font-mono text-xs text-zinc-500">
              @{profile.username} · {user.email}
            </p>
            {profile.user_type && (
              <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700">
                <GraduationCap className="h-3.5 w-3.5 text-teal-700" />
                {USER_TYPE_LABELS[profile.user_type]}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/onboarding"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Edit Profile
            </Link>
            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex min-h-[38px] items-center rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
              >
                {previewMode ? "Reset Preview" : "Sign out"}
              </button>
            </form>
          </div>
        </div>

        <Separator className="my-5 bg-zinc-200" />

        {/* Academic / Career Details */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-3.5">
            <p className="flex items-center gap-1.5 text-xs text-zinc-500">
              <Building2 className="h-3.5 w-3.5 text-teal-700" />
              Institution / Organization
            </p>
            <p className="mt-1 text-sm font-semibold text-zinc-900">
              {profile.institution}
            </p>
          </div>

          {profile.grade && (
            <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-3.5">
              <p className="text-xs text-zinc-500">Class / Grade</p>
              <p className="mt-1 text-sm font-semibold text-zinc-900">
                Class {profile.grade}
              </p>
            </div>
          )}

          {profile.stream && (
            <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-3.5">
              <p className="text-xs text-zinc-500">
                {profile.user_type === "professional" ? "Domain" : "Stream / Branch"}
              </p>
              <p className="mt-1 text-sm font-semibold text-zinc-900">
                {profile.stream}
              </p>
            </div>
          )}

          {profile.target_exam && (
            <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-3.5">
              <p className="flex items-center gap-1.5 text-xs text-zinc-500">
                <Compass className="h-3.5 w-3.5 text-teal-700" />
                Target Exam
              </p>
              <p className="mt-1 text-sm font-semibold text-zinc-900">
                {profile.target_exam}
              </p>
            </div>
          )}

          {profile.profession && (
            <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-3.5">
              <p className="text-xs text-zinc-500">Profession / Role</p>
              <p className="mt-1 text-sm font-semibold text-zinc-900">
                {profile.profession}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Trust & Safety Status */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-zinc-200 bg-white p-5">
          <p className="text-xs font-semibold text-teal-700">
            Trust Level {profile.trust_level}
          </p>
          <p className="mt-1 text-sm font-semibold text-zinc-900">{trustLabel}</p>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
            {profile.trust_level >= 2
              ? "Verified member. You can answer doubts, create communities, and host meetups."
              : "Email confirmed level. You can ask doubts and join open communities. Institutional/work verification unlocks answering in Phase 2."}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-5">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700">
            {profile.is_minor ? (
              <Lock className="h-3.5 w-3.5 text-teal-700" />
            ) : (
              <ShieldAlert className="h-3.5 w-3.5 text-teal-700" />
            )}
            Safety &amp; Privacy
          </p>
          <p className="mt-1 text-sm font-semibold text-zinc-900">
            {profile.is_minor ? "Minor Protection Active" : "Standard Community Mode"}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
            {profile.is_minor
              ? `No private DMs, blocked from professional-only channels, and parent consent is ${
                  profile.parental_consent ? "confirmed" : "pending Phase 2 verification"
                }.`
              : "All interactions take place in public Q&A and moderated community channels."}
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
        <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
          <div className="h-64 animate-pulse rounded-xl border border-zinc-200 bg-white" />
        </div>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
