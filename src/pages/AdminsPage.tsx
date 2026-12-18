import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { EllipsisVertical, KeyRound, Pencil, Plus, Trash2 } from "lucide-react";
import { Badge, PageHeading, Table } from "../components/admin";
import {
  AdminAccountEditor,
  DeleteAdminDialog,
  ResetAdminPasswordDialog,
} from "../components/admin/AdminAccountDialogs";
import { ChangePasswordDialog } from "../components/admin/ChangePasswordDialog";
import { Button } from "../components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import { Skeleton } from "../components/ui/skeleton";
import { ErrorToast } from "../components/ui/sonner";
import { adminRoleLabel } from "../state/auth-session";
import {
  adminAccountsQuery,
  adminProfileQuery,
  type AdminAccount,
} from "../state/settings-api";

type AccountAction =
  | { type: "create" }
  | { type: "edit" | "password" | "delete"; account: AdminAccount };

export default function AdminsPage() {
  const [target, setTarget] = useState<AccountAction>();
  const profile = useQuery(adminProfileQuery);
  const isOwner = profile.data?.is_owner === true && !profile.isError;
  const accounts = useQuery({ ...adminAccountsQuery, enabled: isOwner });
  const loading = profile.isPending || (isOwner && accounts.isPending);
  const error = profile.error ?? (isOwner ? accounts.error : null);

  const columns: ColumnDef<AdminAccount>[] = [
    {
      id: "name",
      header: "Nama",
      accessorFn: (account) => account.fullname || "—",
    },
    {
      id: "username",
      header: "Username",
      accessorFn: (account) => account.username || "—",
    },
    {
      id: "email",
      header: "Email",
      accessorFn: (account) => account.email || "—",
    },
    {
      id: "phone",
      header: "Telepon",
      accessorFn: (account) => account.phone || "—",
    },
    {
      id: "role",
      header: "Peran",
      accessorFn: (account) => adminRoleLabel(account.role),
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row: { original } }) => (
        <Badge
          status={original.status === "active" ? "active" : "inactive"}
          label={original.status === "active" ? "Aktif" : "Nonaktif"}
        />
      ),
    },
    // {
    //   id: "lastLogin",
    //   header: "Login Terakhir",
    //   accessorFn: (account) => dateTimeLabel(account.last_login_at),
    // },

    {
      id: "actions",
      header: "Aksi",
      cell: ({ row: { original: account } }) => (
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={"Aksi " + account.username}
            >
              <EllipsisVertical aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onSelect={() => setTarget({ type: "edit", account })}
            >
              <Pencil aria-hidden="true" /> Edit Admin
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => setTarget({ type: "password", account })}
            >
              <KeyRound aria-hidden="true" /> Ganti Password
            </DropdownMenuItem>
            {account.id !== profile.data?.id && (
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => setTarget({ type: "delete", account })}
              >
                <Trash2 aria-hidden="true" /> Hapus Admin
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <>
      <PageHeading
        title="Admin"
        subtitle="Kelola akun yang dapat mengakses dashboard"
      >
        {isOwner && (
          <Button type="button" onClick={() => setTarget({ type: "create" })}>
            <Plus aria-hidden="true" /> Tambah Admin
          </Button>
        )}
      </PageHeading>
      {profile.isPending && (
        <div
          className="grid gap-4 rounded-2xl border border-slate-200/70 bg-white p-6"
          role="status"
        >
          <span className="sr-only">Memuat daftar admin</span>
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-9" />
          ))}
        </div>
      )}
      {error && (
        <>
          <ErrorToast error={error} title={profile.isError ? "Profil gagal dimuat." : "Daftar admin gagal dimuat."} />
          <Button
            variant="outline"
            disabled={profile.isFetching || accounts.isFetching}
            onClick={() =>
              void (profile.isError ? profile.refetch() : accounts.refetch())
            }
          >
            Coba lagi
          </Button>
        </>
      )}
      {!loading && !error && !isOwner && (
        <p className="rounded-2xl border border-slate-200/70 bg-white p-6 text-sm text-slate-600">
          Daftar admin hanya tersedia untuk pemilik.
        </p>
      )}
      {isOwner && !error && (
        <Table
          data={accounts.data ?? []}
          columns={columns}
          getRowId={(account) => account.id}
          loading={accounts.isPending}
          loadingRows={3}
          loadingLabel="Memuat daftar admin"
          emptyMessage="Belum ada akun admin."
        />
      )}
      {isOwner && target?.type === "create" && (
        <AdminAccountEditor self={false} close={() => setTarget(undefined)} />
      )}
      {isOwner && target?.type === "edit" && (
        <AdminAccountEditor
          account={target.account}
          self={target.account.id === profile.data?.id}
          close={() => setTarget(undefined)}
        />
      )}
      {isOwner &&
        target?.type === "password" &&
        (target.account.id === profile.data?.id ? (
          <ChangePasswordDialog close={() => setTarget(undefined)} />
        ) : (
          <ResetAdminPasswordDialog
            account={target.account}
            close={() => setTarget(undefined)}
          />
        ))}
      {isOwner &&
        target?.type === "delete" &&
        target.account.id !== profile.data?.id && (
          <DeleteAdminDialog
            account={target.account}
            close={() => setTarget(undefined)}
          />
        )}
    </>
  );
}
