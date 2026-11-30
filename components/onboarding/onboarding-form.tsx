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
      className="mx-auto w-full max-w-xl space-y-5 rounded-xl border border-zinc-200 bg-white p-5 shadow-xs sm:p-7"
    >
      <div className="border-b border-zinc-200 pb-4">
        <p className="text-xs font-medium text-teal-700">Onboarding</p>
        <h1 className="mt-1 text-xl font-semibold tracking-tight text-zinc-900">
          Set up your academic or career profile
        </h1>
        <p className="mt-1 text-xs text-zinc-500">
          {email ? `Active account: ${email}. ` : ""}
          Select your track and fill the matching fields below.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
        >
          {serverError}
        </div>
      )}

      {/* User Type Selector */}
      <div className="space-y-2">
        <Label className="text-xs font-medium text-zinc-700">Account Track</Label>
        <div className="grid grid-cols-3 gap-2">
          {TRACKS.map((track) => {
            const Icon = track.icon;
            const active = userType === track.value;
            return (
              <button
                key={track.value}
                type="button"
                onClick={() => switchTrack(track.value)}
                className={`flex min-h-[70px] flex-col items-center justify-center gap-1 rounded-lg border p-2.5 text-center transition ${
                  active
                    ? "border-teal-700 bg-teal-50/70 text-zinc-900"
                    : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${active ? "text-teal-700" : "text-zinc-500"}`}
                />
                <span className="text-xs font-semibold sm:text-sm">{track.label}</span>
                <span className="text-[11px] text-zinc-500">{track.desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Common Identity Fields */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="display_name" className="text-xs font-medium text-zinc-700">
            Full Name
          </Label>
          <Input
            id="display_name"
            placeholder="e.g. Aarav Sharma"
            className="h-10 border-zinc-300 bg-white text-sm text-zinc-900 placeholder:text-zinc-400"
            {...register("display_name")}
          />
          {errors.display_name && (
            <p className="text-xs text-red-600">{errors.display_name.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="username" className="text-xs font-medium text-zinc-700">
            Username
          </Label>
          <Input
            id="username"
            placeholder="e.g. aarav_jee27"
            autoCapitalize="none"
            className="h-10 border-zinc-300 bg-white font-mono text-sm text-zinc-900 placeholder:text-zinc-400"
            {...register("username")}
          />
          <p className="text-[11px] text-zinc-500">
            Handle: <span className="font-mono text-zinc-700">@{usernameValue || "username"}</span>
          </p>
          {errors.username && (
            <p className="text-xs text-red-600">{errors.username.message}</p>
          )}
        </div>
      </div>

      {/* School Student Fields */}
      {userType === "school_student" && (
        <div className="space-y-4 rounded-lg border border-zinc-200 bg-zinc-50/60 p-4">
          <div className="space-y-2">
            <Label className="text-xs font-medium text-zinc-700">
              Class / Grade (Class 9–12 only)
            </Label>
            <div className="grid grid-cols-4 gap-2">
              {[9, 10, 11, 12].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setValue("grade", g, { shouldValidate: true })}
                  className={`h-10 rounded-md border text-xs font-semibold transition sm:text-sm ${
                    grade === g
                      ? "border-teal-700 bg-teal-700 text-white"
                      : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
                  }`}
                >
                  Class {g}
                </button>
              ))}
            </div>
            {errors.grade && (
              <p className="text-xs text-red-600">{errors.grade.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium text-zinc-700">Stream</Label>
            <div className="flex flex-wrap gap-1.5">
              {["PCM", "PCB", "PCMB", "Commerce", "Humanities", "Other"].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setValue("stream", opt, { shouldValidate: true })}
                  className={`min-h-[34px] rounded-md border px-3 py-1 text-xs font-medium transition ${
                    stream === opt
                      ? "border-zinc-900 bg-zinc-900 text-white"
                      : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            {errors.stream && (
              <p className="text-xs text-red-600">{errors.stream.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium text-zinc-700">Target Exam</Label>
            <div className="flex flex-wrap gap-1.5">
              {TARGET_EXAM_OPTIONS.filter((e) => e !== "GATE").map((exam) => (
                <button
                  key={exam}
                  type="button"
                  onClick={() => setValue("target_exam", exam, { shouldValidate: true })}
                  className={`min-h-[34px] rounded-md border px-3 py-1 text-xs font-medium transition ${
                    targetExam === exam
                      ? "border-teal-700 bg-teal-700 text-white"
                      : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
                  }`}
                >
                  {exam}
                </button>
              ))}
            </div>
            {errors.target_exam && (
              <p className="text-xs text-red-600">{errors.target_exam.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="institution" className="text-xs font-medium text-zinc-700">
              School Name
            </Label>
            <Input
              id="institution"
              placeholder="e.g. Kendriya Vidyalaya, Delhi"
              className="h-10 border-zinc-300 bg-white text-sm text-zinc-900 placeholder:text-zinc-400"
              {...register("institution")}
            />
            {errors.institution && (
              <p className="text-xs text-red-600">{errors.institution.message}</p>
            )}
          </div>
        </div>
      )}

      {/* College Student Fields */}
      {userType === "college_student" && (
        <div className="space-y-4 rounded-lg border border-zinc-200 bg-zinc-50/60 p-4">
          <div className="space-y-1.5">
            <Label htmlFor="institution" className="text-xs font-medium text-zinc-700">
              College / University Name
            </Label>
            <Input
              id="institution"
              placeholder="e.g. NIT Trichy / AIIMS Delhi"
              className="h-10 border-zinc-300 bg-white text-sm text-zinc-900 placeholder:text-zinc-400"
              {...register("institution")}
            />
            {errors.institution && (
              <p className="text-xs text-red-600">{errors.institution.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="stream" className="text-xs font-medium text-zinc-700">
              Degree &amp; Branch / Stream
            </Label>
            <Input
              id="stream"
              placeholder="e.g. B.Tech Mechanical / MBBS / B.Sc Physics"
              className="h-10 border-zinc-300 bg-white text-sm text-zinc-900 placeholder:text-zinc-400"
              {...register("stream")}
            />
            {errors.stream && (
              <p className="text-xs text-red-600">{errors.stream.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="target_exam" className="text-xs font-medium text-zinc-700">
              Target Exam / Focus (Optional)
            </Label>
            <Input
              id="target_exam"
              placeholder="e.g. GATE, NEET PG, Placements"
              className="h-10 border-zinc-300 bg-white text-sm text-zinc-900 placeholder:text-zinc-400"
              {...register("target_exam")}
            />
          </div>
        </div>
      )}

      {/* Working Professional Fields */}
      {userType === "professional" && (
        <div className="space-y-4 rounded-lg border border-zinc-200 bg-zinc-50/60 p-4">
          <div className="space-y-1.5">
            <Label htmlFor="profession" className="text-xs font-medium text-zinc-700">
              Profession / Role
            </Label>
            <Input
              id="profession"
              placeholder="e.g. Senior Software Engineer, General Physician"
              className="h-10 border-zinc-300 bg-white text-sm text-zinc-900 placeholder:text-zinc-400"
              {...register("profession")}
            />
            {errors.profession && (
              <p className="text-xs text-red-600">{errors.profession.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="institution" className="text-xs font-medium text-zinc-700">
              Company / Hospital / Organization
            </Label>
            <Input
              id="institution"
              placeholder="e.g. ISRO, Tata Motors, Apollo Hospitals"
              className="h-10 border-zinc-300 bg-white text-sm text-zinc-900 placeholder:text-zinc-400"
              {...register("institution")}
            />
            {errors.institution && (
              <p className="text-xs text-red-600">{errors.institution.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium text-zinc-700">
              Field / Domain (Optional)
            </Label>
            <div className="flex flex-wrap gap-1.5">
              {STREAM_OPTIONS.filter((s) =>
                ["Engineering", "Medical", "Other"].includes(s)
              ).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setValue("stream", opt)}
                  className={`min-h-[34px] rounded-md border px-3 py-1 text-xs font-medium transition ${
                    stream === opt
                      ? "border-zinc-900 bg-zinc-900 text-white"
                      : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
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
        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-zinc-200 bg-zinc-50/70 p-3.5">
          <input
            type="checkbox"
            checked={isMinor}
            onChange={(e) => setValue("is_minor", e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-zinc-300 accent-teal-700"
          />
          <div className="text-xs leading-relaxed">
            <p className="flex items-center gap-1.5 font-medium text-zinc-900">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-700" />
              I am under 18 years old
            </p>
            <p className="mt-0.5 text-zinc-500">
              Enables minor protection: no private DMs, hidden from adult-only communities,
              and parent consent required during verification.
            </p>
          </div>
        </label>
      )}

      <Button
        type="submit"
        disabled={isPending}
        className="h-11 w-full rounded-lg bg-zinc-900 text-sm font-medium text-white hover:bg-zinc-800"
      >
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Saving Profile...
          </>
        ) : (
          <>
            <CheckCircle2 className="mr-2 h-4 w-4" />
            Save &amp; View Profile
          </>
        )}
      </Button>
    </form>
  );
}
