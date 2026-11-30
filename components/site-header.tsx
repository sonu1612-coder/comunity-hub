import Link from "next/link";
import { signOutAction } from "@/app/auth/actions";
import { getCurrentUserProfile, isOnboardingComplete } from "@/lib/supabase/profile";

export function SiteHeaderFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-zinc-900 text-xs font-bold tracking-tight text-white">
            CH
          </span>
          <span className="text-sm font-semibold text-zinc-900">Community Hub</span>
        </Link>
        <div className="h-8 w-24 animate-pulse rounded-md bg-zinc-100" />
      </div>
    </header>
  );
}

export async function SiteHeader() {
  const { previewMode, user, profile } = await getCurrentUserProfile();
  const onboarded = isOnboardingComplete(profile);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-zinc-900 text-xs font-bold tracking-tight text-white">
              CH
            </span>
            <span className="text-sm font-semibold tracking-tight text-zinc-900">
              Community Hub
            </span>
          </Link>

          <nav className="hidden items-center gap-1 sm:flex">
            <Link
              href="/"
              className="rounded-md px-2.5 py-1.5 text-sm font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
            >
              Dashboard
            </Link>
            <Link
              href="/onboarding"
              className="rounded-md px-2.5 py-1.5 text-sm font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
            >
              Onboarding
            </Link>
            {user && onboarded && (
              <Link
                href="/profile"
                className="rounded-md px-2.5 py-1.5 text-sm font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
              >
                Profile
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          {previewMode && (
            <span className="hidden rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 md:inline-block">
              No-Auth Preview
            </span>
          )}

          {user ? (
            <>
              <Link
                href={onboarded ? "/profile" : "/onboarding"}
                className="inline-flex min-h-[36px] items-center rounded-md border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-900 hover:bg-zinc-100"
              >
                {onboarded ? `@${profile?.username}` : "Finish Onboarding"}
              </Link>
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="inline-flex min-h-[36px] items-center rounded-md px-2.5 py-1.5 text-xs font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                >
                  Reset
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex min-h-[36px] items-center rounded-md px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="inline-flex min-h-[36px] items-center rounded-md bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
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
