import { Button } from "../ui/button";
import { ChevronDown, Funnel, X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../ui/utils";

type FilterDisclosure = { id: string; open: boolean };
type FilterPill = {
  key: string;
  label: string;
  value: string;
  onRemove: () => void;
};

export function FilterTrigger({
  id,
  open,
  onToggle,
}: FilterDisclosure & { onToggle: () => void }) {
  return (
    <Button
      id={id + "-trigger"}
      type="button"
      variant="outline" className="group"
      aria-expanded={open}
      aria-controls={id}
      onClick={onToggle}
    >
      <Funnel size={16} strokeWidth={1.8} aria-hidden="true" />
      Filter
      <ChevronDown className="transition-transform group-aria-expanded:rotate-180" size={14} strokeWidth={1.8} aria-hidden="true" />
    </Button>
  );
}

export function FilterContent({
  id,
  open,
  pills,
  children,
  gridClassName = "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6",
}: FilterDisclosure & {
  pills: FilterPill[];
  children: ReactNode;
  gridClassName?: string;
}) {
  const activePills = pills.filter(({ value }) => value.trim());

  return (
    <div id={id}>
      <section hidden={!open} className="min-w-0 rounded-xl border border-slate-200 bg-white shadow-sm mb-4 p-4" aria-label="Filter">
        <div className={cn("grid gap-3", gridClassName)}>{children}</div>
      </section>
      {!open && activePills.length > 0 && (
        <ul className="mb-4 flex list-none flex-wrap gap-2 p-0" aria-label="Filter aktif">
          {activePills.map((pill) => (
            <li key={pill.key} className="flex min-h-[30px] min-w-0 max-w-full items-center justify-self-start gap-1 rounded-full border border-slate-200 bg-blue-50 py-0.5 pl-2.5 pr-[3px] text-xs text-blue-600">
              <span
                className="wrap-anywhere"
                title={pill.label + ": " + pill.value}
              >
                <strong>{pill.label}:</strong> {pill.value}
              </span>
              <button
                className="grid size-6 flex-none place-items-center rounded-full hover:bg-white"
                type="button"
                aria-label={"Hapus filter " + pill.label}
                onClick={(event) => {
                  event.currentTarget.ownerDocument
                    .getElementById(id + "-trigger")
                    ?.focus();
                  pill.onRemove();
                }}
              >
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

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
    <div className={cn("grid min-w-0 content-start gap-1.5 [&>span]:w-full", className)}>
      <label className="text-xs font-semibold text-slate-600" htmlFor={id}>{label}</label>
      {children}
    </div>
  );
}
