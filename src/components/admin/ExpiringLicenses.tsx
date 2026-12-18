import { Button } from "../ui/button";
import { Copy } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { dateLabel, rupiah } from "../../data";
import { useAdminOutlet } from "../../state/admin-outlet";
import type { ExpiringLicense } from "../../state/dashboard-api";
import { Badge } from "./Badge";
import { Table } from "./Table";

export function ExpiringLicenses({
  licenses,
  total,
  // onRenew,
}: {
  licenses: ExpiringLicense[];
  total: number;
  // onRenew: (license: ExpiringLicense) => void;
}) {
  const { copy } = useAdminOutlet();
  const columns: ColumnDef<ExpiringLicense>[] = [
    {
      id: "customer",
      header: "Pelanggan",
      cell: ({ row: { original: license } }) => (
        <>
          <strong>{license.company_name}</strong>
          <div className="font-mono text-sm text-slate-500">
            {license.license_key}
          </div>
        </>
      ),
    },
    { accessorKey: "plan", header: "Paket" },
    {
      id: "expires",
      header: "Berlaku Sampai",
      cell: ({ row: { original: license } }) => (
        <div className="grid justify-items-start gap-2">
          <span>{dateLabel(license.expires_at)}</span>
          <Badge
            status="expiring"
            label={
              license.days_left === 0
                ? "Hari ini"
                : license.days_left + " hari lagi"
            }
          />
        </div>
      ),
    },
    {
      id: "actions",
      header: "Aksi",
      cell: ({ row: { original: license } }) => (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="min-h-8 px-2 py-0 text-xs"
            // onClick={() => onRenew(license)}
            aria-label={"Perpanjang lisensi " + license.company_name}
          >
            Perpanjang
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={"Salin kode lisensi " + license.company_name}
            title="Salin kode lisensi"
            onClick={() => copy(license.license_key)}
          >
            <Copy size={16} strokeWidth={1.8} aria-hidden="true" />
          </Button>
        </div>
      ),
    },
  ];
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/70 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-4 p-6 pb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Lisensi Segera Berakhir
          </h2>
          <p className="text-xs text-slate-500">
            {rupiah.format(total)} lisensi akan segera berakhir.
          </p>
        </div>
      </div>
      <Table
        className="rounded-none border-0"
        data={licenses}
        columns={columns}
        getRowId={(license) => String(license.id)}
        emptyMessage="Tidak ada lisensi yang akan segera berakhir."
      />
    </section>
  );
}
