import { useQuery } from "@tanstack/react-query";
import { PageHeading } from "../components/admin";
import { Button } from "../components/ui/button";
import { Skeleton } from "../components/ui/skeleton";
import { ErrorToast } from "../components/ui/sonner";
import { dateTimeLabel } from "../data";
import { adminRoleLabel } from "../state/auth-session";
import { adminProfileQuery } from "../state/settings-api";

export default function ProfilePage() {
  const profile = useQuery(adminProfileQuery);
  const admin = profile.data;
  const fields = admin ? [
    ["Nama lengkap", admin.fullname],
    ["Username", admin.username],
    ["ID admin", admin.id],
    ["Peran", adminRoleLabel(admin.role)],
    ["Email", admin.email],
    ["Telepon", admin.phone],
    ["Login terakhir", dateTimeLabel(admin.last_login_at)],
  ] : [];

  return (
    <>
      <PageHeading title="Profil" subtitle="Informasi akun admin yang sedang digunakan" />
      <section className="max-w-3xl rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        {profile.isPending && (
          <div className="grid gap-3" role="status">
            <span className="sr-only">Memuat profil admin</span>
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-5 w-full max-w-xs" />
            <Skeleton className="h-5 w-full max-w-xs" />
          </div>
        )}
        {profile.isError && (
          <>
            <ErrorToast error={profile.error} title="Profil gagal dimuat." />
            <Button variant="outline" disabled={profile.isFetching} onClick={() => void profile.refetch()}>
              Coba lagi
            </Button>
          </>
        )}
        {!profile.isError && admin && (
          <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {fields.map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-sm text-slate-500">{label}</dt>
                <dd className="mt-0.5 font-medium wrap-anywhere">{value || "—"}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>
    </>
  );
}
