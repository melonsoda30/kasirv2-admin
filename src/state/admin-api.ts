import { discardAdminSession, getAdminAccessToken, getSessionVersion } from './auth-session'

const base = 'https://license.dhcsupplement.co.id/API/admin/'
type AdminPath = 'dashboard' | 'customer' | 'product' | 'license'

export class AdminApiError extends Error {
  constructor(message: string, status?: number) {
    super(message)
    this.status = status
  }

  readonly status?: number
}

type ApiResponse<T, TMeta> = {
  status: string
  msg?: string
  data: T
  meta?: TMeta
}

export async function adminRequest<T, TMeta = { total_pages: number }>(
  endpoint: AdminPath,
  action: string,
  { params, body, signal }: {
    params?: Record<string, string>
    body?: Record<string, string | number>
    signal?: AbortSignal
  } = {},
): Promise<ApiResponse<T, TMeta>> {
  const url = base + endpoint + '.php?' + new URLSearchParams({ action, ...params })
  const sessionExpired = () => new AdminApiError('Sesi berakhir. Silakan masuk kembali.', 401)
  const sessionVersion = getSessionVersion()
  async function send(token: string) {
    signal?.throwIfAborted()
    if (sessionVersion !== getSessionVersion()) throw new AdminApiError('Sesi telah berubah.')
    try {
      return await fetch(url, {
        method: body ? 'POST' : 'GET',
        credentials: 'omit',
        redirect: 'error',
        cache: 'no-store',
        headers: {
          Accept: 'application/json',
          Authorization: 'Bearer ' + token,
          ...(body && { 'Content-Type': 'application/json' }),
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(12_000)]) : AbortSignal.timeout(12_000),
      })
    } catch {
      signal?.throwIfAborted()
      throw new AdminApiError('Server tidak dapat dihubungi. Coba lagi.')
    }
  }

  let token = await getAdminAccessToken()
  if (!token) throw sessionExpired()
  let response = await send(token)
  if (response.status === 401) {
    signal?.throwIfAborted()
    if (sessionVersion !== getSessionVersion()) throw new AdminApiError('Sesi telah berubah.')
    token = await getAdminAccessToken(token)
    if (!token) throw sessionExpired()
    response = await send(token)
    if (response.status === 401) {
      if (sessionVersion !== getSessionVersion()) throw new AdminApiError('Sesi telah berubah.')
      discardAdminSession(token)
      throw sessionExpired()
    }
  }

  const payload = await response.json().catch(() => null) as ApiResponse<T, TMeta> | null
  if (sessionVersion !== getSessionVersion()) throw new AdminApiError('Sesi telah berubah.')
  if (!response.ok || payload?.status !== 'success') {
    const message = response.status >= 500 ? 'Server sedang tidak tersedia. Coba lagi nanti.' :
      payload?.msg || 'Permintaan tidak dapat diproses.'
    throw new AdminApiError(message, response.status)
  }
  return payload
}
