import { lazy, Suspense } from 'react'
import { ChevronDown, Plus } from 'lucide-react'
import { Button, Typography } from '@uaipy/ui'

import { projects } from '../data'
import { HomeIcon } from './HomeIcon'

const ReadingsChart = lazy(() =>
  import('../../../components/home/ReadingsChart').then((module) => ({
    default: module.ReadingsChart,
  })),
)

interface ReadingsPanelProps {
  project: string
  onProjectChange: (project: string) => void
}

export function ReadingsPanel({ project, onProjectChange }: ReadingsPanelProps) {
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
            value={project}
            onChange={(event) => onProjectChange(event.target.value)}
          >
            <option value="">Selecione</option>
            {projects.map((item) => (
              <option key={item.name}>{item.name}</option>
            ))}
          </select>
          <ChevronDown className="home-select-chevron" aria-hidden="true" />
        </label>
      </div>
      {project ? (
        <Suspense
          fallback={
            <div className="home-chart" role="status">
              Carregando gráfico…
            </div>
          }
        >
          <ReadingsChart key={project} projectName={project} />
        </Suspense>
      ) : (
        <div className="home-empty">
          <span className="home-empty-icon">
            <HomeIcon icon={Plus} />
          </span>
          <strong>Nenhum projeto encontrado</strong>
          <p>Cadastre seu primeiro CTD ou selecione um projeto para ver as leituras recentes.</p>
          <Button
            type="button"
            onClick={() => document.getElementById('home-project-select')?.focus()}
          >
            <Plus aria-hidden="true" size={16} />
            Cadastrar
          </Button>
        </div>
      )}
    </section>
  )
}
