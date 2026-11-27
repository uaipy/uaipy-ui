import type { Device } from '../services/resources-service'

const dateFormat = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

/** "01 jun 2026", como no Figma (sem "de" e sem ponto da abreviação). */
export function formatDate(iso: string) {
  const parts = dateFormat.formatToParts(new Date(iso))
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value.replace('.', '') ?? ''
  return `${get('day')} ${get('month')} ${get('year')}`
}

/** Tempo relativo compacto do Figma: "há 3 min", "há 22h", "há 2 dias". */
export function formatRelative(iso: string, now = Date.now()) {
  const minutes = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60_000))
  if (minutes < 1) return 'agora'
  if (minutes < 60) return `há ${minutes} min`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `há ${hours}h`
  const days = Math.round(hours / 24)
  if (days < 30) return `há ${days} ${days === 1 ? 'dia' : 'dias'}`
  const months = Math.round(days / 30)
  return months < 12
    ? `há ${months} ${months === 1 ? 'mês' : 'meses'}`
    : `há ${Math.round(months / 12)} ano(s)`
}

/** Mesmo texto com inicial maiúscula ("Há 40 min"), para uso isolado. */
export function formatAgo(iso: string, now = Date.now()) {
  const text = formatRelative(iso, now)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Última comunicação do dispositivo (lastSeenAt), ou null se nunca enviou leituras. */
export function lastSeen(device: Pick<Device, 'lastSeenAt'>) {
  return device.lastSeenAt ?? null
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
