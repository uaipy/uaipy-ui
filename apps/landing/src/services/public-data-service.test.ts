import { describe, expect, it } from 'vitest'
import { mergeDuplicateActors } from './public-data-service'

describe('mergeDuplicateActors', () => {
  it('mostra um sensor só quando o backend duplicou o actor', () => {
    const reading = (id: string, minute: number) => ({
      id,
      value: minute,
      timestamp: new Date(Date.UTC(2026, 10, 27, 20, minute)).toISOString(),
    })
    const actor = (actorId: string, data: ReturnType<typeof reading>[]) => ({
      actorId,
      actorName: 'soil_moisture',
      unitOfMeasurement: '%',
      data,
    })
    const [device] = mergeDuplicateActors({
      projectId: 'p',
      projectName: 'Mostra',
      devices: [
        {
          deviceId: 'd',
          deviceName: 'Horta de Morango',
          serialNumber: 'FA3268089159',
          deviceType: 'sensor',
          status: 'online',
          actors: [
            actor('a1', [reading('r3', 36)]),
            actor('a2', [reading('r2', 6)]),
            actor('a3', [reading('r1', 1), reading('r2', 6)]),
          ],
        },
      ],
    }).devices
    expect(device.actors).toHaveLength(1)
    expect(device.actors[0].data.map((r) => r.id)).toEqual(['r1', 'r2', 'r3'])
  })
})
