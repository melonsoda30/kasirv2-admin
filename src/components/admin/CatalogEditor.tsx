import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { money } from "../../data";
import { AdminApiError } from "../../state/admin-api";
import {
  catalogKey,
  planDetailQuery,
  planDuration,
  writeCatalog,
  type Product,
  type ProductPlan,
} from "../../state/product-api";
import { Button } from "../ui/button";
import { Combobox } from "../ui/combobox";
import { Skeleton } from "../ui/skeleton";
import { AdminFormDialog } from "./AdminFormDialog";
import { Drawer } from "./Drawer";
import { catalogPlanFormSchema, productFormSchema } from "./admin-form-schemas";

export type CatalogTarget =
  | { kind: "product"; product?: Product }
  | { kind: "plan"; productId: number }
  | { kind: "plan"; id: number };

const statuses = [
  { value: "active", label: "Aktif" },
  { value: "noactive", label: "Nonaktif" },
];

function field(form: FormData, name: string) {
  return String(form.get(name) ?? "");
}

function statusField(value?: string) {
  return (
    <label htmlFor="catalog-editor-status">
      Status
      <Combobox
        id="catalog-editor-status"
        name="status"
        options={statuses}
        defaultValue={value ?? "active"}
        required
      />
    </label>
  );
}

export function CatalogEditor({
  target,
  products,
  canManage,
  close,
}: {
  target: CatalogTarget;
  products: Product[];
  canManage: boolean;
  close: () => void;
}) {
  if (target.kind === "plan" && "id" in target) {
    return (
      <ExistingPlan
        id={target.id}
        products={products}
        canManage={canManage}
        close={close}
      />
    );
  }
  if (!canManage) return null;
  return target.kind === "product" ? (
    <ProductEditor product={target.product} close={close} />
  ) : (
    <PlanEditor
      products={products}
      productId={target.productId}
      close={close}
    />
  );
}

function useCatalogWrite(close: () => void) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      action,
      body,
    }: {
      action: Parameters<typeof writeCatalog>[0];
      body: Parameters<typeof writeCatalog>[1];
    }) => writeCatalog(action, body),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: catalogKey });
      void client.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      close();
    },
  });
}

function ProductEditor({
  product,
  close,
}: {
  product?: Product;
  close: () => void;
}) {
  const save = useCatalogWrite(close);
  return (
    <AdminFormDialog
      title={product ? "Edit Produk" : "Tambah Produk"}
      close={close}
      schema={productFormSchema}
      pending={save.isPending}
      error={save.error ?? undefined}
      submit={(form) =>
        save.mutate({
          action: "save_product",
          body: {
            ...(product && { id: product.id }),
            code: field(form, "code").trim() || "PROD",
            name: field(form, "name").trim(),
            description: field(form, "description"),
            status: field(form, "status") || "active",
          },
        })
      }
    >
      <label>
        Nama produk
        <input
          name="name"
          required
          maxLength={200}
          defaultValue={product?.name}
        />
      </label>
      <label>
        Kode produk
        <input
          name="code"
          pattern={"[A-Za-z0-9\\-]+"}
          title="Huruf, angka, atau strip"
          defaultValue={product?.code}
          placeholder="PROD"
        />
      </label>
      <label>
        Deskripsi
        <textarea
          name="description"
          rows={4}
          maxLength={2000}
          defaultValue={product?.description ?? ""}
        />
      </label>
      {statusField(product?.status)}
    </AdminFormDialog>
  );
}

function ExistingPlan({
  id,
  products,
  canManage,
  close,
}: {
  id: number;
  products: Product[];
  canManage: boolean;
  close: () => void;
}) {
  const result = useQuery(planDetailQuery(id));
  const DetailPanel = canManage ? AdminFormDialog : Drawer;
  if (result.isPending)
    return (
      <DetailPanel title="Detail Paket" close={close}>
        <div role="status" className="grid gap-3">
          <span className="sr-only">Memuat detail paket</span>
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
          <Skeleton className="h-24" />
        </div>
      </DetailPanel>
    );
  if (result.isError)
    return (
      <DetailPanel
        title="Detail Paket"
        close={close}
        error={result.error}
      >
        <Button
          type="button"
          variant="outline"
          onClick={() => void result.refetch()}
          disabled={result.isFetching}
        >
          Coba lagi
        </Button>
      </DetailPanel>
    );
  const plan = result.data;
  if (canManage)
    return (
      <PlanEditor
        plan={plan}
        products={products}
        productId={plan.product_id}
        close={close}
      />
    );

  const fields = [
    ["Produk", plan.product_name],
    ["Kode", plan.code],
    ["Harga per akun", plan.price_text || money(plan.price)],
    ["Durasi", planDuration(plan) + " bulan"],
    ["Batas perangkat", plan.device_limit],
    ["Kuota akun owner", plan.user_limit],
    ["Status", plan.status === "active" ? "Aktif" : "Nonaktif"],
    ["Label", plan.badge],
  ];
  const features = featureText(plan)
    .split(/\r?\n/)
    .filter((line) => line.trim());
  return (
    <Drawer title={plan.name} close={close}>
      <dl className="grid gap-3 text-sm">
        {fields.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-slate-500">{label}</dt>
            <dd className="text-right font-medium">{value || "—"}</dd>
          </div>
        ))}
      </dl>
      {features.length > 0 && (
        <section className="space-y-2 text-sm">
          <h3 className="font-medium">Fitur</h3>
          <ul className="list-disc space-y-1 pl-5">
            {features.map((feature, index) => (
              <li key={index}>{feature}</li>
            ))}
          </ul>
        </section>
      )}
    </Drawer>
  );
}

function featureText(plan?: ProductPlan) {
  return Array.isArray(plan?.features)
    ? plan.features.join("\n")
    : (plan?.features ?? "");
}

function PlanEditor({
  plan,
  products,
  productId,
  close,
}: {
  plan?: ProductPlan;
  products: Product[];
  productId: number;
  close: () => void;
}) {
  const save = useCatalogWrite(close);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const options = products.map((product) => ({
    value: String(product.id),
    label: product.name,
  }));
  if (plan && !options.some(({ value }) => value === String(plan.product_id))) {
    options.push({ value: String(plan.product_id), label: plan.product_name });
  }

  if (plan && confirmDelete) {
    const inUse =
      save.error instanceof AdminApiError && save.error.status === 409;
    return (
      <AdminFormDialog
        key="delete"
        title="Hapus Paket"
        close={() => {
          save.reset();
          setConfirmDelete(false);
        }}
        action="Hapus Paket"
        destructive
        pending={save.isPending}
        error={save.error ?? undefined}
        submit={
          inUse
            ? undefined
            : () =>
                save.mutate({ action: "delete_plan", body: { id: plan.id } })
        }
      >
        <p className="text-sm">
          {inUse
            ? "Paket ini sudah digunakan. Ubah status menjadi Nonaktif untuk mempertahankan riwayat lisensi."
            : "Hapus paket " + plan.name + " secara permanen?"}
        </p>
      </AdminFormDialog>
    );
  }

  function submit(form: FormData) {
    const duration = Number(field(form, "duration_months"));
    save.mutate({
      action: "save_plan",
      body: {
        ...(plan && { id: plan.id }),
        product_id: Number(field(form, "product_id")),
        code: field(form, "code"),
        name: field(form, "name").trim(),
        price: Number(field(form, "price")),
        duration_months: duration,
        billing_cycle: duration === 12 ? "yearly" : "monthly",
        device_limit: Number(field(form, "device_limit")),
        user_limit: Number(field(form, "user_limit")),
        features: field(form, "features"),
        badge: field(form, "badge"),
        sort_order: Number(field(form, "sort_order")),
        status: field(form, "status") || "active",
      },
    });
  }

  return (
    <AdminFormDialog
      key="editor"
      title={plan ? "Edit Paket" : "Tambah Paket"}
      close={close}
      submit={submit}
      schema={catalogPlanFormSchema}
      pending={save.isPending}
        error={save.error ?? undefined}
      footerStart={
        plan && (
          <Button
            type="button"
            variant="destructive"
            disabled={save.isPending}
            onClick={() => {
              save.reset();
              setConfirmDelete(true);
            }}
          >
            Hapus Paket
          </Button>
        )
      }
    >
      <label htmlFor="catalog-editor-product">
        Produk
        <Combobox
          id="catalog-editor-product"
          name="product_id"
          options={options}
          defaultValue={productId ? String(productId) : options[0]?.value}
          required
        />
      </label>
      <label>
        Nama paket
        <input name="name" required maxLength={100} defaultValue={plan?.name} />
      </label>
      <label>
        Kode paket
        <input name="code" defaultValue={plan?.code} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label>
          Harga per akun
          <input
            name="price"
            type="number"
            min={0}
            step="0.01"
            required
            defaultValue={plan?.price ?? 0}
          />
        </label>
        <label>
          Durasi (bulan)
          <input
            name="duration_months"
            type="number"
            min={1}
            max={120}
            required
            defaultValue={plan ? planDuration(plan) : 1}
          />
        </label>
        <label>
          Batas perangkat
          <input
            name="device_limit"
            type="number"
            min={1}
            required
            defaultValue={plan?.device_limit ?? 1}
          />
        </label>
        <label>
          Kuota akun owner
          <input
            name="user_limit"
            type="number"
            min={1}
            required
            defaultValue={plan?.user_limit ?? 1}
          />
        </label>
        <label>
          Label paket
          <input name="badge" maxLength={30} defaultValue={plan?.badge ?? ""} />
        </label>
        <label>
          Urutan tampil
          <input
            name="sort_order"
            type="number"
            defaultValue={plan?.sort_order ?? 0}
          />
        </label>
      </div>
      <label>
        Fitur
        <textarea
          name="features"
          rows={5}
          placeholder="Satu fitur per baris, maksimal 20 fitur"
          defaultValue={featureText(plan)}
        />
      </label>
      {statusField(plan?.status)}
    </AdminFormDialog>
  );
}
