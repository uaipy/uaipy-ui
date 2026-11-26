import { ArrowRight } from 'lucide-react'
import { Button, Typography } from '@uaipy/ui'

import type { HomeProject } from '../types'
import { HomeIcon } from './HomeIcon'
import { ProjectCard } from './ProjectCard'
import { ProjectFilter } from './ProjectFilter'

interface ProjectsPanelProps {
  projects: HomeProject[]
  filter: string
  onFilterChange: (value: string) => void
  onSelectProject: (name: string) => void
}

export function ProjectsPanel({
  projects,
  filter,
  onFilterChange,
  onSelectProject,
}: ProjectsPanelProps) {
  const visibleProjects = filter ? projects.filter((project) => project.name === filter) : projects
  return (
    <section id="projetos" className="home-panel home-projects" aria-labelledby="projects-heading">
      <div className="home-panel-heading">
        <div>
          <Typography as="h2" size="xl" id="projects-heading">
            Últimos projetos acessados
          </Typography>
          <p>Atividade dos últimos 3 dias</p>
        </div>
        <div className="home-project-tools">
          <ProjectFilter
            projects={projects.map((project) => project.name)}
            value={filter}
            onChange={onFilterChange}
          />
          <Button
            type="button"
            className="home-view-all"
            variant="ghost"
            onClick={() => onSelectProject(projects[0].name)}
          >
            Ver todos <HomeIcon icon={ArrowRight} />
          </Button>
        </div>
      </div>
      <div className="home-project-list">
        {visibleProjects.length ? (
          visibleProjects.map((project) => (
            <ProjectCard
              key={project.name}
              project={project}
              onSelect={() => onSelectProject(project.name)}
            />
          ))
        ) : (
          <p className="home-filter-empty">Nenhum projeto corresponde a este filtro.</p>
        )}
      </div>
    </section>
  )
}
