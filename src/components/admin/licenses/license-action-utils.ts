import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { dashboardKey } from "../../../state/dashboard-api";
import {
  licenseListKey,
  type LicenseListItem,
} from "../../../state/license-api";
import {
  catalogKey,
  plansQuery,
  productsQuery,
} from "../../../state/product-api";

export type LicenseMutationAction = "edit" | "renew" | "status";

export type LicenseDialogProps = {
  license: LicenseListItem;
  close: () => void;
};

export function field(form: FormData, name: string) {
  return String(form.get(name) ?? "");
}

export function useLicenseMutation<T, R>(
  license: LicenseListItem,
  mutationFn: (input: T) => Promise<R>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: licenseListKey });
      void queryClient.invalidateQueries({ queryKey: dashboardKey });
      void queryClient.invalidateQueries({ queryKey: catalogKey });
      void queryClient.invalidateQueries({ queryKey: ["admin", "customers"] });
      if (license.customer_id) {
        void queryClient.invalidateQueries({
          queryKey: ["admin", "customer-detail", license.customer_id],
        });
      }
    },
  });
}

export function useLicensePlans(license: LicenseListItem, renewal: boolean) {
  const knownProductId = license.product_id || undefined;
  const products = useQuery({
    ...productsQuery,
    enabled: knownProductId === undefined,
  });
  const matchingProducts = products.data?.filter(
    (product) => product.name === license.product,
  );
  const productId =
    knownProductId ??
    (matchingProducts?.length === 1 ? matchingProducts[0].id : undefined);
  const plans = useQuery({
    ...plansQuery(productId ?? 0),
    enabled: productId !== undefined,
  });
  const productPlans =
    plans.data?.filter((plan) => plan.product_id === productId) ?? [];
  const currentPlan = productPlans.find((plan) =>
    license.plan_id
      ? plan.id === license.plan_id
      : plan.code === license.plan_code,
  );
  const currentAllowed = !renewal || currentPlan?.status !== "noactive";
  const choices = productPlans.filter(
    (plan) =>
      plan.id !== currentPlan?.id && (!renewal || plan.status === "active"),
  );
  const loading =
    (knownProductId === undefined && products.isPending) ||
    (productId !== undefined && plans.isPending);
  const error =
    (knownProductId === undefined ? products.error : null) ?? plans.error;
  const schema = z
    .string()
    .refine(
      (value) =>
        value === ""
          ? currentAllowed
          : choices.some((plan) => String(plan.id) === value),
      renewal
        ? "Pilih paket aktif dari produk yang sama."
        : "Pilih paket dari produk yang sama.",
    );
  return {
    currentPlan,
    choices,
    currentAllowed,
    schema,
    loading,
    error,
    unavailable: !loading && !error && productId === undefined,
    retry: () => {
      if (knownProductId === undefined && products.isError)
        void products.refetch();
      else if (productId !== undefined) void plans.refetch();
    },
  };
}
