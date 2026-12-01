import { Suspense } from "react";
import { CommunitiesHub } from "@/components/community/communities-hub";
import { getCommunitySnapshot } from "@/lib/community/store";
import { getCurrentUserProfile } from "@/lib/supabase/profile";

async function DashboardHubContent() {
  const { profile } = await getCurrentUserProfile();
  const snapshot = await getCommunitySnapshot(profile);

  return (
    <CommunitiesHub
      initialCommunities={snapshot.communities}
      botConfig={snapshot.botConfig}
      auditLog={snapshot.auditLog}
      suggestedPeers={snapshot.peers}
      viewerIsMinor={profile ? profile.is_minor : true}
      displayName={profile?.display_name}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6">
          <div className="h-36 animate-pulse rounded-xl border border-slate-200 bg-white" />
        </div>
      }
    >
      <DashboardHubContent />
    </Suspense>
  );
}
