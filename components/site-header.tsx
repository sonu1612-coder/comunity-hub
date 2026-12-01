import Link from "next/link";
import { BadgeCheck, ShieldCheck } from "lucide-react";
import { signOutAction } from "@/app/auth/actions";
import { getCurrentUserProfile, isOnboardingComplete } from "@/lib/supabase/profile";
import { DesktopWorkspaceNav } from "./workspace-nav";

export function SiteHeaderFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-xs font-bold text-blue-600">
            S
          </span>
          <span className="text-base font-bold tracking-tight text-slate-900">
            Sangam
          </span>
        </Link>
        <div className="h-8 w-28 animate-pulse rounded-lg bg-slate-100" />
      </div>
    </header>
  );
}

export async function SiteHeader() {
  const { previewMode, user, profile } = await getCurrentUserProfile();
  const onboarded = isOnboardingComplete(profile);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 shadow-2xs backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
        <div className="flex items-center gap-3 shrink-0">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-sm font-bold text-blue-600">
              S
            </span>
            <span className="flex items-center gap-1.5 text-base font-bold tracking-tight text-slate-900">
              Sangam
              <span className="rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[11px] font-semibold text-blue-700">
                संगम
              </span>
            </span>
          </Link>
        </div>

        <DesktopWorkspaceNav />

        <div className="flex items-center gap-2 shrink-0">
          {previewMode && (
            <span className="hidden items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Preview Mode
            </span>
          )}

          {user ? (
            <>
              <Link
                href={onboarded ? "/profile" : "/onboarding"}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-100"
              >
                {onboarded && (profile?.trust_level ?? 0) >= 2 ? (
                  <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
                )}
                <span>{onboarded ? `@${profile?.username}` : "Finish Setup"}</span>
              </Link>
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="inline-flex min-h-[36px] items-center rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                >
                  Reset
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex min-h-[36px] items-center rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="inline-flex min-h-[36px] items-center rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
              >
                Start Signup
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
