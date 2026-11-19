import type { ReactNode } from 'react'
import { ArrowUpRight, CalendarDays, Folder, MapPin, UserRound, type LucideIcon } from 'lucide-react'
import { Button, Typography } from '@uaipy/ui'

import type { HomeProject } from '../types'
import { HomeIcon } from './HomeIcon'

export interface ProjectCardMeta {
  label: string
  icon: LucideIcon
  value: string
}

interface ProjectCardProps {
  name: string
  activity: string
  meta: ProjectCardMeta[]
  onSelect: () => void
  actions?: ReactNode
}

export function ProjectCard({ name, activity, meta, onSelect, actions }: ProjectCardProps) {
  return (
    <article className="home-project-card">
      <div className="home-project-top">
        <span className="home-project-icon"><HomeIcon icon={Folder} /></span>
        <Typography as="h3" size="base">{name}</Typography>
        {actions}
        <Button type="button" className="home-project-open" variant="ghost" onClick={onSelect} aria-label={`Abrir ${name}`}>
          {activity}<HomeIcon icon={ArrowUpRight} />
        </Button>
      </div>
      <div className="home-project-meta">
        {meta.map((item) => (
          <div key={item.label}><span>{item.label}</span><strong><HomeIcon icon={item.icon} />{item.value}</strong></div>
        ))}
      </div>
    </article>
  )
}

/** Metadados do card para os projetos de exemplo da home. */
export function homeProjectMeta(project: HomeProject): ProjectCardMeta[] {
  return [
    { label: 'LOCALIZAÇÃO', icon: MapPin, value: project.location },
    { label: 'RESPONSÁVEL', icon: UserRound, value: project.owner },
    { label: 'CRIADO EM', icon: CalendarDays, value: project.createdAt },
  ]
}
