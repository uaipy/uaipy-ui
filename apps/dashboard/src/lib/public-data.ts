import type { PublicProject } from '../services/resources-service'
import { readingStats, sortReadings, type ReadingStats, type SensorSeries } from './readings'

type PublicDevice = NonNullable<PublicProject['devices']>[number]

export interface PublicSensor {
  series: SensorSeries
  stats: ReadingStats | null
}

export interface PublicProjectSummary {
  id: string
  name: string
  devices: number
  online: number
  sensors: number
  readings: number
  /** Leitura mais recente entre todos os sensores do projeto. */
  updatedAt: string | null
}

/**
 * Converte o formato do endpoint público para as séries usadas pelo SeriesChart
 * (os campos ausentes no público, como datas de criação, ficam vazios).
 */
export function publicSeries(project: PublicProject): SensorSeries[] {
  return project.devices.flatMap((device: PublicDevice) => {
    const deviceId = device.deviceId ?? device.serialNumber ?? device.deviceName ?? ''
    const mappedDevice: SensorSeries['device'] = {
      id: deviceId,
      projectId: project.projectId,
      name: device.deviceName ?? 'Dispositivo',
      description: '',
      serialNumber: device.serialNumber ?? '',
      deviceType: device.deviceType ?? 'sensor',
      status: device.status ?? 'offline',
      lastSeenAt: device.lastSeenAt ?? null,
      createdAt: '',
      updatedAt: '',
    }
    return (device.actors ?? []).map((actor) => {
      const actorId = actor.actorId ?? `${deviceId}-${actor.actorName}`
      return {
        device: mappedDevice,
        actor: {
          id: actorId,
          device_id: deviceId,
          name: actor.actorName ?? 'Sensor',
          unit_of_measurement: actor.unitOfMeasurement ?? '',
          created_at: '',
          updated_at: '',
        },
        readings: sortReadings(
          (actor.data ?? []).map((reading, index) => ({
            id: reading.id ?? `${actorId}-${index}`,
            actor_id: actorId,
            value: reading.value ?? 0,
            timestamp: reading.timestamp ?? '',
          })),
        ).filter((reading) => reading.timestamp),
      }
    })
  })
}

export function publicSensors(project: PublicProject): PublicSensor[] {
  return publicSeries(project).map((series) => ({
    series,
    stats: readingStats(series.readings, series.actor),
  }))
}

export function summarizeProject(project: PublicProject): PublicProjectSummary {
  const series = publicSeries(project)
  const timestamps = series.flatMap((item) => item.readings.map((r) => Date.parse(r.timestamp)))
  return {
    id: project.projectId,
    name: project.projectName,
    devices: project.devices.length,
    online: project.devices.filter((device) => device.status === 'online').length,
    sensors: series.length,
    readings: series.reduce((sum, item) => sum + item.readings.length, 0),
    updatedAt: timestamps.length ? new Date(Math.max(...timestamps)).toISOString() : null,
  }
}
