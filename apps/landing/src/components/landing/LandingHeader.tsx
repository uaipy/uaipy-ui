import { useEffect, useState, type MouseEvent } from 'react'
import { LogIn } from 'lucide-react'
import { lpAssets } from '../../assets/lp'
import { SITE } from '../../content/site'
import { dashboardUrl } from '../../lib/dashboard-url'

const MOBILE_QUERY = '(max-width: 900px)'

export function LandingHeader() {
  const [isOpen, setIsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () =>
      setIsScrolled((scrolled) => (scrolled ? window.scrollY > 4 : window.scrollY > 48))
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!isOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    const media = window.matchMedia(MOBILE_QUERY)
    const onMediaChange = (event: MediaQueryListEvent) => {
      if (!event.matches) setIsOpen(false)
    }

    document.addEventListener('keydown', onKeyDown)
    media.addEventListener('change', onMediaChange)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      media.removeEventListener('change', onMediaChange)
    }
  }, [isOpen])

  const close = () => setIsOpen(false)

  const goTop = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    close()
    window.scrollTo({ top: 0 })
    history.replaceState(null, '', window.location.pathname + window.location.search)
  }

  return (
    <header
      className={`lp-header${isOpen ? ' is-open' : ''}${isScrolled ? ' is-scrolled' : ''}`}
      data-section="header"
    >
      <a href="#topo" aria-label="UAI.py, início" onClick={goTop}>
        <img src={lpAssets.logo} alt="" width={161} height={57} />
      </a>
      <button
        type="button"
        className="lp-menu-toggle"
        aria-expanded={isOpen}
        aria-controls="lp-nav"
        aria-label={isOpen ? 'Fechar menu' : 'Abrir menu'}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span aria-hidden="true" />
      </button>
      <nav id="lp-nav" aria-label="Navegação principal">
        <a href="#sobre" onClick={close}>
          Sobre o projeto
        </a>
        <a href="#demonstracao" onClick={close}>
          Demonstração
        </a>
        <a
          href={SITE.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={close}
          data-track="menu_github"
        >
          GitHub
        </a>
        <a
          className="lp-header-login"
          href={dashboardUrl.login}
          onClick={close}
          data-track="menu_entrar"
        >
          <LogIn aria-hidden="true" size={18} /> Entrar
        </a>
        <a href="#contato" className="nav-cta" onClick={close} data-track="menu_contato">
          Fale conosco
        </a>
      </nav>
    </header>
  )
}
