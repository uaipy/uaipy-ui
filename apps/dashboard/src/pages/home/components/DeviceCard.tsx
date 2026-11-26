import { Activity, Ellipsis, Folder, MapPin } from 'lucide-react'
import { Button, Typography } from '@uaipy/ui'

import type { HomeDevice } from '../types'
import { HomeIcon } from './HomeIcon'

export function DeviceCard({ device, onDetails }: { device: HomeDevice; onDetails: () => void }) {
  return (
    <article className="home-device-card">
      <div className="home-device-heading">
        <div>
          <Typography as="h3" size="base">
            {device.name}
          </Typography>
          <p>{device.kind}</p>
        </div>
        <span className={`home-device-status ${device.statusClass}`}>
          <span aria-hidden="true" className="home-device-dot" />
          {device.status}
        </span>
      </div>
      <dl className="home-device-facts">
        <div>
          <dt>
            <HomeIcon icon={Folder} />
            Projeto
          </dt>
          <dd>CTD Sul de Minas</dd>
        </div>
        <div>
          <dt>
            <HomeIcon icon={MapPin} />
            Localização
          </dt>
          <dd>Uberlândia-MG</dd>
        </div>
        <div>
          <dt>
            <HomeIcon icon={Activity} />
            Sensores ativos
          </dt>
          <dd>4/6</dd>
        </div>
      </dl>
      <div className="home-device-footer">
        <span>Atualizado há 3 min</span>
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
