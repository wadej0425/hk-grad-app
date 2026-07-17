import { Skeleton } from "@/components/ui/skeleton";

export default function EssayDetailLoading() {
  return (
    <div className="p-8 space-y-6">
      <Skeleton className="h-7 w-48 mb-2" />
      <Skeleton className="h-4 w-64" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Skeleton className="h-[500px]" />
        </div>
        <Skeleton className="h-[500px]" />
      </div>
    </div>
  );
}
