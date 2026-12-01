import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { OnboardingForm } from "@/components/onboarding/onboarding-form";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUserProfile } from "@/lib/supabase/profile";

export const metadata: Metadata = {
  title: "Onboarding",
};

async function OnboardingContent() {
  const { configured, user, profile } = await getCurrentUserProfile();

  if (configured && !user) {
    redirect("/login?next=/onboarding");
  }

  return (
    <OnboardingForm
      initialProfile={profile}
      email={user?.email ?? "preview@communityhub.in"}
    />
  );
}

export default function OnboardingPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-xl space-y-4 rounded-xl border border-zinc-200 bg-white p-6">
            <Skeleton className="h-4 w-24 bg-zinc-100" />
            <Skeleton className="h-7 w-2/3 bg-zinc-100" />
            <Skeleton className="h-20 w-full rounded-lg bg-zinc-100" />
            <Skeleton className="h-11 w-full rounded-lg bg-zinc-100" />
          </div>
        }
      >
        <OnboardingContent />
      </Suspense>
    </div>
  );
}
