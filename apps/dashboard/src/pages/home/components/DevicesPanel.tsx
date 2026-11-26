import { X } from 'lucide-react'
import { Button, Typography } from '@uaipy/ui'

import type { HomeDevice } from '../types'
import { DeviceCard } from './DeviceCard'

interface DevicesPanelProps {
  devices: HomeDevice[]
  selectedDevice: string
  onSelectDevice: (name: string) => void
  onCloseDetails: () => void
}

export function DevicesPanel({
  devices,
  selectedDevice,
  onSelectDevice,
  onCloseDetails,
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
      <div className="home-device-list">
        {devices.map((device) => (
          <DeviceCard
            key={device.name}
            device={device}
            onDetails={() => onSelectDevice(device.name)}
          />
        ))}
      </div>
      {selectedDevice && (
        <div className="home-device-note" role="status">
          <strong>{selectedDevice}</strong>
          <span>Verifique a conexão e a última atualização do dispositivo.</span>
          <Button
            variant="ghost"
            type="button"
            onClick={onCloseDetails}
            aria-label="Fechar detalhes"
          >
            <X aria-hidden="true" size={18} />
          </Button>
        </div>
      )}
    </section>
  )
}
