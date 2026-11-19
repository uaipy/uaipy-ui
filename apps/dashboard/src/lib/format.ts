import type { Device } from '../services/resources-service'

const dateFormat = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})
const relativeFormat = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' })

export function formatDate(iso: string) {
  return dateFormat.format(new Date(iso))
}

/** "há 5 minutos", "ontem"… */
export function formatRelative(iso: string, now = Date.now()) {
  const seconds = Math.round((new Date(iso).getTime() - now) / 1000)
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31_536_000],
    ['month', 2_592_000],
    ['day', 86_400],
    ['hour', 3_600],
    ['minute', 60],
  ]
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return relativeFormat.format(Math.round(seconds / size), unit)
  }
  return 'agora'
}

export const deviceTypeLabel: Record<Device['deviceType'], string> = {
  sensor: 'Sensor',
  actuator: 'Atuador',
  gateway: 'Gateway',
}

export const deviceStatusView: Record<
  Device['status'],
  { label: string; className: 'active' | 'late' | 'offline' }
> = {
  online: { label: 'Ativo', className: 'active' },
  error: { label: 'Com erro', className: 'late' },
  offline: { label: 'Sem conexão', className: 'offline' },
}
