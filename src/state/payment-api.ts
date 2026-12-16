import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { AdminApiError, adminRequest } from './admin-api'
import type { PaymentSearch } from './route-search'

export const paymentListKey = ['admin', 'payments'] as const
export const paymentEventsKey = ['admin', 'payment-events'] as const
export const defaultPaymentPageSize = 25

export const paymentStatusFilters = [
  ['all', 'Semua status'],
  ['pending', 'Menunggu pembayaran'],
  ['paid', 'Lunas'],
  ['failed', 'Gagal'],
  ['refunded', 'Dikembalikan'],
  ['expired', 'Kedaluwarsa'],
] as const

export type PaymentFilter = (typeof paymentStatusFilters)[number][0]
export type PaymentStatus = Exclude<PaymentFilter, 'all'>

export const paymentEventStatusFilters = [
  ['all', 'Semua status'],
  ['received', 'Diterima'],
  ['processed', 'Diproses'],
  ['ignored', 'Diabaikan'],
  ['error', 'Error'],
] as const

export type PaymentEventFilter = (typeof paymentEventStatusFilters)[number][0]
export type PaymentEventStatus = Exclude<PaymentEventFilter, 'all'>

export type PaymentListItem = {
  id: number
  invoice_no: string
  license_id: number | null
  license_key: string | null
  customer_id: number | null
  company_name: string | null
  account_name: string | null
  account_role: string | null
  account_role_label: string | null
  license_status: string | null
  license_status_label: string | null
  amount: number
  amount_text?: string | null
  currency?: string | null
  method: string | null
  status: PaymentStatus
  period_start: string | null
  period_end: string | null
  paid_at: string | null
  gateway: string | null
  gateway_status: string | null
  payment_url: string | null
  expires_at: string | null
  created_at: string | null
  note?: string | null
}

export type PaymentListMeta = {
  page: number
  per_page: number
  total: number
  total_pages: number
}

export type PaymentListSummary = {
  all: number
  pending: number
  paid: number
  failed: number
  refunded: number
  expired?: number
  pending_amount: number
  pending_amount_text?: string | null
  paid_this_month: number
  paid_this_month_text?: string | null
}

export type PaymentEventItem = {
  id: number
  gateway: string | null
  event_id: string
  event_type: string
  payment_id: number | null
  status: PaymentEventStatus
  message: string | null
  created_at: string
}

export type PaymentDetailData = {
  payment: PaymentListItem
  events: PaymentEventItem[]
}

export type PaymentEventSearch = {
  payment_id?: number
  status?: PaymentEventStatus
  page?: number
  per_page?: number
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function paymentParams(search: PaymentSearch) {
  return {
    q: search.q?.trim() ?? '',
    status: search.status ?? 'all',
    customer_id: String(search.customer_id ?? 0),
    page: String(search.page ?? 1),
    per_page: String(search.per_page ?? defaultPaymentPageSize),
  }
}

async function listPayments(params: ReturnType<typeof paymentParams>, signal?: AbortSignal) {
  const { data, meta, summary } = await adminRequest<PaymentListItem[], PaymentListMeta, PaymentListSummary>(
    'payment',
    'list_payment',
    { params, signal },
  )
  if (
    !Array.isArray(data) ||
    !meta ||
    !summary ||
    !isCount(meta.page) ||
    meta.page < 1 ||
    !isCount(meta.per_page) ||
    meta.per_page < 5 ||
    meta.per_page > 100 ||
    !isCount(meta.total) ||
    !isCount(meta.total_pages) ||
    !isCount(summary.all)
  ) {
    throw new AdminApiError('Respons daftar pembayaran tidak lengkap.')
  }
  return { data, meta, summary }
}

export function paymentsQuery(search: PaymentSearch) {
  const params = paymentParams(search)
  return queryOptions({
    queryKey: [...paymentListKey, params] as const,
    queryFn: ({ signal }) => listPayments(params, signal),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })
}

type RawPaymentDetail =
  | {
      payment?: PaymentListItem
      events?: PaymentEventItem[]
      payment_event?: PaymentEventItem[]
      payment_events?: PaymentEventItem[]
    }
  | (PaymentListItem & {
      events?: PaymentEventItem[]
      payment_event?: PaymentEventItem[]
      payment_events?: PaymentEventItem[]
    })

export function paymentDetailQuery(id: number) {
  return queryOptions({
    queryKey: [...paymentListKey, 'detail', id] as const,
    queryFn: async ({ signal }): Promise<PaymentDetailData> => {
      const { data } = await adminRequest<RawPaymentDetail>('payment', 'detail_payment', {
        params: { id: String(id) },
        signal,
      })
      if (!data || typeof data !== 'object') {
        throw new AdminApiError('Respons detail pembayaran tidak lengkap.')
      }
      const payment = 'payment' in data && data.payment ? data.payment : ('invoice_no' in data ? data : null)
      if (!payment) {
        throw new AdminApiError('Respons detail pembayaran tidak lengkap.')
      }
      const rawEvents = data.events ?? data.payment_event ?? data.payment_events
      return {
        payment,
        events: Array.isArray(rawEvents) ? rawEvents : [],
      }
    },
    staleTime: 15_000,
  })
}

export function paymentEventsQuery(search: PaymentEventSearch) {
  const params: Record<string, string> = {
    page: String(search.page ?? 1),
    per_page: String(search.per_page ?? defaultPaymentPageSize),
  }
  if (search.payment_id && search.payment_id > 0) {
    params.payment_id = String(search.payment_id)
  }
  if (search.status) {
    params.status = search.status
  }
  return queryOptions({
    queryKey: [...paymentEventsKey, params] as const,
    queryFn: async ({ signal }) => {
      const { data, meta } = await adminRequest<PaymentEventItem[], PaymentListMeta>(
        'payment',
        'list_payment_event',
        { params, signal },
      )
      if (!Array.isArray(data)) {
        throw new AdminApiError('Respons log webhook pembayaran tidak lengkap.')
      }
      const fallbackMeta: PaymentListMeta = {
        page: search.page ?? 1,
        per_page: search.per_page ?? defaultPaymentPageSize,
        total: data.length,
        total_pages: 1,
      }
      return {
        data,
        meta: meta && isCount(meta.page) && isCount(meta.total_pages) ? meta : fallbackMeta,
      }
    },
    placeholderData: keepPreviousData,
    staleTime: 0,
  })
}

export function confirmPayment(body: { id: number; note?: string }) {
  return adminRequest<unknown>('payment', 'confirm_payment', { body })
}

export function cancelPayment(body: { id: number; reason?: string }) {
  return adminRequest<unknown>('payment', 'cancel_payment', { body })
}

export function retryInvoice(body: { id: number }) {
  return adminRequest<{ payment_url?: string | null; expires_at?: string | null }>(
    'payment',
    'retry_invoice',
    { body },
  )
}
