import { initialDevices, initialInvoices, initialLicenses, initialPlans, type Device, type Invoice, type License, type Plan } from '../data'

export type DemoData = { licenses: License[]; plans: Plan[]; devices: Device[]; invoices: Invoice[] }

const storageKey = 'licensehub-demo-v1'
const seed: DemoData = { licenses: initialLicenses, plans: initialPlans, devices: initialDevices, invoices: initialInvoices }

export function readDemoData(): DemoData {
  try {
    const cached = localStorage.getItem(storageKey)
    if (cached) {
      const parsed = JSON.parse(cached) as DemoData
      if ([parsed.licenses, parsed.plans, parsed.devices, parsed.invoices].every(Array.isArray)) return parsed
    }
  } catch { /* The demo also works without browser storage. */ }
  return seed
}

export function saveDemoData(data: DemoData) {
  try { localStorage.setItem(storageKey, JSON.stringify(data)) } catch { /* Persistence is optional in the demo. */ }
}
