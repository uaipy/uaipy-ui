import { useState } from 'react'
import { Check, ListFilter } from 'lucide-react'
import { Filter } from '@uaipy/ui'

import { HomeIcon } from './HomeIcon'

interface ProjectFilterOption {
  value: string
  label: string
}

interface ProjectFilterProps {
  options: ProjectFilterOption[]
  value: string
  onChange: (value: string) => void
}

export function ProjectFilter({ options, value, onChange }: ProjectFilterProps) {
  const [open, setOpen] = useState(false)

  return (
    <div className="home-project-filter">
      <Filter
        label="Projeto"
        value={options.find((option) => option.value === value)?.label ?? 'Todos'}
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
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                onChange(option.value)
                setOpen(false)
              }}
            >
              {option.label}
              {value === option.value && <Check aria-hidden="true" size={15} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
