import { Skeleton } from "@/components/ui/skeleton";

export default function ProfileLoading() {
  return (
    <div className="p-8 max-w-3xl space-y-8">
      <div>
        <Skeleton className="h-7 w-32 mb-2" />
        <Skeleton className="h-4 w-56" />
      </div>
      {[...Array(4)].map((_, i) => (
        <div key={i} className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
          <Skeleton className="h-5 w-24" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-10" />
            <Skeleton className="h-10" />
          </div>
        </div>
      ))}
      <Skeleton className="h-12 w-full" />
    </div>
  );
}
