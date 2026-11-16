import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { AuthPage } from './AuthPage'
import { TokenDeliveryChannelSelector } from '../../components/auth/TokenDeliveryChannelSelector'
import { authService } from '../../services/auth-service'

describe('auth por e-mail', () => {
  it('oferece e-mail e informa que WhatsApp ainda não está disponível', () => {
    const markup = renderToStaticMarkup(
      <TokenDeliveryChannelSelector value="email" onChange={() => {}} />,
    )
    expect(markup).toContain('Como deseja receber o código?')
    expect(markup).toContain('Receba o código no e-mail cadastrado')
    expect(markup).toMatch(/WhatsApp.*Em breve/)
    expect(markup).toContain('disabled=""')
  })

  it('usa o e-mail no formulário de login e deixa a prévia explícita', () => {
    const markup = renderToStaticMarkup(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <AuthPage mode="login" />
        </MemoryRouter>
      </QueryClientProvider>,
    )
    expect(markup).toContain('type="email"')
    expect(markup).toContain('Prévia sem envio de e-mail')
  })

  it('aceita somente o código informado na prévia', async () => {
    await expect(authService.verifyCode('123456')).resolves.toBeUndefined()
    await expect(authService.verifyCode('000000')).rejects.toThrow('Código inválido')
    await expect(
      authService.requestCode({ channel: 'whatsapp', recipient: '34999999999' }),
    ).rejects.toThrow('WhatsApp ainda não está disponível')
  })
})
