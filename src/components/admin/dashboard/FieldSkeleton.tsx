import { Skeleton } from "../../ui/skeleton";

export function FieldSkeleton({ label }: { label: string }) {
  return (
    <span role="status">
      <span className="sr-only">{label}</span>
      <Skeleton className="h-9 w-full" />
    </span>
  );
}
