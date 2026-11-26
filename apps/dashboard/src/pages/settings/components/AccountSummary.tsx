import { Typography } from '@uaipy/ui'

const details = [
  ['Tipo de acesso', 'Cientista'],
  ['Projetos cadastrados', '3'],
  ['Dispositivos vinculados', '9'],
]

export function AccountSummary() {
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
      <span className="dashboard-account-badge">Perfil Cientista</span>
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
