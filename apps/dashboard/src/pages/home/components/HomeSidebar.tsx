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

import { homeLogo } from '../../../assets/home'
import { HomeIcon } from './HomeIcon'

interface HomeSidebarProps {
  menuOpen: boolean
  onCloseMenu: () => void
  activePage?: 'home' | 'projects' | 'devices' | 'reports' | 'settings'
}

const navigation = [
  { id: 'home', label: 'Geral', href: '/', icon: LayoutDashboard },
  { id: 'projects', label: 'Projetos', href: '/projetos', icon: Folder },
  { id: 'devices', label: 'Dispositivos', href: '/dispositivos', icon: Cpu },
  { id: 'reports', label: 'Relatórios', href: '/relatorios', icon: ChartNoAxesCombined },
  { id: 'settings', label: 'Configurações', href: '/configuracoes', icon: Settings },
] as const

export function HomeSidebar({ menuOpen, onCloseMenu, activePage = 'home' }: HomeSidebarProps) {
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
        {navigation.map(({ id, label, href, icon }) => (
          <Link
            key={id}
            to={href}
            className={activePage === id ? 'active' : undefined}
            aria-current={activePage === id ? 'page' : undefined}
          >
            <HomeIcon icon={icon} />
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  )
}
