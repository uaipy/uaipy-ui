import type { Actor, ActorData, Device } from '../services/resources-service'

export interface SensorSeries {
  actor: Actor
  device: Device
  readings: ActorData[]
}

export interface ReadingStats {
  count: number
  last: number
  min: number
  max: number
  avg: number
  trend: 'up' | 'down' | 'stable'
  updatedAt: string
  /** Última leitura fora da faixa de alerta configurada no sensor. */
  alert: boolean
}

export function sortReadings(readings: ActorData[]) {
  return [...readings].sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp))
}

export function readingStats(readings: ActorData[], actor?: Actor): ReadingStats | null {
  const sorted = sortReadings(readings)
  if (sorted.length === 0) return null
  const values = sorted.map((reading) => reading.value)
  const last = values[values.length - 1]
  const previous = values.length > 1 ? values[values.length - 2] : last
  const delta = last - previous
  const tolerance = Math.max(Math.abs(previous) * 0.01, 0.05)
  const { min_value: alertMin, max_value: alertMax } = actor?.alert ?? {}
  return {
    count: values.length,
    last,
    min: Math.min(...values),
    max: Math.max(...values),
    avg: values.reduce((sum, value) => sum + value, 0) / values.length,
    trend: delta > tolerance ? 'up' : delta < -tolerance ? 'down' : 'stable',
    updatedAt: sorted[sorted.length - 1].timestamp,
    alert:
      (alertMin !== undefined && last < alertMin) || (alertMax !== undefined && last > alertMax),
  }
}

export const trendLabel = { up: 'Em alta', down: 'Em queda', stable: 'Estável' } as const

export function formatValue(value: number, unit: string) {
  const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(value)
  return unit === '%' ? `${number}%` : `${number} ${unit}`
}

/**
 * Início do período "últimos N dias", arredondado para a hora cheia:
 * o valor entra na chave da query e precisa ser estável entre renders.
 */
export function periodStart(days: number, now = Date.now()) {
  const hour = 3_600_000
  return new Date(Math.floor(now / hour) * hour - days * 86_400_000).toISOString()
}

export function toCsv(rows: (string | number)[][]) {
  const escape = (cell: string | number) => {
    const text = String(cell)
    return /[",\n;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
  }
  return rows.map((row) => row.map(escape).join(',')).join('\n')
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE

/** Intervalo de agregação para barras, de acordo com o período coberto. */
export function bucketSizeFor(spanMs: number) {
  if (spanMs <= 6 * HOUR) return 15 * MINUTE
  if (spanMs <= 48 * HOUR) return HOUR
  if (spanMs <= 14 * 24 * HOUR) return 6 * HOUR
  return 24 * HOUR
}

/** Média das leituras por intervalo (barras legíveis mesmo com muitas leituras). */
export function bucketReadings(readings: ActorData[], bucketMs: number) {
  const buckets = new Map<number, { sum: number; count: number }>()
  for (const reading of readings) {
    const start = Math.floor(Date.parse(reading.timestamp) / bucketMs) * bucketMs
    const bucket = buckets.get(start) ?? { sum: 0, count: 0 }
    bucket.sum += reading.value
    bucket.count += 1
    buckets.set(start, bucket)
  }
  return Array.from(buckets.entries())
    .sort(([a], [b]) => a - b)
    .map(([start, { sum, count }]) => ({
      start,
      value: Math.round((sum / count) * 100) / 100,
      count,
    }))
}
