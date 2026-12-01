import type { Metadata } from "next";
import { Suspense } from "react";
import { ConnectionsDirectory } from "@/components/connect/connections-directory";
import { getCommunitySnapshot } from "@/lib/community/store";
import { getCurrentUserProfile } from "@/lib/supabase/profile";

export const metadata: Metadata = {
  title: "Connections",
};

async function ConnectContent() {
  const { profile } = await getCurrentUserProfile();
  const snapshot = await getCommunitySnapshot(profile);

  return (
    <ConnectionsDirectory
      initialPeers={snapshot.peers}
      viewerIsMinor={profile ? profile.is_minor : true}
    />
  );
}

export default function ConnectPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6">
          <div className="h-72 animate-pulse rounded-xl border border-slate-200 bg-white" />
        </div>
      }
    >
      <ConnectContent />
    </Suspense>
  );
}
