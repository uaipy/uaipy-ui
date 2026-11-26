import type { ReactNode } from 'react'

/* ícones em traço (estilo Lucide, licença ISC), todos no mesmo grid de 24px */
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="26"
      height="26"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  )
}

const applications = [
  {
    title: 'Pluviômetro',
    text: 'Medição de chuva para acompanhar o comportamento do clima.',
    icon: (
      <Icon>
        <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" />
      </Icon>
    ),
  },
  {
    title: 'Sensor de umidade',
    text: 'Leituras ambientais para apoiar projetos e decisões locais.',
    icon: (
      <Icon>
        <path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2" />
        <path d="M9.6 4.6A2 2 0 1 1 11 8H2" />
        <path d="M12.6 19.4A2 2 0 1 0 14 16H2" />
      </Icon>
    ),
  },
  {
    title: 'Sensor de temperatura',
    text: 'Dados de temperatura tratados e prontos para visualização.',
    icon: (
      <Icon>
        <path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z" />
      </Icon>
    ),
  },
]

export function ApplicationsSection() {
  return (
    <section className="applications-section" aria-labelledby="applications-title">
      <div className="applications-card lp-container">
        <h2 id="applications-title">POSSÍVEIS APLICAÇÕES</h2>
        <div className="application-grid">
          {applications.map(({ icon, title, text }) => (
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
