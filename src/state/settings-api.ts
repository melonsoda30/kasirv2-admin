import { queryOptions } from "@tanstack/react-query";
import { AdminApiError, adminRequest } from "./admin-api";
import type { AdminIdentity } from "./auth-session";

export const adminRoles = ["owner", "support"] as const;
export const adminStatuses = ["active", "noactive"] as const;

export type AdminAccount = {
  id: string;
  username: string;
  fullname: string;
  email: string | null;
  phone: string | null;
  role: (typeof adminRoles)[number];
  status: (typeof adminStatuses)[number];
  last_login_at: string | null;
  created_at: string | null;
};

type AdminProfile = Omit<AdminIdentity, "email"> & {
  id: string;
  email: string | null;
  phone: string | null;
  last_login_at: string | null;
  is_owner: boolean;
};

export const settingsKey = ["admin", "settings"] as const;

export const adminProfileQuery = queryOptions({
  queryKey: [...settingsKey, "profile"],
  queryFn: async ({ signal }) => {
    const { data } = await adminRequest<AdminProfile>("settings", "profile", { signal });
    if (!data?.id || typeof data.is_owner !== "boolean") {
      throw new AdminApiError("Respons profil admin tidak lengkap.");
    }
    return data;
  },
  staleTime: 30_000,
});

export const adminAccountsQuery = queryOptions({
  queryKey: [...settingsKey, "accounts"],
  queryFn: async ({ signal }) => {
    const { data } = await adminRequest<AdminAccount[]>("settings", "list_admin", { signal });
    if (!Array.isArray(data)) {
      throw new AdminApiError("Respons daftar admin tidak lengkap.");
    }
    return data;
  },
  staleTime: 30_000,
});

export function changeAdminPassword(body: {
  current_password: string;
  new_password: string;
  confirm_password: string;
}) {
  return adminRequest<unknown>("settings", "change_password", { body });
}

export function saveAdminAccount(body: {
  id?: string;
  username: string;
  fullname: string;
  email: string;
  phone: string;
  role: AdminAccount["role"];
  status: AdminAccount["status"];
  password?: string;
}) {
  return adminRequest<unknown>("settings", "save_admin", { body });
}

export function deleteAdminAccount(id: string) {
  return adminRequest<unknown>("settings", "delete_admin", { body: { id } });
}
