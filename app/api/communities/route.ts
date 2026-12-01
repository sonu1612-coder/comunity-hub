import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  createCommunityInStore,
  getCommunitySnapshot,
  toggleCommunityMembership,
} from "@/lib/community/store";
import { checkRateLimit } from "@/lib/rate-limit";
import { getCurrentUserProfile } from "@/lib/supabase/profile";
import { createCommunitySchema } from "@/lib/validators/community";

const toggleSchema = z.object({
  slug: z.string().trim().min(2).max(40),
});

export async function GET() {
  const { profile } = await getCurrentUserProfile();
  const snapshot = await getCommunitySnapshot(profile);
  return NextResponse.json({ communities: snapshot.communities });
}

export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createCommunitySchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid community input" },
      { status: 400 }
    );
  }

  const { configured, user, profile } = await getCurrentUserProfile();
  if (configured && (!user || (profile?.trust_level ?? 0) < 2)) {
    return NextResponse.json(
      { error: "Verified accounts (Trust Level >= 2) are required to create communities." },
      { status: 403 }
    );
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rl = checkRateLimit({
    key: `comm-create:${user?.id ?? ip}`,
    limit: 10,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  const result = await createCommunityInStore(parsed.data, profile);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true, community: result.community });
}

export async function PATCH(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = toggleSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid community slug" }, { status: 400 });
  }

  const { configured, user, profile } = await getCurrentUserProfile();
  if (configured && !user) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  const result = await toggleCommunityMembership(parsed.data.slug, profile);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 403 });
  }

  return NextResponse.json({ ok: true, community: result.community });
}
