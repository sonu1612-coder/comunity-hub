import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { generateBotReply, verifyMessageWithBot } from "@/lib/ai/verify-message";
import type { Profile } from "@/lib/supabase/types";
import type {
  BotConfigInput,
  ConnectionActionInput,
  CreateCommunityInput,
} from "@/lib/validators/community";
import {
  SEED_AUDIT,
  SEED_COMMUNITIES,
  SEED_MESSAGES,
  SEED_PEERS,
} from "./seed";
import type {
  AuditEntry,
  ChannelMessage,
  CommunityItem,
  CommunityStateSnapshot,
  PeerProfileCard,
} from "./types";

const PREVIEW_STORE_PATH = path.join(
  os.tmpdir(),
  "sangam-community-preview-v1.json"
);

export function getDefaultBotConfig(profile: Profile | null): BotConfigInput {
  const firstWord =
    profile?.display_name?.trim().split(/\s+/)[0] ||
    profile?.username?.trim() ||
    "Sangam";

  return {
    botName: `${firstWord}Bot`,
    strictness: "balanced",
    autoVerify: true,
    directives: {
      citeNcert: true,
      flagLeaks: true,
      blockPii: true,
      formatLatex: false,
    },
  };
}

function buildInitialState(profile: Profile | null): CommunityStateSnapshot {
  return {
    communities: SEED_COMMUNITIES,
    messages: SEED_MESSAGES,
    botConfig: getDefaultBotConfig(profile),
    peers: SEED_PEERS,
    auditLog: SEED_AUDIT,
  };
}

async function readStore(
  profile: Profile | null
): Promise<CommunityStateSnapshot> {
  try {
    const raw = await fs.readFile(PREVIEW_STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as CommunityStateSnapshot;
    if (!parsed || !Array.isArray(parsed.communities)) {
      return buildInitialState(profile);
    }
    return parsed;
  } catch {
    const initial = buildInitialState(profile);
    await writeStore(initial);
    return initial;
  }
}

async function writeStore(state: CommunityStateSnapshot): Promise<void> {
  await fs.writeFile(PREVIEW_STORE_PATH, JSON.stringify(state, null, 2), "utf-8");
}

function filterPeersForSafety(
  peers: PeerProfileCard[],
  profile: Profile | null
): PeerProfileCard[] {
  const viewerIsMinor = profile ? profile.is_minor : true;
  // Child safety invariant: adults never see under-18 minors as contactable,
  // and minors only connect with minor-safe peers.
  return peers.filter((peer) => peer.isMinor === viewerIsMinor);
}

export async function getCommunitySnapshot(
  profile: Profile | null
): Promise<CommunityStateSnapshot> {
  const state = await readStore(profile);
  const effectiveBotName =
    state.botConfig.botName || getDefaultBotConfig(profile).botName;

  return {
    ...state,
    botConfig: {
      ...state.botConfig,
      botName: effectiveBotName,
    },
    peers: filterPeersForSafety(state.peers, profile),
  };
}

export async function toggleCommunityMembership(
  slug: string,
  profile: Profile | null
): Promise<{ ok: boolean; error?: string; community?: CommunityItem }> {
  const state = await readStore(profile);
  const idx = state.communities.findIndex((c) => c.slug === slug);
  if (idx === -1) {
    return { ok: false, error: "Community not found." };
  }

  const target = state.communities[idx];
  const viewerIsMinor = profile ? profile.is_minor : true;

  if (!target.joined && viewerIsMinor && target.audience === "professional") {
    return {
      ok: false,
      error:
        "Under-18 accounts cannot join professional-only communities (safety policy).",
    };
  }

  const nextJoined = !target.joined;
  const updated: CommunityItem = {
    ...target,
    joined: nextJoined,
    memberCount: Math.max(0, target.memberCount + (nextJoined ? 1 : -1)),
  };

  state.communities[idx] = updated;
  await writeStore(state);
  return { ok: true, community: updated };
}

export async function createCommunityInStore(
  input: CreateCommunityInput,
  profile: Profile | null
): Promise<{ ok: boolean; error?: string; community?: CommunityItem }> {
  const state = await readStore(profile);
  if (state.communities.some((c) => c.slug === input.slug)) {
    return { ok: false, error: "A community with that slug already exists." };
  }

  const newCommunity: CommunityItem = {
    id: `comm-${Date.now()}`,
    slug: input.slug,
    name: input.name,
    description: input.description,
    category: input.category,
    audience: input.audience,
    memberCount: 1,
    verifiedRate: 100,
    tags: [`#${input.category}`],
    joined: true,
    leadMentor: profile?.display_name || "Community Founder",
  };

  state.communities.unshift(newCommunity);
  await writeStore(state);
  return { ok: true, community: newCommunity };
}

export async function postVerifiedChannelMessage(params: {
  communitySlug: string;
  body: string;
  profile: Profile | null;
}): Promise<{
  ok: boolean;
  blocked?: boolean;
  error?: string;
  message?: ChannelMessage;
}> {
  const state = await readStore(params.profile);
  const community = state.communities.find(
    (c) => c.slug === params.communitySlug
  );
  if (!community) {
    return { ok: false, error: "Community channel not found." };
  }

  const viewerIsMinor = params.profile ? params.profile.is_minor : true;
  if (viewerIsMinor && community.audience === "professional") {
    return {
      ok: false,
      error: "Under-18 accounts cannot post in professional-only channels.",
    };
  }

  const botConfig = state.botConfig ?? getDefaultBotConfig(params.profile);
  const userTrack = params.profile?.user_type
    ? `${params.profile.user_type}${params.profile.stream ? ` · ${params.profile.stream}` : ""}`
    : "learner";

  const verification = await verifyMessageWithBot({
    body: params.body,
    communityName: community.name,
    userTrack,
    botConfig,
  });

  const auditEntry: AuditEntry = {
    id: `aud-${Date.now()}`,
    communitySlug: community.slug,
    snippet: params.body.slice(0, 96),
    status:
      verification.moderation === "rejected"
        ? "blocked"
        : verification.verified
          ? "verified"
          : "unverified",
    reason: verification.reason,
    botName: botConfig.botName,
    createdAt: new Date().toISOString(),
  };
  state.auditLog.unshift(auditEntry);
  state.auditLog = state.auditLog.slice(0, 40);

  if (verification.moderation === "rejected") {
    await writeStore(state);
    return {
      ok: false,
      blocked: true,
      error: verification.reason,
    };
  }

  const message: ChannelMessage = {
    id: `msg-${Date.now()}`,
    communitySlug: community.slug,
    authorName: params.profile?.display_name || "Learner",
    authorHandle: params.profile?.username || "preview_user",
    authorTrack:
      params.profile?.grade
        ? `Class ${params.profile.grade}${params.profile.stream ? ` · ${params.profile.stream}` : ""}`
        : params.profile?.profession ||
          params.profile?.stream ||
          "Community Member",
    authorVerified: (params.profile?.trust_level ?? 1) >= 2,
    isBot: false,
    botName: botConfig.botName,
    body: params.body,
    aiVerified: verification.verified,
    aiReason: verification.reason,
    aiConfidence: verification.confidence,
    moderationStatus: verification.moderation,
    createdAt: new Date().toISOString(),
  };

  state.messages.push(message);
  await writeStore(state);

  return { ok: true, message };
}

export async function askBotInChannel(params: {
  communitySlug: string;
  prompt: string;
  profile: Profile | null;
}): Promise<{ ok: boolean; error?: string; message?: ChannelMessage }> {
  const state = await readStore(params.profile);
  const community = state.communities.find(
    (c) => c.slug === params.communitySlug
  );
  if (!community) {
    return { ok: false, error: "Community channel not found." };
  }

  const botConfig = state.botConfig ?? getDefaultBotConfig(params.profile);
  const trackSummary = params.profile?.user_type
    ? `${params.profile.user_type} (${params.profile.stream ?? "general"} / ${params.profile.target_exam ?? params.profile.profession ?? "community"})`
    : "student";

  const reply = await generateBotReply({
    prompt: params.prompt,
    botName: botConfig.botName,
    communityName: community.name,
    trackSummary,
  });

  const botMsg: ChannelMessage = {
    id: `msg-bot-${Date.now()}`,
    communitySlug: community.slug,
    authorName: botConfig.botName,
    authorHandle: "personalized_ai",
    authorTrack: "Personalized AI Bot · may contain mistakes",
    authorVerified: false,
    isBot: true,
    botName: botConfig.botName,
    body: reply.text,
    aiVerified: false,
    aiReason: "AI answer · may contain mistakes. Verify key facts with mentors.",
    aiConfidence: 0.7,
    moderationStatus: "approved",
    createdAt: new Date().toISOString(),
  };

  state.messages.push(botMsg);
  await writeStore(state);
  return { ok: true, message: botMsg };
}

export async function saveBotConfigInStore(
  config: BotConfigInput,
  profile: Profile | null
): Promise<BotConfigInput> {
  const state = await readStore(profile);
  state.botConfig = config;
  await writeStore(state);
  return state.botConfig;
}

export async function updatePeerConnectionInStore(
  input: ConnectionActionInput,
  profile: Profile | null
): Promise<{ ok: boolean; error?: string; peer?: PeerProfileCard }> {
  const state = await readStore(profile);
  const idx = state.peers.findIndex((p) => p.id === input.peerId);
  if (idx === -1) {
    return { ok: false, error: "Peer profile not found." };
  }

  const target = state.peers[idx];
  const viewerIsMinor = profile ? profile.is_minor : true;
  if (target.isMinor !== viewerIsMinor) {
    return {
      ok: false,
      error: "Cross-age-group direct connections are blocked by safety policy.",
    };
  }

  const nextStatus =
    input.action === "connect"
      ? "connected"
      : input.action === "save"
        ? "saved"
        : "skipped";

  state.peers[idx] = {
    ...target,
    connectionStatus: nextStatus,
  };
  await writeStore(state);

  return { ok: true, peer: state.peers[idx] };
}
