import { queryOptions } from '@tanstack/react-query'
import { adminRequest, AdminApiError } from './admin-api'

export type ProductStatus = 'active' | 'noactive'

export type Product = {
  id: number
  code: string
  name: string
  description: string | null
  status: ProductStatus
  plan_count: number
}

export type ProductPlan = {
  id: number
  product_id: number
  product_name: string
  code: string
  name: string
  price: number
  price_text?: string
  billing_cycle: 'monthly' | 'yearly'
  duration_months?: number | null
  device_limit: number
  user_limit: number
  features: string[] | string | null
  badge: string | null
  sort_order: number
  status: ProductStatus
}

export type PlanListItem = ProductPlan & {
  price_per_month: number
  price_per_month_text: string
  sold_active: number
  sold_total: number
  mrr: number
  mrr_text: string
}

export const catalogKey = ['admin', 'catalog'] as const

async function list<T>(action: string, signal: AbortSignal, params?: Record<string, string>) {
  const { data } = await adminRequest<T[]>('product', action, { params, signal })
  if (!Array.isArray(data)) throw new AdminApiError('Respons katalog tidak lengkap.')
  return data
}

export const productsQuery = queryOptions({
  queryKey: [...catalogKey, 'products'],
  queryFn: ({ signal }) => list<Product>('list_product', signal),
  staleTime: 30_000,
})

export const catalogPlansQuery = queryOptions({
  queryKey: [...catalogKey, 'plans'],
  queryFn: ({ signal }) => list<Pick<ProductPlan, 'id' | 'name' | 'product_name' | 'price' | 'status'>>('list_plan', signal),
  staleTime: 30_000,
})

export function plansQuery(productId: number) {
  return queryOptions({
    queryKey: [...catalogKey, 'plans', productId],
    queryFn: ({ signal }) => list<PlanListItem>('list_plan', signal, { product_id: String(productId) }),
    staleTime: 30_000,
  })
}

export function planDetailQuery(id: number) {
  return queryOptions({
    queryKey: [...catalogKey, 'plan', id],
    queryFn: async ({ signal }) => {
      const { data } = await adminRequest<ProductPlan>('product', 'detail_plan', {
        params: { id: String(id) }, signal,
      })
      if (!data || data.id !== id) throw new AdminApiError('Respons detail paket tidak lengkap.')
      return data
    },
  })
}

export function writeCatalog(
  action: 'save_product' | 'save_plan' | 'delete_plan',
  body: Record<string, string | number>,
) {
  return adminRequest('product', action, { body })
}

export function planDuration(plan: ProductPlan) {
  return plan.duration_months && plan.duration_months > 0
    ? plan.duration_months
    : plan.billing_cycle === 'yearly' ? 12 : 1
}
