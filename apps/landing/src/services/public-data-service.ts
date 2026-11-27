import type { PublicProjectsData } from '../entities/public-data'

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '')

/** Leituras por sensor usadas no gráfico da demonstração. */
export const DEMO_READINGS_LIMIT = 24

export async function getPublicProjectsData(): Promise<PublicProjectsData> {
  const response = await fetch(`${apiBaseUrl}/general/projects/data?limit=${DEMO_READINGS_LIMIT}`, {
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) throw new Error(`API respondeu com HTTP ${response.status}`)
  const body = (await response.json()) as { data: PublicProjectsData }
  return body.data
}
