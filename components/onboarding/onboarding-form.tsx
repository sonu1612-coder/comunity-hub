"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Briefcase,
  CheckCircle2,
  GraduationCap,
  Loader2,
  School,
  ShieldCheck,
} from "lucide-react";
import { saveOnboardingAction } from "@/app/onboarding/actions";
import type { Profile, UserType } from "@/lib/supabase/types";
import {
  onboardingSchema,
  STREAM_OPTIONS,
  TARGET_EXAM_OPTIONS,
  type OnboardingInput,
} from "@/lib/validators/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface OnboardingFormProps {
  initialProfile: Profile | null;
  email?: string;
}

const TRACKS: Array<{
  value: UserType;
  label: string;
  desc: string;
  icon: typeof School;
}> = [
  {
    value: "school_student",
    label: "School",
    desc: "Class 9–12",
    icon: School,
  },
  {
    value: "college_student",
    label: "College",
    desc: "UG / PG",
    icon: GraduationCap,
  },
  {
    value: "professional",
    label: "Professional",
    desc: "Working",
    icon: Briefcase,
  },
];

export function OnboardingForm({ initialProfile, email }: OnboardingFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const defaultType: UserType = initialProfile?.user_type ?? "school_student";

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    formState: { errors },
  } = useForm<OnboardingInput>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      user_type: defaultType,
      username: initialProfile?.username ?? "",
      display_name: initialProfile?.display_name ?? "",
      grade: initialProfile?.grade ?? (defaultType === "school_student" ? 11 : null),
      institution: initialProfile?.institution ?? "",
      stream: initialProfile?.stream ?? (defaultType === "school_student" ? "PCM" : ""),
      target_exam:
        initialProfile?.target_exam ?? (defaultType === "school_student" ? "JEE" : ""),
      profession: initialProfile?.profession ?? "",
      is_minor:
        defaultType === "professional"
          ? false
          : (initialProfile?.is_minor ?? defaultType === "school_student"),
    },
  });

  const userType = useWatch({ control, name: "user_type" });
  const grade = useWatch({ control, name: "grade" });
  const stream = useWatch({ control, name: "stream" });
  const targetExam = useWatch({ control, name: "target_exam" });
  const isMinor = useWatch({ control, name: "is_minor" });
  const usernameValue = useWatch({ control, name: "username" });

  const switchTrack = (nextType: UserType) => {
    setValue("user_type", nextType, { shouldValidate: true });
    if (nextType === "school_student") {
      setValue("grade", grade ?? 11);
      setValue("is_minor", true);
      setValue("profession", null);
    } else if (nextType === "college_student") {
      setValue("grade", null);
      setValue("is_minor", false);
      setValue("profession", null);
    } else {
      setValue("grade", null);
      setValue("target_exam", null);
      setValue("is_minor", false);
    }
  };

  const onSubmit = (values: OnboardingInput) => {
    setServerError(null);
    startTransition(async () => {
      const res = await saveOnboardingAction(values);
      if (!res.ok) {
        setServerError(res.error ?? "Failed to save profile.");
        if (res.fieldErrors) {
          Object.entries(res.fieldErrors).forEach(([field, msg]) => {
            setError(field as keyof OnboardingInput, { message: msg });
          });
        }
        return;
      }

      router.push(res.data?.redirectTo ?? "/profile");
      router.refresh();
    });
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mx-auto w-full max-w-xl space-y-6 rounded-3xl border border-white/10 bg-[#0a0a0d] p-5 shadow-2xl sm:p-8"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
          Profile Setup
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
          Tell us where you are in your journey
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          {email ? `Signed in as ${email}. ` : ""}
          Your track customizes communities, doubt tags, and safety controls.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
        >
          {serverError}
        </div>
      )}

      {/* User Type Selector */}
      <div className="space-y-2">
        <Label className="text-xs font-medium text-zinc-300">Account Track</Label>
        <div className="grid grid-cols-3 gap-2.5">
          {TRACKS.map((track) => {
            const Icon = track.icon;
            const active = userType === track.value;
            return (
              <button
                key={track.value}
                type="button"
                onClick={() => switchTrack(track.value)}
                className={`flex min-h-[76px] flex-col items-center justify-center gap-1 rounded-2xl border p-3 text-center transition ${
                  active
                    ? "border-emerald-400/60 bg-emerald-500/10 text-white"
                    : "border-white/10 bg-white/[0.02] text-zinc-400 hover:border-white/20 hover:text-zinc-200"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${active ? "text-emerald-400" : "text-zinc-400"}`}
                />
                <span className="text-xs font-semibold sm:text-sm">{track.label}</span>
                <span className="text-[11px] text-zinc-400">{track.desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Common Identity Fields */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="display_name" className="text-xs font-medium text-zinc-300">
            Full Name
          </Label>
          <Input
            id="display_name"
            placeholder="e.g. Aarav Sharma"
            className="h-11 border-white/15 bg-black/50 text-white placeholder:text-zinc-500"
            {...register("display_name")}
          />
          {errors.display_name && (
            <p className="text-xs text-rose-400">{errors.display_name.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="username" className="text-xs font-medium text-zinc-300">
            Username
          </Label>
          <Input
            id="username"
            placeholder="e.g. aarav_jee27"
            autoCapitalize="none"
            className="h-11 border-white/15 bg-black/50 font-mono text-sm text-white placeholder:text-zinc-500"
            {...register("username")}
          />
          <p className="text-[11px] text-zinc-500">
            Handle preview: <span className="font-mono text-zinc-300">@{usernameValue || "username"}</span>
          </p>
          {errors.username && (
            <p className="text-xs text-rose-400">{errors.username.message}</p>
          )}
        </div>
      </div>

      {/* School Student Fields */}
      {userType === "school_student" && (
        <div className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
          <div className="space-y-2">
            <Label className="text-xs font-medium text-zinc-300">
              Class / Grade (Class 9–12 only)
            </Label>
            <div className="grid grid-cols-4 gap-2">
              {[9, 10, 11, 12].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setValue("grade", g, { shouldValidate: true })}
                  className={`h-11 rounded-xl border text-sm font-semibold transition ${
                    grade === g
                      ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-300"
                      : "border-white/10 bg-black/40 text-zinc-300 hover:border-white/25"
                  }`}
                >
                  Class {g}
                </button>
              ))}
            </div>
            {errors.grade && (
              <p className="text-xs text-rose-400">{errors.grade.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium text-zinc-300">Stream</Label>
            <div className="flex flex-wrap gap-2">
              {["PCM", "PCB", "PCMB", "Commerce", "Humanities", "Other"].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setValue("stream", opt, { shouldValidate: true })}
                  className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    stream === opt
                      ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-300"
                      : "border-white/10 bg-black/40 text-zinc-300 hover:border-white/25"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            {errors.stream && (
              <p className="text-xs text-rose-400">{errors.stream.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium text-zinc-300">Target Exam</Label>
            <div className="flex flex-wrap gap-2">
              {TARGET_EXAM_OPTIONS.filter((e) => e !== "GATE").map((exam) => (
                <button
                  key={exam}
                  type="button"
                  onClick={() => setValue("target_exam", exam, { shouldValidate: true })}
                  className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    targetExam === exam
                      ? "border-cyan-400/60 bg-cyan-500/15 text-cyan-300"
                      : "border-white/10 bg-black/40 text-zinc-300 hover:border-white/25"
                  }`}
                >
                  {exam}
                </button>
              ))}
            </div>
            {errors.target_exam && (
              <p className="text-xs text-rose-400">{errors.target_exam.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="institution" className="text-xs font-medium text-zinc-300">
              School Name
            </Label>
            <Input
              id="institution"
              placeholder="e.g. Kendriya Vidyalaya, Delhi"
              className="h-11 border-white/15 bg-black/50 text-white placeholder:text-zinc-500"
              {...register("institution")}
            />
            {errors.institution && (
              <p className="text-xs text-rose-400">{errors.institution.message}</p>
            )}
          </div>
        </div>
      )}

      {/* College Student Fields */}
      {userType === "college_student" && (
        <div className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
          <div className="space-y-2">
            <Label htmlFor="institution" className="text-xs font-medium text-zinc-300">
              College / University Name
            </Label>
            <Input
              id="institution"
              placeholder="e.g. NIT Trichy / AIIMS Delhi"
              className="h-11 border-white/15 bg-black/50 text-white placeholder:text-zinc-500"
              {...register("institution")}
            />
            {errors.institution && (
              <p className="text-xs text-rose-400">{errors.institution.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="stream" className="text-xs font-medium text-zinc-300">
              Degree & Branch / Stream
            </Label>
            <Input
              id="stream"
              placeholder="e.g. B.Tech Mechanical / MBBS / B.Sc Physics"
              className="h-11 border-white/15 bg-black/50 text-white placeholder:text-zinc-500"
              {...register("stream")}
            />
            {errors.stream && (
              <p className="text-xs text-rose-400">{errors.stream.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="target_exam" className="text-xs font-medium text-zinc-300">
              Target Exam / Focus (Optional)
            </Label>
            <Input
              id="target_exam"
              placeholder="e.g. GATE, NEET PG, Placements"
              className="h-11 border-white/15 bg-black/50 text-white placeholder:text-zinc-500"
              {...register("target_exam")}
            />
          </div>
        </div>
      )}

      {/* Working Professional Fields */}
      {userType === "professional" && (
        <div className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
          <div className="space-y-2">
            <Label htmlFor="profession" className="text-xs font-medium text-zinc-300">
              Profession / Role
            </Label>
            <Input
              id="profession"
              placeholder="e.g. Senior Software Engineer, General Physician"
              className="h-11 border-white/15 bg-black/50 text-white placeholder:text-zinc-500"
              {...register("profession")}
            />
            {errors.profession && (
              <p className="text-xs text-rose-400">{errors.profession.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="institution" className="text-xs font-medium text-zinc-300">
              Company / Hospital / Organization
            </Label>
            <Input
              id="institution"
              placeholder="e.g. ISRO, Tata Motors, Apollo Hospitals"
              className="h-11 border-white/15 bg-black/50 text-white placeholder:text-zinc-500"
              {...register("institution")}
            />
            {errors.institution && (
              <p className="text-xs text-rose-400">{errors.institution.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium text-zinc-300">
              Field / Domain (Optional)
            </Label>
            <div className="flex flex-wrap gap-2">
              {STREAM_OPTIONS.filter((s) =>
                ["Engineering", "Medical", "Other"].includes(s)
              ).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setValue("stream", opt)}
                  className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    stream === opt
                      ? "border-amber-400/60 bg-amber-500/15 text-amber-300"
                      : "border-white/10 bg-black/40 text-zinc-300 hover:border-white/25"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Under-18 Safety Declaration */}
      {userType !== "professional" && (
        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
          <input
            type="checkbox"
            checked={isMinor}
            onChange={(e) => setValue("is_minor", e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-white/20 bg-black accent-emerald-400"
          />
          <div className="text-xs leading-relaxed">
            <p className="font-medium text-white flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              I am under 18 years old
            </p>
            <p className="mt-0.5 text-zinc-400">
              Under-18 accounts have strict child-safety defaults: no private DMs, hidden from
              adult-only communities, and parent/guardian email consent is required for full
              verification.
            </p>
          </div>
        </label>
      )}

      <Button
        type="submit"
        disabled={isPending}
        className="h-12 w-full rounded-xl bg-emerald-400 text-sm font-semibold text-zinc-950 hover:bg-emerald-300"
      >
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Saving Profile...
          </>
        ) : (
          <>
            <CheckCircle2 className="mr-2 h-4 w-4" />
            Save & Continue to Profile
          </>
        )}
      </Button>
    </form>
  );
}
