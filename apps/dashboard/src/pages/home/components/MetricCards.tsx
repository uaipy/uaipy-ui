import { CircleAlert, CircleCheck, Cpu, Ellipsis, Folder } from 'lucide-react'
import { Button, Typography } from '@uaipy/ui'

import { HomeIcon } from './HomeIcon'

interface MetricCardsProps {
  projects: number
  online: number
  offline: number
  onCheckConnection: () => void
}

export function MetricCards({ projects, online, offline, onCheckConnection }: MetricCardsProps) {
  return (
    <section className="home-metrics" aria-label="Indicadores gerais">
      <article className="home-metric">
        <div className="home-metric-top">
          <span className="home-metric-icon green">
            <HomeIcon icon={Folder} />
          </span>
          <Typography as="h2" size="xl">
            Projetos ativos
          </Typography>
          <Ellipsis aria-hidden="true" className="home-metric-more" />
        </div>
        <strong>{projects}</strong>
        <div className="home-metric-bottom">
          <span className="info">
            <CircleCheck aria-hidden="true" size={12} />
            Cadastrados
          </span>
        </div>
      </article>

      <article className="home-metric">
        <div className="home-metric-top">
          <span className="home-metric-icon blue">
            <HomeIcon icon={Cpu} />
          </span>
          <Typography as="h2" size="xl">
            Dispositivos conectados
          </Typography>
          <Ellipsis aria-hidden="true" className="home-metric-more" />
        </div>
        <strong>{online}</strong>
        <div className="home-metric-bottom">
          <span className="success">
            <CircleCheck aria-hidden="true" size={12} />
            Online
          </span>
          <span>de {online + offline} dispositivos</span>
        </div>
      </article>

      <article className="home-metric">
        <div className="home-metric-top">
          <span className="home-metric-icon red">
            <HomeIcon icon={Cpu} />
          </span>
          <Typography as="h2" size="xl">
            Dispositivos sem conexão
          </Typography>
          <Ellipsis aria-hidden="true" className="home-metric-more" />
        </div>
        <strong>{offline}</strong>
        <div className="home-metric-bottom">
          {offline > 0 ? (
            <Button
              type="button"
              className="danger"
              variant="destructive"
              onClick={onCheckConnection}
            >
              <CircleAlert aria-hidden="true" size={12} />
              Verificar
            </Button>
          ) : (
            <span className="success">
              <CircleCheck aria-hidden="true" size={12} />
              Tudo conectado
            </span>
          )}
          <span>Offline ou com erro</span>
        </div>
      </article>
    </section>
  )
}
