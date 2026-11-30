import { z } from "zod";
import { userTypeSchema } from "./auth";

export const STREAM_OPTIONS = ["PCM", "PCB", "PCMB", "Commerce", "Humanities", "Engineering", "Medical", "Other"] as const;
export const TARGET_EXAM_OPTIONS = ["JEE", "NEET", "Boards", "GATE", "CUET", "Other"] as const;

export const onboardingSchema = z
  .object({
    user_type: userTypeSchema,
    username: z
      .string()
      .trim()
      .toLowerCase()
      .regex(
        /^[a-z0-9_]{3,24}$/,
        "Username must be 3–24 characters using lowercase letters, numbers, or underscores"
      ),
    display_name: z
      .string()
      .trim()
      .min(2, "Display name must be at least 2 characters")
      .max(60, "Display name must be 60 characters or fewer"),
    grade: z.number().int().min(9, "Minimum eligible grade is Class 9").max(12, "Maximum school grade is Class 12").nullable().optional(),
    institution: z
      .string()
      .trim()
      .min(2, "Enter your school, college, or company name")
      .max(120, "Must be 120 characters or fewer"),
    stream: z.string().trim().max(60).optional().nullable(),
    target_exam: z.string().trim().max(60).optional().nullable(),
    profession: z.string().trim().max(80).optional().nullable(),
    is_minor: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.user_type === "school_student") {
      if (data.grade == null || data.grade < 9 || data.grade > 12) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["grade"],
          message: "School students must select Class 9, 10, 11, or 12",
        });
      }
      if (!data.stream || data.stream.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["stream"],
          message: "Select your stream (e.g. PCM, PCB)",
        });
      }
      if (!data.target_exam || data.target_exam.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["target_exam"],
          message: "Select your target exam (e.g. JEE, NEET, Boards)",
        });
      }
    }

    if (data.user_type === "college_student") {
      if (!data.stream || data.stream.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["stream"],
          message: "Enter your degree or branch (e.g. B.Tech CSE, MBBS)",
        });
      }
    }

    if (data.user_type === "professional") {
      if (!data.profession || data.profession.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["profession"],
          message: "Enter your profession or role (e.g. Software Engineer, Doctor)",
        });
      }
    }
  });

export type OnboardingInput = z.infer<typeof onboardingSchema>;
