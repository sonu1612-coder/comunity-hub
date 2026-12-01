import type { Metadata } from "next";
import { Suspense } from "react";
import { VerifiedChatWorkspace } from "@/components/chat/verified-chat-workspace";
import { getCommunitySnapshot } from "@/lib/community/store";
import { getCurrentUserProfile } from "@/lib/supabase/profile";

export const metadata: Metadata = {
  title: "Verified Channel Chat",
};

interface ChatPageProps {
  searchParams: Promise<{ community?: string }>;
}

async function ChatContent({ searchParams }: ChatPageProps) {
  const params = await searchParams;
  const { profile } = await getCurrentUserProfile();
  const snapshot = await getCommunitySnapshot(profile);
  const initialSlug = params.community || "global";

  return (
    <VerifiedChatWorkspace
      communities={snapshot.communities}
      initialMessages={snapshot.messages}
      initialSlug={initialSlug}
      botConfig={snapshot.botConfig}
      viewerIsMinor={profile ? profile.is_minor : true}
    />
  );
}

export default function ChatPage({ searchParams }: ChatPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-[1440px] px-4 py-6 md:px-6">
          <div className="h-[520px] animate-pulse rounded-2xl border border-slate-200 bg-white" />
        </div>
      }
    >
      <ChatContent searchParams={searchParams} />
    </Suspense>
  );
}
