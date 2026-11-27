import {
  ArrowLeft,
  ChartNoAxesCombined,
  Cpu,
  Folder,
  LayoutDashboard,
  Settings,
} from 'lucide-react'
import { Button } from '@uaipy/ui'
import { Link } from 'react-router-dom'

import { useSession } from '../../../lib/session'

import { homeLogo } from '../../../assets/home'
import { HomeIcon } from './HomeIcon'

interface HomeSidebarProps {
  menuOpen: boolean
  onCloseMenu: () => void
  activePage?: 'home' | 'projects' | 'devices' | 'reports' | 'settings'
}

const navigation = [
  { id: 'home', label: 'Geral', href: '/', icon: LayoutDashboard, enthusiast: true },
  { id: 'projects', label: 'Projetos', href: '/projetos', icon: Folder },
  { id: 'devices', label: 'Dispositivos', href: '/dispositivos', icon: Cpu },
  { id: 'reports', label: 'Relatórios', href: '/relatorios', icon: ChartNoAxesCombined },
  {
    id: 'settings',
    label: 'Configurações',
    href: '/configuracoes',
    icon: Settings,
    enthusiast: true,
  },
] as const

export function HomeSidebar({ menuOpen, onCloseMenu, activePage = 'home' }: HomeSidebarProps) {
  // Entusiastas só acessam a visão pública e as configurações (o resto dá 403 na API).
  const isEnthusiast = useSession()?.user.role === 'enthusiast'
  const items = isEnthusiast ? navigation.filter((item) => 'enthusiast' in item) : navigation
  return (
    <aside className={`home-sidebar ${menuOpen ? 'is-open' : ''}`} aria-label="Navegação principal">
      <div className="home-brand-row">
        <a href="/" aria-label="UAI.py, início" className="home-logo">
          <img src={homeLogo} alt="UAI.py" />
        </a>
        <Button
          type="button"
          aria-label="Recolher menu"
          className="home-sidebar-toggle"
          variant="ghost"
          onClick={onCloseMenu}
        >
          <ArrowLeft aria-hidden="true" size={20} />
        </Button>
      </div>
      <nav className="home-nav" aria-label="Páginas do dashboard">
        {items.map(({ id, label, href, icon }) => (
          <Link
            key={id}
            to={href}
            className={activePage === id ? 'active' : undefined}
            aria-current={activePage === id ? 'page' : undefined}
          >
            <HomeIcon icon={icon} />
            {isEnthusiast && id === 'home' ? 'Explorar' : label}
          </Link>
        ))}
      </nav>
    </aside>
  )
}
