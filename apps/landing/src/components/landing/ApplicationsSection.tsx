const applications = [
  ['☔', 'Pluviômetro', 'Medição de chuva para acompanhar o comportamento do clima.'],
  ['◌', 'Sensor de umidade', 'Leituras ambientais para apoiar projetos e decisões locais.'],
  ['♨', 'Sensor de temperatura', 'Dados de temperatura tratados e prontos para visualização.'],
] as const

export function ApplicationsSection() {
  return (
    <section className="applications-section" aria-labelledby="applications-title">
      <div className="applications-card lp-container">
        <h2 id="applications-title">POSSÍVEIS APLICAÇÕES</h2>
        <div className="application-grid">
          {applications.map(([icon, title, text]) => (
            <article className="application-card" key={title}>
              <span className="application-icon" aria-hidden="true">
                {icon}
              </span>
              <h3>{title}</h3>
              <div />
              <p>{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
