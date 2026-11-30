"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSupabasePublicEnv } from "@/lib/supabase/env";
import { getCurrentUserProfile, isOnboardingComplete } from "@/lib/supabase/profile";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  sendOtpSchema,
  verifyOtpSchema,
  type SendOtpInput,
  type VerifyOtpInput,
} from "@/lib/validators/auth";

export interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  data?: T;
}

async function resolveSiteOrigin(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  if (host) {
    return `${proto}://${host}`;
  }
  return "http://localhost:3000";
}

export async function sendEmailOtpAction(
  input: SendOtpInput
): Promise<ActionResult<{ email: string }>> {
  const parsed = sendOtpSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid email input",
    };
  }

  if (!getSupabasePublicEnv()) {
    return {
      ok: false,
      error:
        "Supabase environment variables are not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const origin = await resolveSiteOrigin();

  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: {
      shouldCreateUser: true,
      emailRedirectTo: `${origin}/auth/callback`,
      data: parsed.data.userType
        ? { user_type: parsed.data.userType }
        : undefined,
    },
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true, data: { email: parsed.data.email } };
}

export async function verifyEmailOtpAction(
  input: VerifyOtpInput
): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = verifyOtpSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid OTP",
    };
  }

  if (!getSupabasePublicEnv()) {
    return {
      ok: false,
      error: "Supabase is not configured.",
    };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.verifyOtp({
    email: parsed.data.email,
    token: parsed.data.token,
    type: "email",
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  const { profile } = await getCurrentUserProfile();
  const redirectTo = isOnboardingComplete(profile) ? "/profile" : "/onboarding";

  return { ok: true, data: { redirectTo } };
}

export async function signOutAction(): Promise<void> {
  if (getSupabasePublicEnv()) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}
