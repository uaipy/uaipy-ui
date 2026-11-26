import { useMemo, useState } from 'react'
import { Download, Eye, Pencil, Trash2 } from 'lucide-react'
import { Button, Typography } from '@uaipy/ui'
import { createColumnHelper } from '@tanstack/react-table'

import {
  DashboardDataTable,
  dashboardTableFeatures,
} from '../../../components/dashboard/DashboardDataTable'
import type { HomeDevice } from '../../home/types'

const column = createColumnHelper<typeof dashboardTableFeatures, HomeDevice>()

interface DevicesTableProps {
  devices: HomeDevice[]
  isLoading: boolean
}

export function DevicesTable({ devices, isLoading }: DevicesTableProps) {
  const [selectedDevice, setSelectedDevice] = useState<HomeDevice | null>(null)
  const columns = useMemo(
    () =>
      column.columns([
        column.accessor('name', { header: 'Nome do Dispositivo' }),
        column.accessor('status', {
          header: 'Status',
          cell: ({ row }) => (
            <span className={`home-device-status ${row.original.statusClass}`}>
              <span className="home-device-dot" />
              {row.original.status}
            </span>
          ),
        }),
        column.accessor('project', { header: 'Projeto' }),
        column.accessor('lastUpdated', { header: 'Última Atualização' }),
        column.display({
          id: 'actions',
          header: 'Ações',
          enableSorting: false,
          cell: ({ row }) => (
            <div className="dashboard-row-actions">
              <Button
                variant="ghost"
                size="small"
                aria-label={`Visualizar ${row.original.name}`}
                onClick={() => setSelectedDevice(row.original)}
              >
                <Eye size={18} />
              </Button>
              <Button
                variant="ghost"
                size="small"
                aria-label={`Editar ${row.original.name}`}
                onClick={() => setSelectedDevice(row.original)}
              >
                <Pencil size={18} />
              </Button>
              <Button
                variant="ghost"
                size="small"
                aria-label={`Baixar dados de ${row.original.name}`}
                onClick={() => setSelectedDevice(row.original)}
              >
                <Download size={18} />
              </Button>
              <Button
                variant="ghost"
                size="small"
                className="dashboard-delete-action"
                aria-label={`Excluir ${row.original.name}`}
                onClick={() => setSelectedDevice(row.original)}
              >
                <Trash2 size={18} />
              </Button>
            </div>
          ),
        }),
      ]),
    [],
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
          emptyMessage="Nenhum dispositivo corresponde à busca."
        />
      )}
      {selectedDevice && (
        <div
          className="dashboard-dialog-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedDevice(null)
          }}
        >
          <section
            className="dashboard-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="device-details-title"
          >
            <div className="dashboard-panel-heading">
              <Typography as="h2" size="xl" id="device-details-title">
                {selectedDevice.name}
              </Typography>
              <p>Detalhes do dispositivo</p>
            </div>
            <dl className="dashboard-device-detail">
              <div>
                <dt>Status</dt>
                <dd>{selectedDevice.status}</dd>
              </div>
              <div>
                <dt>Projeto</dt>
                <dd>{selectedDevice.project}</dd>
              </div>
              <div>
                <dt>IP</dt>
                <dd>{selectedDevice.ip}</dd>
              </div>
              <div>
                <dt>Última atualização</dt>
                <dd>{selectedDevice.lastUpdated}</dd>
              </div>
            </dl>
            <Button type="button" variant="ghost" onClick={() => setSelectedDevice(null)}>
              Fechar
            </Button>
          </section>
        </div>
      )}
    </section>
  )
}
