import { useState, type ReactNode } from 'react'
import { Menu } from 'lucide-react'
import { Button, Typography } from '@uaipy/ui'

import { HomeSidebar } from '../../pages/home/components/HomeSidebar'
import './dashboard.css'

export type DashboardPageId = 'projects' | 'devices' | 'reports' | 'settings'

interface DashboardLayoutProps {
  activePage: DashboardPageId
  title: string
  description: string
  action?: ReactNode
  badges?: ReactNode
  controls?: ReactNode
  children: ReactNode
}

export function DashboardLayout({
  activePage,
  title,
  description,
  action,
  badges,
  controls,
  children,
}: DashboardLayoutProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className={`home-page dashboard-page dashboard-page-${activePage}`}>
      <a className="home-skip" href="#dashboard-content">
        Pular para o conteúdo
      </a>
      <HomeSidebar
        activePage={activePage}
        menuOpen={menuOpen}
        onCloseMenu={() => setMenuOpen(false)}
      />
      <main className="home-main">
        <header className="dashboard-page-header">
          <Button
            type="button"
            variant="ghost"
            className="home-mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
          >
            <Menu aria-hidden="true" size={20} />
          </Button>
          <div className="dashboard-page-heading">
            <div>
              <Typography as="h1" size="2xl">
                {title}
              </Typography>
              <p>{description}</p>
            </div>
            {action}
          </div>
          {badges && <div className="dashboard-page-badges">{badges}</div>}
          {controls && <div className="dashboard-page-controls">{controls}</div>}
        </header>
        <div id="dashboard-content" className="dashboard-page-content">
          {children}
        </div>
      </main>
    </div>
  )
}
