import type { ReactNode } from "react";
import { Icon } from "./Icon";
import { X } from "lucide-react";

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
    <button
      id={id + "-trigger"}
      type="button"
      className="button filter-trigger"
      aria-expanded={open}
      aria-controls={id}
      onClick={onToggle}
    >
      <Icon name="filter" size={16} />
      Filter
      <Icon name="down" size={14} />
    </button>
  );
}

export function FilterContent({
  id,
  open,
  pills,
  children,
}: FilterDisclosure & {
  pills: FilterPill[];
  children: ReactNode;
}) {
  const activePills = pills.filter(({ value }) => value.trim());

  return (
    <div id={id}>
      <section hidden={!open} className="card filter-panel" aria-label="Filter">
        <div className="filter-grid">{children}</div>
      </section>
      {!open && activePills.length > 0 && (
        <ul className="filter-grid filter-pills" aria-label="Filter aktif">
          {activePills.map((pill) => (
            <li key={pill.key} className="filter-pill">
              <span
                className="filter-pill-text"
                title={pill.label + ": " + pill.value}
              >
                <strong>{pill.label}:</strong> {pill.value}
              </span>
              <button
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
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="filter-field">
      <label htmlFor={id}>{label}</label>
      {children}
    </div>
  );
}
