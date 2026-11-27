import { Typography } from '@uaipy/ui'

import type { Device } from '../../../services/resources-service'
import { DeviceCard } from './DeviceCard'

interface DevicesPanelProps {
  devices: Device[]
  projectNames: Map<string, string>
  isLoading: boolean
  onOpenDevice: (device: Device) => void
}

export function DevicesPanel({
  devices,
  projectNames,
  isLoading,
  onOpenDevice,
}: DevicesPanelProps) {
  return (
    <section
      id="dispositivos"
      className="home-panel home-devices"
      aria-labelledby="devices-heading"
    >
      <div className="home-panel-heading">
        <div>
          <Typography as="h2" size="xl" id="devices-heading">
            Dispositivos recentes
          </Typography>
          <p>Status e última atualização</p>
        </div>
      </div>
      {isLoading ? (
        <p role="status">Carregando dispositivos…</p>
      ) : devices.length === 0 ? (
        <p className="home-filter-empty">Nenhum dispositivo cadastrado ainda.</p>
      ) : (
        <div className="home-device-list">
          {devices.map((device) => (
            <DeviceCard
              key={device.id}
              device={device}
              projectName={projectNames.get(device.projectId)}
              onDetails={() => onOpenDevice(device)}
            />
          ))}
        </div>
      )}
    </section>
  )
}
