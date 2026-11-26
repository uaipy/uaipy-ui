import { useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Cpu, Folder, Plus } from 'lucide-react'
import { Button, Typography, notify } from '@uaipy/ui'

import { DashboardLayout } from '../../components/dashboard/DashboardLayout'
import { DashboardMetrics, type DashboardMetric } from '../../components/dashboard/DashboardMetrics'
import { useDashboardProjects } from '../../hooks/use-dashboard-data'
import { ProjectCard } from '../home/components/ProjectCard'
import type { HomeProject } from '../home/types'

const metrics: DashboardMetric[] = [
  {
    label: 'Projetos ativos',
    value: '3',
    icon: Folder,
    tone: 'green',
    status: 'Estável',
    statusTone: 'info',
  },
  {
    label: 'Dispositivos conectados',
    value: '8',
    icon: Cpu,
    tone: 'blue',
    status: '↑ 2',
    statusTone: 'success',
    detail: 'Novos dispositivos',
  },
  {
    label: 'Dispositivos sem conexão',
    value: '1',
    icon: Cpu,
    tone: 'red',
    status: '⌄ Verificar',
    statusTone: 'danger',
    detail: 'Últimas 24h',
  },
]

export function ProjectsPage() {
  const { data = [], isLoading } = useDashboardProjects()
  const queryClient = useQueryClient()
  const [createOpen, setCreateOpen] = useState(false)

  const createProject = (project: HomeProject) => {
    queryClient.setQueryData<HomeProject[]>(['dashboard', 'projects'], (current = []) => [
      ...current,
      project,
    ])
    notify({
      variant: 'success',
      title: 'Projeto criado',
      description: `${project.name} foi adicionado ao dashboard.`,
    })
    setCreateOpen(false)
  }

  return (
    <DashboardLayout
      activePage="projects"
      title="Projetos"
      description="Gerencie seus projetos e acompanhe os dispositivos vinculados"
      badges={
        <div className="home-summary-badges">
          <span className="success">3 projetos ativos</span>
          <span className="info">8 dispositivos conectados</span>
          <span className="warning">1 dispositivo sem conexão</span>
        </div>
      }
      action={
        <Button
          type="button"
          className="dashboard-header-action"
          onClick={() => setCreateOpen(true)}
        >
          <Plus aria-hidden="true" size={16} />
          Criar projeto
        </Button>
      }
    >
      <div className="dashboard-project-layout">
        <section
          className="dashboard-panel dashboard-projects-panel"
          aria-labelledby="all-projects-heading"
        >
          <div className="dashboard-panel-heading">
            <Typography as="h2" size="xl" id="all-projects-heading">
              Todos os projetos
            </Typography>
            <p>Projetos recentes e informações de cadastro</p>
          </div>
          {isLoading ? (
            <p role="status">Carregando projetos…</p>
          ) : (
            <div className="dashboard-project-list">
              {data.map((project) => (
                <ProjectCard
                  key={project.name}
                  project={project}
                  onSelect={() => {
                    window.location.href = '/relatorios'
                  }}
                />
              ))}
            </div>
          )}
        </section>
        <DashboardMetrics
          className="dashboard-project-summary"
          direction="column"
          metrics={metrics}
        />
      </div>
      {createOpen && (
        <CreateProjectDialog onClose={() => setCreateOpen(false)} onSave={createProject} />
      )}
    </DashboardLayout>
  )
}

function CreateProjectDialog({
  onClose,
  onSave,
}: {
  onClose: () => void
  onSave: (project: HomeProject) => void
}) {
  const [name, setName] = useState('')
  const [location, setLocation] = useState('')
  const [owner, setOwner] = useState('')
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSave({
      name: name.trim(),
      location: location.trim() || 'Não informado',
      owner: owner.trim() || 'Não informado',
      createdAt: new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(new Date()),
      activity: 'Agora',
    })
  }
  return (
    <div
      className="dashboard-dialog-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="dashboard-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-project-title"
      >
        <div className="dashboard-panel-heading">
          <Typography as="h2" size="xl" id="create-project-title">
            Criar projeto
          </Typography>
          <p>Cadastre um novo projeto no dashboard.</p>
        </div>
        <form onSubmit={submit}>
          <label>
            Nome do projeto
            <input
              autoFocus
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ex.: Horta experimental"
            />
          </label>
          <label>
            Localização
            <input
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Cidade · UF"
            />
          </label>
          <label>
            Responsável
            <input
              value={owner}
              onChange={(event) => setOwner(event.target.value)}
              placeholder="Nome do responsável"
            />
          </label>
          <div className="dashboard-dialog-actions">
            <Button variant="ghost" type="button" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">Salvar projeto</Button>
          </div>
        </form>
      </section>
    </div>
  )
}
