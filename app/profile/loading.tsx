import { Skeleton } from "@/components/ui/skeleton";

export default function ProfileLoading() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-white/10 bg-[#0a0a0d] p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-14 w-14 rounded-2xl bg-white/10" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-48 bg-white/10" />
            <Skeleton className="h-4 w-36 bg-white/10" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Skeleton className="h-20 rounded-2xl bg-white/10" />
          <Skeleton className="h-20 rounded-2xl bg-white/10" />
        </div>
      </div>
    </div>
  );
}
