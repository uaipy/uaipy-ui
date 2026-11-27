import { lazy, Suspense, useMemo, useState } from 'react'
import { Activity, CalendarDays, ChevronDown, Cpu, Folder } from 'lucide-react'
import { Button, Typography, notify } from '@uaipy/ui'

import { DashboardLayout } from '../../components/dashboard/DashboardLayout'
import { DashboardMetrics, type DashboardMetric } from '../../components/dashboard/DashboardMetrics'
import { QueryError } from '../../components/dashboard/QueryError'
import { ChartVariantToggle } from '../../components/dashboard/ChartVariantToggle'
import type { ChartVariant } from '../../components/dashboard/SeriesChart'
import { useProjectSeries, useProjects } from '../../hooks/use-resources'
import { periodStart, sortReadings, toCsv } from '../../lib/readings'
import { ReportSummary } from './components/ReportSummary'
import { SensorReadingsTable } from './components/SensorReadingsTable'

const SeriesChart = lazy(() =>
  import('../../components/dashboard/SeriesChart').then((module) => ({
    default: module.SeriesChart,
  })),
)

const periods = [
  { value: '7', label: 'Últimos 7 dias' },
  { value: '30', label: 'Últimos 30 dias' },
  { value: '90', label: 'Últimos 90 dias' },
]

export function ReportsPage() {
  const projects = useProjects()
  const [selectedProject, setSelectedProject] = useState('')
  const [period, setPeriod] = useState('30')
  const [variant, setVariant] = useState<ChartVariant>('line')
  const projectList = useMemo(() => projects.data?.projects ?? [], [projects.data])
  const projectId = selectedProject || projectList[0]?.id || ''
  const project = projectList.find((item) => item.id === projectId)
  const periodLabel = periods.find((item) => item.value === period)?.label ?? ''

  const query = useProjectSeries(projectId || undefined, periodStart(Number(period)))
  const devices = useMemo(() => query.data?.devices ?? [], [query.data])
  const series = useMemo(() => query.data?.series ?? [], [query.data])
  const withData = useMemo(() => series.filter((item) => item.readings.length > 0), [series])
  const readingsCount = series.reduce((sum, item) => sum + item.readings.length, 0)
  const online = devices.filter((device) => device.status === 'online').length
  const offline = devices.length - online

  const metrics: DashboardMetric[] = [
    {
      label: 'Leituras no período',
      value: readingsCount.toLocaleString('pt-BR'),
      icon: Activity,
      tone: 'green',
      status: `${period} dias`,
      statusTone: 'info',
    },
    {
      label: 'Dispositivos ativos',
      value: String(online),
      icon: Cpu,
      tone: 'blue',
      status: offline ? `de ${devices.length}` : 'Estável',
      statusTone: 'success',
    },
    {
      label: 'Alertas de conexão',
      value: String(offline),
      icon: Cpu,
      tone: 'red',
      status: offline ? 'Verificar' : 'Normal',
      statusTone: offline ? 'danger' : 'success',
      detail: 'Offline ou com erro',
    },
  ]

  const exportReport = () => {
    const rows: (string | number)[][] = [['Dispositivo', 'Sensor', 'Unidade', 'Data/hora', 'Valor']]
    for (const item of withData) {
      for (const reading of sortReadings(item.readings)) {
        rows.push([
          item.device.name,
          item.actor.name,
          item.actor.unit_of_measurement,
          reading.timestamp,
          reading.value,
        ])
      }
    }
    const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `relatorio-${(project?.name ?? 'uaipy').toLowerCase().replace(/\s+/g, '-')}-${period}d.csv`
    link.click()
    URL.revokeObjectURL(url)
    notify({
      variant: 'success',
      title: 'Relatório exportado',
      description: `${rows.length - 1} leituras no arquivo CSV.`,
    })
  }

  return (
    <DashboardLayout
      activePage="reports"
      title="Relatórios"
      description="Analise leituras e disponibilidade dos dispositivos"
      action={
        <Button
          type="button"
          className="dashboard-header-action"
          disabled={withData.length === 0}
          onClick={exportReport}
        >
          Exportar relatório
        </Button>
      }
      controls={
        <div className="dashboard-filter-row">
          <label className="dashboard-field">
            Projeto
            <span className="dashboard-input-wrap">
              <Folder aria-hidden="true" size={15} />
              <select
                value={projectId}
                onChange={(event) => setSelectedProject(event.target.value)}
                disabled={projectList.length === 0}
              >
                {projectList.length === 0 && <option value="">Nenhum projeto</option>}
                {projectList.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
              <ChevronDown aria-hidden="true" size={16} />
            </span>
          </label>
          <label className="dashboard-field">
            Período
            <span className="dashboard-input-wrap">
              <CalendarDays aria-hidden="true" size={15} />
              <select value={period} onChange={(event) => setPeriod(event.target.value)}>
                {periods.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
              <ChevronDown aria-hidden="true" size={16} />
            </span>
          </label>
        </div>
      }
    >
      {projects.isError ? (
        <QueryError error={projects.error} onRetry={() => projects.refetch()} />
      ) : query.isError ? (
        <QueryError error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <>
          <DashboardMetrics metrics={metrics} />
          <section
            className="dashboard-panel dashboard-report-panel"
            aria-labelledby="readings-report-heading"
          >
            <div className="dashboard-panel-heading chart-panel-heading">
              <div>
                <Typography as="h2" size="xl" id="readings-report-heading">
                  Leituras dos sensores
                </Typography>
                <p>
                  Evolução das leituras no período selecionado · passe o mouse para ver os valores
                </p>
              </div>
              <ChartVariantToggle value={variant} onChange={setVariant} />
            </div>
            <div className="dashboard-report-layout">
              {projects.isPending || (projectId && query.isPending) ? (
                <div className="dashboard-report-chart" role="status">
                  Carregando leituras…
                </div>
              ) : withData.length === 0 ? (
                <div className="dashboard-report-chart dashboard-query-state" role="status">
                  <strong>Sem leituras no período</strong>
                  <p>
                    {projectList.length
                      ? 'Os sensores deste projeto não enviaram dados nesse intervalo.'
                      : 'Cadastre um projeto e um dispositivo para gerar relatórios.'}
                  </p>
                </div>
              ) : (
                <Suspense
                  fallback={
                    <div className="dashboard-report-chart" role="status">
                      Carregando gráfico…
                    </div>
                  }
                >
                  <SeriesChart
                    series={withData}
                    variant={variant}
                    className="dashboard-report-chart"
                    label={`Gráfico de leituras de ${project?.name ?? ''} nos ${periodLabel.toLowerCase()}`}
                  />
                </Suspense>
              )}
              <ReportSummary
                rows={[
                  ['Projeto', project?.name ?? '—'],
                  ['Período', periodLabel],
                  ['Sensores monitorados', String(series.length)],
                  ['Dispositivos conectados', `${online} de ${devices.length}`],
                ]}
              />
            </div>
          </section>
          <SensorReadingsTable series={series} />
        </>
      )}
    </DashboardLayout>
  )
}
