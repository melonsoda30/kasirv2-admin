import axios, { CanceledError, type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios'
import { createApiClient } from './api-client'
import { discardAdminSession, getAdminAccessToken, getSessionVersion } from './auth-session'

type AdminPath = 'dashboard' | 'customer' | 'product' | 'license' | 'payment' | 'settings'

export class AdminApiError extends Error {
  constructor(message: string, status?: number) {
    super(message)
    this.status = status
  }

  readonly status?: number
}

type ApiResponse<T, TMeta, TSummary> = {
  status: string
  msg?: string
  data: T
  meta?: TMeta
  summary?: TSummary
}

type AdminRequestContext = {
  adminSessionVersion: number
  retriedUnauthorized?: boolean
}

type AdminRequestConfig = InternalAxiosRequestConfig & AdminRequestContext

const adminClient = createApiClient()

function sessionExpiredError() {
  return new AdminApiError('Sesi berakhir. Silakan masuk kembali.', 401)
}

function assertCurrentRequest(config: AdminRequestConfig) {
  if (config.signal?.aborted) throw new CanceledError()
  if (config.adminSessionVersion !== getSessionVersion()) {
    throw new AdminApiError('Sesi telah berubah.')
  }
}

adminClient.interceptors.request.use(async (request) => {
  const config = request as AdminRequestConfig
  assertCurrentRequest(config)
  if (config.retriedUnauthorized) return config

  const token = await getAdminAccessToken()
  if (!token) throw sessionExpiredError()
  assertCurrentRequest(config)
  config.headers.set('Authorization', 'Bearer ' + token)
  return config
})

adminClient.interceptors.response.use(
  (response) => {
    assertCurrentRequest(response.config as AdminRequestConfig)
    return response
  },
  async (error: unknown) => {
    if (axios.isCancel(error) || !axios.isAxiosError<ApiResponse<unknown, unknown, unknown>>(error)) {
      throw error
    }

    const config = error.config as AdminRequestConfig | undefined
    if (config) assertCurrentRequest(config)
    const response = error.response
    if (!response) throw new AdminApiError('Server tidak dapat dihubungi. Coba lagi.')

    if (response.status === 401 && config) {
      const authorization = config.headers.get('Authorization')
      const rejectedToken = typeof authorization === 'string' ? authorization.slice('Bearer '.length) : undefined
      if (!rejectedToken) throw sessionExpiredError()

      if (config.retriedUnauthorized) {
        if (!discardAdminSession(rejectedToken)) throw new AdminApiError('Sesi telah berubah.')
        throw sessionExpiredError()
      }

      const token = await getAdminAccessToken(rejectedToken)
      if (!token) throw sessionExpiredError()
      assertCurrentRequest(config)
      config.retriedUnauthorized = true
      config.headers.set('Authorization', 'Bearer ' + token)
      return adminClient.request(config)
    }

    const message = response.status >= 500 ? 'Server sedang tidak tersedia. Coba lagi nanti.' :
      response.data?.msg || 'Permintaan tidak dapat diproses.'
    throw new AdminApiError(message, response.status)
  },
)

export async function adminRequest<T, TMeta = { total_pages: number }, TSummary = unknown>(
  endpoint: AdminPath,
  action: string,
  { params, body, signal }: {
    params?: Record<string, string>
    body?: Record<string, string | number | boolean>
    signal?: AbortSignal
  } = {},
): Promise<ApiResponse<T, TMeta, TSummary>> {
  const config: AxiosRequestConfig<typeof body> & AdminRequestContext = {
    url: '/admin/' + endpoint + '.php',
    method: body ? 'POST' : 'GET',
    params: { action, ...params },
    data: body,
    signal,
    adminSessionVersion: getSessionVersion(),
  }
  const response = await adminClient.request<ApiResponse<T, TMeta, TSummary>>(config)
  assertCurrentRequest(response.config as AdminRequestConfig)
  if (response.data?.status !== 'success') {
    throw new AdminApiError(response.data?.msg || 'Permintaan tidak dapat diproses.', response.status)
  }
  return response.data
}

export async function adminBlobRequest(
  endpoint: AdminPath,
  action: string,
  { params, signal }: {
    params?: Record<string, string>
    signal?: AbortSignal
  } = {},
): Promise<{ blob: Blob; filename?: string }> {
  const config: AxiosRequestConfig & AdminRequestContext = {
    url: '/admin/' + endpoint + '.php',
    method: 'GET',
    params: { action, ...params },
    responseType: 'blob',
    headers: { Accept: '*/*' },
    signal,
    adminSessionVersion: getSessionVersion(),
  }
  const response = await adminClient.request<Blob>(config)
  assertCurrentRequest(response.config as AdminRequestConfig)
  const disposition = response.headers['content-disposition']
  const match = typeof disposition === 'string'
    ? disposition.match(/filename\*?=(?:UTF-8''|")?([^";\r\n"]+)/i)
    : null
  return {
    blob: response.data,
    filename: match ? decodeURIComponent(match[1]) : undefined,
  }
}
