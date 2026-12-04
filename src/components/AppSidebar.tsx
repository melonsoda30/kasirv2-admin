import { Link, useMatchRoute, useNavigate } from '@tanstack/react-router'
import { SidebarAccount } from './SidebarAccount'
import { Icon } from './admin/Icon'
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from './ui/sidebar'
import { useSidebar } from './ui/sidebar-context'
import { navigation } from '../navigation'
import { paths, type MenuPath } from '../routes'
import type { AdminIdentity } from '../state/auth-session'

function SidebarLink({ to, label, icon }: { to: MenuPath; label: string; icon: React.ComponentProps<typeof Icon>['name'] }) {
  const matchRoute = useMatchRoute()
  const active = !!matchRoute({ to, fuzzy: to === paths.customers, includeSearch: false })
  const { setOpenMobile } = useSidebar()

  return <SidebarMenuButton asChild isActive={active} tooltip={label}>
    <Link to={to} aria-label={label} activeOptions={{ exact: to !== paths.customers, includeSearch: false }} onClick={() => setOpenMobile(false)}>
      <Icon name={icon} size={20} /><span>{label}</span>
    </Link>
  </SidebarMenuButton>
}

export function AppSidebar({ admin, onProfile, onNotifications, onSignOut }: {
  admin: AdminIdentity
  onProfile: () => void
  onNotifications: () => void
  onSignOut: () => void
}) {
  const { setOpenMobile } = useSidebar()
  const navigate = useNavigate()

  return <Sidebar collapsible="icon">
    <SidebarHeader>
      <Link className="brand" to={paths.dashboard} aria-label="LicenseHub, Dashboard" onClick={() => setOpenMobile(false)}>
        <span className="brand-mark">L</span><span className="brand-name">LicenseHub</span>
      </Link>
    </SidebarHeader>
    <SidebarContent>
      <nav id="licensehub-navigation" aria-label="Menu utama">
        {navigation.map(({ title, items }) => <SidebarGroup key={title}>
          <SidebarGroupLabel>{title}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map(({ path, label, icon }) => <SidebarMenuItem key={label}>
                {path ? <SidebarLink to={path} label={label} icon={icon} /> :
                  <SidebarMenuButton asChild aria-disabled="true" aria-label={label}>
                    <span><Icon name={icon} size={20} /><span>{label}</span></span>
                  </SidebarMenuButton>}
              </SidebarMenuItem>)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>)}
      </nav>
    </SidebarContent>
    <SidebarAccount admin={admin} onProfile={onProfile} onBilling={() => void navigate({ to: paths.licenses, search: { status: 'pending' } })} onNotifications={onNotifications} onSignOut={onSignOut} />
  </Sidebar>
}
