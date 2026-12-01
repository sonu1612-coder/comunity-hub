import { NextResponse, type NextRequest } from "next/server";
import { askBotInChannel } from "@/lib/community/store";
import { checkRateLimit } from "@/lib/rate-limit";
import { getCurrentUserProfile } from "@/lib/supabase/profile";
import { askBotSchema } from "@/lib/validators/community";

export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = askBotSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid bot prompt" },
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
    key: `bot-ask:${user?.id ?? ip}`,
    limit: 12,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Bot rate limit reached. Try again in a moment." },
      { status: 429 }
    );
  }

  const result = await askBotInChannel({
    communitySlug: parsed.data.communitySlug,
    prompt: parsed.data.prompt,
    profile,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true, message: result.message });
}
