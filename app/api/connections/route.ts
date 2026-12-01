import { NextResponse, type NextRequest } from "next/server";
import {
  getCommunitySnapshot,
  updatePeerConnectionInStore,
} from "@/lib/community/store";
import { checkRateLimit } from "@/lib/rate-limit";
import { getCurrentUserProfile } from "@/lib/supabase/profile";
import { connectionActionSchema } from "@/lib/validators/community";

export async function GET() {
  const { profile } = await getCurrentUserProfile();
  const snapshot = await getCommunitySnapshot(profile);
  return NextResponse.json({ peers: snapshot.peers });
}

export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = connectionActionSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid connection request" },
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
    key: `conn:${user?.id ?? ip}`,
    limit: 30,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  const result = await updatePeerConnectionInStore(parsed.data, profile);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 403 });
  }

  return NextResponse.json({ ok: true, peer: result.peer });
}
