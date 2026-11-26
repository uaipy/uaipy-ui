import { useEffect, useRef, useState } from 'react'
import { lpAssets } from '../../assets/lp'

const events = [
  {
    title: 'MNR 2024',
    text: 'Apresentação do ecossistema UAI.py para a comunidade técnica.',
    image: lpAssets.events.mnr2024,
    alt: 'Equipe da UAI.py em frente ao pavilhão da Mostra Nacional de Robótica 2024',
  },
  {
    title: 'RoboCup 2025',
    text: 'Demonstração da UAI.py para pesquisadores e estudantes de robótica.',
    image: lpAssets.events.robocup2025,
    alt: 'Equipe da UAI.py na RoboCup 2025',
  },
]

const AUTOPLAY_MS = 5000
// o primeiro slide é repetido no fim: ao chegar nele, volta pro início sem animação (loop infinito)
const slides = [...events, events[0]]

export function EventsSection() {
  const carouselRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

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
    if (!carousel || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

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
  }, [])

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
    <section className="events-section lp-container" aria-labelledby="events-title">
      <header>
        <h2 id="events-title">EVENTOS</h2>
        <p>Já levamos a UAI.py para diversos eventos tech por todo o Brasil!</p>
      </header>

      <div
        ref={carouselRef}
        className="event-carousel"
        role="region"
        aria-roledescription="carrossel"
        aria-label="Eventos"
      >
        <div ref={trackRef} className="event-track">
          {slides.map((event, index) => (
            <article
              key={`${event.title}-${index}`}
              className="event-card"
              role="group"
              aria-roledescription="slide"
              aria-label={`${(index % events.length) + 1} de ${events.length}: ${event.title}`}
              aria-hidden={index === events.length || undefined}
            >
              <img src={event.image} alt={event.alt} loading="lazy" />
              <div className="event-caption">
                <h3>{event.title}</h3>
                <p>{event.text}</p>
              </div>
            </article>
          ))}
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
