export type UserType = "school_student" | "college_student" | "professional";
export type StaffRole = "none" | "moderator" | "admin";
export type VerificationStatus = "none" | "pending" | "verified" | "rejected";
export type ModerationStatus = "pending" | "approved" | "rejected";
export type AudienceType = "school" | "college" | "professional" | "all";

export interface Profile {
  id: string;
  username: string | null;
  display_name: string | null;
  user_type: UserType | null;
  staff_role: StaffRole;
  grade: number | null;
  institution: string | null;
  stream: string | null;
  target_exam: string | null;
  profession: string | null;
  is_minor: boolean;
  parental_consent: boolean;
  verification: VerificationStatus;
  trust_level: number;
  created_at: string;
}

export const USER_TYPE_LABELS: Record<UserType, string> = {
  school_student: "School Student (Class 9–12)",
  college_student: "College Student (UG / PG)",
  professional: "Working Professional",
};

export const TRUST_LEVEL_LABELS: Record<number, string> = {
  0: "Unconfirmed (Read-only)",
  1: "Email Confirmed",
  2: "Verified Member",
  3: "Trusted Contributor",
};
