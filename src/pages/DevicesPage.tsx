import { Button } from "../components/ui/button";
import { Ban, Download, RefreshCw, Shield } from "lucide-react";
import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  exportCsv,
  rupiah,
  statuses,
  type Device,
  type License,
} from "../data";
import { Badge, PageHeading, SearchInput, Table } from "../components/admin";
import { Combobox } from "../components/ui/combobox";
import { useAdminOutlet } from "../state/admin-outlet";
import {
  FilterContent,
  FilterField,
  FilterTrigger,
} from "../components/admin/Filter";
import { useFilterDisclosure } from "../components/admin/use-filter-disclosure";

const deviceFilters = [
  ["all", "Semua device"],
  ["active", "Aktif"],
  ["over_limit", "Melebihi batas"],
  ["blacklist", "Diblokir"],
  ["revoked", "Dicabut"],
] as const;
type DeviceFilter = (typeof deviceFilters)[number][0];

export default function DevicesPage() {
  const {
    data: { devices, licenses },
    openPanel,
  } = useAdminOutlet();
  const openLicense = (key: string) => openPanel({ type: "license", key });
  const deviceAction = (type: "reset" | "blacklist", deviceId?: number) =>
    openPanel({ type, deviceId });
  const [status, setStatus] = useState<DeviceFilter>("all");
  const [filters, setFilters] = useState({
    query: "",
    platform: "",
    region: "",
  });
  const disclosure = useFilterDisclosure();
  const { id } = disclosure;
  const query = filters.query.trim().toLowerCase();
  const updateFilter = (key: keyof typeof filters, value: string) =>
    setFilters((previous) => ({ ...previous, [key]: value }));
  const byKey = new Map(licenses.map((license) => [license.key, license]));
  const rows = devices.flatMap((device) => {
    const license = byKey.get(device.key);
    return license ? [{ device, license }] : [];
  });
  const isOver = (license: License) => license.used > license.limit;
  const over = licenses.filter(isOver).length;
  const used = licenses.reduce((sum, row) => sum + row.used, 0);
  const limit = licenses.reduce((sum, row) => sum + row.limit, 0);
  const blocked = devices.filter((row) => row.state === "blacklist").length;
  const matchesStatus = (
    device: Device,
    license: License,
    filter: DeviceFilter,
  ) =>
    filter === "all" ||
    (filter === "over_limit" ? isOver(license) : device.state === filter);
  const getPlatform = (os: string) => os.split(" ")[0];
  const platforms = [
    ...new Set(devices.map((row) => getPlatform(row.os))),
  ].sort();
  const regions = [...new Set(devices.map((row) => row.region))].sort();
  const filtered = rows.filter(
    ({ device, license }) =>
      matchesStatus(device, license, status) &&
      (!filters.platform || getPlatform(device.os) === filters.platform) &&
      (!filters.region || device.region === filters.region) &&
      [device.key, device.os, device.browser, device.ip, device.region].some(
        (value) => value.toLowerCase().includes(query),
      ),
  );
  const statusOf = ({ device, license }: (typeof rows)[number]) =>
    device.state === "active"
      ? { status: license.status, label: license.statusLabel }
      : {
          status: "revoked" as const,
          label: device.state === "blacklist" ? "Diblokir" : statuses.revoked,
        };
  const columns: ColumnDef<(typeof rows)[number]>[] = [
    {
      id: "key",
      header: "Kode Lisensi",
      cell: ({
        row: {
          original: { device },
        },
      }) => (
        <button
          className="cursor-pointer text-left font-semibold text-blue-600 hover:text-blue-700 hover:underline font-mono text-xs"
          onClick={() => openLicense(device.key)}
        >
          {device.key}
        </button>
      ),
    },
    {
      id: "quota",
      header: "Perangkat",
      cell: ({
        row: {
          original: { license },
        },
      }) => (
        <span className="whitespace-nowrap tabular-nums">
          {license.used} / {license.limit}
        </span>
      ),
    },
    { accessorKey: "device.os", header: "Sistem Operasi" },
    { accessorKey: "device.browser", header: "Browser" },
    {
      id: "region",
      header: "IP / Region",
      accessorFn: ({ device }) => device.ip + " · " + device.region,
    },
    { accessorKey: "device.last", header: "Terakhir Aktif" },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => <Badge {...statusOf(row.original)} />,
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Aksi</span>,
      cell: ({
        row: {
          original: { device },
        },
      }) => (
        <div className="flex items-center gap-1.5">
          {device.state === "active" && (
            <Button
              variant="ghost"
              size="icon"
              aria-label={"Reset " + device.os}
              title="Reset perangkat"
              onClick={() => deviceAction("reset", device.id)}
            >
              <RefreshCw size={16} strokeWidth={1.8} aria-hidden="true" />
            </Button>
          )}
          {device.state !== "blacklist" && (
            <Button
              variant="ghost"
              size="icon"
              aria-label={"Blacklist " + device.os}
              title="Blacklist perangkat (owner)"
              onClick={() => deviceAction("blacklist", device.id)}
            >
              <Ban size={16} strokeWidth={1.8} aria-hidden="true" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeading
        title="Aktivasi & Perangkat"
        subtitle="Pantau perangkat yang memakai lisensi dan tangani penyalahgunaan"
      >
        <FilterTrigger {...disclosure} />
        <Button
          variant="outline"
          onClick={() =>
            exportCsv("aktivasi-licensehub", [
              [
                "Kode Lisensi",
                "OS",
                "Browser",
                "IP",
                "Region",
                "Terakhir Aktif",
                "Status",
              ],
              ...filtered.map((row) => [
                row.device.key,
                row.device.os,
                row.device.browser,
                row.device.ip,
                row.device.region,
                row.device.last,
                statusOf(row).label,
              ]),
            ])
          }
        >
          <Download size={18} strokeWidth={1.8} aria-hidden="true" />
          Export
        </Button>
        <Button
          variant="outline"
          disabled={!used}
          onClick={() => deviceAction("reset")}
        >
          <RefreshCw size={18} strokeWidth={1.8} aria-hidden="true" />
          Reset Semua
        </Button>
      </PageHeading>
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {[
          [
            "Total perangkat aktif",
            rupiah.format(used),
            "Kuota dari semua lisensi",
          ],
          [
            "Kuota terpakai",
            (limit ? Math.round((used / limit) * 100) : 0) + "%",
            rupiah.format(used) + " dari " + rupiah.format(limit) + " slot",
          ],
          [
            "Melebihi batas",
            over,
            over ? "Perlu tindakan" : "Dalam batas kuota",
          ],
          ["Diblokir", blocked, "Blacklist aktif"],
        ].map(([label, value, detail]) => (
          <section
            key={label}
            className="min-w-0 rounded-xl border border-slate-200 bg-white shadow-sm p-5"
          >
            <div className="text-sm text-slate-500">{label}</div>
            <strong className="block text-xl font-semibold">{value}</strong>
            <div className="text-sm text-slate-500">{detail}</div>
          </section>
        ))}
      </div>
      <FilterContent
        id={id}
        open={disclosure.open}
        pills={[
          {
            key: "q",
            label: "Pencarian",
            value: filters.query.trim(),
            onRemove: () => updateFilter("query", ""),
          },
          {
            key: "platform",
            label: "Platform",
            value: filters.platform,
            onRemove: () => updateFilter("platform", ""),
          },
          {
            key: "region",
            label: "Region",
            value: filters.region,
            onRemove: () => updateFilter("region", ""),
          },
          {
            key: "status",
            label: "Status",
            value:
              status === "all"
                ? ""
                : (deviceFilters.find(([key]) => key === status)?.[1] ??
                  status),
            onRemove: () => setStatus("all"),
          },
        ]}
      >
        <FilterField id={id + "-query"} label="Cari perangkat">
          <SearchInput
            id={id + "-query"}
            placeholder="Kode, perangkat, atau IP"
            value={filters.query}
            onChange={(event) => updateFilter("query", event.target.value)}
          />
        </FilterField>
        <FilterField id={id + "-platform"} label="Platform">
          <Combobox
            id={id + "-platform"}
            value={filters.platform}
            options={[
              { value: "", label: "Semua platform" },
              ...platforms.map((item) => ({ value: item, label: item })),
            ]}
            onValueChange={(value) => updateFilter("platform", value)}
          />
        </FilterField>
        <FilterField id={id + "-region"} label="Region">
          <Combobox
            id={id + "-region"}
            value={filters.region}
            options={[
              { value: "", label: "Semua region" },
              ...regions.map((item) => ({ value: item, label: item })),
            ]}
            onValueChange={(value) => updateFilter("region", value)}
          />
        </FilterField>
        <FilterField id={id + "-status"} label="Status">
          <Combobox
            id={id + "-status"}
            value={status}
            options={deviceFilters.map(([key, label]) => ({
              value: key,
              label:
                label +
                " (" +
                rows.filter(({ device, license }) =>
                  matchesStatus(device, license, key),
                ).length +
                ")",
            }))}
            onValueChange={(value) =>
              setStatus(
                deviceFilters.find(([key]) => key === value)?.[0] ?? "all",
              )
            }
          />
        </FilterField>
      </FilterContent>
      <Table
        data={[]}
        columns={columns}
        getRowId={({ device }) => String(device.id)}
        footer={
          <span>
            Menampilkan {filtered.length} dari {devices.length} perangkat
          </span>
        }
      />
      {over > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 mt-4">
          <span className="inline-grid size-8 flex-none place-items-center rounded-lg bg-slate-100 text-slate-600">
            <Shield size={18} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div>
            <div className="text-sm font-semibold text-slate-900">
              {over} lisensi melebihi batas perangkat
            </div>
            <div className="text-sm text-slate-600">
              Tinjau kuota dan reset perangkat lama bila diperlukan.
            </div>
          </div>
          <Button variant="outline" onClick={() => setStatus("over_limit")}>
            Tinjau Perangkat
          </Button>
        </div>
      )}
    </>
  );
}
