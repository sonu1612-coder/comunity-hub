import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { VerifiedChatWorkspace } from "@/components/chat/verified-chat-workspace";
import { verifyMessageWithBot } from "@/lib/ai/verify-message";
import { SEED_COMMUNITIES, SEED_MESSAGES } from "@/lib/community/seed";
import { getCommunitySnapshot } from "@/lib/community/store";
import type { Profile } from "@/lib/supabase/types";
import type { BotConfigInput } from "@/lib/validators/community";

const DEFAULT_BOT: BotConfigInput = {
  botName: "AaravBot",
  strictness: "balanced",
  autoVerify: true,
  directives: {
    citeNcert: true,
    flagLeaks: true,
    blockPii: true,
    formatLatex: false,
  },
};

describe("Personalized AI Bot message verification", () => {
  it("grants verified=true (Green Tick) for verifiable academic claims", async () => {
    const res = await verifyMessageWithBot({
      body: "Using Newton's second law, F = m * a in an inertial frame.",
      communityName: "Global Sangam Confluence",
      userTrack: "school_student",
      botConfig: DEFAULT_BOT,
    });

    expect(res.moderation).toBe("approved");
    expect(res.verified).toBe(true);
  });

  it("sets verified=false (No Tick) when claim cannot be verified", async () => {
    const res = await verifyMessageWithBot({
      body: "Someone told me JEE will have 3 attempts this year!",
      communityName: "Global Sangam Confluence",
      userTrack: "school_student",
      botConfig: DEFAULT_BOT,
    });

    expect(res.moderation).toBe("approved");
    expect(res.verified).toBe(false);
  });

  it("blocks personal phone / WhatsApp / Telegram sharing", async () => {
    const res = await verifyMessageWithBot({
      body: "DM me on WhatsApp +91 9876543210 or t.me/test_group",
      communityName: "Global Sangam Confluence",
      userTrack: "school_student",
      botConfig: DEFAULT_BOT,
    });

    expect(res.moderation).toBe("rejected");
    expect(res.verified).toBe(false);
  });

  it("separates minor and adult Connect peers for child safety", async () => {
    const adultProfile: Profile = {
      id: "u1",
      username: "pro_user",
      display_name: "Pro User",
      user_type: "professional",
      staff_role: "none",
      grade: null,
      institution: "Acme",
      stream: "IT",
      target_exam: null,
      profession: "Engineer",
      is_minor: false,
      parental_consent: false,
      verification: "verified",
      trust_level: 2,
      created_at: new Date().toISOString(),
    };

    const minorProfile: Profile = {
      ...adultProfile,
      id: "u2",
      user_type: "school_student",
      grade: 11,
      profession: null,
      is_minor: true,
    };

    const adultSnap = await getCommunitySnapshot(adultProfile);
    expect(adultSnap.peers.every((p) => !p.isMinor)).toBe(true);

    const minorSnap = await getCommunitySnapshot(minorProfile);
    expect(minorSnap.peers.every((p) => p.isMinor)).toBe(true);
  });

  it("renders Green Tick on verified messages and No verification tick on unverified messages", () => {
    render(
      <VerifiedChatWorkspace
        communities={SEED_COMMUNITIES}
        initialMessages={SEED_MESSAGES}
        initialSlug="global"
        botConfig={DEFAULT_BOT}
        viewerIsMinor={false}
      />
    );

    expect(screen.getByText(/Verified by RahulBot/i)).toBeInTheDocument();
    expect(screen.getByText(/No verification tick/i)).toBeInTheDocument();
  });
});
