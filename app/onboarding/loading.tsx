import { Skeleton } from "@/components/ui/skeleton";

export default function OnboardingLoading() {
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-10">
      <div className="space-y-5 rounded-3xl border border-white/10 bg-[#0a0a0d] p-6 sm:p-8">
        <Skeleton className="h-4 w-24 bg-white/10" />
        <Skeleton className="h-8 w-3/4 bg-white/10" />
        <div className="grid grid-cols-3 gap-2.5">
          <Skeleton className="h-20 rounded-2xl bg-white/10" />
          <Skeleton className="h-20 rounded-2xl bg-white/10" />
          <Skeleton className="h-20 rounded-2xl bg-white/10" />
        </div>
        <Skeleton className="h-11 w-full rounded-xl bg-white/10" />
        <Skeleton className="h-11 w-full rounded-xl bg-white/10" />
        <Skeleton className="h-12 w-full rounded-xl bg-white/10" />
      </div>
    </div>
  );
}
