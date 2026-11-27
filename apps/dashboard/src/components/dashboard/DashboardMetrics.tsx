import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

import { DashboardMetricCard } from './DashboardMetricCard'

export interface DashboardMetric {
  label: string
  value: string
  icon: LucideIcon
  tone: 'green' | 'blue' | 'red'
  status: string
  statusTone: 'success' | 'info' | 'danger' | 'warning'
  detail?: string
}

interface DashboardMetricsProps {
  metrics: DashboardMetric[]
  direction?: 'row' | 'column'
  className?: string
  footer?: ReactNode
}

export function DashboardMetrics({
  metrics,
  direction = 'row',
  className,
  footer,
}: DashboardMetricsProps) {
  return (
    <section
      className={`dashboard-metrics ${direction} ${className ?? ''}`}
      aria-label="Indicadores"
    >
      {metrics.map((metric) => (
        <DashboardMetricCard key={metric.label} {...metric} />
      ))}
      {footer}
    </section>
  )
}
