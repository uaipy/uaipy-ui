import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { AuthPage } from './AuthPage'
import { TokenDeliveryChannelSelector } from '../../components/auth/TokenDeliveryChannelSelector'
import { authService, toApiPhone } from '../../services/auth-service'
import { sessionStore } from '../../lib/session'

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

describe('auth', () => {
  it('oferece e-mail e mantém WhatsApp como em breve (desligado na API)', () => {
    const markup = renderToStaticMarkup(
      <TokenDeliveryChannelSelector value="email" onChange={() => {}} />,
    )
    expect(markup).toContain('Receba o código no e-mail cadastrado')
    expect(markup).toMatch(/WhatsApp.*Em breve/)
  })

  it('renderiza o login sem textos de prévia', () => {
    const markup = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <AuthPage mode="login" />
        </MemoryRouter>
      </QueryClientProvider>,
    )
    expect(markup).toContain('type="email"')
    expect(markup).not.toContain('123456')
  })

  it('normaliza o telefone com DDI 55', () => {
    expect(toApiPhone('(34) 99999-9999')).toBe('5534999999999')
    expect(toApiPhone('5534999999999')).toBe('5534999999999')
  })

  it('envia o canal WhatsApp com telefone para POST /auth', async () => {
    const fetchMock = mockFetch(200, {
      success: true,
      message: 'Enviado',
      data: { message: 'Enviado' },
    })
    await expect(
      authService.requestCode({ channel: 'whatsapp', recipient: '(34) 99999-9999' }),
    ).resolves.toBe('Enviado')
    const request = fetchMock.mock.calls[0][0]
    expect(request.url).toMatch(/\/auth$/)
    expect(await request.json()).toEqual({ channel: 'whatsapp', phone: '5534999999999' })
  })

  it('salva a sessão ao validar o código', async () => {
    const user = { id: '1', name: 'Ana Souza', role: 'scientist' }
    mockFetch(200, { success: true, message: 'ok', data: { token: 'jwt', user } })
    await expect(authService.verifyCode('123456')).resolves.toEqual(user)
    expect(sessionStore.get()?.token).toBe('jwt')
  })

  it('traduz o código de erro da API', async () => {
    mockFetch(404, {
      success: false,
      error: { message: 'User not found with this email', code: 'USER_NOT_FOUND' },
    })
    await expect(
      authService.requestCode({ channel: 'email', recipient: 'x@y.com' }),
    ).rejects.toThrow('Não encontramos uma conta')
  })
})
