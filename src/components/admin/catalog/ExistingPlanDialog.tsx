import { useQuery } from "@tanstack/react-query";
import { money } from "../../../data";
import {
  planDetailQuery,
  planDuration,
  type Product,
} from "../../../state/product-api";
import { Button } from "../../ui/button";
import { Skeleton } from "../../ui/skeleton";
import { AdminFormDialog } from "../AdminFormDialog";
import { Drawer } from "../Drawer";
import { featureText } from "./catalog-utils";
import { PlanEditorDialog } from "./PlanEditorDialog";

export function ExistingPlanDialog({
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
        <div role="status" className="grid gap-4">
          <span className="sr-only">Memuat detail paket</span>
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
          <Skeleton className="h-24" />
        </div>
      </DetailPanel>
    );
  if (result.isError)
    return (
      <DetailPanel title="Detail Paket" close={close} error={result.error}>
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
      <PlanEditorDialog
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
    ["Kuota akun owner", plan.user_limit],
    ["Status", plan.status === "active" ? "Aktif" : "Nonaktif"],
    ["Label", plan.badge],
  ];
  const features = featureText(plan)
    .split(/\r?\n/)
    .filter((line) => line.trim());
  return (
    <Drawer title={plan.name} close={close}>
      <dl className="grid gap-4 text-sm">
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
          <ul className="list-disc space-y-2 pl-6">
            {features.map((feature, index) => (
              <li key={index}>{feature}</li>
            ))}
          </ul>
        </section>
      )}
    </Drawer>
  );
}
