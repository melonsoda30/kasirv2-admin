import { isCustomerStatusFilter, type CustomerStatusFilter } from "../customers";

export const customerPageSizes = [10, 20, 50, 100, "all"] as const;
export type CustomerPageSize = (typeof customerPageSizes)[number];
export type CustomerFilters = {
  q: string;
  status: CustomerStatusFilter;
  pageSize: CustomerPageSize;
  page: number;
};

export const defaultCustomerFilters: CustomerFilters = {
  q: "",
  status: "all",
  pageSize: 10,
  page: 1,
};

const storageKey = "admin.customer-filters";

export function readCustomerFilters(): CustomerFilters {
  try {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return defaultCustomerFilters;

    const { q, status, pageSize, page } = JSON.parse(saved) as Partial<CustomerFilters>;
    const size = customerPageSizes.find((option) => option === pageSize) ?? defaultCustomerFilters.pageSize;
    return {
      q: typeof q === "string" ? q : defaultCustomerFilters.q,
      status: isCustomerStatusFilter(status) ? status : defaultCustomerFilters.status,
      pageSize: size,
      page: size !== "all" && typeof page === "number" && Number.isSafeInteger(page) && page > 0 ? page : 1,
    };
  } catch {
    return defaultCustomerFilters;
  }
}

export function saveCustomerFilters(filters: CustomerFilters) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(filters));
  } catch {
    // Filtering still works when browser storage is unavailable.
  }
}
