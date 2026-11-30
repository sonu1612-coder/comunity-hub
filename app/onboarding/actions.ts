"use server";

import { revalidatePath } from "next/cache";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getSupabasePublicEnv } from "@/lib/supabase/env";
import {
  createInitialPreviewProfile,
  readPreviewSession,
  writePreviewSession,
} from "@/lib/supabase/preview";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  onboardingSchema,
  type OnboardingInput,
} from "@/lib/validators/profile";
import type { ActionResult } from "@/app/auth/actions";

export async function saveOnboardingAction(
  input: OnboardingInput
): Promise<ActionResult<{ redirectTo: string }>> {
  const parsed = onboardingSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please fix the highlighted fields.",
      fieldErrors,
    };
  }

  const data = parsed.data;
  const normalizedPayload = {
    user_type: data.user_type,
    username: data.username,
    display_name: data.display_name,
    institution: data.institution,
    grade: data.user_type === "school_student" ? (data.grade ?? null) : null,
    stream: data.stream?.trim() || null,
    target_exam:
      data.user_type === "professional"
        ? null
        : (data.target_exam?.trim() || null),
    profession:
      data.user_type === "professional"
        ? (data.profession?.trim() || null)
        : null,
    is_minor: data.user_type === "professional" ? false : data.is_minor,
  };

  if (!getSupabasePublicEnv()) {
    const existing =
      (await readPreviewSession()) ??
      createInitialPreviewProfile("preview@communityhub.in", data.user_type);

    await writePreviewSession({
      ...existing,
      profile: {
        ...existing.profile,
        ...normalizedPayload,
      },
    });

    revalidatePath("/");
    revalidatePath("/onboarding");
    revalidatePath("/profile");

    return { ok: true, data: { redirectTo: "/profile" } };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Please sign in first." };
  }

  // Server-only admin update is used for onboarding so `user_type`, `is_minor`,
  // and `trust_level` (0 -> 1 upon confirmed email) stay server-controlled per 0001_init.sql.
  const admin = createAdminSupabaseClient();

  const { data: existing } = await admin
    .from("profiles")
    .select("trust_level")
    .eq("id", user.id)
    .maybeSingle();

  const currentTrust = existing?.trust_level ?? 0;
  const emailConfirmed = Boolean(user.email_confirmed_at);
  const nextTrust = currentTrust === 0 && emailConfirmed ? 1 : currentTrust;

  const { error } = await admin.from("profiles").upsert(
    {
      id: user.id,
      ...normalizedPayload,
      trust_level: nextTrust,
    },
    { onConflict: "id" }
  );

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        error: "That username is already taken. Try another one.",
        fieldErrors: { username: "That username is already taken." },
      };
    }
    return { ok: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/onboarding");
  revalidatePath("/profile");

  return { ok: true, data: { redirectTo: "/profile" } };
}
