import { AlertTriangle, Menu, X } from 'lucide-react'
import { Button, Typography } from '@uaipy/ui'

import { HomeIcon } from './HomeIcon'

export interface HomeAlert {
  title: string
  detail: string
}

interface HomeHeaderProps {
  userName: string
  projects: number
  online: number
  offline: number
  alert: HomeAlert | null
  menuOpen: boolean
  onToggleMenu: () => void
  onDismissAlert: () => void
  onDiagnose: () => void
}

function greeting(now = new Date()) {
  const hour = now.getHours()
  return hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite'
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

export function HomeHeader({
  userName,
  projects,
  online,
  offline,
  alert,
  menuOpen,
  onToggleMenu,
  onDismissAlert,
  onDiagnose,
}: HomeHeaderProps) {
  const firstName = userName.split(' ')[0]
  return (
    <header className="home-header">
      <Button
        type="button"
        className="home-mobile-menu"
        variant="ghost"
        onClick={onToggleMenu}
        aria-expanded={menuOpen}
        aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
      >
        <Menu aria-hidden="true" size={20} />
      </Button>
      <Typography as="h1" size="2xl">
        {greeting()}
        {firstName ? `, ${firstName}` : ''}!
      </Typography>
      <p>Aqui estão os dados gerais dos seus projetos</p>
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
      {alert && (
        <div className="home-alert" role="status">
          <HomeIcon icon={AlertTriangle} />
          <div>
            <strong>{alert.title}</strong>
            <span>{alert.detail}</span>
          </div>
          <Button type="button" className="home-diagnose" variant="ghost" onClick={onDiagnose}>
            Diagnosticar
          </Button>
          <Button
            type="button"
            className="home-alert-close"
            variant="ghost"
            onClick={onDismissAlert}
            aria-label="Dispensar aviso"
          >
            <X aria-hidden="true" size={16} />
          </Button>
        </div>
      )}
    </header>
  )
}
