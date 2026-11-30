import Link from "next/link";
import { ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import { getCurrentUserProfile, isOnboardingComplete } from "@/lib/supabase/profile";
import { signOutAction } from "@/app/auth/actions";

export function SiteHeaderFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#050505]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-white"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/30 bg-emerald-500/10 text-emerald-400">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <span className="flex flex-col leading-none">
            <span>Community Hub</span>
            <span className="text-[10px] font-normal tracking-wide text-zinc-400">
              Verified · Class 9 to Career
            </span>
          </span>
        </Link>
        <div className="h-8 w-24 animate-pulse rounded-lg bg-white/10" />
      </div>
    </header>
  );
}

export async function SiteHeader() {
  const { user, profile } = await getCurrentUserProfile();
  const onboarded = isOnboardingComplete(profile);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#050505]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-white"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/30 bg-emerald-500/10 text-emerald-400">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <span className="flex flex-col leading-none">
            <span>Community Hub</span>
            <span className="text-[10px] font-normal tracking-wide text-zinc-400">
              Verified · Class 9 to Career
            </span>
          </span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <>
              <Link
                href={onboarded ? "/profile" : "/onboarding"}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-100 transition hover:border-emerald-400/40 hover:bg-white/[0.08]"
              >
                <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span>{onboarded ? "Profile" : "Finish Setup"}</span>
              </Link>
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="inline-flex min-h-[38px] items-center rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-400 transition hover:bg-white/[0.05] hover:text-zinc-100"
                >
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex min-h-[38px] items-center rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.06] hover:text-white"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-emerald-400 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-300"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Join Free</span>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
