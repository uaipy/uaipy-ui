const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

interface SummaryBadgesProps {
  projects: number
  online: number
  offline: number
}

/** Linha de badges do cabeçalho (Figma: Home e Projetos). */
export function SummaryBadges({ projects, online, offline }: SummaryBadgesProps) {
  return (
    <div className="home-summary-badges" aria-label="Resumo">
      <span className="success">{plural(projects, 'projeto ativo', 'projetos ativos')}</span>
      <span className="info">
        {plural(online, 'dispositivo conectado', 'dispositivos conectados')}
      </span>
      {offline > 0 && (
        <span className="warning">
          {plural(offline, 'dispositivo sem conexão', 'dispositivos sem conexão')}
        </span>
      )}
    </div>
  )
}
