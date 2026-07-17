import { Skeleton } from "@/components/ui/skeleton";

export default function SchoolDetailLoading() {
  return (
    <div className="p-8 space-y-6">
      <Skeleton className="h-7 w-48" />
      <Skeleton className="h-48 w-full" />
      <div className="space-y-4">
        <Skeleton className="h-5 w-24" />
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
    </div>
  );
}
