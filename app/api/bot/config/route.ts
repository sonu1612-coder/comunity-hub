import { NextResponse, type NextRequest } from "next/server";
import {
  getCommunitySnapshot,
  saveBotConfigInStore,
} from "@/lib/community/store";
import { checkRateLimit } from "@/lib/rate-limit";
import { getCurrentUserProfile } from "@/lib/supabase/profile";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { botConfigSchema } from "@/lib/validators/community";

export async function GET() {
  const { configured, user, profile } = await getCurrentUserProfile();
  const snapshot = await getCommunitySnapshot(profile);

  if (configured && user) {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("bot_configs")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (data) {
      return NextResponse.json({
        botConfig: {
          botName: data.bot_name,
          strictness: data.strictness,
          autoVerify: data.auto_verify,
          directives: data.directives,
        },
        auditLog: snapshot.auditLog,
      });
    }
  }

  return NextResponse.json({
    botConfig: snapshot.botConfig,
    auditLog: snapshot.auditLog,
  });
}

export async function PUT(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = botConfigSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid bot configuration" },
      { status: 400 }
    );
  }

  const { configured, user, profile } = await getCurrentUserProfile();
  if (configured && !user) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rl = checkRateLimit({
    key: `bot-cfg:${user?.id ?? ip}`,
    limit: 20,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many updates." }, { status: 429 });
  }

  if (configured && user) {
    const supabase = await createServerSupabaseClient();
    await supabase.from("bot_configs").upsert({
      user_id: user.id,
      bot_name: parsed.data.botName,
      strictness: parsed.data.strictness,
      auto_verify: parsed.data.autoVerify,
      directives: parsed.data.directives,
      updated_at: new Date().toISOString(),
    });
  }

  const saved = await saveBotConfigInStore(parsed.data, profile);
  return NextResponse.json({ ok: true, botConfig: saved });
}
