import { Typography } from '@uaipy/ui'

import { useDevices, useProjects, usePublicProjects } from '../../../hooks/use-resources'
import { useSession } from '../../../lib/session'

const roleLabel = { scientist: 'Cientista', enthusiast: 'Entusiasta' } as const

export function AccountSummary() {
  const session = useSession()
  const role = session?.user.role ?? 'enthusiast'
  const isScientist = role === 'scientist'
  // Entusiastas recebem 403 nas rotas de cientista: nem chegam a chamá-las.
  const projects = useProjects({ enabled: isScientist })
  const devices = useDevices(undefined, { enabled: isScientist })
  const publicProjects = usePublicProjects()
  const count = (value: number | undefined, isError: boolean) =>
    isError ? '—' : value === undefined ? '…' : String(value)
  const details = isScientist
    ? [
        ['Tipo de acesso', roleLabel[role]],
        ['Projetos cadastrados', count(projects.data?.total, projects.isError)],
        ['Dispositivos vinculados', count(devices.data?.length, devices.isError)],
      ]
    : [
        ['Tipo de acesso', roleLabel[role]],
        [
          'Projetos públicos disponíveis',
          count(publicProjects.data?.projects.length, publicProjects.isError),
        ],
        ['Permissões', 'Visualização de dados públicos'],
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
