import type { ReactNode } from "react";
import { cn } from "../ui/utils";

export function FilterField({
  id,
  label,
  children,
  className,
}: {
  id: string;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid min-w-0 content-start gap-2 [&>span]:w-full",
        className,
      )}
    >
      <label className="text-xs font-semibold text-slate-600" htmlFor={id}>
        {label}
      </label>
      {children}
    </div>
  );
}
