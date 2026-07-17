import { Skeleton } from "@/components/ui/skeleton";

export default function ProgramDetailLoading() {
  return (
    <div className="p-8 space-y-6">
      <Skeleton className="h-7 w-64" />
      <Skeleton className="h-48 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  );
}
