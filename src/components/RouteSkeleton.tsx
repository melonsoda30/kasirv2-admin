import { Skeleton } from "./ui/skeleton";

export function RouteSkeleton() {
  return (
    <div className="mx-auto grid w-full gap-4 p-6" role="status">
      <span className="sr-only">Memuat halaman</span>
      <Skeleton className="h-7 w-40" />
      <Skeleton className="h-4 w-60 max-w-full" />
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
      </div>
    </div>
  );
}

export function LoginSkeleton() {
  return (
    <div className="grid min-h-svh place-items-center bg-slate-50 p-5" role="status">
      <span className="sr-only">Memuat halaman login</span>
      <div className="grid w-full max-w-sm gap-4 rounded-xl border border-slate-200 bg-white p-6">
        <Skeleton className="mb-1 h-7 w-48" />
        <div className="grid gap-1.5">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="grid gap-1.5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-full" />
        </div>
        <Skeleton className="mt-2 h-10 w-full" />
      </div>
    </div>
  );
}
