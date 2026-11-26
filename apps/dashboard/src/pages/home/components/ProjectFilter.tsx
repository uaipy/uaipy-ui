import { useState } from 'react'
import { Check, ListFilter } from 'lucide-react'
import { Filter } from '@uaipy/ui'

import { HomeIcon } from './HomeIcon'

interface ProjectFilterProps {
  projects: string[]
  value: string
  onChange: (value: string) => void
}

export function ProjectFilter({ projects, value, onChange }: ProjectFilterProps) {
  const [open, setOpen] = useState(false)

  return (
    <div className="home-project-filter">
      <Filter
        label="Projeto"
        value={value || 'Todos'}
        variant={value ? 'selected' : 'empty'}
        icon={<HomeIcon icon={ListFilter} />}
        onOpen={() => setOpen((current) => !current)}
        onClear={() => onChange('')}
        openLabel="Filtrar projetos"
        clearLabel="Limpar filtro de projeto"
        aria-label="Filtro de projetos recentes"
      />
      {open && (
        <div className="home-project-filter-menu" role="group" aria-label="Filtrar por projeto">
          <button
            type="button"
            onClick={() => {
              onChange('')
              setOpen(false)
            }}
          >
            Todos os projetos {!value && <Check aria-hidden="true" size={15} />}
          </button>
          {projects.map((project) => (
            <button
              key={project}
              type="button"
              onClick={() => {
                onChange(project)
                setOpen(false)
              }}
            >
              {project}
              {value === project && <Check aria-hidden="true" size={15} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
