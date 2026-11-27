import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarDays, Cpu, Eye, Folder, Pencil, Plus, Trash2, FileText } from 'lucide-react'
import { Button, Typography, notify } from '@uaipy/ui'

import { DashboardLayout } from '../../components/dashboard/DashboardLayout'
import { DashboardMetrics, type DashboardMetric } from '../../components/dashboard/DashboardMetrics'
import { ConfirmDialog, DashboardDialog } from '../../components/dashboard/DashboardDialog'
import { QueryError, errorMessage } from '../../components/dashboard/QueryError'
import { useDevices, useProjectMutations, useProjects } from '../../hooks/use-resources'
import { formatAgo, formatDate } from '../../lib/format'
import type { CreateProjectInput, Project } from '../../services/resources-service'
import { ProjectCard } from '../home/components/ProjectCard'
import { SummaryBadges } from '../../components/dashboard/SummaryBadges'

const visibilityLabel: Record<Project['visibility'], string> = {
  public: 'Público',
  private: 'Privado',
}

export function ProjectsPage() {
  const navigate = useNavigate()
  const projects = useProjects()
  const devices = useDevices()
  const mutations = useProjectMutations()
  const [editing, setEditing] = useState<Project | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Project | null>(null)

  const list = projects.data?.projects ?? []
  const allDevices = devices.data ?? []
  const online = allDevices.filter((device) => device.status === 'online').length
  const metrics: DashboardMetric[] = [
    {
      label: 'Projetos ativos',
      value: String(projects.data?.total ?? 0),
      icon: Folder,
      tone: 'green',
      status: 'Cadastrados',
      statusTone: 'info',
    },
    {
      label: 'Dispositivos conectados',
      value: String(online),
      icon: Cpu,
      tone: 'blue',
      status: `de ${allDevices.length}`,
      statusTone: 'success',
    },
    {
      label: 'Dispositivos sem conexão',
      value: String(allDevices.length - online),
      icon: Cpu,
      tone: 'red',
      status: allDevices.length - online ? 'Verificar' : 'Tudo conectado',
      statusTone: allDevices.length - online ? 'danger' : 'success',
    },
  ]

  const save = async (input: CreateProjectInput) => {
    try {
      if (editing === 'new') {
        await mutations.create.mutateAsync(input)
        notify({ variant: 'success', title: 'Projeto criado', description: input.name })
      } else if (editing) {
        await mutations.update.mutateAsync({ id: editing.id, input })
        notify({ variant: 'success', title: 'Projeto atualizado', description: input.name })
      }
      setEditing(null)
    } catch (error) {
      notify({
        variant: 'danger',
        title: 'Não foi possível salvar',
        description: errorMessage(error, 'Tente novamente.'),
      })
    }
  }

  const remove = async () => {
    if (!deleting) return
    try {
      await mutations.remove.mutateAsync(deleting.id)
      notify({ variant: 'success', title: 'Projeto excluído', description: deleting.name })
      setDeleting(null)
    } catch (error) {
      notify({
        variant: 'danger',
        title: 'Não foi possível excluir',
        description: errorMessage(error, 'Tente novamente.'),
      })
    }
  }

  return (
    <DashboardLayout
      activePage="projects"
      title="Projetos"
      description="Gerencie seus projetos e acompanhe os dispositivos vinculados"
      badges={
        <SummaryBadges
          projects={list.length}
          online={online}
          offline={allDevices.length - online}
        />
      }
      action={
        <Button
          type="button"
          className="dashboard-header-action"
          leftIcon={<Plus aria-hidden="true" size={16} />}
          onClick={() => setEditing('new')}
        >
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
          {projects.isPending ? (
            <p role="status">Carregando projetos…</p>
          ) : projects.isError ? (
            <QueryError error={projects.error} onRetry={() => projects.refetch()} />
          ) : list.length === 0 ? (
            <p className="home-filter-empty">
              Você ainda não tem projetos. Crie o primeiro para cadastrar dispositivos.
            </p>
          ) : (
            <div className="dashboard-project-list">
              {list.map((project) => (
                <ProjectCard
                  key={project.id}
                  name={project.name}
                  activity={formatAgo(project.updatedAt)}
                  meta={[
                    { label: 'DESCRIÇÃO', icon: FileText, value: project.description },
                    {
                      label: 'VISIBILIDADE',
                      icon: Eye,
                      value: visibilityLabel[project.visibility],
                    },
                    {
                      label: 'CRIADO EM',
                      icon: CalendarDays,
                      value: formatDate(project.createdAt),
                    },
                  ]}
                  onSelect={() => navigate(`/dispositivos?projectId=${project.id}`)}
                  actions={
                    <div className="dashboard-row-actions">
                      <Button
                        variant="ghost"
                        size="small"
                        aria-label={`Editar ${project.name}`}
                        onClick={() => setEditing(project)}
                      >
                        <Pencil size={18} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="small"
                        className="dashboard-delete-action"
                        aria-label={`Excluir ${project.name}`}
                        onClick={() => setDeleting(project)}
                      >
                        <Trash2 size={18} />
                      </Button>
                    </div>
                  }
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
      {editing && (
        <ProjectDialog
          project={editing === 'new' ? undefined : editing}
          pending={mutations.create.isPending || mutations.update.isPending}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Excluir projeto"
          description={`"${deleting.name}" será excluído. Essa ação não pode ser desfeita.`}
          confirmLabel="Excluir projeto"
          pending={mutations.remove.isPending}
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        />
      )}
    </DashboardLayout>
  )
}

function ProjectDialog({
  project,
  pending,
  onClose,
  onSave,
}: {
  project?: Project
  pending: boolean
  onClose: () => void
  onSave: (input: CreateProjectInput) => void
}) {
  const [name, setName] = useState(project?.name ?? '')
  const [description, setDescription] = useState(project?.description ?? '')
  const [visibility, setVisibility] = useState<Project['visibility']>(
    project?.visibility ?? 'private',
  )
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSave({ name: name.trim(), description: description.trim(), visibility })
  }
  return (
    <DashboardDialog
      title={project ? 'Editar projeto' : 'Criar projeto'}
      description={
        project ? 'Atualize as informações do projeto.' : 'Cadastre um novo projeto no dashboard.'
      }
      onClose={onClose}
    >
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
          Descrição
          <input
            required
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Objetivo e local do projeto"
          />
        </label>
        <label>
          Visibilidade
          <select
            value={visibility}
            onChange={(event) => setVisibility(event.target.value as Project['visibility'])}
          >
            <option value="private">Privado (só você)</option>
            <option value="public">Público (dados abertos)</option>
          </select>
        </label>
        <div className="dashboard-dialog-actions">
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={pending}>
            Salvar projeto
          </Button>
        </div>
      </form>
    </DashboardDialog>
  )
}
