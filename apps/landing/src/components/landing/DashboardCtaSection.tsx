import {
  ArrowRight,
  BellRing,
  ChartLine,
  Cpu,
  FileDown,
  FolderKanban,
  Globe,
  LogIn,
} from 'lucide-react'
import { dashboardUrl } from '../../lib/dashboard-url'

const features = [
  {
    icon: FolderKanban,
    title: 'Projetos e dispositivos',
    text: 'Cadastre quantos quiser e gere o nº de série do hardware.',
  },
  {
    icon: ChartLine,
    title: 'Leituras ao vivo',
    text: 'Gráficos de todos os sensores, atualizados a cada 6 segundos.',
  },
  {
    icon: BellRing,
    title: 'Alertas de conexão',
    text: 'Saiba na hora quando um dispositivo para de enviar dados.',
  },
  {
    icon: FileDown,
    title: 'Relatórios e CSV',
    text: 'Analise 7, 30 ou 90 dias e exporte as leituras.',
  },
  {
    icon: Globe,
    title: 'Dados abertos',
    text: 'Torne um projeto público e apareça nesta demonstração.',
  },
  {
    icon: Cpu,
    title: 'Sensores automáticos',
    text: 'Os sensores são criados na primeira leitura enviada.',
  },
] as const

const bars = [38, 52, 46, 64, 58, 72, 66, 84, 78, 92]

export function DashboardCtaSection() {
  return (
    <section
      id="dashboard"
      className="dashboard-cta lp-container"
      aria-labelledby="dashboard-cta-title"
      data-section="dashboard"
    >
      <div className="dashboard-cta-card">
        <div className="dashboard-cta-copy">
          <span className="dashboard-cta-eyebrow">DASHBOARD UAI.py · GRATUITO</span>
          <h2 id="dashboard-cta-title">
            Gostou da demonstração? No dashboard você tem <span>muito mais</span>.
          </h2>
          <p>
            Conecte seus próprios dispositivos e acompanhe tudo em um só lugar: crie sua conta em
            menos de um minuto e entre com um código enviado para o seu e-mail, sem senha.
          </p>
          <div className="dashboard-cta-actions">
            <a
              className="yellow-action"
              href={dashboardUrl.register}
              data-track="dashboard_cadastro"
            >
              Criar conta grátis <ArrowRight aria-hidden="true" size={18} />
            </a>
            <a
              className="dashboard-cta-login"
              href={dashboardUrl.login}
              data-track="dashboard_login"
            >
              <LogIn aria-hidden="true" size={18} /> Já tenho conta
            </a>
          </div>
        </div>

        <div className="dashboard-cta-preview" aria-hidden="true">
          <div className="dashboard-cta-window">
            <div className="dashboard-cta-window-bar">
              <i />
              <i />
              <i />
            </div>
            <div className="dashboard-cta-metrics">
              <span>
                <small>Projetos</small>
                <strong>3</strong>
              </span>
              <span>
                <small>Conectados</small>
                <strong>8</strong>
              </span>
              <span className="is-alert">
                <small>Sem conexão</small>
                <strong>1</strong>
              </span>
            </div>
            <div className="dashboard-cta-bars">
              {bars.map((height, index) => (
                <i key={index} style={{ height: `${height}%` }} />
              ))}
            </div>
          </div>
        </div>

        <ul className="dashboard-cta-features">
          {features.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <span>
                <Icon aria-hidden="true" size={20} />
              </span>
              <div>
                <strong>{title}</strong>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
