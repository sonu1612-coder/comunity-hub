import { NextResponse, type NextRequest } from "next/server";
import { verifyMessageWithBot } from "@/lib/ai/verify-message";
import {
  getCommunitySnapshot,
  getDefaultBotConfig,
  postVerifiedChannelMessage,
} from "@/lib/community/store";
import { checkRateLimit } from "@/lib/rate-limit";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getCurrentUserProfile } from "@/lib/supabase/profile";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { sendMessageSchema } from "@/lib/validators/community";

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local"
  );
}

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("community") || "global";
  const { configured, user, profile } = await getCurrentUserProfile();

  if (configured && user) {
    const supabase = await createServerSupabaseClient();
    const { data: community } = await supabase
      .from("communities")
      .select("id, slug, name")
      .eq("slug", slug)
      .maybeSingle();

    if (community) {
      const { data: rows } = await supabase
        .from("community_messages")
        .select(
          "id, body, moderation_status, is_bot, bot_name, ai_verified, ai_reason, ai_confidence, created_at, profiles:author_id(display_name, username, user_type, trust_level, verification)"
        )
        .eq("community_id", community.id)
        .order("created_at", { ascending: true })
        .limit(60);

      if (rows) {
        return NextResponse.json({ communitySlug: slug, messages: rows });
      }
    }
  }

  const snapshot = await getCommunitySnapshot(profile);
  const messages = snapshot.messages.filter((m) => m.communitySlug === slug);
  return NextResponse.json({ communitySlug: slug, messages });
}

export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = sendMessageSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid message" },
      { status: 400 }
    );
  }

  const { configured, user, profile } = await getCurrentUserProfile();
  if (configured && !user) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }
  if (configured && (profile?.trust_level ?? 0) < 1) {
    return NextResponse.json(
      { error: "Confirm your email to unlock Trust Level 1 before posting." },
      { status: 403 }
    );
  }

  const ip = getClientIp(request);
  const userKey = user?.id ?? "preview";
  const rlUser = checkRateLimit({
    key: `msg:user:${userKey}`,
    limit: 20,
    windowMs: 60_000,
  });
  const rlIp = checkRateLimit({
    key: `msg:ip:${ip}`,
    limit: 30,
    windowMs: 60_000,
  });
  if (!rlUser.allowed || !rlIp.allowed) {
    return NextResponse.json(
      { error: "Too many messages. Please wait a few seconds." },
      { status: 429 }
    );
  }

  if (configured && user) {
    const admin = createAdminSupabaseClient();
    const { data: comm } = await admin
      .from("communities")
      .select("id, name, audience")
      .eq("slug", parsed.data.communitySlug)
      .maybeSingle();

    if (comm) {
      if (profile?.is_minor && comm.audience === "professional") {
        return NextResponse.json(
          { error: "Minors cannot post in professional communities." },
          { status: 403 }
        );
      }

      const { data: cfgRow } = await admin
        .from("bot_configs")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      const botConfig = cfgRow
        ? {
            botName: cfgRow.bot_name,
            strictness: cfgRow.strictness,
            autoVerify: cfgRow.auto_verify,
            directives: cfgRow.directives,
          }
        : getDefaultBotConfig(profile);

      const verification = await verifyMessageWithBot({
        body: parsed.data.body,
        communityName: comm.name,
        userTrack: profile?.user_type ?? "learner",
        botConfig,
      });

      if (verification.moderation === "rejected") {
        return NextResponse.json(
          { blocked: true, error: verification.reason },
          { status: 422 }
        );
      }

      const { data: inserted, error } = await admin
        .from("community_messages")
        .insert({
          community_id: comm.id,
          author_id: user.id,
          is_bot: false,
          bot_name: botConfig.botName,
          body: parsed.data.body,
          moderation_status: verification.moderation,
          ai_verified: verification.verified,
          ai_reason: verification.reason,
          ai_confidence: verification.confidence,
        })
        .select("*")
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      return NextResponse.json({
        ok: true,
        message: {
          id: inserted.id,
          communitySlug: parsed.data.communitySlug,
          authorName: profile?.display_name ?? "Member",
          authorHandle: profile?.username ?? "member",
          authorTrack: profile?.user_type ?? "member",
          authorVerified: (profile?.trust_level ?? 0) >= 2,
          isBot: false,
          botName: botConfig.botName,
          body: inserted.body,
          aiVerified: inserted.ai_verified,
          aiReason: inserted.ai_reason ?? verification.reason,
          aiConfidence: inserted.ai_confidence ?? verification.confidence,
          moderationStatus: inserted.moderation_status,
          createdAt: inserted.created_at,
        },
      });
    }
  }

  const result = await postVerifiedChannelMessage({
    communitySlug: parsed.data.communitySlug,
    body: parsed.data.body,
    profile,
  });

  if (!result.ok) {
    return NextResponse.json(
      { blocked: Boolean(result.blocked), error: result.error },
      { status: result.blocked ? 422 : 400 }
    );
  }

  return NextResponse.json({ ok: true, message: result.message });
}
