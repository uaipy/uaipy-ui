import type { ReactNode } from 'react'

/* ícones em traço (estilo Lucide, licença ISC) */
function Icon({ children, size = 18 }: { children: ReactNode; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

const icons = {
  folder: (
    <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
  ),
  pin: (
    <>
      <path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0" />
      <circle cx="12" cy="10" r="3" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="5" />
      <path d="M20 21a8 8 0 0 0-16 0" />
    </>
  ),
  calendar: (
    <>
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </>
  ),
  chip: (
    <>
      <rect width="16" height="16" x="4" y="4" rx="2" />
      <rect width="6" height="6" x="9" y="9" rx="1" />
      <path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2" />
    </>
  ),
  thermometer: <path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z" />,
  up: <path d="m18 15-6-6-6 6" />,
}

/* leituras demonstrativas (°C) distribuídas das 09:00 às 13:30 */
const readings = [
  5.5, 6, 6.8, 7.5, 8.6, 9.6, 8.6, 8.8, 10.2, 11, 11.3, 11, 10.5, 10, 9.8, 10.1, 10.6, 11.4, 12.1,
  12, 12.6, 13.1, 13.4, 14, 14.6, 15.2, 15.7, 16.3, 16.6, 17.4, 17.6, 18.5, 19.3, 19.8, 19.5, 21.6,
  22.6, 22.8,
]
const Y_MAX = 40
const yTicks = [40, 30, 20, 10, 0]
const xTicks = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
  '13:00',
  '13:30',
]

function buildPaths() {
  const step = 100 / (readings.length - 1)
  const points = readings.map(
    (v, i) => `${(i * step).toFixed(2)},${(100 - (v / Y_MAX) * 100).toFixed(2)}`,
  )
  const line = `M${points.join(' L')}`
  return { line, area: `${line} L100,100 L0,100 Z` }
}
const chart = buildPaths()

export function DemoSection() {
  return (
    <section
      id="demonstracao"
      className="demo-section lp-container"
      aria-labelledby="demo-title"
      data-section="demonstracao"
    >
      <header>
        <h2 id="demo-title" className="section-title">
          Demonstração
        </h2>
        <p>
          Veja como as leituras de um sensor chegam ao <strong>dashboard</strong> da UAI.py: já
          tratadas, com histórico do dia e resumo de mínima, média e máxima.
        </p>
        <span className="demo-note">Dados ilustrativos</span>
      </header>

      <div className="demo-panel">
        <article className="project-card">
          <div className="project-heading">
            <span className="demo-icon">
              <Icon>{icons.folder}</Icon>
            </span>
            <strong>Projeto Demonstração</strong>
          </div>
          <dl className="project-meta">
            <div>
              <dt>Localização</dt>
              <dd>
                <Icon size={13}>{icons.pin}</Icon> Uberlândia · MG
              </dd>
            </div>
            <div>
              <dt>Responsável</dt>
              <dd>
                <Icon size={13}>{icons.user}</Icon> Ana Clara Custodio
              </dd>
            </div>
            <div>
              <dt>Criado em</dt>
              <dd>
                <Icon size={13}>{icons.calendar}</Icon> 01 jun 2026
              </dd>
            </div>
          </dl>
        </article>

        <article className="temperature-card" aria-label="Leitura atual de temperatura">
          <div className="temperature-heading">
            <span className="demo-icon">
              <Icon>{icons.chip}</Icon>
            </span>
            <strong>Temperatura</strong>
            <span className="temperature-menu" aria-hidden="true">
              ···
            </span>
          </div>
          <p className="temperature-value">
            22<small>°C</small>
          </p>
          <div className="temperature-foot">
            <span className="demo-pill is-up">
              <Icon size={12}>{icons.up}</Icon> Aumento
            </span>
            <small>Atualizado há 3 min</small>
          </div>
        </article>

        <figure className="chart-card">
          <figcaption>Temperatura ao longo do dia (°C)</figcaption>
          <div className="chart-body">
            <div className="chart-y" aria-hidden="true">
              {yTicks.map((t) => (
                <span key={t}>{t}°C</span>
              ))}
            </div>
            <div className="chart-plot">
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                role="img"
                aria-label="Gráfico de área: a temperatura sobe de 5,5 °C às 09:00 para 22,8 °C às 13:30"
              >
                <path className="chart-area" d={chart.area} />
                <path className="chart-stroke" d={chart.line} />
              </svg>
            </div>
            <div className="chart-x" aria-hidden="true">
              {xTicks.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </div>
        </figure>

        <article className="sensor-row" aria-label="Resumo do sensor de temperatura">
          <div className="sensor-id">
            <span className="demo-icon">
              <Icon>{icons.thermometer}</Icon>
            </span>
            <span>
              <strong>Temperatura</strong>
              <small>Sensor #temperatura · °C</small>
            </span>
          </div>
          <p className="sensor-now">22°C</p>
          <dl className="sensor-stats">
            <div>
              <dt>Mín</dt>
              <dd>5.2 °C</dd>
            </div>
            <div>
              <dt>Média</dt>
              <dd>16.9 °C</dd>
            </div>
            <div>
              <dt>Máx</dt>
              <dd>28.6 °C</dd>
            </div>
          </dl>
          <span className="demo-pill is-ok">
            <i aria-hidden="true" /> Normal
          </span>
        </article>
      </div>
    </section>
  )
}
