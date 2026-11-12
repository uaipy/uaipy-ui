export function DemoSection() {
  return (
    <section id="demonstracao" className="demo-section lp-container" aria-labelledby="demo-title">
      <header>
        <h2 id="demo-title">DEMONSTRAÇÃO</h2>
        <p>
          Esse é um preview dos dados já tratados e como são apresentados no{' '}
          <strong>Dashboard</strong>.
        </p>
      </header>
      <div className="demo-panel">
        <div className="project-card">
          <div className="project-heading">
            <span className="round-icon">⌁</span>
            <strong>Projeto Demonstração</strong>
          </div>
          <div className="project-meta">
            <span>
              LOCALIZAÇÃO<strong>⌖ Uberlândia · MG</strong>
            </span>
            <span>
              RESPONSÁVEL<strong>♙ Ana Clara Custodio</strong>
            </span>
            <span>
              CRIADO EM<strong>◷ 01 jun 2026</strong>
            </span>
          </div>
        </div>
        <div className="temperature-card">
          <span>Temperatura</span>
          <strong>
            22<small>ºC</small>
          </strong>
          <em>↑ Aumento</em>
          <small>Atualizado há 3 min</small>
        </div>
        <div className="chart-card" aria-label="Gráfico de temperatura demonstrativo">
          <div className="chart-line" />
          <div className="chart-labels">
            <span>09:00</span>
            <span>10:00</span>
            <span>11:00</span>
            <span>12:00</span>
            <span>13:30</span>
          </div>
        </div>
        <div className="sensor-row">
          <span className="round-icon">⌁</span>
          <span>
            <strong>Temperatura</strong>
            <small>Sensor #temperatura · ºC</small>
          </span>
          <strong>22ºC</strong>
          <span>
            <small>MÍN</small>5.2 °C
          </span>
          <span>
            <small>MÉDIA</small>16.9 °C
          </span>
          <span>
            <small>MAX</small>28.6 °C
          </span>
          <em>● Normal</em>
        </div>
      </div>
    </section>
  )
}
