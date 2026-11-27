import createClient, { type Middleware } from 'openapi-fetch'
import type { paths } from '../types/api.gen'
import type { ApiRootEntity } from '../types/api-root'
import { sessionStore } from '../lib/session'

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '')

function requireBaseUrl() {
  if (!apiBaseUrl) throw new Error('VITE_API_BASE_URL não configurada')
  return apiBaseUrl
}

/** Erro único para as respostas de falha da API. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

/**
 * A API responde erros em dois formatos:
 * - controllers: `{ success: false, error: { message, code } }`
 * - middleware de auth (401/403): `{ error: string, code }`
 */
export function toApiError(status: number, body: unknown): ApiError {
  if (body && typeof body === 'object' && 'error' in body) {
    const { error, code } = body as { error: unknown; code?: unknown }
    if (typeof error === 'string') return new ApiError(error, status, asString(code))
    if (error && typeof error === 'object') {
      const nested = error as { message?: unknown; code?: unknown }
      return new ApiError(
        asString(nested.message) ?? `Erro HTTP ${status}`,
        status,
        asString(nested.code),
      )
    }
  }
  return new ApiError(`Erro HTTP ${status}`, status)
}

function asString(value: unknown) {
  return typeof value === 'string' ? value : undefined
}

const authMiddleware: Middleware = {
  onRequest({ request }) {
    requireBaseUrl()
    const token = sessionStore.get()?.token
    if (token) request.headers.set('Authorization', `Bearer ${token}`)
    return request
  },
  onResponse({ request, response }) {
    // 401 numa chamada autenticada = sessão expirada.
    if (response.status === 401 && request.headers.has('Authorization')) {
      sessionStore.clear()
    }
    return response
  },
}

// fetch resolvido a cada chamada (permite stub em testes).
export const api = createClient<paths>({
  baseUrl: apiBaseUrl,
  // no-store: o navegador nunca responde do cache HTTP, cada refetch vai à API.
  fetch: (request) => globalThis.fetch(request, { cache: 'no-store' }),
})
api.use(authMiddleware)

/** Retorna `data` em sucesso ou lança `ApiError` normalizado. */
export async function unwrap<T>(
  request: Promise<{ data?: T; error?: unknown; response: Response }>,
): Promise<T> {
  const { data, error, response } = await request
  if (!response.ok || data === undefined) throw toApiError(response.status, error)
  return data
}

export async function getApiRoot(): Promise<ApiRootEntity> {
  const baseUrl = requireBaseUrl()
  const response = await fetch(`${baseUrl}/`, {
    headers: { Accept: 'text/html, application/json' },
  })
  const body = await response.text()

  if (!response.ok) throw new Error(`API respondeu com HTTP ${response.status}`)

  return {
    url: `${baseUrl}/`,
    ok: response.ok,
    status: response.status,
    contentType: response.headers.get('content-type') ?? 'unknown',
    bodyPreview: body.replace(/\s+/g, ' ').trim().slice(0, 160),
    checkedAt: new Date().toISOString(),
  }
}
