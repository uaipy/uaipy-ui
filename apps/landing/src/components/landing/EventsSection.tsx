import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { lpAssets } from '../../assets/lp'

const events = [
  {
    title: 'MNR 2024',
    text: 'Apresentação do ecossistema UAI.py para a comunidade técnica na Mostra Nacional de Robótica.',
    image: lpAssets.events.mnr2024,
    alt: 'Equipe da UAI.py em frente ao pavilhão da Mostra Nacional de Robótica 2024',
  },
  {
    title: 'RoboCup 2025',
    text: 'Demonstração da UAI.py para pesquisadores e estudantes de robótica.',
    image: lpAssets.events.robocup2025,
    alt: 'Equipe da UAI.py em frente ao painel da RoboCup 2025, em Salvador',
  },
]

const AUTOPLAY_MS = 2100
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

function subscribeReducedMotion(onChange: () => void) {
  const media = window.matchMedia(REDUCED_MOTION)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}
const getReducedMotion = () => window.matchMedia(REDUCED_MOTION).matches
// no HTML pré-renderizado o carrossel nasce sem autoplay; o navegador decide na hidratação
const getServerReducedMotion = () => true
// o primeiro slide é repetido no fim: ao chegar nele, volta pro início sem animação (loop infinito)
const slides = [...events, events[0]]

export function EventsSection() {
  const carouselRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  // WCAG 2.2.2: conteúdo que se move sozinho por mais de 5 s precisa de um controle de pausa
  const [isPlaying, setIsPlaying] = useState(true)
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getServerReducedMotion,
  )
  const canAutoplay = !prefersReducedMotion
  const isAutoplaying = canAutoplay && isPlaying

  const position = () => {
    const track = trackRef.current
    return track ? Math.round(track.scrollLeft / track.clientWidth) : 0
  }

  const scrollToPosition = (pos: number, smooth = true) => {
    const track = trackRef.current
    if (!track) return
    track.scrollTo({ left: pos * track.clientWidth, behavior: smooth ? 'smooth' : 'instant' })
  }

  // acompanha o slide visível e faz o "salto" invisível do clone para o primeiro slide
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    let settleTimer: number | undefined

    const settle = () => {
      if (position() === events.length) scrollToPosition(0, false)
    }
    const onScroll = () => {
      setActive(position() % events.length)
      window.clearTimeout(settleTimer)
      settleTimer = window.setTimeout(settle, 120)
    }

    track.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      track.removeEventListener('scroll', onScroll)
      window.clearTimeout(settleTimer)
    }
  }, [])

  // passa sozinho; pausa com mouse em cima, foco, toque ou aba em segundo plano
  useEffect(() => {
    const carousel = carouselRef.current
    if (!carousel || !isAutoplaying) return

    let paused = false
    const pause = () => (paused = true)
    const resume = () => (paused = false)
    const timer = window.setInterval(() => {
      if (!paused && !document.hidden) scrollToPosition(position() + 1)
    }, AUTOPLAY_MS)

    carousel.addEventListener('pointerenter', pause)
    carousel.addEventListener('pointerleave', resume)
    carousel.addEventListener('focusin', pause)
    carousel.addEventListener('focusout', resume)
    carousel.addEventListener('touchstart', pause, { passive: true })
    carousel.addEventListener('touchend', resume)
    return () => {
      window.clearInterval(timer)
      carousel.removeEventListener('pointerenter', pause)
      carousel.removeEventListener('pointerleave', resume)
      carousel.removeEventListener('focusin', pause)
      carousel.removeEventListener('focusout', resume)
      carousel.removeEventListener('touchstart', pause)
      carousel.removeEventListener('touchend', resume)
    }
  }, [isAutoplaying])

  const next = () => scrollToPosition(position() + 1)
  const prev = () => {
    const pos = position()
    if (pos === 0) {
      // do primeiro, pula pro clone (idêntico) e anima pra trás: parece contínuo
      scrollToPosition(events.length, false)
      requestAnimationFrame(() => scrollToPosition(events.length - 1))
    } else {
      scrollToPosition(pos - 1)
    }
  }

  return (
    <section
      className="events-section lp-container"
      aria-labelledby="events-title"
      data-section="eventos"
    >
      <header>
        <h2 id="events-title" className="section-title">
          Eventos
        </h2>
        <p>A UAI.py já foi apresentada em eventos de tecnologia e robótica pelo Brasil.</p>
      </header>

      <div
        ref={carouselRef}
        className="event-carousel"
        role="region"
        aria-roledescription="carrossel"
        aria-label="Eventos"
      >
        <div ref={trackRef} className="event-track">
          {slides.map((event, index) => {
            const isClone = index === events.length
            // o clone repete o primeiro slide só para o loop: fica fora da árvore de acessibilidade
            // e não duplica o título no outline da página
            const Title = isClone ? 'p' : 'h3'
            return (
              <article
                key={`${event.title}-${index}`}
                className="event-card"
                role="group"
                aria-roledescription="slide"
                aria-label={`${(index % events.length) + 1} de ${events.length}: ${event.title}`}
                aria-hidden={isClone || undefined}
              >
                <img
                  src={event.image.large}
                  srcSet={`${event.image.small} 800w, ${event.image.large} 1600w`}
                  sizes="(max-width: 1216px) calc(100vw - 64px), 1120px"
                  alt={isClone ? '' : event.alt}
                  width={event.image.width}
                  height={event.image.height}
                  loading="lazy"
                  decoding="async"
                />
                <div className="event-caption">
                  <Title className="event-title">{event.title}</Title>
                  <p>{event.text}</p>
                </div>
              </article>
            )
          })}
        </div>

        <button
          type="button"
          className="event-nav is-prev"
          aria-label="Evento anterior"
          onClick={prev}
        >
          <span aria-hidden="true">‹</span>
        </button>
        <button
          type="button"
          className="event-nav is-next"
          aria-label="Próximo evento"
          onClick={next}
        >
          <span aria-hidden="true">›</span>
        </button>

        {canAutoplay && (
          <button
            type="button"
            className="event-nav is-toggle"
            aria-label={
              isPlaying
                ? 'Pausar troca automática dos eventos'
                : 'Retomar troca automática dos eventos'
            }
            onClick={() => setIsPlaying((playing) => !playing)}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
              {isPlaying ? (
                <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
              ) : (
                <path d="M8 5.5v13a.5.5 0 0 0 .76.43l10.4-6.5a.5.5 0 0 0 0-.86L8.76 5.07A.5.5 0 0 0 8 5.5Z" />
              )}
            </svg>
          </button>
        )}

        <div className="event-dots">
          {events.map((event, index) => (
            <button
              key={event.title}
              type="button"
              className={index === active ? 'is-active' : undefined}
              aria-label={`Ir para ${event.title}`}
              aria-current={index === active}
              onClick={() => scrollToPosition(index)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
