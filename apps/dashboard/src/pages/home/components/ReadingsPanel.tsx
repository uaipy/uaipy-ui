import { lazy, Suspense, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, Plus } from 'lucide-react'
import { Button, Typography } from '@uaipy/ui'

import { useProjectSeries } from '../../../hooks/use-resources'
import { periodStart } from '../../../lib/readings'
import type { Project } from '../../../services/resources-service'
import { errorMessage } from '../../../components/dashboard/QueryError'
import { ChartVariantToggle } from '../../../components/dashboard/ChartVariantToggle'
import type { ChartVariant } from '../../../components/dashboard/SeriesChart'
import { HomeIcon } from './HomeIcon'

const SeriesChart = lazy(() =>
  import('../../../components/dashboard/SeriesChart').then((module) => ({
    default: module.SeriesChart,
  })),
)

interface ReadingsPanelProps {
  projects: Project[]
  projectId: string
  onProjectChange: (projectId: string) => void
}

function EmptyState({
  title,
  text,
  action,
}: {
  title: string
  text: string
  action?: { label: string; onClick: () => void }
}) {
  return (
    <div className="home-empty">
      <span className="home-empty-icon">
        <HomeIcon icon={Plus} />
      </span>
      <strong>{title}</strong>
      <p>{text}</p>
      {action && (
        <Button type="button" onClick={action.onClick}>
          <Plus aria-hidden="true" size={16} />
          {action.label}
        </Button>
      )}
    </div>
  )
}

export function ReadingsPanel({ projects, projectId, onProjectChange }: ReadingsPanelProps) {
  const navigate = useNavigate()
  const [variant, setVariant] = useState<ChartVariant>('line')
  const start = periodStart(1)
  const query = useProjectSeries(projectId || undefined, start)
  const series = useMemo(
    () => (query.data?.series ?? []).filter((item) => item.readings.length > 0),
    [query.data],
  )
  const projectName = projects.find((project) => project.id === projectId)?.name ?? ''

  return (
    <section id="leituras" className="home-panel home-readings" aria-labelledby="readings-heading">
      <div className="home-panel-heading">
        <div>
          <Typography as="h2" size="xl" id="readings-heading">
            Leituras recentes
          </Typography>
          <p>Clique na legenda para visualizar melhor o dado</p>
        </div>
        <label className="home-select-label">
          Selecione o projeto
          <select
            id="home-project-select"
            value={projectId}
            onChange={(event) => onProjectChange(event.target.value)}
          >
            <option value="">Selecione</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
          <ChevronDown className="home-select-chevron" aria-hidden="true" />
        </label>
      </div>
      {projects.length === 0 ? (
        <EmptyState
          title="Nenhum projeto encontrado"
          text="Cadastre seu primeiro projeto e dispositivo para ver as leituras recentes."
          action={{ label: 'Cadastrar', onClick: () => navigate('/projetos') }}
        />
      ) : !projectId ? (
        <EmptyState
          title="Selecione um projeto"
          text="Escolha um projeto acima para ver as leituras das últimas 24h."
        />
      ) : query.isPending ? (
        <div className="home-chart" role="status">
          Carregando leituras…
        </div>
      ) : query.isError ? (
        <EmptyState
          title="Não foi possível carregar as leituras"
          text={errorMessage(query.error, 'Tente novamente.')}
          action={{ label: 'Tentar novamente', onClick: () => query.refetch() }}
        />
      ) : series.length === 0 ? (
        <EmptyState
          title="Sem leituras nas últimas 24h"
          text="Os dispositivos deste projeto ainda não enviaram dados para a API."
          action={{
            label: 'Ver dispositivos',
            onClick: () => navigate(`/dispositivos?projectId=${projectId}`),
          }}
        />
      ) : (
        <Suspense
          fallback={
            <div className="home-chart" role="status">
              Carregando gráfico…
            </div>
          }
        >
          <div className="chart-toolbar">
            <ChartVariantToggle value={variant} onChange={setVariant} />
          </div>
          <SeriesChart
            series={series}
            variant={variant}
            height={300}
            className="home-chart"
            label={`Gráfico das leituras das últimas 24h de ${projectName}`}
          />
        </Suspense>
      )}
    </section>
  )
}
