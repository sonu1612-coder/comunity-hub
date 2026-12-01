import type { Metadata } from "next";
import { Suspense } from "react";
import { AiBotPanel } from "@/components/bot/ai-bot-panel";
import { getCommunitySnapshot } from "@/lib/community/store";
import { getCurrentUserProfile } from "@/lib/supabase/profile";
import { USER_TYPE_LABELS } from "@/lib/supabase/types";

export const metadata: Metadata = {
  title: "My AI Bot",
};

async function BotContent() {
  const { profile } = await getCurrentUserProfile();
  const snapshot = await getCommunitySnapshot(profile);

  const ownerName = profile?.display_name || "Learner (Preview)";
  const ownerTrack = profile?.user_type
    ? `${USER_TYPE_LABELS[profile.user_type]}${profile.stream ? ` · ${profile.stream}` : ""}`
    : "Class 9–12 / College / Pro";

  return (
    <AiBotPanel
      initialConfig={snapshot.botConfig}
      initialAuditLog={snapshot.auditLog}
      ownerName={ownerName}
      ownerTrack={ownerTrack}
    />
  );
}

export default function BotPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" />
        </div>
      }
    >
      <BotContent />
    </Suspense>
  );
}
