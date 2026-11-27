import { useMemo } from 'react'
import { Download, Eye, Pencil, Trash2 } from 'lucide-react'
import { Button, Typography } from '@uaipy/ui'
import { createColumnHelper } from '@tanstack/react-table'

import {
  DashboardDataTable,
  dashboardTableFeatures,
} from '../../../components/dashboard/DashboardDataTable'
import { deviceStatusView, formatAgo, lastSeen } from '../../../lib/format'
import type { Device } from '../../../services/resources-service'

const column = createColumnHelper<typeof dashboardTableFeatures, Device>()

interface DevicesTableProps {
  devices: Device[]
  projectNames: Map<string, string>
  isLoading: boolean
  emptyMessage: string
  onView: (device: Device) => void
  onEdit: (device: Device) => void
  onDownload: (device: Device) => void
  onDelete: (device: Device) => void
}

export function DevicesTable({
  devices,
  projectNames,
  isLoading,
  emptyMessage,
  onView,
  onEdit,
  onDownload,
  onDelete,
}: DevicesTableProps) {
  const columns = useMemo(
    () =>
      column.columns([
        column.accessor('name', { header: 'Nome do Dispositivo' }),
        column.accessor('status', {
          header: 'Status',
          cell: ({ getValue }) => {
            const view = deviceStatusView[getValue()]
            return (
              <span className={`home-device-status ${view.className}`}>
                <span className="home-device-dot" />
                {view.label}
              </span>
            )
          },
        }),
        column.accessor((device) => projectNames.get(device.projectId) ?? '—', {
          id: 'project',
          header: 'Projeto',
        }),
        column.accessor((device) => lastSeen(device) ?? '', {
          id: 'lastSeenAt',
          header: 'Última Atualização',
          cell: ({ getValue }) => (getValue() ? formatAgo(getValue()) : 'Sem leituras'),
        }),
        column.display({
          id: 'actions',
          header: 'Ações',
          enableSorting: false,
          cell: ({ row }) => (
            <div className="dashboard-row-actions">
              <Button
                variant="ghost"
                size="small"
                aria-label={`Ver sensores de ${row.original.name}`}
                onClick={() => onView(row.original)}
              >
                <Eye size={18} />
              </Button>
              <Button
                variant="ghost"
                size="small"
                aria-label={`Editar ${row.original.name}`}
                onClick={() => onEdit(row.original)}
              >
                <Pencil size={18} />
              </Button>
              <Button
                variant="ghost"
                size="small"
                aria-label={`Baixar dados de ${row.original.name}`}
                onClick={() => onDownload(row.original)}
              >
                <Download size={18} />
              </Button>
              <Button
                variant="ghost"
                size="small"
                className="dashboard-delete-action"
                aria-label={`Excluir ${row.original.name}`}
                onClick={() => onDelete(row.original)}
              >
                <Trash2 size={18} />
              </Button>
            </div>
          ),
        }),
      ]),
    [projectNames, onView, onEdit, onDownload, onDelete],
  )
  return (
    <section
      className="dashboard-panel dashboard-device-table"
      aria-labelledby="all-devices-heading"
    >
      <div className="dashboard-panel-heading">
        <Typography as="h2" size="xl" id="all-devices-heading">
          Todos os dispositivos
        </Typography>
        <p>Status e última atualização dos dispositivos cadastrados</p>
      </div>
      {isLoading ? (
        <p role="status">Carregando dispositivos…</p>
      ) : (
        <DashboardDataTable
          className="dashboard-devices-data-table"
          columns={columns}
          data={devices}
          caption="Dispositivos cadastrados, status, projeto, atualização e ações"
          emptyMessage={emptyMessage}
        />
      )}
    </section>
  )
}
