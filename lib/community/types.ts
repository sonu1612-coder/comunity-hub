import type { AudienceType } from "@/lib/supabase/types";
import type { BotConfigInput } from "@/lib/validators/community";

export type { AudienceType };

export interface CommunityItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  audience: AudienceType;
  memberCount: number;
  verifiedRate: number;
  tags: string[];
  joined: boolean;
  leadMentor?: string;
}

export interface ChannelMessage {
  id: string;
  communitySlug: string;
  authorName: string;
  authorHandle: string;
  authorTrack: string;
  authorVerified: boolean;
  isBot: boolean;
  botName: string;
  body: string;
  aiVerified: boolean;
  aiReason: string;
  aiConfidence: number;
  moderationStatus: "approved" | "pending" | "rejected";
  createdAt: string;
}

export interface PeerProfileCard {
  id: string;
  username: string;
  displayName: string;
  userType: "school_student" | "college_student" | "professional";
  headline: string;
  institution: string;
  stream: string;
  city: string;
  countryFlag: string;
  isMinor: boolean;
  verified: boolean;
  trustLevel: number;
  accuracyScore: number;
  verifiedCount: number;
  tags: string[];
  bio: string;
  sharedCommunitySlug: string;
  connectionStatus: "none" | "pending" | "connected" | "saved" | "skipped";
}

export interface AuditEntry {
  id: string;
  communitySlug: string;
  snippet: string;
  status: "verified" | "unverified" | "blocked";
  reason: string;
  botName: string;
  createdAt: string;
}

export interface CommunityStateSnapshot {
  communities: CommunityItem[];
  messages: ChannelMessage[];
  botConfig: BotConfigInput;
  peers: PeerProfileCard[];
  auditLog: AuditEntry[];
}
