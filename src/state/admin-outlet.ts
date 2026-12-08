import { createContext, useContext } from 'react'
import type { DemoData } from './demo-data'
import type { Panel } from '../components/admin/AdminDrawer'

export type AdminOutlet = {
  data: DemoData
  openPanel: (panel: Panel) => void
  copy: (key: string, source?: HTMLElement) => void
  notify: (message: string, kind?: 'success' | 'info') => void
}

export const AdminOutletContext = createContext<AdminOutlet | null>(null)

export function useAdminOutlet() {
  const context = useContext(AdminOutletContext)
  if (!context) throw new Error('Admin pages require the admin layout.')
  return context
}
