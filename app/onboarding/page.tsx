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

  if (!configured) {
    redirect("/login");
  }

  if (!user) {
    redirect("/login?next=/onboarding");
  }

  return <OnboardingForm initialProfile={profile} email={user.email} />;
}

export default function OnboardingPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-xl space-y-5 rounded-3xl border border-white/10 bg-[#0a0a0d] p-6 sm:p-8">
            <Skeleton className="h-4 w-24 bg-white/10" />
            <Skeleton className="h-8 w-3/4 bg-white/10" />
            <Skeleton className="h-24 w-full rounded-2xl bg-white/10" />
            <Skeleton className="h-12 w-full rounded-xl bg-white/10" />
          </div>
        }
      >
        <OnboardingContent />
      </Suspense>
    </div>
  );
}
