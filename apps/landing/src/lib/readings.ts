import type { PublicProject, PublicReading } from '../entities/public-data'

export interface ReadingStats {
  last: number
  min: number
  max: number
  avg: number
  trend: 'up' | 'down' | 'stable'
  updatedAt: string
}

/** Ordena por data (a API não garante ordem) e calcula os indicadores do sensor. */
export function sortReadings(readings: PublicReading[]) {
  return [...readings].sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp))
}

export function readingStats(readings: PublicReading[]): ReadingStats | null {
  const sorted = sortReadings(readings)
  if (sorted.length === 0) return null
  const values = sorted.map((reading) => reading.value)
  const last = values[values.length - 1]
  const previous = values.length > 1 ? values[values.length - 2] : last
  const delta = last - previous
  const tolerance = Math.max(Math.abs(previous) * 0.01, 0.05)
  return {
    last,
    min: Math.min(...values),
    max: Math.max(...values),
    avg: values.reduce((sum, value) => sum + value, 0) / values.length,
    trend: delta > tolerance ? 'up' : delta < -tolerance ? 'down' : 'stable',
    updatedAt: sorted[sorted.length - 1].timestamp,
  }
}

/** Escala "redonda" para o eixo Y (ex.: 0, 10, 20, 30, 40). */
export function niceTicks(min: number, max: number, count = 5) {
  if (min === max) {
    min -= 1
    max += 1
  }
  const raw = (max - min) / (count - 1)
  const magnitude = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((n) => n * magnitude).find((n) => n >= raw) ?? raw
  const lo = Math.floor(min / step) * step
  const hi = Math.ceil(max / step) * step
  const ticks: number[] = []
  for (let value = lo; value <= hi + step / 2; value += step) ticks.push(Number(value.toFixed(6)))
  return ticks
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(value)
}

/** "40ºC", "60%", "3 V": unidade colada quando é grau ou porcentagem. */
export function withUnit(value: number, unit: string) {
  const number = formatNumber(value)
  return /^(°|º|%)/.test(unit) ? `${number}${unit}` : `${number} ${unit}`
}

export function formatTime(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(
    new Date(iso),
  )
}

const relative = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' })
export function formatRelative(iso: string, now = Date.now()) {
  const minutes = Math.round((Date.parse(iso) - now) / 60_000)
  if (Math.abs(minutes) < 1) return 'agora'
  if (Math.abs(minutes) < 60) return relative.format(minutes, 'minute')
  const hours = Math.round(minutes / 60)
  if (Math.abs(hours) < 24) return relative.format(hours, 'hour')
  return relative.format(Math.round(hours / 24), 'day')
}

/** Dispositivos que têm ao menos um sensor com leitura, prontos para o seletor. */
export function selectableDevices(projects: PublicProject[]) {
  return projects.flatMap((project) =>
    project.devices
      .filter((device) => device.actors.some((actor) => actor.data.length > 0))
      .map((device) => ({ project, device })),
  )
}

/** Séries de exemplo para quando não há projeto público com leituras. */
export function sampleProjects(now = Date.now()): PublicProject[] {
  const series = (key: string, base: number, amplitude: number, phase = 0) =>
    Array.from({ length: 24 }, (_, index) => ({
      id: `sample-${key}-${index}`,
      value:
        Math.round(
          (base + Math.sin(index / 3 + phase) * amplitude + index * amplitude * 0.02) * 10,
        ) / 10,
      timestamp: new Date(now - (23 - index) * 30 * 60_000).toISOString(),
    }))
  const actor = (
    key: string,
    name: string,
    unit: string,
    base: number,
    amplitude: number,
    phase = 0,
  ) => ({
    actorId: `sample-${key}`,
    actorName: name,
    unitOfMeasurement: unit,
    data: series(key, base, amplitude, phase),
  })
  return [
    {
      projectId: 'sample',
      projectName: 'Projeto Demonstração',
      devices: [
        {
          deviceId: 'sample-station',
          deviceName: 'Estação meteorológica',
          serialNumber: 'EXEMPLO-0001',
          deviceType: 'sensor',
          status: 'online',
          actors: [
            actor('temp-air', 'Temperatura do ar', '°C', 23, 4),
            actor('temp-soil', 'Temperatura do solo', '°C', 19, 2, 1),
            actor('hum-air', 'Umidade do ar', '%', 62, 10, 2),
            actor('hum-soil', 'Umidade do solo', '%', 41, 5, 0.5),
            actor('pressure', 'Pressão atmosférica', 'hPa', 1013, 3, 1.5),
            actor('light', 'Luminosidade', 'lux', 420, 260, -1.2),
          ],
        },
        {
          deviceId: 'sample-greenhouse',
          deviceName: 'Estufa experimental',
          serialNumber: 'EXEMPLO-0002',
          deviceType: 'gateway',
          status: 'online',
          actors: [
            actor('gh-temp', 'Temperatura', '°C', 27, 3, 0.8),
            actor('gh-hum', 'Umidade', '%', 74, 6, 1.4),
            actor('gh-co2', 'CO₂', 'ppm', 640, 90, 0.3),
          ],
        },
      ],
    },
  ]
}
