import { useMemo } from 'react'
import { Typography } from '@uaipy/ui'
import { createColumnHelper } from '@tanstack/react-table'

import { DashboardDataTable, dashboardTableFeatures } from '../../../components/dashboard/DashboardDataTable'
import { formatValue, readingStats, trendLabel, type SensorSeries } from '../../../lib/readings'

interface SensorRow {
  id: string
  sensor: string
  device: string
  last: string
  average: string
  range: string
  trend: string
}

const column = createColumnHelper<typeof dashboardTableFeatures, SensorRow>()
const columns = column.columns([
  column.accessor('sensor', { header: 'Sensor' }),
  column.accessor('device', { header: 'Dispositivo' }),
  column.accessor('last', { header: 'Última leitura' }),
  column.accessor('average', { header: 'Média no período' }),
  column.accessor('range', { header: 'Mín / Máx' }),
  column.accessor('trend', { header: 'Tendência' }),
])

export function SensorReadingsTable({ series }: { series: SensorSeries[] }) {
  const rows = useMemo<SensorRow[]>(
    () =>
      series.map(({ actor, device, readings }) => {
        const stats = readingStats(readings, actor)
        const unit = actor.unit_of_measurement
        return {
          id: actor.id,
          sensor: actor.name,
          device: device.name,
          last: stats ? formatValue(stats.last, unit) : 'Sem leituras',
          average: stats ? formatValue(stats.avg, unit) : '—',
          range: stats ? `${formatValue(stats.min, unit)} / ${formatValue(stats.max, unit)}` : '—',
          trend: !stats ? '—' : stats.alert ? 'Atenção · fora da faixa' : trendLabel[stats.trend],
        }
      }),
    [series],
  )
  return (
    <section className="dashboard-panel dashboard-sensor-table" aria-labelledby="sensor-readings-title">
      <div className="dashboard-panel-heading"><Typography as="h2" size="xl" id="sensor-readings-title">Detalhamento por sensor</Typography><p>Última leitura, média e variação no período</p></div>
      <DashboardDataTable data={rows} columns={columns} caption="Leitura, média, mínimo, máximo e tendência por sensor" emptyMessage="Nenhum sensor cadastrado neste projeto." />
    </section>
  )
}
