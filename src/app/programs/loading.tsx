import { Skeleton } from "@/components/ui/skeleton";

export default function ProgramsLoading() {
  return (
    <div className="p-8 space-y-6">
      <div>
        <Skeleton className="h-7 w-32 mb-2" />
        <Skeleton className="h-4 w-56" />
      </div>
      {/* Search + filters */}
      <div className="flex gap-3">
        <Skeleton className="h-10 w-80" />
        <Skeleton className="h-10 w-24" />
      </div>
      {/* Category tags */}
      <div className="flex gap-2 flex-wrap">
        {[...Array(8)].map((_, i) => (
          <Skeleton key={i} className="h-8 w-16" />
        ))}
      </div>
      {/* Results */}
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-36" />
        ))}
      </div>
    </div>
  );
}
