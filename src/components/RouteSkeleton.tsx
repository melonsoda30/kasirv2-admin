import { Skeleton } from "./ui/skeleton";

export function RouteSkeleton() {
  return (
    <div className="mx-auto grid w-full gap-4 p-6" role="status">
      <span className="sr-only">Memuat halaman</span>
      <Skeleton className="h-7 w-40" />
      <Skeleton className="h-4 w-60 max-w-full" />
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-6">
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
      </div>
    </div>
  );
}
