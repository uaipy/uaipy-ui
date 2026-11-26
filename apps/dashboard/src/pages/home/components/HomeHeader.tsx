import { AlertTriangle, Menu, X } from 'lucide-react'
import { Button, Typography } from '@uaipy/ui'

import { HomeIcon } from './HomeIcon'

interface HomeHeaderProps {
  alertVisible: boolean
  menuOpen: boolean
  onToggleMenu: () => void
  onDismissAlert: () => void
  onDiagnose: () => void
}

export function HomeHeader({
  alertVisible,
  menuOpen,
  onToggleMenu,
  onDismissAlert,
  onDiagnose,
}: HomeHeaderProps) {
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
        Boa tarde, Renata!
      </Typography>
      <p>Aqui estão os dados gerais das últimas 24h</p>
      <div className="home-summary-badges" aria-label="Resumo">
        <span className="success">3 projetos ativos</span>
        <span className="info">8 dispositivos conectados</span>
        <span className="warning">1 dispositivo sem conexão</span>
      </div>
      {alertVisible && (
        <div className="home-alert" role="status">
          <HomeIcon icon={AlertTriangle} />
          <div>
            <strong>1 dispositivo sem conexão há mais de 24h</strong>
            <span>Gateway LoRa Pampulha · Ensino UFMG · última leitura há 31h</span>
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
