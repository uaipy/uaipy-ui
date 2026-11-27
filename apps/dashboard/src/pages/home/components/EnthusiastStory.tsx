import { ArrowRight, Cloud, Cpu, MonitorSmartphone, Recycle, Thermometer } from 'lucide-react'
import { Typography } from '@uaipy/ui'

import { formatRelative } from '../../../lib/format'
import { HomeIcon } from './HomeIcon'

const steps = [
  {
    icon: Thermometer,
    title: 'Sensores',
    text: 'DHT22, umidade do solo e pluviômetro medem o ambiente',
  },
  {
    icon: Cpu,
    title: 'ESP32',
    text: 'O microcontrolador envia as leituras por Wi-Fi ou LoRa',
  },
  {
    icon: Recycle,
    title: 'UAI.py',
    text: 'TV Box apreendida, reciclada com Linux, guarda os dados mesmo sem internet',
    highlight: true,
  },
  {
    icon: Cloud,
    title: 'Nuvem',
    text: 'A API UAI.py recebe, valida e organiza cada leitura',
  },
  {
    icon: MonitorSmartphone,
    title: 'Você',
    text: 'Este painel, atualizado automaticamente',
  },
]

/** "Do sensor até você": o caminho do dado, como descrito nos artigos do projeto. */
export function DataJourney({ lastUpdate }: { lastUpdate?: string | null }) {
  return (
    <section className="home-panel enthusiast-journey" aria-labelledby="journey-heading">
      <div className="home-panel-heading">
        <div>
          <Typography as="h2" size="xl" id="journey-heading">
            Do sensor até você
          </Typography>
          <p>O caminho que cada leitura percorre até aparecer nesta tela</p>
        </div>
        {lastUpdate && (
          <span className="enthusiast-live" role="status">
            <span className="enthusiast-live-dot" aria-hidden="true" />
            Última leitura {formatRelative(lastUpdate)}
          </span>
        )}
      </div>
      <ol className="enthusiast-journey-steps">
        {steps.map((step, index) => (
          <li key={step.title} className={step.highlight ? 'is-highlight' : undefined}>
            <span className="enthusiast-journey-icon">
              <HomeIcon icon={step.icon} />
            </span>
            <strong>{step.title}</strong>
            <span>{step.text}</span>
            {index < steps.length - 1 && (
              <span className="enthusiast-journey-arrow" aria-hidden="true">
                <ArrowRight size={16} />
              </span>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}

/** Impacto do projeto (dados dos artigos MNR 2024 e 2026). */
export function ImpactCard() {
  return (
    <aside className="home-panel enthusiast-impact" aria-labelledby="impact-heading">
      <span className="home-metric-icon green">
        <HomeIcon icon={Recycle} />
      </span>
      <Typography as="h2" size="xl" id="impact-heading">
        Lixo eletrônico que virou tecnologia
      </Typography>
      <p>
        Cada central UAI.py é uma TV Box pirata apreendida pela Receita Federal, que seria destruída
        e ganhou uma nova vida coletando dados do campo.
      </p>
      <dl className="enthusiast-impact-facts">
        <div>
          <dt>97 mil+</dt>
          <dd>TV Boxes destruídas só em 2019–2020</dd>
        </div>
        <div>
          <dt>4 núcleos · 2 GB</dt>
          <dd>Amlogic S905W reaproveitado como central de dados</dd>
        </div>
        <div>
          <dt>Além do Horizonte</dt>
          <dd>Programa da Receita Federal com IFTM, UFU e ESALQ/USP</dd>
        </div>
      </dl>
      <small>Fonte: Receita Federal (2021) e artigos UAI.py (MNR 2024).</small>
    </aside>
  )
}
