import { z } from "zod";

export const userTypeSchema = z.enum([
  "school_student",
  "college_student",
  "professional",
]);

export const sendOtpSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  userType: userTypeSchema.optional(),
});

export const verifyOtpSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  token: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit OTP sent to your email"),
});

export type SendOtpInput = z.infer<typeof sendOtpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
