import { useMemo, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronDown, Cpu, Plus, Search } from 'lucide-react'
import { Button, notify } from '@uaipy/ui'

import { DashboardLayout } from '../../components/dashboard/DashboardLayout'
import { DashboardMetrics, type DashboardMetric } from '../../components/dashboard/DashboardMetrics'
import { ConfirmDialog, DashboardDialog } from '../../components/dashboard/DashboardDialog'
import { QueryError, errorMessage } from '../../components/dashboard/QueryError'
import { useDeviceMutations, useDevices, useProjects } from '../../hooks/use-resources'
import { deviceStatusView, deviceTypeLabel } from '../../lib/format'
import { periodStart, sortReadings, toCsv } from '../../lib/readings'
import {
  readingsService,
  type CreateDeviceInput,
  type Device,
  type Project,
} from '../../services/resources-service'
import { DevicesTable } from './components/DevicesTable'
import { DeviceDetailsDialog } from './components/DeviceDetailsDialog'

export function DevicesPage() {
  const [params, setParams] = useSearchParams()
  const projectId = params.get('projectId') ?? ''
  const projects = useProjects()
  const devices = useDevices(projectId || undefined)
  const mutations = useDeviceMutations()
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<Device | 'new' | null>(null)
  const [viewing, setViewing] = useState<Device | null>(null)
  const [deleting, setDeleting] = useState<Device | null>(null)

  const projectList = useMemo(() => projects.data?.projects ?? [], [projects.data])
  const projectNames = useMemo(
    () => new Map(projectList.map((project) => [project.id, project.name])),
    [projectList],
  )
  const list = devices.data ?? []
  const term = search.toLocaleLowerCase()
  const filtered = list.filter((device) =>
    `${device.name} ${device.serialNumber} ${projectNames.get(device.projectId) ?? ''}`
      .toLocaleLowerCase()
      .includes(term),
  )
  const online = list.filter((device) => device.status === 'online').length
  const metrics: DashboardMetric[] = [
    {
      label: 'Dispositivos conectados',
      value: String(online),
      icon: Cpu,
      tone: 'blue',
      status: deviceStatusView.online.label,
      statusTone: 'success',
    },
    {
      label: 'Dispositivos sem conexão',
      value: String(list.length - online),
      icon: Cpu,
      tone: 'red',
      status: 'Verificar',
      statusTone: 'danger',
    },
    {
      label: 'Total de dispositivos',
      value: String(list.length),
      icon: Cpu,
      tone: 'green',
      status: 'Cadastrados',
      statusTone: 'info',
    },
  ]

  const save = async (input: CreateDeviceInput) => {
    try {
      if (editing === 'new') {
        await mutations.create.mutateAsync(input)
        notify({ variant: 'success', title: 'Dispositivo criado', description: input.name })
      } else if (editing) {
        const { name, description, deviceType } = input
        await mutations.update.mutateAsync({
          id: editing.id,
          input: { name, description, deviceType },
        })
        notify({ variant: 'success', title: 'Dispositivo atualizado', description: input.name })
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

  /** CSV com as leituras dos últimos 30 dias de todos os sensores do dispositivo. */
  const download = async (device: Device) => {
    try {
      const series = await readingsService.deviceSeries(device, { start: periodStart(30) })
      const rows: (string | number)[][] = [['Sensor', 'Unidade', 'Data/hora', 'Valor']]
      for (const item of series) {
        for (const reading of sortReadings(item.readings)) {
          rows.push([
            item.actor.name,
            item.actor.unit_of_measurement,
            reading.timestamp,
            reading.value,
          ])
        }
      }
      if (rows.length === 1) {
        notify({
          variant: 'info',
          title: 'Sem leituras',
          description: `${device.name} não enviou dados nos últimos 30 dias.`,
        })
        return
      }
      const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }))
      const link = document.createElement('a')
      link.href = url
      link.download = `${device.serialNumber}-30d.csv`
      link.click()
      URL.revokeObjectURL(url)
      notify({
        variant: 'success',
        title: 'Dados baixados',
        description: `${rows.length - 1} leituras de ${device.name}.`,
      })
    } catch (error) {
      notify({
        variant: 'danger',
        title: 'Não foi possível baixar',
        description: errorMessage(error, 'Tente novamente.'),
      })
    }
  }

  const remove = async () => {
    if (!deleting) return
    try {
      await mutations.remove.mutateAsync(deleting.id)
      notify({ variant: 'success', title: 'Dispositivo excluído', description: deleting.name })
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
      activePage="devices"
      title="Dispositivos"
      description="Acompanhe status, projeto e atualizações dos dispositivos"
      action={
        <Button
          type="button"
          className="dashboard-header-action"
          leftIcon={<Plus aria-hidden="true" size={16} />}
          disabled={projectList.length === 0}
          onClick={() => setEditing('new')}
        >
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
                placeholder="Buscar por nome, projeto, nº de série..."
              />
            </span>
          </label>
          <label className="dashboard-field">
            Projeto
            <span className="dashboard-input-wrap">
              <select
                value={projectId}
                onChange={(event) =>
                  setParams(event.target.value ? { projectId: event.target.value } : {})
                }
              >
                <option value="">Todos os projetos</option>
                {projectList.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
              <ChevronDown aria-hidden="true" size={16} />
            </span>
          </label>
        </div>
      }
    >
      <DashboardMetrics metrics={metrics} />
      {devices.isError ? (
        <QueryError error={devices.error} onRetry={() => devices.refetch()} />
      ) : (
        <DevicesTable
          devices={filtered}
          projectNames={projectNames}
          isLoading={devices.isPending}
          emptyMessage={
            list.length === 0
              ? 'Nenhum dispositivo cadastrado ainda.'
              : 'Nenhum dispositivo corresponde à busca.'
          }
          onView={setViewing}
          onEdit={setEditing}
          onDownload={download}
          onDelete={setDeleting}
        />
      )}
      {editing && (
        <DeviceDialog
          device={editing === 'new' ? undefined : editing}
          projects={projectList}
          defaultProjectId={projectId}
          pending={mutations.create.isPending || mutations.update.isPending}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}
      {viewing && (
        <DeviceDetailsDialog
          device={viewing}
          projectName={projectNames.get(viewing.projectId)}
          onClose={() => setViewing(null)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Excluir dispositivo"
          description={`"${deleting.name}" e seus sensores deixarão de receber leituras. Essa ação não pode ser desfeita.`}
          confirmLabel="Excluir dispositivo"
          pending={mutations.remove.isPending}
          onConfirm={remove}
          onClose={() => setDeleting(null)}
        />
      )}
    </DashboardLayout>
  )
}

interface DeviceDialogProps {
  device?: Device
  projects: Project[]
  defaultProjectId: string
  pending: boolean
  onClose: () => void
  onSave: (input: CreateDeviceInput) => void
}

function DeviceDialog({
  device,
  projects,
  defaultProjectId,
  pending,
  onClose,
  onSave,
}: DeviceDialogProps) {
  const [name, setName] = useState(device?.name ?? '')
  const [description, setDescription] = useState(device?.description ?? '')
  const [deviceType, setDeviceType] = useState<Device['deviceType']>(device?.deviceType ?? 'sensor')
  const [projectId, setProjectId] = useState(
    device?.projectId ?? (defaultProjectId || projects[0]?.id || ''),
  )
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSave({ name: name.trim(), description: description.trim(), deviceType, projectId })
  }
  return (
    <DashboardDialog
      title={device ? 'Editar dispositivo' : 'Criar dispositivo'}
      description={
        device
          ? `Nº de série ${device.serialNumber}`
          : 'O número de série é gerado ao salvar e deve ser configurado no hardware.'
      }
      onClose={onClose}
    >
      <form onSubmit={submit}>
        <label>
          Nome do dispositivo
          <input
            autoFocus
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ex.: Estação do laboratório"
          />
        </label>
        <label>
          Descrição
          <input
            required
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Onde está instalado e o que mede"
          />
        </label>
        <label>
          Tipo de dispositivo
          <select
            value={deviceType}
            onChange={(event) => setDeviceType(event.target.value as Device['deviceType'])}
          >
            {Object.entries(deviceTypeLabel).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Projeto
          <select
            required
            disabled={!!device}
            value={projectId}
            onChange={(event) => setProjectId(event.target.value)}
          >
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </label>
        <div className="dashboard-dialog-actions">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" loading={pending}>
            Salvar dispositivo
          </Button>
        </div>
      </form>
    </DashboardDialog>
  )
}
