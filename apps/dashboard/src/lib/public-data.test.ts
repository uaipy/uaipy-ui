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
