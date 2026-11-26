import type { ApiRootEntity } from '../entities/api-root'

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '')

export async function getApiRoot(): Promise<ApiRootEntity> {
  // falha só na chamada: sem a variável, o rodapé mostra "indisponível" em vez de a página inteira
  // quebrar (e o pré-render do build funciona mesmo sem a API configurada)
  if (!apiBaseUrl) throw new Error('VITE_API_BASE_URL não configurada')

  const response = await fetch(`${apiBaseUrl}/`, {
    headers: { Accept: 'text/html, application/json' },
  })
  const body = await response.text()

  if (!response.ok) throw new Error(`API respondeu com HTTP ${response.status}`)

  return {
    url: `${apiBaseUrl}/`,
    ok: response.ok,
    status: response.status,
    contentType: response.headers.get('content-type') ?? 'unknown',
    bodyPreview: body.replace(/\s+/g, ' ').trim().slice(0, 160),
    checkedAt: new Date().toISOString(),
  }
}
