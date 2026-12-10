import { initialInvoices, initialLicenses, initialPlans, type Invoice, type License, type Plan } from '../data'

export type DemoData = { licenses: License[]; plans: Plan[]; invoices: Invoice[] }

const storageKey = 'licensehub-demo-v1'
const seed: DemoData = { licenses: initialLicenses, plans: initialPlans, invoices: initialInvoices }

export function readDemoData(): DemoData {
  try {
    const cached = localStorage.getItem(storageKey)
    if (cached) {
      const { licenses, plans, invoices } = JSON.parse(cached) as DemoData
      if ([licenses, plans, invoices].every(Array.isArray)) {
        return {
          licenses: licenses.map((license: License & { used?: number; limit?: number }) => {
            delete license.used
            delete license.limit
            return license
          }),
          plans: plans.map((plan: Plan & { devices?: number }) => {
            delete plan.devices
            return plan
          }),
          invoices,
        }
      }
    }
  } catch { /* The demo also works without browser storage. */ }
  return seed
}

export function saveDemoData(data: DemoData) {
  try { localStorage.setItem(storageKey, JSON.stringify(data)) } catch { /* Persistence is optional in the demo. */ }
}
