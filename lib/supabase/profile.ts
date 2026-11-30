import { createAdminSupabaseClient } from "./admin";
import { getSupabasePublicEnv } from "./env";
import { readPreviewSession } from "./preview";
import { createServerSupabaseClient } from "./server";
import type { Profile, UserType } from "./types";

export interface CurrentSessionProfile {
  configured: boolean;
  previewMode: boolean;
  user: {
    id: string;
    email: string | undefined;
    emailConfirmed: boolean;
  } | null;
  profile: Profile | null;
}

export function isOnboardingComplete(profile: Profile | null): boolean {
  if (!profile) return false;
  return Boolean(
    profile.user_type &&
      profile.username &&
      profile.display_name &&
      profile.institution
  );
}

/**
 * Fetches the authenticated user and their full profile via `public.my_profile()`.
 * When Supabase is not configured yet, falls back to the local preview cookie session.
 */
export async function getCurrentUserProfile(): Promise<CurrentSessionProfile> {
  if (!getSupabasePublicEnv()) {
    const preview = await readPreviewSession();
    if (!preview) {
      return { configured: false, previewMode: true, user: null, profile: null };
    }
    return {
      configured: false,
      previewMode: true,
      user: {
        id: preview.id,
        email: preview.email,
        emailConfirmed: true,
      },
      profile: preview.profile,
    };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { configured: true, previewMode: false, user: null, profile: null };
  }

  const emailConfirmed = Boolean(user.email_confirmed_at);
  const { data: rpcProfile } = await supabase.rpc("my_profile").maybeSingle();
  let profile = (rpcProfile as Profile | null) ?? null;

  if (process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()) {
    const admin = createAdminSupabaseClient();

    if (!profile) {
      const rawType = user.user_metadata?.user_type;
      const validType: UserType | null =
        rawType === "school_student" ||
        rawType === "college_student" ||
        rawType === "professional"
          ? rawType
          : null;

      const { data: inserted } = await admin
        .from("profiles")
        .upsert(
          {
            id: user.id,
            user_type: validType,
            trust_level: emailConfirmed ? 1 : 0,
          },
          { onConflict: "id" }
        )
        .select("*")
        .single();

      if (inserted) {
        profile = inserted as Profile;
      }
    } else if (emailConfirmed && profile.trust_level === 0) {
      const { data: updated } = await admin
        .from("profiles")
        .update({ trust_level: 1 })
        .eq("id", user.id)
        .eq("trust_level", 0)
        .select("*")
        .single();

      if (updated) {
        profile = updated as Profile;
      }
    }
  }

  return {
    configured: true,
    previewMode: false,
    user: {
      id: user.id,
      email: user.email,
      emailConfirmed,
    },
    profile,
  };
}
