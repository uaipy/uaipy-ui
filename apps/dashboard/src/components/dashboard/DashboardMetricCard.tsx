import type { LucideIcon } from 'lucide-react'
import { Ellipsis } from 'lucide-react'

interface DashboardMetricCardProps {
  label: string
  value: string
  icon: LucideIcon
  tone: 'green' | 'blue' | 'red'
  status: string
  statusTone: 'success' | 'info' | 'danger' | 'warning'
  detail?: string
}

export function DashboardMetricCard({
  label,
  value,
  icon: Icon,
  tone,
  status,
  statusTone,
  detail,
}: DashboardMetricCardProps) {
  return (
    <article className="dashboard-metric-card">
      <div className="dashboard-metric-heading">
        <span className={`dashboard-metric-icon ${tone}`}>
          <Icon aria-hidden="true" size={16} />
        </span>
        <h3>{label}</h3>
        <Ellipsis aria-hidden="true" size={18} />
      </div>
      <strong>{value}</strong>
      <div className="dashboard-metric-footer">
        <span className={`dashboard-status-pill ${statusTone}`}>{status}</span>
        {detail && <span>{detail}</span>}
      </div>
    </article>
  )
}
