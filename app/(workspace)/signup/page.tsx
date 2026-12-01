import type { Metadata } from "next";
import { Suspense } from "react";
import { OtpAuthCard } from "@/components/auth/otp-auth-card";
import { getSupabasePublicEnv } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Sign Up",
};

interface SignupPageProps {
  searchParams: Promise<{ error?: string; next?: string }>;
}

async function SignupContent({ searchParams }: SignupPageProps) {
  const params = await searchParams;
  const configured = Boolean(getSupabasePublicEnv());

  return (
    <OtpAuthCard
      mode="signup"
      initialError={params.error}
      nextPath={params.next}
      supabaseConfigured={configured}
    />
  );
}

export default function SignupPage({ searchParams }: SignupPageProps) {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6">
      <Suspense
        fallback={
          <div className="h-[420px] w-full max-w-md animate-pulse rounded-xl border border-zinc-200 bg-white" />
        }
      >
        <SignupContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
