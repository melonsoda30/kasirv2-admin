import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  catalogKey,
  writeCatalog,
  type Product,
  type ProductPlan,
} from "../../../state/product-api";

export type CatalogTarget =
  | { kind: "product"; product?: Product }
  | { kind: "plan"; productId: number }
  | { kind: "plan"; id: number };

export type PlanDraft = {
  product_id: number;
  code: string;
  name: string;
  price: number;
  duration_months: number;
  billing_cycle: "monthly" | "yearly";
  user_limit: number;
  features: string;
  badge: string;
  sort_order: number;
  status: "active" | "noactive";
};

export const catalogStatuses = [
  { value: "active", label: "Aktif" },
  { value: "noactive", label: "Nonaktif" },
];

export function field(form: FormData, name: string) {
  return String(form.get(name) ?? "");
}

export function featureText(plan?: ProductPlan) {
  return Array.isArray(plan?.features)
    ? plan.features.join("\n")
    : (plan?.features ?? "");
}

export function useCatalogWrite(close: () => void) {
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
