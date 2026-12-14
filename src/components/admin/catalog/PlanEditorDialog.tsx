import { useState } from "react";
import { AdminApiError } from "../../../state/admin-api";
import {
  planDuration,
  type Product,
  type ProductPlan,
} from "../../../state/product-api";
import { Button } from "../../ui/button";
import { Combobox } from "../../ui/combobox";
import { AdminFormDialog } from "../AdminFormDialog";
import { catalogPlanFormSchema } from "../admin-form-schemas";
import {
  catalogStatuses,
  featureText,
  field,
  useCatalogWrite,
  type PlanDraft,
} from "./catalog-utils";
import { PlanPreviewCard } from "./PlanPreviewCard";

export function PlanEditorDialog({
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
  const [draft, setDraft] = useState<PlanDraft | null>(null);
  const [previewing, setPreviewing] = useState(false);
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

  if (previewing && draft) {
    const selectedProductName =
      options.find(({ value }) => value === String(draft.product_id))?.label ??
      plan?.product_name ??
      "—";

    return (
      <AdminFormDialog
        key="preview"
        title={plan ? "Preview Edit Paket" : "Preview Tambah Paket"}
        close={close}
        action="Simpan"
        pending={save.isPending}
        error={save.error ?? undefined}
        submit={() =>
          save.mutate({
            action: "save_plan",
            body: {
              ...(plan && { id: plan.id }),
              ...draft,
            },
          })
        }
        footerStart={
          <Button
            type="button"
            variant="outline"
            disabled={save.isPending}
            onClick={() => {
              save.reset();
              setPreviewing(false);
            }}
          >
            Kembali
          </Button>
        }
      >
        <PlanPreviewCard draft={draft} productName={selectedProductName} />
      </AdminFormDialog>
    );
  }

  function openPreview(form: FormData) {
    const duration = Number(field(form, "duration_months"));
    const statusValue = field(form, "status");
    const rawUserLimit = field(form, "user_limit").trim();
    setDraft({
      product_id: Number(field(form, "product_id")),
      code: field(form, "code"),
      name: field(form, "name").trim(),
      price: Number(field(form, "price")),
      duration_months: duration,
      billing_cycle: duration === 12 ? "yearly" : "monthly",
      user_limit: rawUserLimit ? Number(rawUserLimit) : (plan?.user_limit ?? 1),
      features: field(form, "features"),
      badge: field(form, "badge"),
      sort_order: Number(field(form, "sort_order") || 0),
      status: statusValue === "noactive" ? "noactive" : "active",
    });
    save.reset();
    setPreviewing(true);
  }

  return (
    <AdminFormDialog
      key="editor"
      title={plan ? "Edit Paket" : "Tambah Paket"}
      close={close}
      action="Preview"
      submit={openPreview}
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
        <span>
          Produk{" "}
          <span className="text-red-600" aria-hidden="true">
            *
          </span>
        </span>
        <Combobox
          id="catalog-editor-product"
          name="product_id"
          options={options}
          defaultValue={
            draft
              ? String(draft.product_id)
              : productId
                ? String(productId)
                : options[0]?.value
          }
          required
        />
      </label>
      <label>
        <span>
          Nama paket{" "}
          <span className="text-red-600" aria-hidden="true">
            *
          </span>
        </span>
        <input
          name="name"
          required
          maxLength={100}
          defaultValue={draft?.name ?? plan?.name}
        />
      </label>
      <label>
        Kode paket
        <input name="code" defaultValue={draft?.code ?? plan?.code} />
      </label>
      <div className="grid grid-cols-2 gap-4">
        <label>
          <span>
            Harga per akun{" "}
            <span className="text-red-600" aria-hidden="true">
              *
            </span>
          </span>
          <input
            name="price"
            type="number"
            min={0}
            step="0.01"
            required
            defaultValue={draft?.price ?? plan?.price ?? 0}
          />
        </label>
        <label>
          <span>
            Durasi (bulan){" "}
            <span className="text-red-600" aria-hidden="true">
              *
            </span>
          </span>
          <input
            name="duration_months"
            type="number"
            min={1}
            max={120}
            required
            defaultValue={
              draft?.duration_months ?? (plan ? planDuration(plan) : 1)
            }
          />
        </label>
        <label>
          Label paket
          <input
            name="badge"
            maxLength={30}
            defaultValue={draft?.badge ?? plan?.badge ?? ""}
          />
        </label>
        <label>
          Urutan tampil
          <input
            name="sort_order"
            type="number"
            defaultValue={draft?.sort_order ?? plan?.sort_order ?? 0}
          />
        </label>
      </div>
      <label>
        Fitur
        <textarea
          name="features"
          rows={5}
          placeholder="Satu fitur per baris, maksimal 20 fitur"
          defaultValue={draft?.features ?? featureText(plan)}
        />
      </label>
      <label htmlFor="catalog-editor-status">
        <span>
          Status{" "}
          <span className="text-red-600" aria-hidden="true">
            *
          </span>
        </span>
        <Combobox
          id="catalog-editor-status"
          name="status"
          options={catalogStatuses}
          defaultValue={draft?.status ?? plan?.status ?? "active"}
          required
        />
      </label>
    </AdminFormDialog>
  );
}
