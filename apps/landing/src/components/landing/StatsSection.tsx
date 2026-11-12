const stats = [
  ['4+', 'Universidades envolvidas'],
  ['15+', 'Pessoas envolvidas'],
  ['5+', 'Participação em eventos'],
] as const

export function StatsSection() {
  return (
    <section className="stats-band" aria-label="Números do projeto">
      <div className="lp-container stats-grid">
        {stats.map(([number, label]) => (
          <Stat key={label} number={number} label={label} />
        ))}
      </div>
    </section>
  )
}

function Stat({ number, label }: { number: string; label: string }) {
  return (
    <div className="stat">
      <strong>{number}</strong>
      <span>{label}</span>
    </div>
  )
}
