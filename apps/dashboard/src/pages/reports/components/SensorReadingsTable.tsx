import { useMemo } from 'react'
import { Typography } from '@uaipy/ui'
import { createColumnHelper } from '@tanstack/react-table'

import {
  DashboardDataTable,
  dashboardTableFeatures,
} from '../../../components/dashboard/DashboardDataTable'
import { formatValue, readingStats, trendLabel, type SensorSeries } from '../../../lib/readings'

interface SensorRow {
  id: string
  sensor: string
  last: string
  average: string
  trend: string
}

const column = createColumnHelper<typeof dashboardTableFeatures, SensorRow>()
const columns = column.columns([
  column.accessor('sensor', { header: 'Sensor' }),
  column.accessor('last', { header: 'Última leitura' }),
  column.accessor('average', { header: 'Média no período' }),
  column.accessor('trend', { header: 'Tendência' }),
])

export function SensorReadingsTable({ series }: { series: SensorSeries[] }) {
  const multipleDevices = new Set(series.map((item) => item.device.id)).size > 1
  const rows = useMemo<SensorRow[]>(
    () =>
      series.map(({ actor, device, readings }) => {
        const stats = readingStats(readings, actor)
        const unit = actor.unit_of_measurement
        return {
          id: actor.id,
          sensor: multipleDevices ? `${actor.name} · ${device.name}` : actor.name,
          last: stats ? formatValue(stats.last, unit) : 'Sem leituras',
          average: stats ? formatValue(stats.avg, unit) : '—',
          trend: !stats ? '—' : stats.alert ? 'Atenção' : trendLabel[stats.trend],
        }
      }),
    [series, multipleDevices],
  )
  return (
    <section
      className="dashboard-panel dashboard-sensor-table"
      aria-labelledby="sensor-readings-title"
    >
      <div className="dashboard-panel-heading">
        <Typography as="h2" size="xl" id="sensor-readings-title">
          Detalhamento por sensor
        </Typography>
        <p>Última leitura, média e variação no período</p>
      </div>
      <DashboardDataTable
        data={rows}
        columns={columns}
        caption="Leitura, média e tendência por sensor"
        emptyMessage="Nenhum sensor cadastrado neste projeto."
      />
    </section>
  )
}
