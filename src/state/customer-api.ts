import { queryOptions } from '@tanstack/react-query'
import type { CustomerStatusFilter } from '../customers'
import { AdminApiError, adminRequest } from './admin-api'
import type { CustomerFilters } from './customer-filters'

export const defaultCustomerPageSize = 25
export const customersKey = ['admin', 'customers'] as const
export const customerDetailKey = ['admin', 'customer-detail'] as const

export type CustomerStatus = Exclude<CustomerStatusFilter, 'all'>

export type Customer = {
  id: number
  customer_code: string
  company_name: string
  pic_name: string | null
  email: string | null
  phone: string | null
  npwp?: string | null
  address?: string | null
  city: string | null
  province?: string | null
  joined_at: string | null
  status: CustomerStatus
  notes?: string | null
  license_total: number
  license_active: number
  license_pending?: number
  staff_count?: number
  total_paid: number
  total_paid_text: string
}

export type SaveCustomerInput = {
  id?: number
  company_name: string
  pic_name?: string
  email?: string
  phone?: string
  npwp?: string
  address?: string
  city?: string
  province?: string
  joined_at?: string
  status?: CustomerStatus
  notes?: string
}

export function saveCustomer(body: SaveCustomerInput) {
  return adminRequest<{ id: number; customer_code?: string }>('customer', 'save_customer', { body })
}

export function deleteCustomer(id: number) {
  return adminRequest<unknown>('customer', 'delete_customer', { body: { id } })
}

type CustomerPageMeta = {
  page: number
  per_page: number
  total: number
  total_pages: number
  q: string
  status: CustomerStatusFilter
}

export type CustomerLicense = {
  id: number
  license_key: string
  product: string
  plan: string
  account_name: string | null
  account_role_label: string
  expires_at: string | null
  status_label: string
}

export type CustomerPayment = {
  id: number
  invoice_no: string
  license_key: string
  amount: number
  amount_text: string
  method: string | null
  status: string
  period_start: string | null
  period_end: string | null
  paid_at: string | null
}

export type CustomerDetailData = {
  customer: Customer
  licenses: CustomerLicense[]
  payments: CustomerPayment[]
  activity: {
    id: number
    title: string
    detail: string | null
    actor_name: string | null
    created_at: string
  }[]
}

export function customerDetailQuery(id: number) {
  return queryOptions({
    queryKey: [...customerDetailKey, id] as const,
    queryFn: async ({ signal }) => {
      const { data } = await adminRequest<CustomerDetailData>('customer', 'detail_customer', {
        params: { id: String(id) },
        signal,
      })
      if (!data?.customer || !Array.isArray(data.licenses) || !Array.isArray(data.payments) || !Array.isArray(data.activity)) {
        throw new AdminApiError('Respons detail pelanggan tidak lengkap.')
      }
      return data
    },
    staleTime: 30_000,
  })
}

export function listCustomers(q: string, status: CustomerStatusFilter, page: number, perPage = defaultCustomerPageSize, signal?: AbortSignal) {
  return adminRequest<Customer[], CustomerPageMeta>('customer', 'list_customer', {
    params: { q, status, page: String(page), per_page: String(perPage) },
    signal,
  })
}

export function customersQuery({ q, status, page, pageSize }: CustomerFilters) {
  return queryOptions({
    queryKey: [...customersKey, q, status, page, pageSize] as const,
    queryFn: async ({ signal }) => {
      const perPage = pageSize === 'all' ? 100 : pageSize
      async function loadPage(current: number) {
        const { data, meta } = await listCustomers(q, status, current, perPage, signal)
        if (!Array.isArray(data) || !meta || !Number.isInteger(meta.per_page) || meta.per_page < 1 ||
          !Number.isInteger(meta.total) || meta.total < 0) {
          throw new AdminApiError('Respons daftar pelanggan tidak lengkap.')
        }
        return { data, meta }
      }

      const first = await loadPage(page)
      if (pageSize !== 'all') return first

      const data = [...first.data]
      const pageCount = Math.ceil(first.meta.total / first.meta.per_page)
      for (let next = 2; next <= pageCount; next += 1) {
        const result = await loadPage(next)
        data.push(...result.data)
      }
      return {
        data,
        meta: { ...first.meta, page: 1, per_page: Math.max(1, data.length), total: data.length, total_pages: data.length ? 1 : 0 },
      }
    },
    staleTime: 30_000,
  })
}
