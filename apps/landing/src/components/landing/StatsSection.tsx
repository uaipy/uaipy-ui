import { useEffect, useRef, type CSSProperties } from 'react'
import { lpAssets } from '../../assets/lp'

const stats = [
  ['4+', 'Universidades envolvidas'],
  ['15+', 'Pessoas envolvidas'],
  ['5+', 'Participação em eventos'],
] as const

const DESKTOP_QUERY = '(min-width: 641px)'

export function StatsSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const grid = gridRef.current
    if (!section || !grid || !('IntersectionObserver' in window)) return

    const items = Array.from(grid.querySelectorAll<HTMLElement>('.stat'))
    const media = window.matchMedia(DESKTOP_QUERY)
    let observer: IntersectionObserver | undefined

    const setup = () => {
      observer?.disconnect()
      // desktop: observa a linha inteira para os 3 aparecerem juntos; mobile: cada stat
      const isDesktop = media.matches
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const targets = isDesktop ? items : [entry.target as HTMLElement]
            if (entry.isIntersecting) {
              targets.forEach((el) => el.classList.add('is-visible'))
            } else if (entry.boundingClientRect.top > 0) {
              // saiu por baixo (usuário voltou o scroll): esconde de novo
              targets.forEach((el) => el.classList.remove('is-visible'))
            }
          }
        },
        { rootMargin: '0px 0px -12% 0px' },
      )
      ;(isDesktop ? [grid] : items).forEach((el) => observer?.observe(el))
    }

    section.classList.add('js-reveal')
    setup()
    media.addEventListener('change', setup)
    return () => {
      observer?.disconnect()
      media.removeEventListener('change', setup)
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      className="stats-band"
      aria-label="Números do projeto"
      style={{ '--stats-bg': `url(${lpAssets.statsBackground})` } as CSSProperties}
    >
      <div ref={gridRef} className="lp-container stats-grid">
        {stats.map(([number, label]) => (
          <Stat key={label} number={number} label={label} />
        ))}
      </div>
    </section>
  )
}

function Stat({ number, label }: { number: string; label: string }) {
  return (
    <div className="stat">
      <strong>{number}</strong>
      <span>{label}</span>
    </div>
  )
}
