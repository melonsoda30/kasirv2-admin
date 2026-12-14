import type { Product } from "../../../state/product-api";
import { Combobox } from "../../ui/combobox";
import { AdminFormDialog } from "../AdminFormDialog";
import { productFormSchema } from "../admin-form-schemas";
import { catalogStatuses, field, useCatalogWrite } from "./catalog-utils";

export function ProductEditorDialog({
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
        <span>
          Nama produk{" "}
          <span className="text-red-600" aria-hidden="true">
            *
          </span>
        </span>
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
          defaultValue={product?.status ?? "active"}
          required
        />
      </label>
    </AdminFormDialog>
  );
}
