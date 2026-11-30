import { cookies } from "next/headers";
import type { Profile, UserType } from "./types";

export const PREVIEW_COOKIE_NAME = "ch_preview_profile";

export interface PreviewSessionData {
  id: string;
  email: string;
  profile: Profile;
}

export function createInitialPreviewProfile(
  email: string,
  userType: UserType
): PreviewSessionData {
  return {
    id: "preview-user",
    email,
    profile: {
      id: "preview-user",
      username: null,
      display_name: null,
      user_type: userType,
      staff_role: "none",
      grade: userType === "school_student" ? 11 : null,
      institution: null,
      stream: userType === "school_student" ? "PCM" : null,
      target_exam: userType === "school_student" ? "JEE" : null,
      profession: null,
      is_minor: userType === "school_student",
      parental_consent: false,
      verification: "none",
      trust_level: 1,
      created_at: new Date().toISOString(),
    },
  };
}

export async function readPreviewSession(): Promise<PreviewSessionData | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(PREVIEW_COOKIE_NAME)?.value;
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as PreviewSessionData;
    if (!parsed || !parsed.profile || typeof parsed.email !== "string") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function writePreviewSession(data: PreviewSessionData): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(PREVIEW_COOKIE_NAME, JSON.stringify(data), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearPreviewSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(PREVIEW_COOKIE_NAME);
}
