import { z } from "zod";

export const COMMUNITY_CATEGORIES = [
  "global",
  "jee-pcm",
  "neet-pcb",
  "engineering",
  "it",
  "mechanical",
  "medical",
  "career",
] as const;

export const AUDIENCE_TYPES = ["school", "college", "professional", "all"] as const;

export const createCommunitySchema = z.object({
  name: z.string().trim().min(3, "Community name must be 3–60 characters").max(60),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]{3,40}$/, "Slug must be 3–40 lowercase letters, numbers, or hyphens"),
  description: z.string().trim().min(10, "Add a brief description (10+ characters)").max(280),
  category: z.enum(COMMUNITY_CATEGORIES),
  audience: z.enum(AUDIENCE_TYPES),
});

export const sendMessageSchema = z.object({
  communitySlug: z.string().trim().min(2).max(40),
  body: z
    .string()
    .trim()
    .min(1, "Message cannot be empty")
    .max(2000, "Message must be 2000 characters or fewer"),
});

export const askBotSchema = z.object({
  communitySlug: z.string().trim().min(2).max(40).default("global"),
  prompt: z.string().trim().min(2, "Ask a question or claim to verify").max(1000),
});

export const botDirectivesSchema = z.object({
  citeNcert: z.boolean(),
  flagLeaks: z.boolean(),
  blockPii: z.boolean(),
  formatLatex: z.boolean(),
});

export const botConfigSchema = z.object({
  botName: z.string().trim().min(2, "Bot name must be 2–32 characters").max(32),
  strictness: z.enum(["relaxed", "balanced", "strict"]),
  autoVerify: z.boolean(),
  directives: botDirectivesSchema,
});

export const connectionActionSchema = z.object({
  peerId: z.string().trim().min(1),
  action: z.enum(["connect", "save", "skip"]),
  icebreaker: z.string().trim().max(240).optional(),
});

export const aiMessageVerificationSchema = z.object({
  moderation: z.enum(["approved", "rejected", "pending"]),
  verified: z.boolean(),
  confidence: z.number().min(0).max(1),
  reason: z.string().trim().min(1).max(220),
  flags: z.array(z.string()).default([]),
});

export type CreateCommunityInput = z.infer<typeof createCommunitySchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
export type BotConfigInput = z.infer<typeof botConfigSchema>;
export type ConnectionActionInput = z.infer<typeof connectionActionSchema>;
export type AiMessageVerification = z.infer<typeof aiMessageVerificationSchema>;
