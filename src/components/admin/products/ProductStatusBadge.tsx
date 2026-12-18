export function ProductStatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex h-6 w-fit items-center gap-2 rounded-full px-2 text-xs font-medium whitespace-nowrap ${
        active
          ? "bg-emerald-50 text-emerald-700"
          : "bg-slate-100 text-slate-600"
      }`}
    >
      <span
        className={`size-1.5 shrink-0 rounded-full ${
          active ? "bg-emerald-500" : "bg-slate-400"
        }`}
        aria-hidden="true"
      />
      {active ? "Aktif" : "Nonaktif"}
    </span>
  );
}
