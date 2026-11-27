import type { PublicActor, PublicProject, PublicProjectsData } from '../entities/public-data'

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '')

/** Leituras por sensor usadas no gráfico da demonstração. */
export const DEMO_READINGS_LIMIT = 24

export async function getPublicProjectsData(): Promise<PublicProjectsData> {
  const response = await fetch(`${apiBaseUrl}/general/projects/data?limit=${DEMO_READINGS_LIMIT}`, {
    headers: { Accept: 'application/json' },
    // Tempo real: nunca usa o cache HTTP do navegador.
    cache: 'no-store',
  })
  if (!response.ok) throw new Error(`API respondeu com HTTP ${response.status}`)
  const body = (await response.json()) as { data: PublicProjectsData }
  return { ...body.data, projects: body.data.projects.map(mergeDuplicateActors) }
}

/**
 * O backend chegou a criar o mesmo sensor várias vezes (leituras simultâneas).
 * Agrupa por nome dentro do dispositivo e junta as leituras, sem repetir.
 */
export function mergeDuplicateActors(project: PublicProject): PublicProject {
  return {
    ...project,
    devices: project.devices.map((device) => {
      const merged = new Map<string, PublicActor>()
      for (const actor of device.actors) {
        const key = actor.actorName.trim().toLowerCase()
        const current = merged.get(key)
        if (!current) {
          merged.set(key, { ...actor, data: [...actor.data] })
          continue
        }
        const byId = new Map([...current.data, ...actor.data].map((r) => [r.id, r]))
        const data = [...byId.values()].sort(
          (a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp),
        )
        merged.set(key, { ...current, data })
      }
      return { ...device, actors: [...merged.values()] }
    }),
  }
}
