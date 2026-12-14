import { Skeleton } from "../ui/skeleton";

export function DashboardSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Memuat ringkasan</span>
      <div className="mb-4 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-4">
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="grid gap-2 rounded-xl border border-slate-200 bg-white px-4 py-4"
          >
            <div className="flex items-center gap-2">
              <Skeleton className="size-7.5" />
              <Skeleton className="h-4 w-24" />
            </div>
            <Skeleton className="h-7 w-20" />
          </div>
        ))}
      </div>
      <div className="mb-4 grid grid-cols-1 items-start gap-4 md:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="grid gap-2 rounded-xl border border-slate-200 bg-white p-6">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-4 w-52 max-w-full" />
          <Skeleton className="mt-2 h-47.5 w-full" />
        </div>
        <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-6">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="mx-auto size-32 rounded-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
        <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-6">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
        <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-6">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      </div>
    </div>
  );
}
