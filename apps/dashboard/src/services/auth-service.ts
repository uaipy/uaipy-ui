import type { AuthRequest, Registration } from '../types/auth'
import { sessionStore } from '../lib/session'
import { ApiError, api, unwrap } from './api-client'

/** Telefone no formato salvo no backend: DDI 55 + DDD + número, só dígitos. */
export function toApiPhone(phone: string) {
  const digits = phone.replace(/\D/g, '')
  return digits.startsWith('55') && digits.length > 11 ? digits : `55${digits}`
}

const messages: Record<string, string> = {
  USER_NOT_FOUND: 'Não encontramos uma conta com esses dados. Faça seu cadastro.',
  USER_ALREADY_EXISTS: 'Já existe uma conta com esses dados. Faça login.',
  RATE_LIMIT_EXCEEDED: 'Aguarde um minuto antes de pedir outro código.',
  INVALID_TOKEN: 'Código inválido ou expirado.',
  TOKEN_EXPIRED: 'Código expirado. Solicite outro.',
  ACCOUNT_INACTIVE: 'Sua conta está inativa ou bloqueada.',
}

function friendly(error: unknown): never {
  if (error instanceof ApiError) {
    const byCode = error.code && messages[error.code]
    if (byCode) throw new ApiError(byCode, error.status, error.code)
    if (error.status === 409) throw new ApiError(messages.USER_ALREADY_EXISTS, 409, error.code)
  }
  if (error instanceof TypeError) throw new Error('Não foi possível conectar à API.')
  throw error
}

export const authService = {
  async register(registration: Registration) {
    try {
      await unwrap(
        api.POST('/users', {
          body: {
            name: registration.name,
            email: registration.email,
            phone: toApiPhone(registration.phone),
            role: registration.accountType,
          },
        }),
      )
    } catch (error) {
      friendly(error)
    }
  },

  async requestCode(request: AuthRequest) {
    try {
      const body =
        request.channel === 'whatsapp'
          ? { channel: 'whatsapp' as const, phone: toApiPhone(request.recipient) }
          : { channel: 'email' as const, email: request.recipient }
      const result = await unwrap(api.POST('/auth', { body }))
      return result.message
    } catch (error) {
      friendly(error)
    }
  },

  async verifyCode(code: string) {
    try {
      const result = await unwrap(api.POST('/auth/verify', { body: { token: code } }))
      sessionStore.set(result.data)
      return result.data.user
    } catch (error) {
      friendly(error)
    }
  },

  logout() {
    sessionStore.clear()
  },
}
