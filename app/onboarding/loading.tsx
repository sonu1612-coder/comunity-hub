import { Skeleton } from "@/components/ui/skeleton";

export default function OnboardingLoading() {
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-10">
      <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6">
        <Skeleton className="h-4 w-24 bg-zinc-100" />
        <Skeleton className="h-7 w-3/4 bg-zinc-100" />
        <div className="grid grid-cols-3 gap-2">
          <Skeleton className="h-16 rounded-lg bg-zinc-100" />
          <Skeleton className="h-16 rounded-lg bg-zinc-100" />
          <Skeleton className="h-16 rounded-lg bg-zinc-100" />
        </div>
        <Skeleton className="h-10 w-full rounded-lg bg-zinc-100" />
        <Skeleton className="h-11 w-full rounded-lg bg-zinc-100" />
      </div>
    </div>
  );
}
