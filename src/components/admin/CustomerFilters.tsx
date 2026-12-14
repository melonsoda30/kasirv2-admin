import { Plus } from "lucide-react";
import { customerStatusLabels, isCustomerStatusFilter } from "../../customers";
import {
  customerPageSizes,
  defaultCustomerFilters,
  type CustomerFilters as Filters,
  type CustomerPageSize,
} from "../../state/customer-filters";
import { Button } from "../ui/button";
import { Combobox } from "../ui/combobox";
import { FilterContent, FilterField, FilterTrigger } from "./Filter";
import { PageHeading } from "./PageHeading";
import { SearchInput } from "./SearchInput";
import { useFilterDisclosure } from "./use-filter-disclosure";

const statusOptions = Object.entries(customerStatusLabels).map(
  ([value, label]) => ({ value, label }),
);
const pageSizeLabel = (size: CustomerPageSize) =>
  size === "all" ? "Semua" : String(size);
const pageSizeOptions = customerPageSizes.map((size) => ({
  value: String(size),
  label: pageSizeLabel(size),
}));

export function CustomerFilters({
  filters,
  onChange,
  onAdd,
}: {
  filters: Filters;
  onChange: (changes: Partial<Omit<Filters, "page">>) => void;
  onAdd: () => void;
}) {
  const disclosure = useFilterDisclosure();
  const { id, open } = disclosure;
  const { q, status, pageSize } = filters;

  return (
    <>
      <PageHeading title="Pelanggan">
        <FilterTrigger {...disclosure} />
        <Button type="button" onClick={onAdd}>
          <Plus aria-hidden="true" /> Tambah Pelanggan
        </Button>
      </PageHeading>
      <FilterContent
        id={id}
        open={open}
        gridClassName="grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
        pills={[
          {
            key: "q",
            label: "Pencarian",
            value: q.trim(),
            onRemove: () => onChange({ q: defaultCustomerFilters.q }),
          },
          {
            key: "status",
            label: "Status",
            value: status === "all" ? "" : customerStatusLabels[status],
            onRemove: () => onChange({ status: defaultCustomerFilters.status }),
          },
          {
            key: "pageSize",
            label: "Per halaman",
            value:
              pageSize === defaultCustomerFilters.pageSize
                ? ""
                : pageSizeLabel(pageSize),
            onRemove: () =>
              onChange({ pageSize: defaultCustomerFilters.pageSize }),
          },
        ]}
      >
        <FilterField
          id={id + "-query"}
          label="Search"
          // className="sm:col-span-2"
        >
          <SearchInput
            id={id + "-query"}
            placeholder="Nama, email, PIC, atau kode"
            value={q}
            onSearch={(q) => onChange({ q })}
          />
        </FilterField>
        <FilterField id={id + "-status"} label="Status">
          <Combobox
            id={id + "-status"}
            value={status}
            options={statusOptions}
            onValueChange={(value) =>
              onChange({
                status: isCustomerStatusFilter(value)
                  ? value
                  : defaultCustomerFilters.status,
              })
            }
          />
        </FilterField>
        <FilterField id={id + "-per-page"} label="Limit">
          <Combobox
            id={id + "-per-page"}
            value={String(pageSize)}
            options={pageSizeOptions}
            onValueChange={(value) => {
              const size = customerPageSizes.find(
                (option) => String(option) === value,
              );
              onChange({ pageSize: size ?? defaultCustomerFilters.pageSize });
            }}
          />
        </FilterField>
      </FilterContent>
    </>
  );
}
