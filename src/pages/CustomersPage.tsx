import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { customerList, isActiveAccount } from "../customers";
import { rupiah } from "../data";
import { adminRouteIds, paths } from "../routes";
import {
  Badge,
  EmptyRow,
  PageHeading,
  SearchInput,
  Table,
} from "../components/admin";
import { useAdminOutlet } from "../state/admin-outlet";
import {
  FilterContent,
  FilterField,
  FilterTrigger,
} from "../components/admin/Filter";
import { useFilterDisclosure } from "../components/admin/use-filter-disclosure";
import { Eye } from "lucide-react";

export default function CustomersPage() {
  const {
    data: { licenses },
  } = useAdminOutlet();
  const { q: search = "" } = useSearch({ from: adminRouteIds.customers });
  const navigate = useNavigate({ from: paths.customers });
  const disclosure = useFilterDisclosure();
  const { id } = disclosure;
  function setSearch(value: string) {
    void navigate({
      search: { q: value || undefined },
      replace: true,
      resetScroll: false,
    });
  }
  const visible = customerList(licenses).filter((row) =>
    [row.customer, row.customerId, row.email].some((value) =>
      value.toLowerCase().includes(search.trim().toLowerCase()),
    ),
  );
  const accountsByCustomer = new Map<
    string,
    { active: number; total: number }
  >();
  for (const license of licenses) {
    if (license.status === "revoked") continue;
    const counts = accountsByCustomer.get(license.customerId) ?? {
      active: 0,
      total: 0,
    };
    counts.total++;
    if (isActiveAccount(license)) counts.active++;
    accountsByCustomer.set(license.customerId, counts);
  }
  return (
    <>
      <PageHeading title="Pelanggan">
        <FilterTrigger {...disclosure} />
      </PageHeading>
      <FilterContent
        id={id}
        open={disclosure.open}
        pills={[
          {
            key: "q",
            label: "Pencarian",
            value: search.trim(),
            onRemove: () => setSearch(""),
          },
        ]}
      >
        <FilterField id={id + "-query"} label="Cari pelanggan">
          <SearchInput
            id={id + "-query"}
            placeholder="Nama atau ID"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </FilterField>
      </FilterContent>
      <Table
        columns={["ID Pelanggan", "Pelanggan", "Email", "Status", "Akun", ""]}
      >
        {visible.map((row) => {
          const { active, total } = accountsByCustomer.get(row.customerId) ?? {
            active: 0,
            total: 0,
          };
          const accountLabel =
            rupiah.format(active) + " akun aktif dari " + rupiah.format(total);
          return (
            <tr key={row.customerId}>
              <td className="mono">{row.customerId}</td>
              <td>{row.customer}</td>
              <td>{row.email}</td>
              <td>
                <Badge status={row.status} label={row.statusLabel} />
              </td>
              <td title={accountLabel}>
                <span className="mono" aria-hidden="true">
                  {rupiah.format(active)} / {rupiah.format(total)}
                </span>
                <span className="sr-only">{accountLabel}</span>
              </td>
              <td>
                <Link
                  className="icon-button"
                  aria-label={"Lihat " + row.customer}
                  to={paths.customerDetail}
                  params={{ id: row.customerId }}
                  state={{ fromCustomerList: true }}
                >
                  <Eye className="size-4" />
                </Link>
              </td>
            </tr>
          );
        })}
        {!visible.length && <EmptyRow columns={6} />}
      </Table>
    </>
  );
}
