import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../ui/utils";

export type FilterPill = {
  key: string;
  label: string;
  value: string;
  onRemove: () => void;
};

export function FilterContent({
  id,
  open,
  pills,
  children,
  gridClassName = "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6",
}: {
  id: string;
  open: boolean;
  pills: FilterPill[];
  children: ReactNode;
  gridClassName?: string;
}) {
  const activePills = pills.filter(({ value }) => value.trim());

  return (
    <div id={id}>
      <section
        hidden={!open}
        className="mb-4 min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        aria-label="Filter"
      >
        <div className={cn("grid gap-4", gridClassName)}>{children}</div>
      </section>
      {!open && activePills.length > 0 && (
        <ul
          className="mb-4 flex list-none flex-wrap gap-2 p-0"
          aria-label="Filter aktif"
        >
          {activePills.map((pill) => (
            <li
              key={pill.key}
              className="flex min-h-[30px] min-w-0 max-w-full items-center justify-self-start gap-2 rounded-full border border-slate-200 bg-blue-50 px-2 py-0 text-xs text-blue-600"
            >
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
