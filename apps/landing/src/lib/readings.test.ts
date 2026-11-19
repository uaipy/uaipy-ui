import { describe, expect, it } from 'vitest'
import { chartPoints, niceTicks, readingStats, sampleProjects, selectableDevices } from './readings'

const at = (minute: number, value: number) => ({
  id: String(minute),
  value,
  timestamp: new Date(Date.UTC(2026, 10, 19, 12, minute)).toISOString(),
})

describe('readings', () => {
  it('calcula indicadores ordenando por data', () => {
    const stats = readingStats([at(2, 30), at(0, 10), at(1, 20)])
    expect(stats).toMatchObject({ last: 30, min: 10, max: 30, avg: 20, trend: 'up' })
  })

  it('retorna null sem leituras e pontos dentro do viewBox', () => {
    expect(readingStats([])).toBeNull()
    const points = chartPoints([at(0, 5), at(1, 15)], 600, 200)
    expect(points.map((point) => point.x)).toEqual([0, 600])
    expect(points.every((point) => point.y >= 0 && point.y <= 200)).toBe(true)
  })

  it('gera escala redonda que cobre os valores', () => {
    expect(niceTicks(5.2, 28.6)).toEqual([0, 10, 20, 30])
    const ticks = niceTicks(48.3, 61.9)
    expect(ticks[0]).toBeLessThanOrEqual(48.3)
    expect(ticks[ticks.length - 1]).toBeGreaterThanOrEqual(61.9)
  })

  it('só oferece dispositivos com leituras no seletor', () => {
    const [project] = sampleProjects()
    const empty = { ...project.devices[0], deviceId: 'vazio', actors: [] }
    const options = selectableDevices([{ ...project, devices: [...project.devices, empty] }])
    expect(options.map((option) => option.device.deviceId)).toEqual(['sample-device'])
  })
})
