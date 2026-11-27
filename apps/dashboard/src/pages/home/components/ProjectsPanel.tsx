import { ArrowRight, CalendarDays, Eye, FileText } from 'lucide-react'
import { Button, Typography } from '@uaipy/ui'

import { formatAgo, formatDate } from '../../../lib/format'
import type { Project } from '../../../services/resources-service'
import { HomeIcon } from './HomeIcon'
import { ProjectCard } from './ProjectCard'
import { ProjectFilter } from './ProjectFilter'

interface ProjectsPanelProps {
  projects: Project[]
  isLoading: boolean
  filter: string
  onFilterChange: (projectId: string) => void
  onSelectProject: (projectId: string) => void
  onViewAll: () => void
}

const visibilityLabel = { public: 'Público', private: 'Privado' } as const

export function ProjectsPanel({
  projects,
  isLoading,
  filter,
  onFilterChange,
  onSelectProject,
  onViewAll,
}: ProjectsPanelProps) {
  const visibleProjects = (
    filter ? projects.filter((project) => project.id === filter) : projects
  ).slice(0, 3)
  return (
    <section id="projetos" className="home-panel home-projects" aria-labelledby="projects-heading">
      <div className="home-panel-heading">
        <div>
          <Typography as="h2" size="xl" id="projects-heading">
            Últimos projetos acessados
          </Typography>
          <p>Atividade mais recente dos seus projetos</p>
        </div>
        <div className="home-project-tools">
          <ProjectFilter
            options={projects.map((project) => ({ value: project.id, label: project.name }))}
            value={filter}
            onChange={onFilterChange}
          />
          <Button type="button" className="home-view-all" variant="ghost" onClick={onViewAll}>
            Ver todos <HomeIcon icon={ArrowRight} />
          </Button>
        </div>
      </div>
      <div className="home-project-list">
        {isLoading ? (
          <p role="status">Carregando projetos…</p>
        ) : visibleProjects.length ? (
          visibleProjects.map((project) => (
            <ProjectCard
              key={project.id}
              name={project.name}
              activity={formatAgo(project.updatedAt)}
              meta={[
                { label: 'DESCRIÇÃO', icon: FileText, value: project.description },
                { label: 'VISIBILIDADE', icon: Eye, value: visibilityLabel[project.visibility] },
                { label: 'CRIADO EM', icon: CalendarDays, value: formatDate(project.createdAt) },
              ]}
              onSelect={() => onSelectProject(project.id)}
            />
          ))
        ) : (
          <p className="home-filter-empty">
            {projects.length
              ? 'Nenhum projeto corresponde a este filtro.'
              : 'Você ainda não tem projetos.'}
          </p>
        )}
      </div>
    </section>
  )
}
