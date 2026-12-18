import { Skeleton } from "../ui/skeleton";

export function DashboardSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Memuat ringkasan</span>
      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="grid gap-4 rounded-2xl border border-slate-200/70 bg-white p-6"
          >
            <div className="flex items-center gap-2">
              <Skeleton className="size-8 rounded-xl" />
              <Skeleton className="h-4 w-24" />
            </div>
            <Skeleton className="h-7 w-24" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="grid gap-2 rounded-2xl border border-slate-200/70 bg-white p-6 lg:col-span-8">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-4 w-52 max-w-full" />
          <Skeleton className="mt-2 h-52 w-full rounded-xl" />
        </div>
        <div className="grid gap-4 rounded-2xl border border-slate-200/70 bg-white p-6 lg:col-span-4">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="mx-auto size-32 rounded-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
        <div className="grid gap-4 rounded-2xl border border-slate-200/70 bg-white p-6 lg:col-span-8">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
        <div className="grid gap-4 rounded-2xl border border-slate-200/70 bg-white p-6 lg:col-span-4">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      </div>
    </div>
  );
}
