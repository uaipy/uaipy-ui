import type { Actor, ActorData, PublicProject } from '../services/resources-service'

/**
 * O backend chegou a criar o mesmo sensor várias vezes (leituras simultâneas do
 * mesmo dispositivo). Até os duplicados serem mesclados no banco, a UI agrupa por
 * dispositivo + nome, para mostrar um sensor só com todas as leituras.
 */
export const actorKey = (name: string | undefined) => (name ?? '').trim().toLowerCase()

export interface ActorGroup {
  /** Actor representativo (o mais antigo); os demais ids são duplicados. */
  actor: Actor
  ids: string[]
}

export function groupActors(actors: Actor[]): ActorGroup[] {
  const groups = new Map<string, ActorGroup>()
  const sorted = [...actors].sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at))
  for (const actor of sorted) {
    const key = `${actor.device_id}:${actorKey(actor.name)}`
    const group = groups.get(key)
    if (group) group.ids.push(actor.id)
    else groups.set(key, { actor, ids: [actor.id] })
  }
  return Array.from(groups.values())
}

/** Junta leituras de vários actors sem repetir (mesmo id) e em ordem cronológica. */
export function mergeReadings<T extends Pick<ActorData, 'id' | 'timestamp'>>(lists: T[][]): T[] {
  const byId = new Map<string, T>()
  for (const reading of lists.flat()) byId.set(reading.id, reading)
  return Array.from(byId.values()).sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp))
}

type PublicActor = NonNullable<PublicProject['devices'][number]['actors']>[number]

/** Mescla actors com o mesmo nome dentro de cada dispositivo do endpoint público. */
export function mergePublicProject(project: PublicProject): PublicProject {
  return {
    ...project,
    devices: project.devices.map((device) => {
      const merged = new Map<string, PublicActor>()
      for (const actor of device.actors ?? []) {
        const key = actorKey(actor.actorName)
        const current = merged.get(key)
        if (!current) {
          merged.set(key, { ...actor, data: [...(actor.data ?? [])] })
          continue
        }
        const data = mergeReadings([
          (current.data ?? []).map((r) => ({ ...r, id: r.id ?? '', timestamp: r.timestamp ?? '' })),
          (actor.data ?? []).map((r) => ({ ...r, id: r.id ?? '', timestamp: r.timestamp ?? '' })),
        ])
        merged.set(key, { ...current, data })
      }
      return { ...device, actors: Array.from(merged.values()) }
    }),
  }
}
