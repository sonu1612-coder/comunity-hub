import { Skeleton } from "@/components/ui/skeleton";

export default function ProfileLoading() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-10 sm:px-6">
      <div className="space-y-5 rounded-xl border border-zinc-200 bg-white p-6">
        <div className="space-y-2">
          <Skeleton className="h-6 w-48 bg-zinc-100" />
          <Skeleton className="h-4 w-36 bg-zinc-100" />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Skeleton className="h-20 rounded-lg bg-zinc-100" />
          <Skeleton className="h-20 rounded-lg bg-zinc-100" />
        </div>
      </div>
    </div>
  );
}
