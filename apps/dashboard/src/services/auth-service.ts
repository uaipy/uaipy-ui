import type { AuthRequest } from '../types/auth'

// The repository does not contain an auth API contract. Keep the preview explicit
// until request/verify endpoints and their payloads are available.
export const authService = {
  async requestCode(request: AuthRequest): Promise<AuthRequest> {
    if (request.channel !== 'email') throw new Error('WhatsApp ainda não está disponível.')
    return request
  },
  async verifyCode(code: string): Promise<void> {
    if (code !== '123456') throw new Error('Código inválido. Na prévia, use 123456.')
  },
}
