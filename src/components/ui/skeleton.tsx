import { cn } from "./utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      data-slot="skeleton"
      className={cn("block rounded-md bg-slate-200 motion-safe:animate-pulse", className)}
    />
  );
}
