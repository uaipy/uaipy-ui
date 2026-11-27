import { afterEach, describe, expect, it, vi } from 'vitest'
import { api, toApiError, unwrap } from './api-client'
import { sessionStore } from '../lib/session'

const session = {
  token: 'jwt-123',
  user: {
    id: '1',
    name: 'Ana',
    username: 'ana',
    email: 'ana@uaipy.com.br',
    phone: '5534999999999',
    role: 'scientist' as const,
  },
}

function mockFetch(status: number, body: unknown) {
  const fetchMock = vi.fn<(request: Request) => Promise<Response>>(
    async () =>
      new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
      }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => {
  vi.unstubAllGlobals()
  sessionStore.clear()
})

describe('api-client', () => {
  it('normaliza os dois formatos de erro da API', () => {
    expect(
      toApiError(400, { success: false, error: { message: 'x', code: 'INVALID_INPUT' } }),
    ).toMatchObject({
      message: 'x',
      status: 400,
      code: 'INVALID_INPUT',
    })
    expect(
      toApiError(401, { error: 'Invalid or expired token', code: 'INVALID_TOKEN' }),
    ).toMatchObject({
      message: 'Invalid or expired token',
      status: 401,
      code: 'INVALID_TOKEN',
    })
    expect(toApiError(502, undefined).message).toBe('Erro HTTP 502')
  })

  it('envia o JWT da sessão no header Authorization', async () => {
    sessionStore.set(session)
    const fetchMock = mockFetch(200, { success: true, data: { tags: [] }, timestamp: '' })
    await unwrap(api.GET('/tags'))
    expect(fetchMock.mock.calls[0][0].headers.get('Authorization')).toBe('Bearer jwt-123')
  })

  it('encerra a sessão quando a API responde 401', async () => {
    sessionStore.set(session)
    mockFetch(401, { error: 'Invalid or expired token', code: 'INVALID_TOKEN' })
    await expect(unwrap(api.GET('/projects'))).rejects.toMatchObject({ status: 401 })
    expect(sessionStore.get()).toBeNull()
  })
})
