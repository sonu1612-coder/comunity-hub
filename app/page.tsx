import { Suspense } from "react";
import { SangamLanding } from "@/components/landing/sangam-landing";
import { getCurrentUserProfile, isOnboardingComplete } from "@/lib/supabase/profile";

async function SangamPageContent() {
  const { user, profile } = await getCurrentUserProfile();
  return (
    <SangamLanding
      isSignedIn={Boolean(user)}
      isOnboarded={isOnboardingComplete(profile)}
      displayName={profile?.display_name}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <SangamLanding
          isSignedIn={false}
          isOnboarded={false}
          displayName={null}
        />
      }
    >
      <SangamPageContent />
    </Suspense>
  );
}
