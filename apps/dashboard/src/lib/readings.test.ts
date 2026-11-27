import { afterEach, describe, expect, it, vi } from 'vitest'
import { bucketReadings, bucketSizeFor, periodStart, readingStats, toCsv } from './readings'
import { readingsService } from '../services/resources-service'

const at = (minute: number, value: number) => ({
  id: String(minute),
  actor_id: 'a1',
  value,
  timestamp: new Date(Date.UTC(2026, 10, 19, 12, minute)).toISOString(),
})

const actor = {
  id: 'a1',
  device_id: 'd1',
  name: 'temperatura',
  unit_of_measurement: '°C',
  alert: { min_value: 10, max_value: 25 },
  created_at: '',
  updated_at: '',
}

afterEach(() => vi.unstubAllGlobals())

describe('readings', () => {
  it('calcula indicadores e marca alerta fora da faixa do sensor', () => {
    expect(readingStats([at(1, 30), at(0, 20)], actor)).toMatchObject({
      last: 30,
      avg: 25,
      trend: 'up',
      alert: true,
    })
    expect(readingStats([at(0, 20)], actor)?.alert).toBe(false)
  })

  it('mantém o início do período estável dentro da mesma hora', () => {
    const base = Date.UTC(2026, 10, 19, 12, 5)
    expect(periodStart(7, base)).toBe(periodStart(7, base + 40 * 60_000))
  })

  it('agrega leituras por intervalo com a média', () => {
    const hour = 3_600_000
    expect(bucketSizeFor(3 * hour)).toBe(15 * 60_000)
    expect(bucketSizeFor(30 * hour)).toBe(hour)
    expect(bucketSizeFor(10 * 24 * hour)).toBe(6 * hour)
    expect(bucketSizeFor(60 * 24 * hour)).toBe(24 * hour)
    const buckets = bucketReadings([at(0, 10), at(30, 20), at(70, 40)], hour)
    expect(buckets.map((bucket) => [bucket.value, bucket.count])).toEqual([
      [15, 2],
      [40, 1],
    ])
  })

  it('escapa células do CSV', () => {
    expect(toCsv([['a,b', 'c"d', 3]])).toBe('"a,b","c""d",3')
  })

  it('busca devices, sensores e leituras do projeto em cascata', async () => {
    const ok = (data: unknown) =>
      new Response(JSON.stringify({ success: true, data, timestamp: '' }), {
        headers: { 'Content-Type': 'application/json' },
      })
    vi.stubGlobal(
      'fetch',
      vi.fn(async (request: Request) => {
        const url = new URL(request.url)
        if (url.pathname === '/devices') return ok({ devices: [{ id: 'd1' }], total: 1 })
        if (url.pathname === '/actors') return ok({ actors: [actor] })
        return ok({ data: [at(0, 20)], total: 1 })
      }),
    )
    const result = await readingsService.projectSeries('p1')
    expect(result.series).toHaveLength(1)
    expect(result.series[0]).toMatchObject({ device: { id: 'd1' }, actor: { id: 'a1' } })
    expect(result.series[0].readings).toHaveLength(1)
  })
})
