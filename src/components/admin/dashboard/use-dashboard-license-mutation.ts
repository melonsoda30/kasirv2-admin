import { useMutation, useQueryClient } from "@tanstack/react-query";
import { dashboardKey } from "../../../state/dashboard-api";
import { licenseListKey } from "../../../state/license-api";
import { catalogKey } from "../../../state/product-api";

export function useDashboardLicenseMutation<T, R>(
  mutationFn: (variables: T) => Promise<R>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: dashboardKey });
      void queryClient.invalidateQueries({ queryKey: licenseListKey });
      void queryClient.invalidateQueries({ queryKey: catalogKey });
      void queryClient.invalidateQueries({ queryKey: ["admin", "customers"] });
    },
  });
}
