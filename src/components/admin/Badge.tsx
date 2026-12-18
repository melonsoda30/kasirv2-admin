import type { Status } from "../../data";

export type BadgeStatus =
  | Status
  | "deleted"
  | "inactive"
  | "positive"
  | "negative"
  | "neutral";

const statusStyles: Record<BadgeStatus, { pill: string; dot?: string }> = {
  active: { pill: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
  expiring: { pill: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
  pending: { pill: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
  suspended: { pill: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
  expired: { pill: "bg-rose-50 text-rose-700", dot: "bg-rose-500" },
  revoked: { pill: "bg-rose-50 text-rose-700", dot: "bg-rose-500" },
  deleted: { pill: "bg-rose-50 text-rose-700", dot: "bg-rose-500" },
  trial: { pill: "bg-violet-50 text-violet-700", dot: "bg-violet-500" },
  inactive: { pill: "bg-slate-100 text-slate-600", dot: "bg-slate-400" },
  positive: { pill: "bg-emerald-50 text-emerald-700" },
  negative: { pill: "bg-rose-50 text-rose-700" },
  neutral: { pill: "bg-slate-100 text-slate-600" },
};

export function Badge({
  status,
  label,
}: {
  status?: BadgeStatus | string;
  label: string;
}) {
  const style =
    (status ? statusStyles[status as BadgeStatus] : undefined) ?? {
      pill: "bg-slate-100 text-slate-600",
    };

  return (
    <span
      data-status={status}
      className={`inline-flex h-6 w-fit items-center gap-2 rounded-full px-2 text-xs font-medium whitespace-nowrap ${style.pill}`}
    >
      {style.dot && (
        <span
          className={`size-1.5 shrink-0 rounded-full ${style.dot}`}
          aria-hidden="true"
        />
      )}
      {label}
    </span>
  );
}
