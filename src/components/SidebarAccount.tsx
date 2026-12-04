import { Bell, ChevronsUpDown, CreditCard, LogOut, UserRound } from 'lucide-react'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from './ui/dropdown-menu'
import { SidebarFooter, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from './ui/sidebar'
import { useSidebar } from './ui/sidebar-context'
import { adminRoleLabel, type AdminIdentity } from '../state/auth-session'

function AccountIdentity({ admin }: { admin: AdminIdentity }) {
  const initials = admin.fullname.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
  return <>
    <span className="user-avatar" aria-hidden="true">{initials}</span>
    <span className="sidebar-account-details">
      <strong>{admin.fullname}</strong>
      <span>{adminRoleLabel(admin.role)}</span>
    </span>
  </>
}

export function SidebarAccount({ admin, onProfile, onBilling, onNotifications, onSignOut }: {
  admin: AdminIdentity
  onProfile: () => void
  onBilling: () => void
  onNotifications: () => void
  onSignOut: () => void
}) {
  const { isMobile } = useSidebar()

  return <SidebarFooter>
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton type="button" size="lg" className="sidebar-account-trigger" aria-label={'Menu akun ' + admin.fullname}>
              <AccountIdentity admin={admin} />
              <ChevronsUpDown className="sidebar-account-chevron" aria-hidden="true" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="sidebar-account-menu" side={isMobile ? 'top' : 'right'} align="end" sideOffset={isMobile ? 6 : 12}>
            <DropdownMenuLabel className="sidebar-account-label"><AccountIdentity admin={admin} /></DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onSelect={onProfile}><UserRound aria-hidden="true" />Profil</DropdownMenuItem>
              <DropdownMenuItem onSelect={onBilling}><CreditCard aria-hidden="true" />Tagihan tertunda</DropdownMenuItem>
              <DropdownMenuItem onSelect={onNotifications}><Bell aria-hidden="true" />Notifikasi</DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={onSignOut}><LogOut aria-hidden="true" />Keluar</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  </SidebarFooter>
}
