import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isOnboardingComplete, getCurrentUserProfile } from "@/lib/supabase/profile";

function sanitizeNextPath(rawNext: string | null): string | null {
  if (!rawNext) return null;
  if (!rawNext.startsWith("/") || rawNext.startsWith("//")) return null;
  return rawNext;
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const nextPath = sanitizeNextPath(searchParams.get("next"));

  try {
    const supabase = await createServerSupabaseClient();

    if (code) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        return NextResponse.redirect(
          `${origin}/login?error=${encodeURIComponent(error.message)}`
        );
      }
    } else if (tokenHash && type) {
      const { error } = await supabase.auth.verifyOtp({
        type,
        token_hash: tokenHash,
      });
      if (error) {
        return NextResponse.redirect(
          `${origin}/login?error=${encodeURIComponent(error.message)}`
        );
      }
    } else {
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent("Invalid or expired confirmation link")}`
      );
    }

    const { profile } = await getCurrentUserProfile();
    const destination =
      nextPath ?? (isOnboardingComplete(profile) ? "/profile" : "/onboarding");

    return NextResponse.redirect(`${origin}${destination}`);
  } catch {
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent("Authentication callback failed")}`
    );
  }
}
