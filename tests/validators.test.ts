import { describe, it, expect } from "vitest";
import { sendOtpSchema, verifyOtpSchema } from "@/lib/validators/auth";
import { onboardingSchema } from "@/lib/validators/profile";

describe("auth validators", () => {
  it("normalizes and validates email OTP signup", () => {
    const res = sendOtpSchema.safeParse({
      email: "  Student@Example.EDU.IN ",
      userType: "college_student",
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.email).toBe("student@example.edu.in");
      expect(res.data.userType).toBe("college_student");
    }
  });

  it("rejects non-6-digit OTP tokens", () => {
    expect(
      verifyOtpSchema.safeParse({ email: "a@b.com", token: "123" }).success
    ).toBe(false);
    expect(
      verifyOtpSchema.safeParse({ email: "a@b.com", token: "123456" }).success
    ).toBe(true);
  });
});

describe("onboarding profile validator", () => {
  it("accepts valid school_student in Class 9-12", () => {
    const res = onboardingSchema.safeParse({
      user_type: "school_student",
      username: "aarav_jee27",
      display_name: "Aarav Sharma",
      grade: 11,
      institution: "DPS R.K. Puram",
      stream: "PCM",
      target_exam: "JEE",
      profession: null,
      is_minor: true,
    });
    expect(res.success).toBe(true);
  });

  it("rejects grades below Class 9", () => {
    const res = onboardingSchema.safeParse({
      user_type: "school_student",
      username: "young_user",
      display_name: "Young User",
      grade: 8,
      institution: "Some School",
      stream: "PCM",
      target_exam: "Boards",
      is_minor: true,
    });
    expect(res.success).toBe(false);
  });

  it("requires profession for professionals", () => {
    const invalid = onboardingSchema.safeParse({
      user_type: "professional",
      username: "dev_rahul",
      display_name: "Rahul Verma",
      institution: "Acme Tech",
      profession: "",
      is_minor: false,
    });
    expect(invalid.success).toBe(false);

    const valid = onboardingSchema.safeParse({
      user_type: "professional",
      username: "dev_rahul",
      display_name: "Rahul Verma",
      institution: "Acme Tech",
      profession: "Senior Software Engineer",
      is_minor: false,
    });
    expect(valid.success).toBe(true);
  });

  it("enforces lowercase alphanumeric underscore usernames", () => {
    const res = onboardingSchema.safeParse({
      user_type: "college_student",
      username: "Bad-User!",
      display_name: "Test User",
      institution: "IIT Bombay",
      stream: "Engineering",
      is_minor: false,
    });
    expect(res.success).toBe(false);
  });
});
