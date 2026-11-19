import { Typography } from '@uaipy/ui'

import { useDevices, useProjects } from '../../../hooks/use-resources'
import { useSession } from '../../../lib/session'

const roleLabel = { scientist: 'Cientista', enthusiast: 'Entusiasta' } as const

export function AccountSummary() {
  const session = useSession()
  const role = session?.user.role ?? 'enthusiast'
  const projects = useProjects()
  const devices = useDevices()
  // Entusiastas recebem 403 nessas rotas: mostra "—" em vez de zero.
  const count = (value: number | undefined, isError: boolean) =>
    isError ? '—' : value === undefined ? '…' : String(value)
  const details = [
    ['Tipo de acesso', roleLabel[role]],
    ['Projetos cadastrados', count(projects.data?.total, projects.isError)],
    ['Dispositivos vinculados', count(devices.data?.length, devices.isError)],
  ]
  return (
    <section
      className="dashboard-panel dashboard-account-panel"
      aria-labelledby="account-summary-title"
    >
      <div className="dashboard-panel-heading">
        <Typography as="h2" size="xl" id="account-summary-title">
          Sua conta
        </Typography>
        <p>Visão geral do perfil atual</p>
      </div>
      <span className="dashboard-account-badge">Perfil {roleLabel[role]}</span>
      <dl>
        {details.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
