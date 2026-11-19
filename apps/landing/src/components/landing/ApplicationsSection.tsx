import { Droplet, Thermometer, Wind } from 'lucide-react'

const applications = [
  [Droplet, 'Pluviômetro', 'Medição de chuva para acompanhar o comportamento do clima.'],
  [Wind, 'Sensor de umidade', 'Leituras ambientais para apoiar projetos e decisões locais.'],
  [
    Thermometer,
    'Sensor de temperatura',
    'Dados de temperatura tratados e prontos para visualização.',
  ],
] as const

export function ApplicationsSection() {
  return (
    <section className="applications-section" aria-labelledby="applications-title">
      <div className="applications-card lp-container">
        <h2 id="applications-title">POSSÍVEIS APLICAÇÕES</h2>
        <div className="application-grid">
          {applications.map(([Icon, title, text]) => (
            <article className="application-card" key={title}>
              <span className="application-icon" aria-hidden="true">
                <Icon size={30} strokeWidth={1.75} />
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
