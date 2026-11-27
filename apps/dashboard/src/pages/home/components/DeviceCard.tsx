import { CalendarDays, Ellipsis, Folder, Hash } from 'lucide-react'
import { Button, Typography } from '@uaipy/ui'

import {
  deviceStatusView,
  deviceTypeLabel,
  formatDate,
  formatRelative,
  lastSeen,
} from '../../../lib/format'
import type { Device } from '../../../services/resources-service'
import { HomeIcon } from './HomeIcon'

interface DeviceCardProps {
  device: Device
  projectName?: string
  onDetails: () => void
}

export function DeviceCard({ device, projectName, onDetails }: DeviceCardProps) {
  const status = deviceStatusView[device.status]
  return (
    <article className="home-device-card">
      <div className="home-device-heading">
        <div>
          <Typography as="h3" size="base">
            {device.name}
          </Typography>
          <p>{deviceTypeLabel[device.deviceType]}</p>
        </div>
        <span className={`home-device-status ${status.className}`}>
          <span aria-hidden="true" className="home-device-dot" />
          {status.label}
        </span>
      </div>
      <dl className="home-device-facts">
        <div>
          <dt>
            <HomeIcon icon={Folder} />
            Projeto
          </dt>
          <dd>{projectName ?? '—'}</dd>
        </div>
        <div>
          <dt>
            <HomeIcon icon={Hash} />
            Nº de série
          </dt>
          <dd>{device.serialNumber}</dd>
        </div>
        <div>
          <dt>
            <HomeIcon icon={CalendarDays} />
            Criado em
          </dt>
          <dd>{formatDate(device.createdAt)}</dd>
        </div>
      </dl>
      <div className="home-device-footer">
        <span>
          {lastSeen(device)
            ? `Atualizado ${formatRelative(lastSeen(device)!)}`
            : 'Aguardando primeira leitura'}
        </span>
        <Button
          variant="ghost"
          size="small"
          type="button"
          onClick={onDetails}
          aria-label={`Detalhes de ${device.name}`}
        >
          <Ellipsis aria-hidden="true" size={20} />
          <span className="sr-only">Detalhes</span>
        </Button>
      </div>
    </article>
  )
}
