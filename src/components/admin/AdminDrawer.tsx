import { Button } from "../ui/button";
import { Copy } from "lucide-react";
import { useState, type Dispatch, type SetStateAction } from "react";
import type { DemoData } from "../../state/demo-data";
import { customerList } from "../../customers";
import {
  dateLabel,
  getPlanType,
  money,
  statuses,
  type Invoice,
  type License,
  type Plan,
} from "../../data";
import { Badge, Drawer, LicenseDate } from "./index";
import { Combobox } from "../ui/combobox";
import { AdminFormDialog } from "./AdminFormDialog";
import {
  changePlanFormSchema,
  demoLicenseFormSchema,
  demoPlanFormSchema,
} from "./admin-form-schemas";

export type Panel = {
  type:
    | "issue"
    | "license"
    | "plan"
    | "renew"
    | "change"
    | "suspend"
    | "invoice"
    | "payment"
    | "reset"
    | "blacklist";
  key?: string;
  customerId?: string;
  deviceId?: number;
};

const shortId = () =>
  crypto.randomUUID().replaceAll("-", "").slice(0, 8).toUpperCase();
const text = (form: FormData, name: string) =>
  String(form.get(name) ?? "").trim();
const amount = (form: FormData, name: string) => Number(form.get(name));
const period = () =>
  new Intl.DateTimeFormat("id-ID", {
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date());

function newInvoice(key: string, value: number): Invoice {
  return {
    id: "INV-" + shortId(),
    key,
    period: period(),
    amount: value,
    method: "—",
    paid: "",
  };
}

function addMonths(date: string, months: number) {
  const today = new Intl.DateTimeFormat("en-CA", {
    dateStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date());
  const base = new Date((date > today ? date : today) + "T00:00:00Z");
  const day = base.getUTCDate();
  base.setUTCDate(1);
  base.setUTCMonth(base.getUTCMonth() + months);
  const lastDay = new Date(
    Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + 1, 0),
  ).getUTCDate();
  base.setUTCDate(Math.min(day, lastDay));
  return base.toISOString().slice(0, 10);
}

export function AdminDrawer({
  panel,
  data,
  setData,
  close,
  notify,
  copy,
  openCustomer,
  show,
}: {
  panel: Panel;
  data: DemoData;
  setData: Dispatch<SetStateAction<DemoData>>;
  close: () => void;
  notify: (message: string) => void;
  copy: (value: string, source?: HTMLElement) => void;
  openCustomer: (id: string) => void;
  show: (panel: Panel) => void;
}) {
  const [error, setError] = useState<Error>();
  const row = data.licenses.find((license) => license.key === panel.key);
  const existingPlan = data.plans.find((plan) => plan.id === panel.key);
  const customer = customerList(data.licenses).find(
    (owner) => owner.customerId === panel.customerId,
  );
  const enabled = data.plans.filter((plan) => plan.enabled);
  const planOptions = enabled.map((plan) => ({
    value: plan.id,
    label: plan.name + " · " + money(plan.price),
  }));

  function finish(update: (previous: DemoData) => DemoData, message: string) {
    setData(update);
    close();
    notify(message);
  }

  if (panel.type === "issue")
    return (
      <AdminFormDialog
        title="Terbitkan Lisensi"
        close={close}
        action="Terbitkan"
        schema={demoLicenseFormSchema}
        submit={
          enabled.length
            ? (form) => {
                const plan = enabled.find(
                  (item) => item.id === text(form, "plan"),
                );
                if (!plan) return;
                const owner =
                  customer ||
                  customerList(data.licenses).find(
                    (item) => item.customerId === text(form, "customer"),
                  );
                const name = text(form, "account");
                const id = shortId();
                const prefix = plan.code
                  .replace(/[^a-z0-9]/gi, "")
                  .toUpperCase()
                  .slice(0, 4);
                const key =
                  "LIC-" + prefix + "-" + id.slice(0, 4) + "-" + id.slice(4);
                const license: License = {
                  key,
                  account: name,
                  role: owner ? "Kasir" : "Pemilik",
                  customer: owner?.customer || name,
                  customerId: owner?.customerId || "CUS-" + shortId(),
                  email: text(form, "email"),
                  planId: plan.id,
                  used: 0,
                  limit: plan.devices,
                  expires: "",
                  value: plan.price,
                  status: "pending",
                  statusLabel: statuses.pending,
                };
                const invoice = newInvoice(key, plan.price);
                finish(
                  (previous) => ({
                    ...previous,
                    licenses: [...previous.licenses, license],
                    invoices: [invoice, ...previous.invoices],
                  }),
                  "Lisensi dan tagihan demo diterbitkan.",
                );
              }
            : undefined
        }
      >
        {enabled.length ? (
          <>
            <div className="grid gap-1">
              <label htmlFor="demo-customer">Pelanggan</label>
              <Combobox
                id="demo-customer"
                name="customer"
                defaultValue={customer?.customerId ?? ""}
                disabled={!!customer}
                options={
                  customer
                    ? [{ value: customer.customerId, label: customer.customer }]
                    : [
                        { value: "", label: "Pelanggan baru" },
                        ...customerList(data.licenses)
                          .filter((item) => item.status !== "suspended")
                          .map((item) => ({
                            value: item.customerId,
                            label: item.customer,
                          })),
                      ]
                }
              />
            </div>
            <label>
              Nama akun
              <input name="account" required maxLength={100} />
            </label>
            <label>
              Email akun
              <input name="email" type="email" required />
            </label>
            <div className="grid gap-1">
              <label htmlFor="demo-plan">Paket</label>
              <Combobox
                id="demo-plan"
                name="plan"
                required
                options={planOptions}
              />
            </div>
            <p className="text-slate-600">
              Lisensi baru berstatus Menunggu Pembayaran hingga tagihan lunas.
            </p>
          </>
        ) : (
          <p>Aktifkan paket sebelum menerbitkan lisensi.</p>
        )}
      </AdminFormDialog>
    );

  if (panel.type === "plan") {
    const lockCode =
      !!existingPlan &&
      (existingPlan.sold > 0 ||
        data.licenses.some((item) => item.planId === existingPlan.id));
    return (
      <AdminFormDialog
        title={existingPlan ? "Ubah Paket" : "Tambah Paket"}
        close={close}
        error={error}
        schema={demoPlanFormSchema}
        submit={(form) => {
          const name = text(form, "name");
          const code = lockCode
            ? existingPlan.code
            : text(form, "code").toUpperCase();
          if (
            data.plans.some(
              (plan) => plan.code === code && plan.id !== existingPlan?.id,
            )
          ) {
            setError(new Error("Kode paket sudah digunakan."));
            return;
          }
          const months = amount(form, "months");
          const price = amount(form, "price");
          const plan: Plan = {
            id: existingPlan?.id || shortId(),
            name,
            code,
            months,
            price,
            perMonth: price / months,
            devices: amount(form, "devices"),
            users: amount(form, "users"),
            planType: text(form, "planType") || undefined,
            features: String(form.get("features"))
              .split(/\r?\n/)
              .map((line) => line.trim())
              .filter(Boolean),
            badge: text(form, "badge"),
            order: amount(form, "order"),
            enabled: text(form, "enabled") === "yes",
            sold: existingPlan?.sold || 0,
            mrr: existingPlan?.mrr || 0,
          };
          finish(
            (previous) => ({
              ...previous,
              plans: existingPlan
                ? previous.plans.map((item) =>
                    item.id === plan.id ? plan : item,
                  )
                : [...previous.plans, plan],
            }),
            "Paket disimpan.",
          );
        }}
      >
        <label>
          Nama paket
          <input name="name" required defaultValue={existingPlan?.name} />
        </label>
        <label>
          Jenis paket
          <input
            name="planType"
            maxLength={48}
            placeholder="Contoh: Starter"
            defaultValue={existingPlan ? getPlanType(existingPlan) : undefined}
          />
        </label>
        <label>
          Kode paket
          <input
            name="code"
            required
            pattern="[A-Za-z0-9\-]+"
            readOnly={lockCode}
            defaultValue={existingPlan?.code}
          />
          {lockCode && (
            <small className="text-sm text-slate-500">
              Kode terkunci karena paket sudah memiliki lisensi.
            </small>
          )}
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label>
            Durasi (bulan)
            <input
              name="months"
              type="number"
              min="1"
              max="120"
              required
              defaultValue={existingPlan?.months || 1}
            />
          </label>
          <label>
            Harga total (Rp)
            <input
              name="price"
              type="number"
              min="0"
              step="1"
              required
              defaultValue={existingPlan?.price}
            />
          </label>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label>
            Batas perangkat
            <input
              name="devices"
              type="number"
              min="1"
              required
              defaultValue={existingPlan?.devices || 1}
            />
          </label>
          <label>
            Batas user
            <input
              name="users"
              type="number"
              min="1"
              required
              defaultValue={existingPlan?.users || 1}
            />
          </label>
        </div>
        <label>
          Fitur
          <textarea
            name="features"
            rows={5}
            placeholder="Satu fitur per baris"
            defaultValue={existingPlan?.features.join("\n")}
          />
        </label>
        <label>
          Badge
          <input name="badge" defaultValue={existingPlan?.badge} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label>
            Urutan
            <input
              name="order"
              type="number"
              min="1"
              required
              defaultValue={
                existingPlan?.order ||
                Math.max(0, ...data.plans.map((plan) => plan.order)) + 1
              }
            />
          </label>
          <div className="grid gap-1">
            <label htmlFor="edit-plan-status">Status</label>
            <Combobox
              id="edit-plan-status"
              name="enabled"
              required
              defaultValue={existingPlan?.enabled === false ? "no" : "yes"}
              options={[
                { value: "yes", label: "Aktif" },
                { value: "no", label: "Nonaktif" },
              ]}
            />
          </div>
        </div>
      </AdminFormDialog>
    );
  }

  if (panel.type === "license" && row) {
    const plan = data.plans.find((item) => item.id === row.planId);
    const history = data.invoices.filter((invoice) => invoice.key === row.key);
    return (
      <Drawer title="Detail Lisensi" close={close}>
        <div className="flex items-center gap-2.5 [&_strong]:text-base">
          <strong className="font-mono text-xs">{row.key}</strong>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Salin kode lisensi"
            onClick={(event) => copy(row.key, event.currentTarget)}
          >
            <Copy size={18} strokeWidth={1.8} aria-hidden="true" />
          </Button>
        </div>
        <div>
          <Badge status={row.status} label={row.statusLabel} />
        </div>
        <dl className="grid gap-2.5 [&>div]:flex [&>div]:items-baseline [&>div]:justify-between [&>div]:gap-2 [&_dt]:text-slate-500 [&_dd]:min-w-0 [&_dd]:wrap-anywhere [&_dd]:text-right [&_dd]:font-semibold">
          <div>
            <dt>Akun</dt>
            <dd>
              {row.account} · {row.role}
            </dd>
          </div>
          <div>
            <dt>Pelanggan</dt>
            <dd>
              <button
                type="button"
                className="cursor-pointer text-left font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                onClick={() => openCustomer(row.customerId)}
              >
                {row.customer}
              </button>
            </dd>
          </div>
          <div>
            <dt>Paket</dt>
            <dd>{plan?.name || "—"}</dd>
          </div>
          <div>
            <dt>Perangkat</dt>
            <dd>
              <span className="whitespace-nowrap tabular-nums">
                {row.used} / {row.limit}
              </span>
            </dd>
          </div>
          <div>
            <dt>Berlaku sampai</dt>
            <dd>
              <LicenseDate license={row} />
            </dd>
          </div>
        </dl>
        <h2 className="text-base font-semibold">Riwayat Tagihan</h2>
        {history.length ? (
          <ul className="grid list-none gap-2 p-0 [&_li]:grid [&_li]:gap-1 [&_li]:rounded-lg [&_li]:border [&_li]:border-slate-200 [&_li]:p-2.5">
            {history.map((invoice) => (
              <li key={invoice.id}>
                <button
                  type="button"
                  className="cursor-pointer text-left font-semibold text-blue-600 hover:text-blue-700 hover:underline font-mono text-xs"
                  onClick={() => show({ type: "payment", key: invoice.id })}
                >
                  {invoice.id}
                </button>
                <span>
                  {invoice.period} · {money(invoice.amount)}
                </span>
                <Badge
                  status={invoice.paid ? "active" : "pending"}
                  label={invoice.paid ? "Lunas" : statuses.pending}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">Belum ada tagihan.</p>
        )}
      </Drawer>
    );
  }

  if (panel.type === "payment") {
    const invoice = data.invoices.find((item) => item.id === panel.key);
    if (!invoice) return null;
    return (
      <Drawer title="Detail Tagihan" close={close}>
        <strong className="font-mono text-xs">{invoice.id}</strong>
        <div>
          <Badge
            status={invoice.paid ? "active" : "pending"}
            label={invoice.paid ? "Lunas" : statuses.pending}
          />
        </div>
        <dl className="grid gap-2.5 [&>div]:flex [&>div]:items-baseline [&>div]:justify-between [&>div]:gap-2 [&_dt]:text-slate-500 [&_dd]:min-w-0 [&_dd]:wrap-anywhere [&_dd]:text-right [&_dd]:font-semibold">
          <div>
            <dt>Lisensi</dt>
            <dd className="font-mono text-xs">{invoice.key}</dd>
          </div>
          <div>
            <dt>Periode</dt>
            <dd>{invoice.period}</dd>
          </div>
          <div>
            <dt>Nominal</dt>
            <dd>{money(invoice.amount)}</dd>
          </div>
          <div>
            <dt>Metode</dt>
            <dd>{invoice.method}</dd>
          </div>
          {invoice.paid && (
            <div>
              <dt>Tanggal bayar</dt>
              <dd>{invoice.paid}</dd>
            </div>
          )}
        </dl>
        {!invoice.paid && (
          <p className="text-slate-600">
            Tagihan contoh ini belum memiliki tautan pembayaran.
          </p>
        )}
      </Drawer>
    );
  }

  if (panel.type === "suspend" && customer)
    return (
      <AdminFormDialog
        title="Nonaktifkan Pelanggan"
        close={close}
        action="Nonaktifkan"
        destructive
        submit={() => {
          finish(
            (previous) => ({
              ...previous,
              licenses: previous.licenses.map((license) =>
                license.customerId === customer.customerId &&
                license.status !== "revoked"
                  ? {
                      ...license,
                      status: "suspended",
                      statusLabel: statuses.suspended,
                    }
                  : license,
              ),
            }),
            "Pelanggan dinonaktifkan.",
          );
        }}
      >
        <p>
          Nonaktifkan <strong>{customer.customer}</strong> beserta semua
          lisensinya dalam pratinjau?
        </p>
      </AdminFormDialog>
    );

  if (
    (panel.type === "renew" ||
      panel.type === "change" ||
      panel.type === "invoice") &&
    row
  ) {
    const currentPlan = data.plans.find((item) => item.id === row.planId);
    const type = panel.type;
    const title =
      type === "renew"
        ? "Perpanjang Lisensi"
        : type === "change"
          ? "Edit Paket"
          : "Terbitkan Tagihan";
    const hasPending = data.invoices.some(
      (item) => item.key === row.key && !item.paid,
    );
    const canRenew =
      !!currentPlan &&
      ["active", "expiring", "expired", "trial"].includes(row.status);
    const canSubmit =
      type === "change"
        ? enabled.some((item) => item.id !== row.planId)
        : type === "invoice"
          ? !hasPending
          : canRenew;
    return (
      <AdminFormDialog
        title={title}
        close={close}
        error={error}
        compact
        schema={type === "change" ? changePlanFormSchema : undefined}
        action={
          type === "change"
            ? "Simpan"
            : type === "renew"
              ? "Perpanjang"
              : "Terbitkan"
        }
        submit={
          canSubmit
            ? (form) => {
                if (type === "invoice") {
                  const invoice = newInvoice(row.key, row.value);
                  finish(
                    (previous) => ({
                      ...previous,
                      invoices: [invoice, ...previous.invoices],
                    }),
                    "Tagihan demo diterbitkan.",
                  );
                  return;
                }
                if (type === "renew" && currentPlan) {
                  const expires = addMonths(row.expires, currentPlan.months);
                  finish(
                    (previous) => ({
                      ...previous,
                      licenses: previous.licenses.map((item) =>
                        item.key === row.key
                          ? {
                              ...item,
                              expires,
                              status: "active",
                              statusLabel: statuses.active,
                              days: undefined,
                            }
                          : item,
                      ),
                    }),
                    "Masa berlaku lisensi demo diperpanjang.",
                  );
                  return;
                }
                const plan = enabled.find(
                  (item) => item.id === text(form, "plan"),
                );
                if (!plan) return;
                if (plan.devices < row.used) {
                  setError(
                    new Error("Kuota paket lebih kecil dari pemakaian perangkat saat ini."),
                  );
                  return;
                }
                finish(
                  (previous) => ({
                    ...previous,
                    licenses: previous.licenses.map((item) =>
                      item.key === row.key
                        ? {
                            ...item,
                            planId: plan.id,
                            value: plan.price,
                            limit: plan.devices,
                          }
                        : item,
                    ),
                  }),
                  "Paket lisensi diubah.",
                );
              }
            : undefined
        }
      >
        <p>
          <strong>{row.account}</strong> ·{" "}
          <span className="font-mono text-xs">{row.key}</span>
        </p>
        {type === "change" &&
          (canSubmit ? (
            <div className="grid gap-1">
              <label htmlFor="change-plan">Paket baru</label>
              <Combobox
                id="change-plan"
                name="plan"
                required
                options={planOptions.filter(
                  (option) => option.value !== row.planId,
                )}
              />
            </div>
          ) : (
            <p>Belum ada paket lain yang aktif.</p>
          ))}
        {type === "invoice" && (
          <p>
            {hasPending
              ? "Akun ini sudah memiliki tagihan yang menunggu pembayaran."
              : "Nominal tagihan: " + money(row.value)}
          </p>
        )}
        {type === "renew" && (
          <p>
            {canRenew && currentPlan
              ? "Berlaku sampai " +
                dateLabel(addMonths(row.expires, currentPlan.months))
              : "Perpanjangan belum tersedia untuk status lisensi ini."}
          </p>
        )}
      </AdminFormDialog>
    );
  }

  if (panel.type === "reset" || panel.type === "blacklist") {
    const device = data.devices.find((item) => item.id === panel.deviceId);
    const bulk = panel.deviceId === undefined;
    const blacklist = panel.type === "blacklist";
    if (!bulk && !device) return null;
    return (
      <AdminFormDialog
        title={
          blacklist
            ? "Blacklist Perangkat"
            : bulk
              ? "Reset Semua Perangkat"
              : "Reset Perangkat"
        }
        close={close}
        action={blacklist ? "Blacklist" : "Reset"}
        destructive
        submit={() => {
          finish(
            (previous) => ({
              ...previous,
              devices: previous.devices.map((item) =>
                (bulk && item.state === "active") || item.id === device?.id
                  ? { ...item, state: blacklist ? "blacklist" : "revoked" }
                  : item,
              ),
              licenses: previous.licenses.map((item) =>
                bulk
                  ? { ...item, used: 0 }
                  : item.key === device?.key && device.state === "active"
                    ? { ...item, used: Math.max(0, item.used - 1) }
                    : item,
              ),
            }),
            blacklist ? "Perangkat demo diblokir." : "Perangkat demo direset.",
          );
        }}
      >
        <p>
          {bulk
            ? "Cabut seluruh aktivasi perangkat dan kosongkan kuota terpakai dalam pratinjau?"
            : (blacklist ? "Blokir " : "Cabut aktivasi ") +
              device?.os +
              " pada lisensi " +
              device?.key +
              "?"}
        </p>
        {blacklist && (
          <p className="text-slate-600">
            Aksi owner. Perangkat yang diblokir tidak dapat mengaktifkan lisensi
            kembali.
          </p>
        )}
      </AdminFormDialog>
    );
  }

  return null;
}
