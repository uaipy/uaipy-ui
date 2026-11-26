import { ArrowUpRight, CalendarDays, Folder, MapPin, UserRound } from 'lucide-react'
import { Button, Typography } from '@uaipy/ui'

import type { HomeProject } from '../types'
import { HomeIcon } from './HomeIcon'

export function ProjectCard({ project, onSelect }: { project: HomeProject; onSelect: () => void }) {
  return (
    <article className="home-project-card">
      <div className="home-project-top">
        <span className="home-project-icon">
          <HomeIcon icon={Folder} />
        </span>
        <Typography as="h3" size="base">
          {project.name}
        </Typography>
        <Button
          type="button"
          className="home-project-open"
          variant="ghost"
          onClick={onSelect}
          aria-label={`Ver leituras de ${project.name}`}
        >
          {project.activity}
          <HomeIcon icon={ArrowUpRight} />
        </Button>
      </div>
      <div className="home-project-meta">
        <div>
          <span>LOCALIZAÇÃO</span>
          <strong>
            <HomeIcon icon={MapPin} />
            {project.location}
          </strong>
        </div>
        <div>
          <span>RESPONSÁVEL</span>
          <strong>
            <HomeIcon icon={UserRound} />
            {project.owner}
          </strong>
        </div>
        <div>
          <span>CRIADO EM</span>
          <strong>
            <HomeIcon icon={CalendarDays} />
            {project.createdAt}
          </strong>
        </div>
      </div>
    </article>
  )
}
