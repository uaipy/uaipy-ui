import { describe, expect, it } from 'vitest'
import { publicSensors, summarizeProject } from './public-data'

const project = {
  projectId: 'p1',
  projectName: 'Estufa',
  devices: [
    {
      deviceId: 'd1',
      deviceName: 'ESP32',
      serialNumber: 'SN1',
      deviceType: 'sensor' as const,
      status: 'online' as const,
      lastSeenAt: '2026-11-27T10:00:00.000Z',
      actors: [
        {
          actorId: 'a1',
          actorName: 'Temperatura',
          unitOfMeasurement: '°C',
          data: [
            { id: 'r2', value: 24, timestamp: '2026-11-27T10:00:00.000Z' },
            { id: 'r1', value: 22, timestamp: '2026-11-27T09:00:00.000Z' },
          ],
        },
      ],
    },
    { deviceId: 'd2', deviceName: 'Gateway', status: 'offline' as const, actors: [] },
  ],
}

describe('dados públicos', () => {
  it('resume o projeto com dispositivos, sensores e última leitura', () => {
    expect(summarizeProject(project)).toEqual({
      id: 'p1',
      name: 'Estufa',
      devices: 2,
      online: 1,
      sensors: 1,
      readings: 2,
      updatedAt: '2026-11-27T10:00:00.000Z',
    })
  })

  it('converte para séries ordenadas com estatísticas', () => {
    const [sensor] = publicSensors(project)
    expect(sensor.series.readings.map((r) => r.value)).toEqual([22, 24])
    expect(sensor.series.device.name).toBe('ESP32')
    expect(sensor.stats?.last).toBe(24)
    expect(sensor.stats?.trend).toBe('up')
  })
})

describe('sensores duplicados', () => {
  it('mescla actors com o mesmo nome no dispositivo, juntando as leituras', async () => {
    const { mergePublicProject } = await import('./merge-actors')
    const merged = mergePublicProject({
      projectId: 'p',
      projectName: 'Horta',
      devices: [
        {
          deviceId: 'd',
          deviceName: 'Horta de Morango',
          actors: [
            {
              actorId: 'a1',
              actorName: 'soil_moisture',
              unitOfMeasurement: '%',
              data: [{ id: 'r3', value: 7, timestamp: '2026-11-27T20:36:00Z' }],
            },
            {
              actorId: 'a2',
              actorName: 'soil_moisture',
              unitOfMeasurement: '%',
              data: [{ id: 'r2', value: 28, timestamp: '2026-11-27T20:06:00Z' }],
            },
            {
              actorId: 'a3',
              actorName: 'Soil_Moisture ',
              unitOfMeasurement: '%',
              data: [{ id: 'r1', value: 30, timestamp: '2026-11-27T19:53:00Z' }],
            },
          ],
        },
      ],
    })
    const actors = merged.devices[0].actors!
    expect(actors).toHaveLength(1)
    expect(actors[0].actorId).toBe('a1')
    expect(actors[0].data!.map((r) => r.id)).toEqual(['r1', 'r2', 'r3'])
  })

  it('agrupa actors da API autenticada pelo nome, mantendo o mais antigo', async () => {
    const { groupActors } = await import('./merge-actors')
    const base = { device_id: 'd', unit_of_measurement: '%', updated_at: '' }
    const groups = groupActors([
      { ...base, id: 'b', name: 'soil_moisture', created_at: '2026-11-27T20:00:00Z' },
      { ...base, id: 'a', name: 'soil_moisture', created_at: '2026-11-27T19:00:00Z' },
      { ...base, id: 'c', name: 'temperature', created_at: '2026-11-27T19:00:00Z' },
    ])
    expect(groups.map((g) => [g.actor.id, g.ids])).toEqual([
      ['a', ['a', 'b']],
      ['c', ['c']],
    ])
  })
})
