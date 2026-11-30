"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  GraduationCap,
  KeyRound,
  Loader2,
  Mail,
  School,
  ShieldAlert,
} from "lucide-react";
import { sendEmailOtpAction, verifyEmailOtpAction } from "@/app/auth/actions";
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
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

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
    <div className="mx-auto w-full max-w-md rounded-3xl border border-white/10 bg-[#0a0a0d] p-6 shadow-2xl sm:p-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
          {mode === "signup" ? "Create Verified Account" : "Welcome Back"}
        </p>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-white">
          {step === "email"
            ? mode === "signup"
              ? "Join Community Hub"
              : "Log in with Email OTP"
            : "Confirm your email"}
        </h1>
        <p className="mt-1.5 text-sm text-zinc-400">
          {step === "email"
            ? "Passwordless sign-in. Confirming your email unlocks Trust Level 1."
            : `We sent a verification code and sign-in link to ${email}.`}
        </p>
      </div>

      {!supabaseConfigured && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-xs text-amber-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <span>
            Configure <code className="font-mono">.env.local</code> with your Supabase URL and keys
            before sending OTP emails.
          </span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
        >
          {error}
        </div>
      )}

      {statusMessage && (
        <div className="mb-5 flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          <span>{statusMessage}</span>
        </div>
      )}

      {step === "email" ? (
        <form onSubmit={handleSendOtp} className="space-y-5">
          {mode === "signup" && (
            <div className="space-y-2">
              <Label className="text-xs font-medium text-zinc-300">
                I am joining as
              </Label>
              <div className="grid grid-cols-1 gap-2.5">
                {ROLE_CARDS.map((role) => {
                  const Icon = role.icon;
                  const active = userType === role.value;
                  return (
                    <button
                      key={role.value}
                      type="button"
                      onClick={() => setUserType(role.value)}
                      className={`flex min-h-[56px] w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                        active
                          ? "border-emerald-400/60 bg-emerald-500/10 text-white"
                          : "border-white/10 bg-white/[0.02] text-zinc-300 hover:border-white/20"
                      }`}
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                          active
                            ? "border-emerald-400/40 bg-emerald-500/20 text-emerald-300"
                            : "border-white/10 bg-white/[0.04] text-zinc-400"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="flex flex-col">
                        <span className="text-sm font-medium">{role.label}</span>
                        <span className="text-xs text-zinc-400">{role.sub}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-zinc-500">
                Eligible from Class 9 onwards. Under-18 accounts stay protected with no private DMs.
              </p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="otp-email" className="text-xs font-medium text-zinc-300">
              Email address
            </Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <Input
                id="otp-email"
                type="email"
                required
                autoComplete="email"
                inputMode="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-12 border-white/15 bg-black/50 pl-10 text-base text-white placeholder:text-zinc-500"
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={isPending || !email.trim()}
            className="h-12 w-full rounded-xl bg-emerald-400 text-sm font-semibold text-zinc-950 hover:bg-emerald-300"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending OTP...
              </>
            ) : (
              "Send Email OTP"
            )}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="otp-code" className="text-xs font-medium text-zinc-300">
              6-digit verification code
            </Label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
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
                className="h-12 border-white/15 bg-black/50 pl-10 font-mono text-lg tracking-[0.35em] text-white placeholder:tracking-normal placeholder:text-zinc-500"
              />
            </div>
            <p className="text-[11px] text-zinc-500">
              Prefer clicking? You can also tap the confirmation link in the email.
            </p>
          </div>

          <Button
            type="submit"
            disabled={isPending || otp.length !== 6}
            className="h-12 w-full rounded-xl bg-emerald-400 text-sm font-semibold text-zinc-950 hover:bg-emerald-300"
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
              className="inline-flex items-center gap-1 text-zinc-400 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Change email
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={handleSendOtp}
              className="text-emerald-400 hover:text-emerald-300"
            >
              Resend OTP
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 border-t border-white/10 pt-4 text-center text-xs text-zinc-400">
        {mode === "signup" ? (
          <>
            Already confirmed?{" "}
            <Link href="/login" className="font-medium text-emerald-400 hover:underline">
              Log in
            </Link>
          </>
        ) : (
          <>
            New here?{" "}
            <Link href="/signup" className="font-medium text-emerald-400 hover:underline">
              Create an account
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
