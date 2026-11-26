import { Typography } from '@uaipy/ui'
import { createColumnHelper } from '@tanstack/react-table'

import {
  DashboardDataTable,
  dashboardTableFeatures,
} from '../../../components/dashboard/DashboardDataTable'

interface SensorReading {
  sensor: string
  last: string
  average: string
  trend: string
}

const readings: SensorReading[] = [
  { sensor: 'Temperatura', last: '24,8 °C', average: '23,4 °C', trend: 'Estável' },
  { sensor: 'Umidade do ar', last: '68%', average: '65%', trend: 'Estável' },
  { sensor: 'Umidade do solo', last: '42%', average: '45%', trend: 'Atenção' },
]

const column = createColumnHelper<typeof dashboardTableFeatures, SensorReading>()
const columns = column.columns([
  column.accessor('sensor', { header: 'Sensor' }),
  column.accessor('last', { header: 'Última leitura' }),
  column.accessor('average', { header: 'Média no período' }),
  column.accessor('trend', { header: 'Tendência' }),
])

export function SensorReadingsTable() {
  return (
    <section
      className="dashboard-panel dashboard-sensor-table"
      aria-labelledby="sensor-readings-title"
    >
      <div className="dashboard-panel-heading">
        <Typography as="h2" size="xl" id="sensor-readings-title">
          Detalhamento por sensor
        </Typography>
        <p>Resumo ilustrativo das medições disponíveis</p>
      </div>
      <DashboardDataTable
        data={readings}
        columns={columns}
        caption="Leitura, média e tendência dos sensores"
      />
    </section>
  )
}
