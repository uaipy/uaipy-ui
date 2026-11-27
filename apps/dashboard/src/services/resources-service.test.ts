import { afterEach, describe, expect, it, vi } from 'vitest'
import { actorsService, devicesService, projectsService } from './resources-service'
import { formatAgo, formatDate, formatRelative } from '../lib/format'

function mockFetch(status: number, body: unknown) {
  const fetchMock = vi.fn<(request: Request) => Promise<Response>>(
    async () =>
      new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
      }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

const ok = (data: unknown) => ({ success: true, data, timestamp: '' })

afterEach(() => vi.unstubAllGlobals())

describe('resources-service', () => {
  it('lista projetos com limite e devolve o envelope de paginação', async () => {
    const fetchMock = mockFetch(200, ok({ projects: [], total: 0, page: 1, limit: 100 }))
    await expect(projectsService.list()).resolves.toEqual({
      projects: [],
      total: 0,
      page: 1,
      limit: 100,
    })
    expect(new URL(fetchMock.mock.calls[0][0].url).searchParams.get('limit')).toBe('100')
  })

  it('filtra devices por projeto e desembrulha a lista', async () => {
    const fetchMock = mockFetch(200, ok({ devices: [{ id: 'd1' }], total: 1 }))
    await expect(devicesService.list('p1')).resolves.toEqual([{ id: 'd1' }])
    expect(new URL(fetchMock.mock.calls[0][0].url).searchParams.get('projectId')).toBe('p1')
  })

  it('cria device: a API devolve o device direto em data', async () => {
    mockFetch(201, ok({ id: 'd1', serialNumber: 'SN-1' }))
    await expect(
      devicesService.create({ projectId: 'p1', name: 'x', description: 'y', deviceType: 'sensor' }),
    ).resolves.toMatchObject({ serialNumber: 'SN-1' })
  })

  it('cria actor e desembrulha data.actor', async () => {
    const fetchMock = mockFetch(201, ok({ actor: { id: 'a1', name: 'temperatura' } }))
    await expect(
      actorsService.create({ device_id: 'd1', name: 'temperatura', unit_of_measurement: '°C' }),
    ).resolves.toMatchObject({ id: 'a1' })
    expect(await fetchMock.mock.calls[0][0].json()).toMatchObject({ device_id: 'd1' })
  })

  it('propaga 403 de conta entusiasta como ApiError', async () => {
    mockFetch(403, {
      error: 'Access denied. Insufficient permissions.',
      code: 'INSUFFICIENT_PERMISSIONS',
    })
    await expect(projectsService.list()).rejects.toMatchObject({ status: 403 })
  })
})

describe('formatRelative', () => {
  it('formata tempo relativo em pt-BR', () => {
    const now = Date.parse('2026-11-19T12:00:00Z')
    expect(formatRelative('2026-11-19T11:55:00Z', now)).toBe('há 5 min')
    expect(formatRelative('2026-11-18T14:00:00Z', now)).toBe('há 22h')
    expect(formatAgo('2026-11-17T12:00:00Z', now)).toBe('Há 2 dias')
    expect(formatRelative('2026-11-19T11:59:50Z', now)).toBe('agora')
  })

  it('formata datas como no Figma', () => {
    expect(formatDate('2026-06-01T12:00:00Z')).toBe('01 jun 2026')
  })
})
