import { Link, useMatchRoute, useNavigate } from '@tanstack/react-router'
import { SidebarAccount } from './SidebarAccount'
import type { LucideIcon } from 'lucide-react'
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from './ui/sidebar'
import { useSidebar } from './ui/sidebar-context'
import { navigation } from '../navigation'
import { paths, type MenuPath } from '../routes'
import type { AdminIdentity } from '../state/auth-session'

function SidebarLink({ to, label, icon: MenuIcon }: { to: MenuPath; label: string; icon: LucideIcon }) {
  const matchRoute = useMatchRoute()
  const active = !!matchRoute({ to, fuzzy: to === paths.customers, includeSearch: false })
  const { setOpenMobile } = useSidebar()

  return <SidebarMenuButton asChild isActive={active} tooltip={label}>
    <Link to={to} aria-label={label} activeOptions={{ exact: to !== paths.customers, includeSearch: false }} onClick={() => setOpenMobile(false)}>
      <MenuIcon size={20} strokeWidth={1.8} aria-hidden="true" /><span className="group-data-[collapsible=icon]:hidden">{label}</span>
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
    <SidebarHeader className="p-4 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-0">
      <Link className="flex w-fit items-center gap-2.5 text-base font-bold text-white" to={paths.dashboard} aria-label="LicenseHub, Dashboard" onClick={() => setOpenMobile(false)}>
        <span className="inline-grid size-8 place-items-center rounded-lg bg-blue-600 text-[15px] font-bold text-white">L</span><span className="group-data-[collapsible=icon]:hidden">LicenseHub</span>
      </Link>
    </SidebarHeader>
    <SidebarContent>
      <nav id="licensehub-navigation" aria-label="Menu utama">
        {navigation.map(({ title, items }) => <SidebarGroup key={title}>
          <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">{title}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map(({ path, label, icon: MenuIcon }) => <SidebarMenuItem key={label}>
                {path ? <SidebarLink to={path} label={label} icon={MenuIcon} /> :
                  <SidebarMenuButton asChild aria-disabled="true" aria-label={label}>
                    <span className="flex items-center gap-2"><MenuIcon size={20} strokeWidth={1.8} aria-hidden="true" /><span>{label}</span></span>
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
