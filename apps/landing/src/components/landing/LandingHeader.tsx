import { useEffect, useState } from 'react'
import { lpAssets } from '../../assets/lp'

const MOBILE_QUERY = '(max-width: 900px)'

export function LandingHeader() {
  const [isOpen, setIsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8)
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

  return (
    <header className={`lp-header${isOpen ? ' is-open' : ''}${isScrolled ? ' is-scrolled' : ''}`}>
      <a href="#topo" aria-label="UAI.py, início" onClick={close}>
        <img src={lpAssets.logo} alt="UAI.py" />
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
        <a href="#projeto" onClick={close}>
          Sobre o projeto
        </a>
        <a href="#demonstracao" onClick={close}>
          Demonstração
        </a>
        <a href="https://github.com/uaipy-ui" target="_blank" rel="noreferrer" onClick={close}>
          Repositório
        </a>
        <a href="#contato" onClick={close}>
          Fale conosco
        </a>
      </nav>
    </header>
  )
}
