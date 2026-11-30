"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  GraduationCap,
  KeyRound,
  Loader2,
  Mail,
  School,
} from "lucide-react";
import {
  sendEmailOtpAction,
  startPreviewSignupAction,
  verifyEmailOtpAction,
} from "@/app/auth/actions";
import type { UserType } from "@/lib/supabase/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface OtpAuthCardProps {
  mode: "signup" | "login";
  initialError?: string;
  nextPath?: string;
  supabaseConfigured: boolean;
}

const ROLE_CARDS: Array<{
  value: UserType;
  label: string;
  sub: string;
  icon: typeof School;
}> = [
  {
    value: "school_student",
    label: "School Student",
    sub: "Class 9–12 (JEE, NEET, Boards)",
    icon: School,
  },
  {
    value: "college_student",
    label: "College Student",
    sub: "UG / PG across any stream",
    icon: GraduationCap,
  },
  {
    value: "professional",
    label: "Working Professional",
    sub: "Mentor students & verify work domain",
    icon: Briefcase,
  },
];

export function OtpAuthCard({
  mode,
  initialError,
  nextPath,
  supabaseConfigured,
}: OtpAuthCardProps) {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "otp">("email");
  const [userType, setUserType] = useState<UserType>("school_student");
  const [email, setEmail] = useState(
    supabaseConfigured ? "" : "student@example.com"
  );
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmitEmail = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    if (!supabaseConfigured) {
      startTransition(async () => {
        const res = await startPreviewSignupAction({
          email: email.trim() || "student@example.com",
          userType,
        });
        if (!res.ok) {
          setError(res.error ?? "Could not start preview session.");
          return;
        }
        const target =
          nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
            ? nextPath
            : (res.data?.redirectTo ?? "/onboarding");
        router.push(target);
        router.refresh();
      });
      return;
    }

    startTransition(async () => {
      const res = await sendEmailOtpAction({
        email,
        userType: mode === "signup" ? userType : undefined,
      });

      if (!res.ok) {
        setError(res.error ?? "Could not send OTP.");
        return;
      }

      setEmail(res.data?.email ?? email);
      setStep("otp");
      setStatusMessage(
        "Check your inbox for a 6-digit OTP code or confirmation link."
      );
    });
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await verifyEmailOtpAction({ email, token: otp });
      if (!res.ok) {
        setError(res.error ?? "Invalid or expired OTP.");
        return;
      }

      const target =
        nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : (res.data?.redirectTo ?? "/onboarding");

      router.push(target);
      router.refresh();
    });
  };

  return (
    <div className="mx-auto w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-7">
      <div className="mb-5">
        <p className="text-xs font-medium text-teal-700">
          {supabaseConfigured
            ? mode === "signup"
              ? "Account Registration"
              : "Member Sign In"
            : "Preview Signup (No Authentication Required)"}
        </p>
        <h1 className="mt-1 text-xl font-semibold tracking-tight text-zinc-900">
          {step === "email"
            ? mode === "signup"
              ? "Create your profile"
              : "Log in to Community Hub"
            : "Confirm your email"}
        </h1>
        <p className="mt-1 text-xs text-zinc-500">
          {!supabaseConfigured
            ? "Choose your track and continue straight to onboarding. Email OTP activates once Supabase keys are added."
            : step === "email"
              ? "Passwordless sign-in. Confirming your email unlocks Trust Level 1."
              : `We sent a verification code and sign-in link to ${email}.`}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
        >
          {error}
        </div>
      )}

      {statusMessage && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-xs text-teal-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
          <span>{statusMessage}</span>
        </div>
      )}

      {step === "email" ? (
        <form onSubmit={handleSubmitEmail} className="space-y-4">
          {(mode === "signup" || !supabaseConfigured) && (
            <div className="space-y-2">
              <Label className="text-xs font-medium text-zinc-700">
                Select your track
              </Label>
              <div className="grid grid-cols-1 gap-2">
                {ROLE_CARDS.map((role) => {
                  const Icon = role.icon;
                  const active = userType === role.value;
                  return (
                    <button
                      key={role.value}
                      type="button"
                      onClick={() => setUserType(role.value)}
                      className={`flex min-h-[54px] w-full items-center gap-3 rounded-lg border p-3 text-left transition ${
                        active
                          ? "border-teal-700 bg-teal-50/70 text-zinc-900"
                          : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border ${
                          active
                            ? "border-teal-700/30 bg-teal-700/10 text-teal-800"
                            : "border-zinc-200 bg-zinc-50 text-zinc-500"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="flex flex-col">
                        <span className="text-sm font-medium">{role.label}</span>
                        <span className="text-xs text-zinc-500">{role.sub}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-zinc-500">
                Eligible from Class 9 onwards. No private direct messages.
              </p>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="otp-email" className="text-xs font-medium text-zinc-700">
              Email address {!supabaseConfigured && "(optional in preview)"}
            </Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <Input
                id="otp-email"
                type="email"
                required={supabaseConfigured}
                autoComplete="email"
                inputMode="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 border-zinc-300 bg-white pl-9 text-sm text-zinc-900 placeholder:text-zinc-400"
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={isPending || (supabaseConfigured && !email.trim())}
            className="h-11 w-full rounded-lg bg-zinc-900 text-sm font-medium text-white hover:bg-zinc-800"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {supabaseConfigured ? "Sending OTP..." : "Continuing..."}
              </>
            ) : supabaseConfigured ? (
              "Send Email OTP"
            ) : (
              <>
                Continue to Onboarding
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="otp-code" className="text-xs font-medium text-zinc-700">
              6-digit verification code
            </Label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <Input
                id="otp-code"
                type="text"
                inputMode="numeric"
                pattern="\d{6}"
                maxLength={6}
                required
                autoComplete="one-time-code"
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="h-11 border-zinc-300 bg-white pl-9 font-mono text-base tracking-[0.3em] text-zinc-900 placeholder:tracking-normal placeholder:text-zinc-400"
              />
            </div>
            <p className="text-[11px] text-zinc-500">
              You can also tap the confirmation link in the email.
            </p>
          </div>

          <Button
            type="submit"
            disabled={isPending || otp.length !== 6}
            className="h-11 w-full rounded-lg bg-zinc-900 text-sm font-medium text-white hover:bg-zinc-800"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Verifying...
              </>
            ) : (
              "Verify & Continue"
            )}
          </Button>

          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setOtp("");
                setError(null);
              }}
              className="inline-flex items-center gap-1 text-zinc-500 hover:text-zinc-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Change email
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={handleSubmitEmail}
              className="font-medium text-teal-700 hover:underline"
            >
              Resend OTP
            </button>
          </div>
        </form>
      )}

      <div className="mt-5 border-t border-zinc-200 pt-4 text-center text-xs text-zinc-500">
        {mode === "signup" ? (
          <>
            Already have a profile?{" "}
            <Link href="/login" className="font-medium text-zinc-900 hover:underline">
              Log in
            </Link>
          </>
        ) : (
          <>
            New here?{" "}
            <Link href="/signup" className="font-medium text-zinc-900 hover:underline">
              Start signup
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
