import { adminRoleLabel, type AdminIdentity } from '../../state/auth-session'
import { Drawer } from './Drawer'

export function ProfileDrawer({ admin, close }: { admin: AdminIdentity; close: () => void }) {
  return <Drawer title="Profil admin" close={close}>
    <dl className="grid gap-2.5 [&>div]:flex [&>div]:items-baseline [&>div]:justify-between [&>div]:gap-2 [&_dt]:text-slate-500 [&_dd]:min-w-0 [&_dd]:wrap-anywhere [&_dd]:text-right [&_dd]:font-semibold">
      <div><dt>Nama</dt><dd>{admin.fullname}</dd></div>
      <div><dt>Username</dt><dd>{admin.username}</dd></div>
      {admin.email && <div><dt>Email</dt><dd>{admin.email}</dd></div>}
      <div><dt>Peran</dt><dd>{adminRoleLabel(admin.role)}</dd></div>
    </dl>
  </Drawer>
}
