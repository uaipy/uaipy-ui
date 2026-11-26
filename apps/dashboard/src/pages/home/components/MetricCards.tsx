import { ArrowUp, CircleAlert, CircleCheck, Cpu, Ellipsis, Folder } from 'lucide-react'
import { Button, Typography } from '@uaipy/ui'

import { HomeIcon } from './HomeIcon'

interface MetricCardsProps {
  onCheckConnection: () => void
}

export function MetricCards({ onCheckConnection }: MetricCardsProps) {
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
        <strong>3</strong>
        <div className="home-metric-bottom">
          <span className="info">
            <CircleCheck aria-hidden="true" size={12} />
            Estável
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
        <strong>8</strong>
        <div className="home-metric-bottom">
          <span className="success">
            <ArrowUp aria-hidden="true" size={12} />2
          </span>
          <span>Novos dispositivos</span>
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
        <strong>1</strong>
        <div className="home-metric-bottom">
          <Button
            type="button"
            className="danger"
            variant="destructive"
            onClick={onCheckConnection}
          >
            <CircleAlert aria-hidden="true" size={12} />
            Verificar
          </Button>
          <span>Últimas 24h</span>
        </div>
      </article>
    </section>
  )
}
