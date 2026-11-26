import { useMemo, useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { ArrowDown, Cpu, Plus, Search } from 'lucide-react'
import { Button, Typography, notify } from '@uaipy/ui'

import { DashboardLayout } from '../../components/dashboard/DashboardLayout'
import { DashboardMetrics, type DashboardMetric } from '../../components/dashboard/DashboardMetrics'
import { useDashboardDevices } from '../../hooks/use-dashboard-data'
import type { HomeDevice } from '../home/types'
import { DevicesTable } from './components/DevicesTable'

const metrics: DashboardMetric[] = [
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
  {
    label: 'Total de dispositivos',
    value: '9',
    icon: Cpu,
    tone: 'green',
    status: 'Cadastrados',
    statusTone: 'info',
  },
]

export function DevicesPage() {
  const { data = [], isLoading } = useDashboardDevices()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [project, setProject] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const projects = useMemo(() => Array.from(new Set(data.map((device) => device.project))), [data])
  const filtered = data.filter((device) => {
    const matchesSearch = `${device.name} ${device.project} ${device.ip}`
      .toLocaleLowerCase()
      .includes(search.toLocaleLowerCase())
    return matchesSearch && (!project || device.project === project)
  })

  return (
    <DashboardLayout
      activePage="devices"
      title="Dispositivos"
      description="Acompanhe status, projeto e atualizações dos dispositivos"
      action={
        <Button
          type="button"
          className="dashboard-header-action"
          onClick={() => setCreateOpen(true)}
        >
          <Plus aria-hidden="true" size={16} />
          Criar dispositivo
        </Button>
      }
      controls={
        <div className="dashboard-filter-row">
          <label className="dashboard-field">
            Buscar dispositivo
            <span className="dashboard-input-wrap">
              <Search aria-hidden="true" size={16} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar por nome, projeto, IP..."
              />
            </span>
          </label>
          <label className="dashboard-field">
            Projeto
            <span className="dashboard-input-wrap">
              <select value={project} onChange={(event) => setProject(event.target.value)}>
                <option value="">Todos os projetos</option>
                {projects.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
              <ArrowDown aria-hidden="true" size={16} />
            </span>
          </label>
        </div>
      }
    >
      <DashboardMetrics metrics={metrics} />
      <DevicesTable devices={filtered} isLoading={isLoading} />
      {createOpen && (
        <CreateDeviceDialog
          projects={projects}
          onClose={() => setCreateOpen(false)}
          onSave={(device) => {
            queryClient.setQueryData<HomeDevice[]>(['dashboard', 'devices'], (current = []) => [
              ...current,
              device,
            ])
            notify({
              variant: 'success',
              title: 'Dispositivo criado',
              description: `${device.name} foi adicionado ao dashboard.`,
            })
            setCreateOpen(false)
          }}
        />
      )}
    </DashboardLayout>
  )
}

function CreateDeviceDialog({
  projects,
  onClose,
  onSave,
}: {
  projects: string[]
  onClose: () => void
  onSave: (device: HomeDevice) => void
}) {
  const [name, setName] = useState('')
  const [project, setProject] = useState(projects[0] ?? '')
  const [type, setType] = useState('Gateway LoRa')
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSave({
      name: name.trim(),
      kind: type,
      status: 'Ativo',
      statusClass: 'active',
      project: project || 'Sem projeto',
      lastUpdated: 'Agora',
      ip: 'Não configurado',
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
        aria-labelledby="create-device-title"
      >
        <div className="dashboard-panel-heading">
          <Typography as="h2" size="xl" id="create-device-title">
            Criar dispositivo
          </Typography>
          <p>Adicione um dispositivo ao seu projeto.</p>
        </div>
        <form onSubmit={submit}>
          <label>
            Nome do dispositivo
            <input
              autoFocus
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ex.: Gateway do laboratório"
            />
          </label>
          <label>
            Tipo de dispositivo
            <select value={type} onChange={(event) => setType(event.target.value)}>
              <option>Gateway LoRa</option>
              <option>CTD Local</option>
              <option>Sensor</option>
            </select>
          </label>
          <label>
            Projeto
            <select value={project} onChange={(event) => setProject(event.target.value)}>
              <option value="">Sem projeto</option>
              {projects.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <div className="dashboard-dialog-actions">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">Salvar dispositivo</Button>
          </div>
        </form>
      </section>
    </div>
  )
}
