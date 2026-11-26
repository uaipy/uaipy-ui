import { useMemo, useState } from 'react'
import { Activity, CalendarDays, Cpu, Download, Folder, ChevronDown } from 'lucide-react'
import { Button, Typography, notify } from '@uaipy/ui'

import { DashboardLayout } from '../../components/dashboard/DashboardLayout'
import { DashboardMetrics, type DashboardMetric } from '../../components/dashboard/DashboardMetrics'
import { ReportsChart } from '../../components/dashboard/ReportsChart'
import { useDashboardProjects } from '../../hooks/use-dashboard-data'
import { ReportSummary } from './components/ReportSummary'
import { SensorReadingsTable } from './components/SensorReadingsTable'

export function ReportsPage() {
  const { data = [] } = useDashboardProjects()
  const [project, setProject] = useState('CTD Sul de Minas')
  const [period, setPeriod] = useState('30')
  const metrics: DashboardMetric[] = useMemo(
    () => [
      {
        label: 'Leituras no período',
        value: '18.420',
        icon: Activity,
        tone: 'green',
        status: `${period} dias`,
        statusTone: 'info',
      },
      {
        label: 'Dispositivos ativos',
        value: '8',
        icon: Cpu,
        tone: 'blue',
        status: 'Estável',
        statusTone: 'success',
      },
      {
        label: 'Alertas de conexão',
        value: '1',
        icon: Cpu,
        tone: 'red',
        status: 'Verificar',
        statusTone: 'danger',
        detail: 'Últimas 24h',
      },
    ],
    [period],
  )
  const exportReport = () => {
    const rows = [
      ['Sensor', 'Última leitura', 'Média no período', 'Tendência'],
      ['Temperatura', '24,8 °C', '23,4 °C', 'Estável'],
      ['Umidade do ar', '68%', '65%', 'Estável'],
      ['Umidade do solo', '42%', '45%', 'Atenção'],
    ]
    const csv = rows.map((row) => row.join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'relatorio-uaipy.csv'
    link.click()
    URL.revokeObjectURL(url)
    notify({
      variant: 'success',
      title: 'Relatório exportado',
      description: 'O arquivo CSV foi baixado.',
    })
  }

  return (
    <DashboardLayout
      activePage="reports"
      title="Relatórios"
      description="Analise leituras e disponibilidade dos dispositivos"
      action={
        <Button type="button" className="dashboard-header-action" onClick={exportReport}>
          <Download aria-hidden="true" size={15} />
          Exportar relatório
        </Button>
      }
      controls={
        <div className="dashboard-filter-row">
          <label className="dashboard-field">
            Projeto
            <span className="dashboard-input-wrap">
              <Folder aria-hidden="true" size={15} />
              <select value={project} onChange={(event) => setProject(event.target.value)}>
                <option value="CTD Sul de Minas">CTD Sul de Minas</option>
                {data.map((item) => (
                  <option key={item.name} value={item.name}>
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
                <option value="30">Últimos 30 dias</option>
                <option value="7">Últimos 7 dias</option>
                <option value="90">Últimos 90 dias</option>
              </select>
              <ChevronDown aria-hidden="true" size={16} />
            </span>
          </label>
        </div>
      }
    >
      <DashboardMetrics metrics={metrics} />
      <section
        className="dashboard-panel dashboard-report-panel"
        aria-labelledby="readings-report-heading"
      >
        <div className="dashboard-panel-heading">
          <Typography as="h2" size="xl" id="readings-report-heading">
            Leituras dos sensores
          </Typography>
          <p>Evolução das leituras no período selecionado</p>
        </div>
        <div className="dashboard-report-layout">
          <ReportsChart />
          <ReportSummary />
        </div>
      </section>
      <SensorReadingsTable />
    </DashboardLayout>
  )
}
